"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Flag, X } from "lucide-react";
import type { EssayItem } from "@/data/essays";
import { useApp } from "./AppShell";
import { DeskWindow } from "./DeskWindow";

export function useNativeDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDialogElement | null>(null);
  const programmaticCloseRef = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open) {
      programmaticCloseRef.current = false;
      if (!dialog.open) dialog.showModal();
      return;
    }
    if (!dialog.open) return;

    const finish = () => {
      window.clearTimeout(timer);
      delete dialog.dataset.closing;
      if (!dialog.open) return;
      programmaticCloseRef.current = true;
      dialog.close();
    };
    // Play the way out first, then close: not every browser animates a closing dialog.
    // When another dialog takes over, get out of its way at once.
    const replaced = document.querySelectorAll("dialog[open]").length > 1;
    let timer = 0;
    if (replaced) {
      finish();
      return;
    }
    dialog.dataset.closing = "";
    timer = window.setTimeout(finish, 280);
    return () => {
      window.clearTimeout(timer);
      delete dialog.dataset.closing;
    };
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    const handleClose = () => {
      // "close" fires late; if the dialog was reopened meanwhile, it is about the last time
      if (dialog.open) return;
      dialog.returnValue = "";
      if (programmaticCloseRef.current) {
        programmaticCloseRef.current = false;
        return;
      }
      onClose();
    };

    // Escape, or a press outside
    const onCancel = (e: Event) => {
      if (e.target !== dialog) return;
      e.preventDefault();
      onClose();
    };

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!("closedBy" in HTMLDialogElement.prototype)) {
        pressedOutside = isOutside(e);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!("closedBy" in HTMLDialogElement.prototype) && pressedOutside && isOutside(e)) {
        onClose();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("close", handleClose);
    dialog.addEventListener("cancel", onCancel);
    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("cancel", onCancel);
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, [onClose]);

  return ref;
}

export function Modals() {
  const { activeModal, closeModal, activeEssay, playSound, showToast } = useApp();

  return (
    <>
      <EssayDialog
        open={activeModal === "essay" && activeEssay !== null}
        onClose={closeModal}
        essay={activeEssay}
        showToast={showToast}
      />
      <F1LightsDialog
        open={activeModal === "f1"}
        onClose={closeModal}
        playSound={playSound}
      />
      <DeskWindow open={activeModal === "desk"} onClose={closeModal} />
    </>
  );
}

