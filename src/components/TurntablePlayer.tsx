"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ListMusic, Pause, Play } from "lucide-react";
import { ROCK_TRACKS } from "@/data/profile";
import { useApp } from "./AppShell";

function formatTime(sec: number) {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/**
 * Compact HORIZONTAL dark-anodized brushed-aluminum Dieter Rams turntable (268 × 110px):
 * Frees vertical space on the Hero Blueprint desk so nothing overlaps the hanging Narcissus.
 * Left: perfectly centered recessed grooved vinyl + articulating S-curved metallic tonearm.
 * Right: live readout, track title/artist, hairline progress, and play/playlist controls.
 */
/** Tonearm angles in degrees: parked beside the record, first groove, last groove */
const ARM = { rest: 0, start: 11, end: 26 };
/** How long the arm stays parked while the record is changed */
const CUE_MS = 420;

/**
 * The arm's angle, worked out from what is playing right now and nothing else. There is
 * no animation state to fall out of step: pausing parks the arm, resuming puts it back
 * where the song was, and a new song parks it before it drops onto the first groove.
 * Skipping quickly keeps it parked until the choice settles.
 */
function useArmAngle(trackIndex: number, isPlaying: boolean, progress: number, still: boolean) {
  const [cuedTrack, setCuedTrack] = useState(trackIndex);

  useEffect(() => {
    if (cuedTrack === trackIndex) return;
    const id = window.setTimeout(() => setCuedTrack(trackIndex), CUE_MS);
    return () => window.clearTimeout(id);
  }, [cuedTrack, trackIndex]);

  const changing = cuedTrack !== trackIndex && !still;
  if (!isPlaying || changing) return ARM.rest;
  return ARM.start + (ARM.end - ARM.start) * progress;
}

/** Marks the song that is playing */
function EqBars() {
  return (
    <span aria-hidden="true" className="flex h-3 items-end gap-[2px]">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="eq-bar h-full w-[2.5px] origin-bottom rounded-[1px] bg-[var(--spotify)]"
          style={{ animationDelay: `${i * -0.32}s` }}
        />
      ))}
    </span>
  );
}

