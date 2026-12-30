"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { track } from "@/lib/visit";
import { useApp } from "./AppShell";
import { useNativeDialog } from "./Modals";

/**
 * Lights Out: a race start. Press and hold anywhere to hold the clutch, let go when the
 * five red lights go out. Holding suits a thumb: the finger is already on the glass, so
 * the time measured is the reaction and not the trip to a button.
 *
 * One rAF loop drives the lights and the clock. The release is timed with the
 * event's own timestamp, so a busy main thread does not add to it.
 */

type Phase = "idle" | "holding" | "go" | "result" | "jump" | "early";

const LIGHT_EVERY = 800;
const HOLD_MIN = 600;
const HOLD_SPREAD = 2200;
/** Faster than this is a guess, not a reaction */
const HUMAN_MS = 100;
/** Presses this soon after a result are leftovers of the last go */
const SETTLE_MS = 450;
const BEST_KEY = "lights-out-best";
/** Ends of the reaction scale, in ms */
const SCALE = [100, 500] as const;

const seconds = (ms: number) => (ms / 1000).toFixed(3);

function verdict(ms: number) {
  if (ms < 200) return "Exceptional.";
  if (ms < 250) return "Excellent start.";
  if (ms < 320) return "Clean start.";
  if (ms < 450) return "Slow away.";
  return "Stalled on the grid.";
}

function read(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function save(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // private window: nothing is remembered
  }
}

/** LED positions in one lamp: a centre and five rings */
const LEDS = [0, 1, 2, 3, 4, 5].flatMap((ring) =>
  Array.from({ length: ring ? ring * 6 : 1 }, (_, i) => {
    const a = (i / (ring * 6 || 1)) * Math.PI * 2 + ring * 0.26;
    return { x: +(Math.cos(a) * ring * 7.3).toFixed(2), y: +(Math.sin(a) * ring * 7.3).toFixed(2), ring };
  })
);

