"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { ArrowUp, Check, User, X } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { track, visitId } from "@/lib/visit";
import { useApp } from "./AppShell";
import { NarcissusBust } from "./NarcissusAboutVisual";

/**
 * Easter egg. The hero portrait looks like a plain photo; clicking it lifts it out of
 * the page as a card you can swipe. Right is a match, and a match can be written to.
 * Left is not possible: the card resists, the lights go out and Narcissus answers,
 * and that is how the page stays until it is reloaded.
 * Nothing on the page hints at it, on purpose.
 */

const PHOTO_POSITION = "50% 38%";
const PINK = "linear-gradient(150deg, #fd267a 0%, #ff5a4f 60%, #ff7a3d 100%)";

/** Full years since 10 June 2003 */
const age = (now = new Date()) =>
  now.getFullYear() - 2003 - (now < new Date(now.getFullYear(), 5, 10) ? 1 : 0);

const cardSize = () => {
  const width = Math.min(350, window.innerWidth - 40, (window.innerHeight - 200) / 1.36);
  return { width, height: width * 1.36 };
};

export function PortraitMatch() {
  const [open, setOpen] = useState(false);
  const photoRef = useRef<HTMLButtonElement | null>(null);

  const close = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => photoRef.current?.focus({ preventScroll: true }));
  }, []);

  return (
    <>
      <button
        ref={photoRef}
        type="button"
        aria-label={PROFILE.name}
        onClick={() => setOpen(true)}
        className="relative z-20 -my-7 block h-[150px] w-[150px] cursor-default overflow-hidden rounded-[6px] border border-white/30 bg-[#081c44] shadow-[0_28px_56px_-14px_rgba(2,10,28,0.9)] transition-opacity duration-300 sm:-my-9 sm:h-[178px] sm:w-[178px]"
        style={{
          transform: "rotate(-6deg)",
          opacity: open ? 0 : 1,
          transitionDuration: open ? "0ms" : undefined,
        }}
      >
        <img
          src={PROFILE.portrait}
          alt=""
          draggable={false}
          className="h-full w-full object-cover"
          style={{ objectPosition: PHOTO_POSITION }}
        />
      </button>
      {open && createPortal(<Stage from={photoRef} onClose={close} />, document.body)}
    </>
  );
}