/* 1. Serene Typographic Essay Reader */
function EssayDialog({
  open,
  onClose,
  essay,
  showToast,
}: {
  open: boolean;
  onClose: () => void;
  essay: EssayItem | null;
  showToast: (text: string) => void;
}) {
  const ref = useNativeDialog(open, onClose);
  const articleRef = useRef<HTMLElement | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    if (open && articleRef.current) {
      articleRef.current.scrollTop = 0;
    }
    setCopiedCode(false);
  }, [open, essay?.id]);

  const handleCopyCode = async () => {
    if (!essay?.codeBlock) return;
    try {
      await navigator.clipboard.writeText(essay.codeBlock.code);
      setCopiedCode(true);
      showToast("Copied code snippet");
      window.setTimeout(() => setCopiedCode(false), 1600);
    } catch {
      showToast("Could not copy snippet");
    }
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={essay ? "essay-dialog-title" : undefined}
      aria-label={essay ? undefined : "Essay reader"}
      {...({ closedby: "any" } as Record<string, string>)}
      className="native-modal"
      style={{ maxWidth: "min(680px, calc(100vw - 24px))" }}
    >
      {essay && (
        <>
          <header className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-4 sm:px-8">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono-note text-[11.5px] text-[#b8b0a3]">
              <span className="text-[#e6cfa0]">{essay.category}</span>
              <span aria-hidden="true" className="opacity-45">·</span>
              <time dateTime={essay.dateIso} className="tabular">{essay.date}</time>
              <span aria-hidden="true" className="opacity-45">·</span>
              <span>{essay.readTime}</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close essay"
              className="pressable inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-[#f1ede5] hover:bg-white/[0.15]"
            >
              <X className="h-4 w-4" />
            </button>
          </header>

          <article ref={articleRef} className="overflow-y-auto px-6 py-7 sm:px-9 sm:py-8">
            <div className="mx-auto max-w-[62ch]">
              <h1
                id="essay-dialog-title"
                className="font-editorial text-[28px] leading-[1.18] tracking-[-0.02em] text-[#f4f0e8] sm:text-[34px]"
              >
                {essay.title}
              </h1>

              {essay.subtitle && (
                <p className="mt-3 text-[15px] leading-[1.6] text-[#ada69a]">{essay.subtitle}</p>
              )}

              <div className="my-6 h-px bg-white/10" aria-hidden="true" />

              <div className="space-y-4">
                {essay.paragraphs.map((paragraph, index) => (
                  <p key={index} className="text-[15.5px] leading-[1.82] text-[#dfd9ce]">
                    {paragraph}
                  </p>
                ))}
              </div>

              {essay.codeBlock && (
                <div className="mt-6 overflow-hidden rounded-xl border border-white/10 bg-[#0b0a09]">
                  <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-2">
                    <span className="font-mono-note text-[11px] tracking-[0.04em] text-[#a59d90]">
                      {essay.codeBlock.lang}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      aria-label="Copy code"
                      className="pressable inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 font-mono-note text-[11px] text-[#b8b0a3] hover:bg-white/[0.08] hover:text-[#f1ede5]"
                    >
                      {copiedCode ? (
                        <>
                          <Check className="h-3 w-3 text-[#e6cfa0]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="overflow-x-auto px-4 py-4 font-mono-note text-[12.5px] leading-[1.68] text-[#e8d5b0]">
                    <code>{essay.codeBlock.code}</code>
                  </pre>
                </div>
              )}

              {essay.footnote && (
                <footer className="mt-7 border-t border-white/10 pt-4 text-[13px] leading-[1.65] text-[#a59d90]">
                  {essay.footnote}
                </footer>
              )}
            </div>
          </article>
        </>
      )}
    </dialog>
  );
}

/* 2. Hidden Scuderia Ferrari 5-Red-Lights Reaction Game */
type F1Phase = "idle" | "sequence" | "go" | "result" | "jump";
const F1_STORAGE_KEY = "heval-f1-best";

function F1LightsDialog({
  open,
  onClose,
  playSound,
}: {
  open: boolean;
  onClose: () => void;
  playSound: (kind: "radio" | "click" | "flip") => void;
}) {
  const ref = useNativeDialog(open, onClose);
  const [phase, setPhase] = useState<F1Phase>("idle");
  const [litCount, setLitCount] = useState(0);
  const [reactionMs, setReactionMs] = useState<number | null>(null);
  const [bestMs, setBestMs] = useState<number | null>(null);
  const [isNewBest, setIsNewBest] = useState(false);

  const goTimeRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(F1_STORAGE_KEY);
      if (saved) {
        const parsed = Number(saved);
        if (Number.isFinite(parsed) && parsed > 0) setBestMs(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    if (!open) {
      clearTimers();
      setPhase("idle");
      setLitCount(0);
      setReactionMs(null);
      setIsNewBest(false);
    }
    return clearTimers;
  }, [open, clearTimers]);

  const startSequence = useCallback(() => {
    clearTimers();
    setPhase("sequence");
    setLitCount(0);
    setReactionMs(null);
    setIsNewBest(false);

    for (let i = 1; i <= 5; i++) {
      timersRef.current.push(
        window.setTimeout(() => {
          setLitCount(i);
        }, i * 620)
      );
    }

    const randomHold = 750 + Math.random() * 1800;
    timersRef.current.push(
      window.setTimeout(() => {
        setLitCount(0);
        goTimeRef.current = performance.now();
        setPhase("go");
      }, 5 * 620 + randomHold)
    );
  }, [clearTimers]);

  const handleTrigger = useCallback(() => {
    if (phase === "idle" || phase === "result" || phase === "jump") {
      startSequence();
      return;
    }
    if (phase === "sequence") {
      clearTimers();
      setLitCount(0);
      setPhase("jump");
      playSound("radio");
      return;
    }
    if (phase === "go") {
      const elapsed = Math.max(1, Math.round(performance.now() - goTimeRef.current));
      setReactionMs(elapsed);
      setPhase("result");
      playSound("radio");
      if (bestMs === null || elapsed < bestMs) {
        setBestMs(elapsed);
        setIsNewBest(true);
        try {
          window.localStorage.setItem(F1_STORAGE_KEY, String(elapsed));
        } catch {
          // ignore
        }
      }
    }
  }, [phase, startSequence, clearTimers, playSound, bestMs]);

  const radioFeedback = useMemo(() => {
    if (phase === "jump") {
      return { caller: "PIT WALL", accent: "#ffd200", quote: "Copy, we are checking... +5s penalty." };
    }
    if (phase === "result" && reactionMs !== null) {
      if (reactionMs < 200) {
        return { caller: "VETTEL", accent: "#e10600", quote: "Grazie ragazzi! Grande lavoro! Forza Ferrari!" };
      }
      if (reactionMs < 270) {
        return { caller: "VETTEL", accent: "#e10600", quote: "Ring-ding-ding! Clean getaway." };
      }
      return { caller: "LECLERC", accent: "#e10600", quote: "Must be the water." };
    }
    return null;
  }, [phase, reactionMs]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="f1-dialog-title"
      {...({ closedby: "any" } as Record<string, string>)}
      className="native-modal"
      style={{ maxWidth: "min(520px, calc(100vw - 24px))" }}
    >
      <header className="flex items-center justify-between border-b border-white/10 px-6 py-4">
        <div className="flex items-center gap-2.5">
          <Flag aria-hidden="true" className="h-4 w-4 text-[var(--rosso)]" />
          <h1 id="f1-dialog-title" className="font-editorial text-[22px] italic text-[#f4f0e8]">
            Scuderia Starting Grid
          </h1>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close F1 lights out"
          className="pressable inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.08] text-[#f1ede5] hover:bg-white/[0.15]"
        >
          <X className="h-4 w-4" />
        </button>
      </header>

      <div className="p-6">
        <div className="grid grid-cols-5 gap-2.5 sm:gap-3">
          {[1, 2, 3, 4, 5].map((pod) => {
            const lit = litCount >= pod;
            return (
              <div
                key={pod}
                className="flex flex-col items-center gap-2.5 rounded-2xl border border-white/[0.09] bg-[#1a1817] py-3.5"
              >
                {[0, 1].map((lamp) => (
                  <span
                    key={lamp}
                    className="h-7 w-7 rounded-full border transition-all duration-75 sm:h-9 sm:w-9"
                    style={{
                      backgroundColor: lit ? "#e10600" : "#252220",
                      borderColor: lit ? "#ff7a8f" : "rgba(255,255,255,0.08)",
                      boxShadow: lit ? "0 0 20px rgba(225,6,0,0.8)" : "inset 0 2px 4px rgba(0,0,0,0.65)",
                    }}
                  />
                ))}
              </div>
            );
          })}
        </div>

        <button
          type="button"
          autoFocus
          onPointerDown={(e) => {
            e.preventDefault();
            handleTrigger();
          }}
          onKeyDown={(e) => {
            if (e.repeat) return;
            if (e.key === " " || e.key === "Enter") {
              e.preventDefault();
              handleTrigger();
            }
          }}
          className="pressable mt-5 flex min-h-[118px] w-full flex-col items-center justify-center rounded-2xl border px-5 py-6 text-center"
          style={{
            backgroundColor: phase === "go" ? "#e10600" : "rgba(255,255,255,0.035)",
            borderColor: phase === "go" ? "#ffd200" : "rgba(255,255,255,0.12)",
          }}
        >
          {phase === "idle" && (
            <>
              <span className="font-editorial text-[24px] italic text-[#f4f0e8]">Tap or press Space</span>
              <span className="mt-1 font-mono-note text-[11px] text-[#a59d90]">
                React the instant all five lights go out.
              </span>
            </>
          )}
          {phase === "sequence" && (
            <span className="font-editorial text-[24px] italic text-[#f4f0e8]">Hold the clutch...</span>
          )}
          {phase === "go" && (
            <span className="font-mono-note text-[22px] font-semibold tracking-[0.06em] text-white">
              LIGHTS OUT!
            </span>
          )}
          {phase === "jump" && (
            <span className="font-mono-note text-[20px] font-semibold text-[#ff6b81]">JUMP START</span>
          )}
          {phase === "result" && reactionMs !== null && (
            <>
              <span className="tabular font-mono-note text-[34px] text-[#e6cfa0]">{reactionMs} ms</span>
              <span className="mt-1 font-mono-note text-[11px] text-[#a59d90]">
                {isNewBest ? "New personal best · " : ""}Tap to run again
              </span>
            </>
          )}
        </button>

        {radioFeedback && (
          <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
            <div className="flex items-center gap-2 font-mono-note text-[10.5px] tracking-[0.08em]">
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: radioFeedback.accent }} />
              <span style={{ color: radioFeedback.accent }}>{radioFeedback.caller}</span>
            </div>
            <p className="mt-1 font-editorial text-[17px] italic text-[#f1ede5]">
              &ldquo;{radioFeedback.quote}&rdquo;
            </p>
          </div>
        )}

        <div className="mt-4 flex items-center justify-between font-mono-note text-[11px] text-[#a59d90]">
          <span>Scuderia Ferrari</span>
          <span className="tabular">Best: {bestMs !== null ? `${bestMs} ms` : "—"}</span>
        </div>
      </div>
    </dialog>
  );
}