/** The light panel: ten LED lamps in one machined housing */
function Panel({ panelRef }: { panelRef: React.RefObject<SVGSVGElement | null> }) {
  return (
    <svg ref={panelRef} viewBox="0 0 600 256" aria-hidden="true" className="block w-full overflow-visible">
      <defs>
        <linearGradient id="lo-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#23252b" />
          <stop offset=".5" stopColor="#17181d" />
          <stop offset="1" stopColor="#0f1013" />
        </linearGradient>
        <linearGradient id="lo-edge" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".34" />
          <stop offset=".25" stopColor="#fff" stopOpacity=".08" />
          <stop offset="1" stopColor="#fff" stopOpacity=".05" />
        </linearGradient>
        <linearGradient id="lo-bezel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0a0b0d" />
          <stop offset=".45" stopColor="#3a3d45" />
          <stop offset=".6" stopColor="#8d929e" />
          <stop offset="1" stopColor="#26282e" />
        </linearGradient>
        <radialGradient id="lo-off" cx=".5" cy=".62" r=".62">
          <stop offset="0" stopColor="#2b0b09" />
          <stop offset="1" stopColor="#0e0404" />
        </radialGradient>
        <radialGradient id="lo-on">
          <stop offset="0" stopColor="#ff4a2e" />
          <stop offset=".7" stopColor="#ee1505" />
          <stop offset="1" stopColor="#a80a00" />
        </radialGradient>
        <radialGradient id="lo-halo">
          <stop offset=".3" stopColor="#ff2410" stopOpacity=".5" />
          <stop offset=".62" stopColor="#ff2410" stopOpacity=".13" />
          <stop offset="1" stopColor="#ff2410" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="lo-glass" x1="0" y1="0" x2=".35" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".26" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="lo-hood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".75" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <g id="lo-leds-off">
          {LEDS.map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y} r="2.3" fill="#4c1511" />
          ))}
        </g>
        <g id="lo-leds-on">
          {LEDS.map((d, i) => (
            <circle
              key={i}
              cx={d.x}
              cy={d.y}
              r="2.7"
              fill={["#fff6f0", "#fff0e8", "#ffe2d6", "#ffd0c0", "#ffb8a4", "#ff9c84"][d.ring]}
            />
          ))}
        </g>
      </defs>

      <rect width="600" height="256" rx="20" fill="url(#lo-body)" />
      <rect x=".6" y=".6" width="598.8" height="254.8" rx="19.4" fill="none" stroke="url(#lo-edge)" strokeWidth="1.2" />

      {/* seams between the five modules, each with a dark cut and a lit edge */}
      {[1, 2, 3, 4].map((i) => (
        <g key={i}>
          <path d={`M${i * 120 - 0.5} 1V255`} stroke="#000" strokeOpacity=".7" />
          <path d={`M${i * 120 + 0.7} 1V255`} stroke="#fff" strokeOpacity=".07" />
        </g>
      ))}

      {/* hex screws, top and bottom of every module */}
      {[0, 1, 2, 3, 4].flatMap((i) =>
        [
          [12, 12],
          [108, 12],
          [12, 244],
          [108, 244],
        ].map(([x, y], n) => (
          <g key={`${i}-${n}`} transform={`translate(${i * 120 + x} ${y}) rotate(${(i * 37 + n * 23) % 60})`}>
            <circle r="3.4" fill="#0b0c0e" />
            <circle r="2.7" fill="#3b3e46" />
            <path d="M1.4 0 .7 1.2H-.7L-1.4 0-.7-1.2H.7Z" fill="#0b0c0e" />
          </g>
        ))
      )}

      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} data-pod className="lights-pod">
          {[70, 186].map((y) => (
            <g key={y} transform={`translate(${i * 120 + 60} ${y})`}>
              <circle r="50" fill="#08090b" />
              <circle r="47.5" fill="none" stroke="url(#lo-bezel)" strokeWidth="2.6" />
              <circle r="44.5" fill="url(#lo-off)" />
              <use href="#lo-leds-off" />
              <g className="lights-on">
                <circle r="104" fill="url(#lo-halo)" />
                <circle r="44.5" fill="url(#lo-on)" />
                <use href="#lo-leds-on" />
              </g>
              {/* shade of the hood, then the glass in front */}
              <path d="M-44.5 0A44.5 44.5 0 0 1 44.5 0C30-17-30-17-44.5 0Z" fill="url(#lo-hood)" />
              <path className="lights-glass" d="M-36-16A39.4 39.4 0 0 1 24-31C8-31-18-24-36-16Z" fill="url(#lo-glass)" />
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}

const onScale = (ms: number) =>
  `${(Math.min(1, Math.max(0, (ms - SCALE[0]) / (SCALE[1] - SCALE[0]))) * 100).toFixed(2)}%`;

/** A chronograph scale in hundredths, with this visit's attempts and the best one on it */
function Scale({ times, best, fresh }: { times: number[]; best: number | null; fresh: boolean }) {
  return (
    <div aria-hidden="true" className="w-full">
      <div className="relative h-7">
        {Array.from({ length: 41 }, (_, i) => (
          <span
            key={i}
            className={`absolute bottom-0 w-px -translate-x-1/2 ${
              i % 10 === 0 ? "h-4 bg-white/55" : i % 5 === 0 ? "h-2.5 bg-white/35" : "h-1.5 bg-white/20"
            }`}
            style={{ left: `${i * 2.5}%` }}
          />
        ))}
        {best !== null && (
          <span
            className="absolute bottom-0 h-7 w-[2px] -translate-x-1/2 bg-[var(--brass)]"
            style={{ left: onScale(best) }}
          />
        )}
        {times.map((ms, i) => {
          const latest = fresh && i === times.length - 1;
          return (
            <span
              key={i}
              className={`absolute bottom-0 -translate-x-1/2 ${
                latest ? "h-7 w-[2px] bg-white" : "h-4 w-[2px] bg-white/45"
              }`}
              style={{ left: onScale(ms) }}
            />
          );
        })}
      </div>
      <div className="tabular relative mt-2 h-4 text-[12px] text-white/60">
        {[0.1, 0.2, 0.3, 0.4, 0.5].map((v, i) => (
          <span key={v} className="absolute -translate-x-1/2" style={{ left: `${i * 25}%` }}>
            {v.toFixed(1)}
          </span>
        ))}
      </div>
    </div>
  );
}

export function LightsOut({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialogRef = useNativeDialog(open, onClose);
  const { playSound } = useApp();
  const surfaceRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<SVGSVGElement | null>(null);

  const [phase, setPhaseState] = useState<Phase>("idle");
  const [reaction, setReaction] = useState(0);
  const [times, setTimes] = useState<number[]>([]);
  const [best, setBest] = useState<number | null>(null);
  const [record, setRecord] = useState(false);

  // what the loop and the event handlers share; React state only follows it
  const game = useRef({
    phase: "idle" as Phase,
    startedAt: 0,
    outAt: 0,
    goAt: 0,
    endedAt: 0,
    lit: 0,
    held: null as number | "key" | null,
    best: 0,
  });

  const setPhase = useCallback((next: Phase) => {
    game.current.phase = next;
    setPhaseState(next);
  }, []);

  const light = useCallback((count: number) => {
    game.current.lit = count;
    panelRef.current?.querySelectorAll<SVGGElement>("[data-pod]").forEach((pod, i) => {
      pod.toggleAttribute("data-lit", i < count);
    });
  }, []);

  useEffect(() => {
    const saved = Number(read(BEST_KEY));
    if (saved > 0) {
      game.current.best = saved;
      setBest(saved);
    }
  }, []);

  const reset = useCallback(() => {
    const g = game.current;
    g.held = null;
    light(0);
    setPhase("idle");
  }, [light, setPhase]);

  // the loop runs only while the game is on screen
  useEffect(() => {
    if (!open) return;
    let raf = 0;

    const tick = (now: number) => {
      const g = game.current;
      if (g.phase === "holding") {
        const lit = Math.min(5, Math.floor((now - g.startedAt) / LIGHT_EVERY));
        if (now >= g.outAt) {
          light(0);
          g.goAt = 0;
          setPhase("go");
        } else if (lit !== g.lit) {
          light(lit);
          playSound("click");
          navigator.vibrate?.(12);
        }
      } else if (g.phase === "go" && !g.goAt) {
        // the frame after the change is when the dark lights reach the screen
        g.goAt = now;
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    // away from the window there is no fair clock and no key-up event: call the start off
    const onAway = () => {
      if (["holding", "go"].includes(game.current.phase)) reset();
    };
    const onHide = () => {
      if (document.hidden) onAway();
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("blur", onAway);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("blur", onAway);
      reset();
      setTimes([]);
    };
  }, [open, light, playSound, reset, setPhase]);

  const press = useCallback(
    (by: number | "key") => {
      const g = game.current;
      const now = performance.now();
      if (g.held !== null || g.phase === "holding" || g.phase === "go") return;
      if (g.phase !== "idle" && now - g.endedAt < SETTLE_MS) return;
      g.held = by;
      g.startedAt = now;
      g.outAt = now + LIGHT_EVERY * 5 + HOLD_MIN + Math.random() * HOLD_SPREAD;
      light(0);
      setPhase("holding");
    },
    [light, setPhase]
  );

  const release = useCallback(
    (by: number | "key", at: number) => {
      const g = game.current;
      if (g.held !== by) return;
      g.held = null;
      g.endedAt = performance.now();

      if (g.phase === "holding") {
        // let go before the first light: a tap, not a jump start
        const jumped = g.lit > 0;
        light(0);
        if (jumped) navigator.vibrate?.([40, 50, 40]);
        setPhase(jumped ? "jump" : "early");
        return;
      }
      if (g.phase !== "go") return;

      const ms = g.goAt ? Math.round(at - g.goAt) : 0;
      if (ms < HUMAN_MS) {
        setPhase("jump");
        return;
      }
      playSound("flip");
      navigator.vibrate?.(25);
      setReaction(ms);
      setTimes((prev) => [...prev.slice(-7), ms]);
      const better = !g.best || ms < g.best;
      setRecord(better);
      if (better) {
        g.best = ms;
        setBest(ms);
        save(BEST_KEY, String(ms));
      }
      track("lights", `${ms} ms`);
      setPhase("result");
    },
    [light, playSound, setPhase]
  );

  /** The system took the finger away (a call, a gesture): nobody's fault */
  const cancel = useCallback(
    (by: number) => {
      if (game.current.held === by) reset();
    },
    [reset]
  );

  // iOS shows its loupe and callout on a long press unless touchstart is cancelled
  useEffect(() => {
    const el = surfaceRef.current;
    if (!el) return;
    const stop = (e: TouchEvent) => e.preventDefault();
    el.addEventListener("touchstart", stop, { passive: false });
    return () => el.removeEventListener("touchstart", stop);
  }, []);

  const isKey = (e: React.KeyboardEvent) =>
    (e.key === " " || e.key === "Enter") && !(e.target as HTMLElement).closest("button");

  const message = {
    idle: "Hold, then let go when the lights go out.",
    early: "Keep holding until the lights go out.",
    holding: "Keep holding",
    go: "",
    jump: "You let go too early. Hold to try again.",
    result: `${verdict(reaction)}${record ? " Your best yet." : ""} Hold to go again.`,
  }[phase];
  const held = phase === "holding" || phase === "go";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="lights-out-title"
      {...({ closedby: "any" } as Record<string, string>)}
      className="native-modal lights-out"
      onKeyDown={(e) => {
        if (!isKey(e)) return;
        e.preventDefault();
        if (!e.repeat) press("key");
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") release("key", e.timeStamp);
      }}
    >
      {/* The whole window is the button, so there is nothing to aim at */}
      <div
        ref={surfaceRef}
        tabIndex={0}
        role="button"
        aria-label="Hold, then let go when the lights go out"
        autoFocus
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          press(e.pointerId);
        }}
        onPointerUp={(e) => release(e.pointerId, e.timeStamp)}
        onPointerCancel={(e) => cancel(e.pointerId)}
        onContextMenu={(e) => e.preventDefault()}
        className="absolute inset-0 cursor-pointer touch-none select-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none]"
        style={{ outline: "none" }}
      />

      <div className="lights-layout pointer-events-none relative flex min-h-0 flex-1 flex-col select-none">
        <header className="flex items-center justify-between">
          <h2 id="lights-out-title" className="text-[17px] font-semibold tracking-[-0.015em] text-white">
            Lights Out
          </h2>
          {best !== null && (
            <p className="tabular mr-1 ml-auto text-[15px] text-[var(--brass)]">Best {seconds(best)}</p>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="pressable pointer-events-auto -mr-2.5 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="lights-panel mx-auto w-full">
          <Panel panelRef={panelRef} />
        </div>

        <div className="mx-auto w-full max-w-[460px] text-center">
          <p
            className={`tabular text-[clamp(60px,15dvh,88px)] leading-none font-medium tracking-[-0.035em] transition-colors duration-200 ${
              phase === "result" ? "text-white" : phase === "jump" ? "text-[#ff6352]" : "text-white/20"
            }`}
          >
            {phase === "result" ? seconds(reaction) : phase === "jump" ? "Jump" : "0.000"}
          </p>
          <p role="status" className="mt-3 min-h-[1.5em] text-[16px] leading-[1.5] text-white/80">
            {message}
          </p>
        </div>

        <div className="lights-scale mx-auto w-full max-w-[460px] px-2">
          <Scale times={times} best={best} fresh={phase === "result"} />
        </div>

        {/* Somewhere to rest a thumb */}
        <span
          aria-hidden="true"
          data-held={held || undefined}
          className="lights-thumb mx-auto hidden h-[92px] w-[92px] items-center justify-center rounded-full pointer-coarse:flex"
        >
          <span className="h-[68px] w-[68px] rounded-full" />
        </span>
      </div>
    </dialog>
  );
}