function Stage({
  from,
  onClose,
}: {
  from: React.RefObject<HTMLButtonElement | null>;
  onClose: () => void;
}) {
  const { playSound } = useApp();
  const still = !!useReducedMotion();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const slotRef = useRef<HTMLDivElement | null>(null);
  const hintRef = useRef<{ stop: () => void } | null>(null);
  const busyRef = useRef(true);
  /** While true the card turns by `tilt`; afterwards it leans with the swipe */
  const flying = useRef(true);
  const [matched, setMatched] = useState(false);
  const [settled, setSettled] = useState(false);
  const [refused, setRefused] = useState(false);
  const [size, setSize] = useState(cardSize);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const width = useMotionValue(size.width);
  const height = useMotionValue(size.height);
  const radius = useMotionValue(18);
  const tilt = useMotionValue(0);
  const veil = useMotionValue(0);
  const rotate = useTransform([x, tilt], ([dx, t]: number[]) => (flying.current ? t : dx / 17));
  const like = useTransform(x, [14, 110], [0, 1]);
  const nope = useTransform(x, [-38, -8], [1, 0]);

  /** Where the photo sits on the page, measured from the middle of the card's slot */
  const home = useCallback(() => {
    const photo = from.current;
    const a = photo?.getBoundingClientRect();
    const b = slotRef.current?.getBoundingClientRect();
    if (!photo || !a || !b) return null;
    return {
      x: a.left + a.width / 2 - (b.left + b.width / 2),
      y: a.top + a.height / 2 - (b.top + b.height / 2),
      width: photo.offsetWidth,
      height: photo.offsetHeight,
    };
  }, [from]);

  const spring = still
    ? { duration: 0 }
    : ({ type: "spring", duration: 0.65, bounce: 0.16 } as const);

  // lift the photo out of the page, then nudge it to show it can be swiped
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    // otherwise the browser focuses the first button and draws a ring around it
    dialog.focus();
    const start = home();
    const target = cardSize();
    let cancelled = false;
    if (start) {
      x.set(start.x);
      y.set(start.y);
      width.set(start.width);
      height.set(start.height);
      radius.set(6);
      tilt.set(-6);
    }
    const run = [
      animate(x, 0, spring),
      animate(y, 0, spring),
      animate(width, target.width, spring),
      animate(height, target.height, spring),
      animate(radius, 18, spring),
      animate(tilt, 0, spring),
      animate(veil, 1, { duration: still ? 0 : 0.35 }),
    ];
    Promise.all(run).then(() => {
      if (cancelled) return;
      flying.current = false;
      busyRef.current = false;
      setSettled(true);
      if (still) return;
      hintRef.current = animate(x, [0, 46, 46, -30, -30, 0], {
        duration: 2,
        times: [0, 0.24, 0.34, 0.64, 0.72, 1],
        ease: "easeInOut",
        delay: 0.15,
      });
    });
    return () => {
      cancelled = true;
      run.forEach((a) => a.stop());
      hintRef.current?.stop();
    };
    // runs once, when the stage opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // the page stays put behind the card
  useEffect(() => {
    const root = document.documentElement;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    const onResize = () => {
      const next = cardSize();
      setSize(next);
      width.set(next.width);
      height.set(next.height);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [width, height]);

  /** Put the photo back where it came from */
  const putBack = async () => {
    if (busyRef.current || refused) return;
    busyRef.current = true;
    hintRef.current?.stop();
    const end = home();
    setSettled(false);
    if (matched || !end) {
      await animate(veil, 0, { duration: still ? 0 : 0.25 });
      return onClose();
    }
    tilt.set(x.get() / 17);
    flying.current = true;
    const back = still ? { duration: 0 } : { duration: 0.42, ease: [0.4, 0, 0.1, 1] as const };
    await Promise.all([
      animate(x, end.x, back),
      animate(y, end.y, back),
      animate(width, end.width, back),
      animate(height, end.height, back),
      animate(radius, 6, back),
      animate(tilt, -6, back),
      animate(veil, 0, back),
    ]);
    onClose();
  };

  const accept = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    hintRef.current?.stop();
    playSound("flip");
    track("swipe", "right");
    await animate(x, window.innerWidth / 2 + size.width, {
      duration: still ? 0 : 0.42,
      ease: [0.45, 0, 0.7, 0.6],
    });
    busyRef.current = false;
    setMatched(true);
  };

  /** Nobody swipes left: the card shakes its head, then the lights go out */
  const refuse = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    hintRef.current?.stop();
    track("swipe", "left");
    animate(y, 0, { type: "spring", duration: 0.4, bounce: 0.2 });
    await animate(x, [x.get(), 16, -12, 8, 0], { duration: still ? 0 : 0.5, ease: "easeInOut" });
    busyRef.current = false;
    setRefused(true);
  };

  const round =
    "pressable inline-flex h-16 w-16 cursor-pointer items-center justify-center rounded-full bg-white shadow-[0_14px_30px_-10px_rgba(2,8,26,0.8)] transition-opacity duration-300";

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      aria-label={PROFILE.name}
      onCancel={(e) => {
        e.preventDefault();
        putBack();
      }}
      // browsers may close a dialog on a second Escape whatever the page says
      onClose={() => (refused ? dialogRef.current?.showModal() : onClose())}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-transparent p-0 text-white backdrop:bg-transparent"
      style={{ outline: "none" }}
    >
      <motion.div
        aria-hidden="true"
        onClick={putBack}
        className="absolute inset-0 bg-[rgba(4,14,36,0.82)]"
        style={{ opacity: veil }}
      />

      {!matched && (
        <div
          inert={refused}
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-7"
        >
          <div ref={slotRef} className="grid place-items-center" style={size}>
            <motion.div
              drag={settled}
              dragMomentum={false}
              dragConstraints={{ left: 0 }}
              dragElastic={{ left: 0.16 }}
              onPointerDown={() => hintRef.current?.stop()}
              onDragEnd={(_, info) => {
                const { offset, velocity } = info;
                if (offset.x > 110 || (offset.x > 20 && velocity.x > 600)) {
                  accept();
                  return;
                }
                if (offset.x < -90 || (offset.x < -20 && velocity.x < -600)) {
                  refuse();
                  return;
                }
                animate(x, 0, { type: "spring", duration: 0.5, bounce: 0.3 });
                animate(y, 0, { type: "spring", duration: 0.5, bounce: 0.3 });
              }}
              className="pointer-events-auto relative shrink-0 cursor-grab touch-none overflow-hidden bg-[#081c44] shadow-[0_40px_80px_-20px_rgba(2,8,26,0.95)] select-none active:cursor-grabbing"
              style={{ x, y, width, height, rotate, borderRadius: radius }}
            >
              <img
                src={PROFILE.portrait}
                alt={PROFILE.name}
                draggable={false}
                className="pointer-events-none h-full w-full object-cover"
                style={{ objectPosition: PHOTO_POSITION }}
              />
              <motion.div
                className="pointer-events-none absolute inset-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: settled ? 1 : 0 }}
                transition={{ duration: 0.25 }}
              >
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-5 pt-20 pb-5">
                  <p className="text-[30px] leading-none font-bold tracking-[-0.02em]">
                    Heval, <span className="font-normal">{age()}</span>
                  </p>
                  <p className="mt-2 text-[15px] text-white/85">Software developer in Heilbronn</p>
                </div>
                <motion.span
                  style={{ opacity: like, rotate: -16 }}
                  className="absolute top-8 left-5 rounded-[8px] border-[4px] border-[#22e3a4] px-3 py-0.5 text-[34px] font-extrabold tracking-[0.04em] text-[#22e3a4]"
                >
                  LIKE
                </motion.span>
                <motion.span
                  style={{ opacity: nope, rotate: 16 }}
                  className="absolute top-8 right-5 rounded-[8px] border-[4px] border-[#ff4b63] px-3 py-0.5 text-[34px] font-extrabold tracking-[0.04em] text-[#ff4b63]"
                >
                  NOPE
                </motion.span>
              </motion.div>
            </motion.div>
          </div>

          <div
            className={`flex gap-9 ${settled ? "pointer-events-auto" : ""}`}
            style={{ opacity: settled ? 1 : 0, transition: "opacity 250ms ease" }}
          >
            <button type="button" onClick={refuse} aria-label="Nope" className={round}>
              <X className="h-8 w-8 text-[#ff4b63]" strokeWidth={3} />
            </button>
            <button type="button" onClick={accept} aria-label="Like" className={round}>
              <Check className="h-8 w-8 text-[#16c98d]" strokeWidth={3} />
            </button>
          </div>
        </div>
      )}

      {refused && <Refusal still={still} />}
      <AnimatePresence>{matched && <Match still={still} onDone={putBack} />}</AnimatePresence>
    </dialog>
  );
}