export function TurntablePlayer({ className = "" }: { className?: string }) {
  const { trackIndex, isPlaying, togglePlay, selectTrack, elapsedSec, previewSec, playSound } = useApp();
  const [playlistOpen, setPlaylistOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const uid = useId().replace(/:/g, "");
  const reduceMotion = !!useReducedMotion();

  const track = ROCK_TRACKS[trackIndex] ?? ROCK_TRACKS[0];
  const progress = Math.min(1, Math.max(0, elapsedSec / previewSec));
  const armAngle = useArmAngle(trackIndex, isPlaying, progress, reduceMotion);

  useEffect(() => {
    if (!playlistOpen) return;
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setPlaylistOpen(false);
      }
    };
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, [playlistOpen]);

  const handleToggle = () => {
    playSound("click");
    togglePlay();
  };

  const handleSelect = (idx: number) => {
    playSound("click");
    if (idx === trackIndex) {
      togglePlay();
    } else {
      selectTrack(idx);
    }
  };

  return (
    <div ref={rootRef} className={`relative select-none ${className}`}>
      <div
        className="relative flex h-[112px] w-[268px] items-center gap-3 overflow-hidden rounded-[16px] p-2.5"
        style={{
          background: "linear-gradient(155deg, #242320 0%, #151412 100%)",
          boxShadow:
            "inset 0 1px 0 rgba(255,255,255,0.14), inset 0 -1px 0 rgba(0,0,0,0.65), 0 22px 44px -16px rgba(2,10,28,0.85)",
          border: "1px solid rgba(240,236,228,0.12)",
        }}
      >
        {/* LEFT: Compact Platter Well + Grooved Vinyl + S-Curved Tonearm */}
        <div className="relative flex h-[92px] w-[104px] shrink-0 items-center justify-start">
          <button
            type="button"
            onClick={handleToggle}
            aria-label={isPlaying ? "Stop record" : "Spin record"}
            className="pressable relative flex h-[88px] w-[88px] shrink-0 items-center justify-center rounded-full p-1"
            style={{
              background: "radial-gradient(circle at 40% 35%, #11100f 0%, #090808 100%)",
              boxShadow: "inset 0 3px 8px rgba(0,0,0,0.88), 0 1px 0 rgba(255,255,255,0.08)",
            }}
          >
            <div
              className="vinyl-spin relative flex h-full w-full items-center justify-center rounded-full"
              style={{
                animationPlayState: isPlaying ? "running" : "paused",
                backgroundImage:
                  "repeating-radial-gradient(circle at center, #141312 0px, #141312 1.8px, #24221f 2.4px, #141312 3.2px)",
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full"
                style={{
                  background:
                    "conic-gradient(from 40deg, transparent 0deg, rgba(255,255,255,0.09) 32deg, transparent 78deg, transparent 180deg, rgba(255,255,255,0.07) 216deg, transparent 262deg)",
                }}
              />
              <div className="relative flex h-[46%] w-[46%] items-center justify-center overflow-hidden rounded-full border border-black/40">
                <img
                  src={track.cover}
                  alt=""
                  draggable={false}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <span className="relative h-1.5 w-1.5 rounded-full bg-[#e6e2d9] ring-1 ring-black/40" />
              </div>
            </div>
          </button>

          <svg
            viewBox="0 0 104 92"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={`${uid}-metal`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f5f3ee" />
                <stop offset="50%" stopColor="#b5b0a6" />
                <stop offset="100%" stopColor="#6c6860" />
              </linearGradient>
            </defs>
            <circle cx="95" cy="18" r="7.5" fill="#1c1b19" stroke="rgba(255,255,255,0.16)" strokeWidth="0.8" />
            <circle cx="95" cy="18" r="4.5" fill="#2d2b28" stroke="rgba(255,255,255,0.22)" strokeWidth="0.7" />

            {/* A plain <g>: motion measures an SVG transform-origin from the arm's own box,
                which moved the pivot away from its base */}
            <g
              data-tonearm
              style={{
                transform: `rotate(${armAngle.toFixed(2)}deg)`,
                transformBox: "view-box",
                transformOrigin: "95px 18px",
                transition: reduceMotion ? "none" : "transform 650ms cubic-bezier(0.3, 0.5, 0.25, 1)",
              }}
            >
              <rect x="92" y="6" width="6" height="7" rx="1.5" fill={`url(#${uid}-metal)`} />
              <path
                d="M95 13 L95 47 C95 56 93 63 87 71 L84 74"
                fill="none"
                stroke={`url(#${uid}-metal)`}
                strokeWidth="1.9"
                strokeLinecap="round"
              />
              <g transform="translate(84 74) rotate(32)">
                <rect x="-2.4" y="0" width="4.8" height="8" rx="1.2" fill="#141312" stroke="rgba(255,255,255,0.3)" strokeWidth="0.6" />
              </g>
              <circle cx="95" cy="18" r="2.4" fill={`url(#${uid}-metal)`} />
            </g>
          </svg>
        </div>

        {/* RIGHT: Track Readout, Progress, and Controls */}
        <div className="flex min-w-0 flex-1 flex-col justify-between self-stretch py-0.5 pr-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{
                  backgroundColor: isPlaying ? "var(--spotify)" : "#4b4842",
                }}
              />
              <span className="font-mono-note tabular text-[9px] whitespace-nowrap text-[#9d978c]">
                {formatTime(elapsedSec)} / {formatTime(previewSec)}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  playSound("flip");
                  setPlaylistOpen((o) => !o);
                }}
                aria-label="Open track list"
                aria-expanded={playlistOpen}
                className="pressable inline-flex h-6 w-6 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-[#a7a196]"
              >
                <ListMusic className="h-2.5 w-2.5" />
              </button>
              <button
                type="button"
                onClick={handleToggle}
                aria-label={isPlaying ? "Pause vinyl" : "Play vinyl"}
                className="pressable inline-flex h-6 w-6 items-center justify-center rounded-full border border-white/18 bg-[#2c2a26] text-[#f0ece4]"
              >
                {isPlaying ? (
                  <Pause className="h-2.5 w-2.5 fill-current" />
                ) : (
                  <Play className="h-2.5 w-2.5 translate-x-[0.5px] fill-current" />
                )}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playSound("flip");
              setPlaylistOpen((o) => !o);
            }}
            className="pressable block w-full text-left"
          >
            <span className="block truncate text-[12px] font-medium leading-tight text-[#f0ece4]">
              {track.title}
            </span>
            <span className="mt-0.5 block truncate font-mono-note text-[9.5px] text-[#8d877d]">
              {track.artist}
            </span>
          </button>

          <div className="h-[1.5px] w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full origin-left transition-transform duration-300 ease-linear"
              style={{
                transform: `scaleX(${progress.toFixed(4)})`,
                backgroundColor: isPlaying ? "var(--spotify)" : "#b3b3b3",
              }}
            />
          </div>
        </div>
      </div>

      {/* Tracklist Drawer */}
      <AnimatePresence>
        {playlistOpen && (
          <motion.div
            initial={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, transform: "translateY(6px) scale(0.96)" }
            }
            animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
            exit={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, transform: "translateY(6px) scale(0.96)" }
            }
            transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
            className="absolute right-0 bottom-[calc(100%+10px)] z-40 flex max-h-[min(440px,56svh)] lg:max-h-[min(440px,49svh)] w-[288px] flex-col overflow-hidden rounded-[14px] bg-[#121212] shadow-[0_24px_54px_rgba(2,10,28,0.88)] ring-1 ring-white/10"
          >
            <div className="flex items-center gap-3 bg-gradient-to-b from-[#2a2a2a] to-[#121212] p-3">
              <a
                href={track.appleMusicUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`${track.title} on Apple Music`}
                className="pressable shrink-0"
              >
                <img
                  src={track.cover}
                  alt={`${track.album} album cover`}
                  className="h-14 w-14 rounded-[4px] object-cover shadow-[0_6px_16px_rgba(0,0,0,0.5)]"
                />
              </a>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] leading-tight font-bold tracking-[-0.01em] text-white">
                  One More, Then Sleep
                </p>
                <p className="mt-1 text-[11.5px] text-[#b3b3b3]">{ROCK_TRACKS.length} songs</p>
              </div>
              <button
                type="button"
                onClick={handleToggle}
                aria-label={isPlaying ? "Pause" : "Play"}
                className="pressable inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--spotify)] text-black"
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4 fill-current" />
                ) : (
                  <Play className="h-4 w-4 translate-x-[1px] fill-current" />
                )}
              </button>
            </div>

            <ul className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-1.5 pb-1.5">
              {ROCK_TRACKS.map((item, idx) => {
                const active = idx === trackIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(idx)}
                      aria-current={active ? "true" : undefined}
                      className="pressable flex w-full items-center gap-3 rounded-[6px] px-1.5 py-1.5 text-left hover:bg-white/[0.08]"
                    >
                      <img
                        src={item.cover}
                        alt=""
                        loading="lazy"
                        className="h-10 w-10 shrink-0 rounded-[3px] bg-[#282828] object-cover"
                      />
                      <span className="min-w-0 flex-1">
                        <span
                          className={`block truncate text-[13px] font-medium ${
                            active ? "text-[var(--spotify)]" : "text-white"
                          }`}
                        >
                          {item.title}
                        </span>
                        <span className="block truncate text-[11.5px] text-[#b3b3b3]">
                          {item.artist}
                        </span>
                      </span>
                      {active && isPlaying ? (
                        <EqBars />
                      ) : (
                        <span className="tabular shrink-0 text-[11.5px] text-[#b3b3b3]">
                          {formatTime(item.durationSec)}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
