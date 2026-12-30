"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import { useApp } from "./AppShell";

/** Vettel on the radio after winning in Singapore, 2015. YouTube requires a visible player. */
const RADIO_VIDEO = "hyJ9ScWwXXk";
const PLAYER_ORIGIN = "https://www.youtube-nocookie.com";

const WAVE_BASE = [
  0.14, 0.14, 0.18, 0.28, 0.56, 0.38, 0.94, 0.62, 0.92, 0.72, 0.84, 0.26, 0.6, 0.88, 0.24, 0.16,
  0.14,
];

export function F1TeamRadio({ className = "" }: { className?: string }) {
  const { playSound, openModal, isPlaying, togglePlay } = useApp();
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(false);
  const [onAir, setOnAir] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<HTMLIFrameElement | null>(null);
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const rafRef = useRef<number | null>(null);
  const draggedRef = useRef(false);

  // close when the clip ends, on Escape, or on a press elsewhere
  useEffect(() => {
    if (!onAir) return;
    const close = () => setOnAir(false);
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== PLAYER_ORIGIN || e.source !== playerRef.current?.contentWindow) return;
      try {
        if (JSON.parse(e.data)?.info?.playerState === 0) close();
      } catch {
        // not a player status message
      }
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close();
    };
    window.addEventListener("message", onMessage);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("message", onMessage);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
      setActive(false);
    };
  }, [onAir]);

  useEffect(() => {
    if (!active) return;
    if (reduceMotion) {
      const t = window.setTimeout(() => setActive(false), 1100);
      return () => window.clearTimeout(t);
    }

    const start = performance.now();
    const duration = 2100;

    const frame = (now: number) => {
      const elapsed = now - start;
      const p = elapsed / duration;
      if (p >= 1 && !onAir) {
        WAVE_BASE.forEach((h, i) => {
          const el = barRefs.current[i];
          if (el) el.style.transform = `scaleY(${h})`;
        });
        setActive(false);
        return;
      }

      const env = onAir ? 0.85 : Math.sin(p * Math.PI);
      WAVE_BASE.forEach((base, i) => {
        const el = barRefs.current[i];
        if (!el) return;
        const mod = 0.55 + 0.45 * Math.sin(elapsed * 0.015 + i * 0.75);
        const h = Math.max(0.14, Math.min(1, base * (0.45 + 0.75 * env * mod)));
        el.style.transform = `scaleY(${h.toFixed(3)})`;
      });
      rafRef.current = window.requestAnimationFrame(frame);
    };

    rafRef.current = window.requestAnimationFrame(frame);
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [active, onAir, reduceMotion]);

  const handleRadioClick = () => {
    if (draggedRef.current) {
      draggedRef.current = false;
      return;
    }
    if (onAir) {
      setOnAir(false);
      return;
    }
    playSound("radio");
    if (isPlaying) togglePlay();
    setActive(true);
    setOnAir(true);
  };

  return (
    <div ref={rootRef} className="relative">
      {onAir && (
        <div className="absolute right-0 bottom-[calc(100%+18px)] z-40 w-[300px] overflow-hidden rounded-[12px] bg-[#1b1b1e] shadow-[0_24px_54px_rgba(2,10,28,0.88)] ring-1 ring-white/12">
          <div className="flex h-9 items-center justify-between pr-1 pl-3 text-[12.5px] font-medium text-white">
            Vettel, Singapore 2015
            <button
              type="button"
              onClick={() => setOnAir(false)}
              aria-label="Close team radio"
              className="pressable inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#b9bbc2] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <iframe
            ref={playerRef}
            src={`${PLAYER_ORIGIN}/embed/${RADIO_VIDEO}?autoplay=1&playsinline=1&rel=0&enablejsapi=1`}
            title="Sebastian Vettel's Ferrari team radio, Singapore 2015"
            allow="autoplay; encrypted-media"
            referrerPolicy="strict-origin-when-cross-origin"
            onLoad={(e) =>
              e.currentTarget.contentWindow?.postMessage(
                JSON.stringify({ event: "listening", id: 1, channel: "widget" }),
                PLAYER_ORIGIN
              )
            }
            className="block h-[200px] w-full border-0"
          />
        </div>
      )}
      <motion.div
        drag={!reduceMotion}
        dragElastic={0.18}
        dragMomentum={false}
        onDragStart={() => {
          draggedRef.current = true;
        }}
        whileDrag={{ scale: 1.03, cursor: "grabbing", zIndex: 40 }}
        className={`relative w-[174px] cursor-grab select-none ${className}`}
        style={{ transform: "rotate(-2.5deg)" }}
      >
        {/* Compact Pocket Die-Cut Holographic Ferrari / Vettel Sticker */}
        <div
          className="relative overflow-hidden rounded-[9px] p-[3px] shadow-[0_18px_36px_-12px_rgba(2,10,28,0.8)]"
          style={{
            background:
              "linear-gradient(135deg, rgba(242,244,248,0.92) 0%, rgba(206,218,236,0.84) 50%, rgba(235,226,242,0.9) 100%)",
          }}
        >
          <div className="relative overflow-hidden rounded-[6px] bg-[#2a2c32]">
            <div className="h-[3.5px] w-full bg-[#e10600]" />

            <div className="flex items-center justify-between bg-[#1b1b1e] px-2.5 py-1">
              <span className="font-mono-note text-[11px] font-medium tracking-[0.04em] text-[#f2f2f2]">
                Ferrari
              </span>

              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  playSound("radio");
                  openModal("f1");
                }}
                aria-label="Formula 1 starting lights"
                className="pressable flex items-center gap-[3px] rounded-full px-1 py-0.5 opacity-65"
              >
                {[0, 1, 2, 3, 4].map((dot) => (
                  <span key={dot} className="h-1 w-1 rounded-full bg-[#e10600]" />
                ))}
              </button>
            </div>

            <button
              type="button"
              onClick={handleRadioClick}
              aria-label="Play Vettel's team radio"
              aria-expanded={onAir}
              className="block w-full cursor-pointer text-left"
            >
              <div
                className="flex h-[38px] items-center justify-center gap-[3px] px-2.5"
                style={{
                  background: "linear-gradient(180deg, #4b4e57 0%, #3b3e47 100%)",
                }}
              >
                {WAVE_BASE.map((h, i) => (
                  <span
                    key={i}
                    ref={(el) => {
                      barRefs.current[i] = el;
                    }}
                    className="block h-[24px] w-[2.5px] rounded-full bg-[#e10600] shadow-[0_0_6px_rgba(225,6,0,0.45)]"
                    style={{
                      transform: `scaleY(${h})`,
                      transformOrigin: "center",
                    }}
                  />
                ))}
              </div>

              <div className="flex items-center gap-1.5 bg-[#1b1b1e] px-2.5 py-1.5">
                <span className="h-[11px] w-[2.5px] rounded-[1px] bg-[#e10600]" />
                <span className="font-sans text-[11px] font-bold tracking-[0.09em] text-white">
                  VETTEL
                </span>
              </div>

              <div
                className="px-2.5 py-2"
                style={{
                  background: "linear-gradient(180deg, #454851 0%, #393c44 100%)",
                }}
              >
                <p className="font-mono-note text-[9.5px] leading-snug text-[#f5f5f5]">
                  &ldquo;Grazie ragazzi... Forza Ferrari!&rdquo;
                </p>
              </div>
            </button>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-25"
              style={{
                background:
                  "linear-gradient(125deg, transparent 22%, rgba(255,255,255,0.28) 46%, rgba(190,235,255,0.22) 56%, transparent 78%)",
              }}
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