/** No button and no way back, on purpose: a second chance would spoil it */
function Refusal({ still }: { still: boolean }) {
  const rise = (delay: number) => ({
    initial: { opacity: 0, y: still ? 0 : 14 },
    animate: { opacity: 1, y: 0 },
    transition: { delay: still ? 0 : delay, duration: still ? 0 : 0.9, ease: "easeOut" as const },
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: still ? 0 : 0.7 }}
      className="absolute inset-0 flex flex-col items-center justify-center overflow-y-auto bg-[#01030a] px-6 text-center"
    >
      <NarcissusBust className="aspect-[1/1.02] w-[min(88vw,520px,56dvh)] shrink-0" />
      <motion.p
        role="status"
        {...rise(1.5)}
        className="mt-4 font-editorial text-[clamp(30px,5vw,46px)] leading-[1.12] tracking-[-0.02em] text-[#f4f1ea] italic"
      >
        No one turns away from Narcissus.
      </motion.p>
      <motion.p {...rise(2.7)} className="mt-3 text-[17px] text-[#ebd4a2]">
        Your loss.
      </motion.p>
    </motion.div>
  );
}

type Step = "message" | "sending" | "sign" | "signing" | "done";

const post = async (method: "POST" | "PATCH", body: object) => {
  const res = await fetch("/api/messages", {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
};

/** The message is saved as soon as it is sent; the name is asked for afterwards and can be skipped. */
function Match({ still, onDone }: { still: boolean; onDone: () => void }) {
  const { playSound } = useApp();
  const [step, setStep] = useState<Step>("message");
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [error, setError] = useState("");
  const signKey = useRef("");

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step !== "message" || !message.trim()) return;
    setError("");
    setStep("sending");
    try {
      const saved = await post("POST", { message, website, visit: visitId() });
      signKey.current = saved.key;
      playSound("radio");
      track("message");
      setStep("sign");
    } catch {
      setError("That did not go through. Please try again.");
      setStep("message");
    }
  };

  const sign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step !== "sign" || !name.trim()) return;
    setError("");
    setStep("signing");
    try {
      await post("PATCH", { key: signKey.current, name });
      playSound("click");
      setStep("done");
    } catch {
      setError("Your message arrived, but the name did not. Please try again.");
      setStep("sign");
    }
  };

  const pop = (delay: number) =>
    still ? { duration: 0 } : ({ type: "spring", duration: 0.7, bounce: 0.45, delay } as const);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: still ? 0 : 0.25 }}
      className="absolute inset-0 overflow-y-auto"
      style={{ background: PINK }}
    >
      {!still && <Hearts />}
      <button
        type="button"
        onClick={onDone}
        aria-label="Close"
        className="pressable absolute top-4 right-4 z-10 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-black/15"
      >
        <X className="h-5 w-5" />
      </button>

      <div className="relative mx-auto flex min-h-full w-full max-w-[400px] flex-col items-center justify-center px-6 py-16 text-center">
        {step === "message" || step === "sending" ? (
          <>
            <motion.h2
              initial={{ scale: 2.4, opacity: 0, rotate: -14 }}
              animate={{ scale: 1, opacity: 1, rotate: -5 }}
              transition={pop(0.1)}
              className="font-hand text-[clamp(52px,15.5vw,84px)] whitespace-nowrap leading-[0.9] font-semibold drop-shadow-[0_4px_14px_rgba(120,0,40,0.35)]"
            >
              It&apos;s a Match!
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: still ? 0 : 0.55, duration: 0.3 }}
              className="mt-5 text-[16px]"
            >
              You and Heval have liked each other.
            </motion.p>

            <div className="mt-8 flex items-center justify-center">
              <motion.div
                initial={{ x: -260, rotate: -40 }}
                animate={{ x: 10, rotate: -6 }}
                transition={pop(0.3)}
                className="flex h-[126px] w-[126px] items-center justify-center rounded-full border-4 border-white bg-[#ffd9e2] shadow-[0_18px_34px_-12px_rgba(110,0,40,0.6)]"
              >
                <User aria-label="You" className="h-16 w-16 text-[#fd267a]" strokeWidth={1.6} />
              </motion.div>
              <motion.img
                src={PROFILE.portrait}
                alt="Heval"
                initial={{ x: 260, rotate: 40 }}
                animate={{ x: -10, rotate: 6 }}
                transition={pop(0.3)}
                className="h-[126px] w-[126px] rounded-full border-4 border-white object-cover shadow-[0_18px_34px_-12px_rgba(110,0,40,0.6)]"
                style={{ objectPosition: PHOTO_POSITION }}
              />
            </div>

            <motion.form
              onSubmit={send}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: still ? 0 : 0.95, duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
              className="mt-9 w-full"
            >
              <label htmlFor="match-message" className="mb-2.5 block text-[15px] font-medium">
                Send a message
              </label>
              <div className="flex items-center gap-2 rounded-full bg-white p-1.5 pl-5 ring-white/45 transition-shadow focus-within:ring-4">
                <input
                  id="match-message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={1000}
                  autoComplete="off"
                  enterKeyHint="send"
                  placeholder="Say something nice"
                  disabled={step === "sending"}
                  className="min-w-0 flex-1 bg-transparent text-[16px] text-[#2a1218] placeholder:text-[#8d6b75]"
                  style={{ outline: "none" }}
                />
                <button
                  type="submit"
                  disabled={step === "sending" || !message.trim()}
                  aria-label="Send"
                  className="pressable inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-white disabled:cursor-default disabled:opacity-40"
                  style={{ background: PINK }}
                >
                  <ArrowUp className="h-5 w-5" strokeWidth={2.6} />
                </button>
              </div>
              {/* Hidden from people; bots fill it in */}
              <input
                type="text"
                name="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="absolute -left-[9999px] h-0 w-0"
              />
              <p role="alert" className="mt-3 min-h-5 text-[14px]">
                {error}
              </p>
            </motion.form>
          </>
        ) : (
          <Letter
            still={still}
            step={step}
            message={message.trim()}
            name={name}
            error={error}
            onName={setName}
            onSign={sign}
            onDone={onDone}
          />
        )}
      </div>
    </motion.div>
  );
}

/** The sent message, now on paper, with an empty line to sign. Nothing here looks like a chat. */
function Letter({
  still,
  step,
  message,
  name,
  error,
  onName,
  onSign,
  onDone,
}: {
  still: boolean;
  step: Step;
  message: string;
  name: string;
  error: string;
  onName: (name: string) => void;
  onSign: (e: React.FormEvent) => void;
  onDone: () => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const done = step === "done";

  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <motion.form
      onSubmit={onSign}
      initial={{ opacity: 0, y: still ? 0 : 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: still ? 0 : 0.5, ease: [0.23, 1, 0.32, 1] }}
      className="w-full"
    >
      <p role="status" className="flex items-center justify-center gap-2 text-[22px] font-semibold">
        <Check aria-hidden="true" className="h-6 w-6" strokeWidth={2.6} />
        {done ? "Signed. Thank you!" : "Your message is sent"}
      </p>

      <div className="mt-7 rounded-[4px] bg-[#fffdf7] px-6 pt-6 pb-5 text-left text-[#2a1218] shadow-[0_30px_50px_-20px_rgba(110,0,40,0.65)]">
        <p className="max-h-[30dvh] overflow-y-auto font-editorial text-[18px] leading-[1.5] break-words whitespace-pre-wrap">
          {message}
        </p>
        <div className="mt-9 ml-auto w-[76%]">
          <input
            ref={inputRef}
            id="match-name"
            value={name}
            onChange={(e) => onName(e.target.value)}
            readOnly={step !== "sign"}
            maxLength={80}
            autoComplete="name"
            autoCapitalize="words"
            enterKeyHint="done"
            className="block w-full border-b-[1.5px] border-[#2a1218]/45 bg-transparent pb-0.5 font-hand text-[32px] leading-[1.15] text-[#1f3f9a] caret-[#fd267a] transition-colors focus:border-[#fd267a] read-only:border-[#2a1218]/25"
            style={{ outline: "none" }}
          />
          <label htmlFor="match-name" className="mt-1.5 block text-[13px] text-[#7a5a64]">
            First and last name
          </label>
        </div>
      </div>

      {done ? (
        <button
          type="button"
          onClick={onDone}
          className="pressable mt-7 h-12 cursor-pointer rounded-full bg-white px-7 text-[15px] font-semibold text-[#d3125c]"
        >
          Back to the site
        </button>
      ) : (
        <>
          <p className="mt-6 text-[15px]">Want to sign it? You don&apos;t have to.</p>
          <div className="mt-4 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={onDone}
              className="pressable h-12 cursor-pointer rounded-full border border-white/60 px-6 text-[15px] font-medium"
            >
              Skip
            </button>
            <button
              type="submit"
              disabled={step === "signing" || !name.trim()}
              className="pressable h-12 cursor-pointer rounded-full bg-white px-7 text-[15px] font-semibold text-[#d3125c] disabled:cursor-default disabled:opacity-50"
            >
              Sign it
            </button>
          </div>
        </>
      )}
      <p role="alert" className="mt-3 min-h-5 text-[14px]">
        {error}
      </p>
    </motion.form>
  );
}

/** A burst of hearts from the middle, then gone */
function Hearts() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: 22 }, (_, i) => {
        const angle = (i / 22) * Math.PI * 2 + (i % 3) * 0.2;
        const reach = 170 + ((i * 67) % 230);
        const size = 14 + ((i * 29) % 22);
        return (
          <motion.svg
            key={i}
            viewBox="0 0 24 24"
            className="absolute top-[42%] left-1/2 fill-white"
            style={{ width: size, height: size, marginLeft: -size / 2 }}
            initial={{ x: 0, y: 0, scale: 0, opacity: 0.9 }}
            animate={{
              x: Math.cos(angle) * reach,
              y: Math.sin(angle) * reach - 40,
              scale: [0, 1.2, 1],
              opacity: [0.9, 0.9, 0],
              rotate: (i % 2 ? 1 : -1) * 35,
            }}
            transition={{ duration: 1.5, delay: 0.3 + (i % 4) * 0.05, ease: [0.16, 0.8, 0.3, 1] }}
          >
            <path d="M12 21S3 15.2 3 8.9A4.9 4.9 0 0 1 12 6.2a4.9 4.9 0 0 1 9 2.7C21 15.2 12 21 12 21Z" />
          </motion.svg>
        );
      })}
    </div>
  );
}
