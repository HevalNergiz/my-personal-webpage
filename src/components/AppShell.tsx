"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { MotionConfig } from "motion/react";
import { ROCK_TRACKS, WATCH_CALIBRES } from "@/data/profile";
import type { EssayItem } from "@/data/essays";
import { startVisit, track } from "@/lib/visit";

export type ActiveModal = null | "f1" | "essay" | "desk";

interface AppContextValue {
  trackIndex: number;
  isPlaying: boolean;
  togglePlay: () => void;
  selectTrack: (idx: number) => void;
  elapsedSec: number;
  previewSec: number;
  calibreIndex: number;
  cycleCalibre: () => void;
  activeModal: ActiveModal;
  openModal: (modal: ActiveModal) => void;
  closeModal: () => void;
  activeEssay: EssayItem | null;
  openEssay: (essay: EssayItem) => void;
  playSound: (kind: "radio" | "click" | "flip") => void;
  showToast: (text: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppShell({ children }: { children: React.ReactNode }) {
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [previewSec, setPreviewSec] = useState(30);
  const [calibreIndex, setCalibreIndex] = useState(0);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [activeEssay, setActiveEssay] = useState<EssayItem | null>(null);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadedTrackRef = useRef<number | null>(null);
  const keyBufferRef = useRef("");
  const toastTimerRef = useRef<number | null>(null);

  useEffect(startVisit, []);

  const getCtx = useCallback(() => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, []);

  const showToast = useCallback((text: string) => {
    setToast({ id: Date.now(), text });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2400);
  }, []);

  const playSound = useCallback(
    (kind: "radio" | "click" | "flip") => {
      try {
        const ctx = getCtx();
        const now = ctx.currentTime;

        if (kind === "radio") {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(1240, now);
          osc.frequency.setValueAtTime(920, now + 0.05);
          gain.gain.setValueAtTime(0.04, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.14);
        } else if (kind === "click") {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(2200, now);
          osc.frequency.exponentialRampToValueAtTime(620, now + 0.025);
          gain.gain.setValueAtTime(0.05, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.035);
        } else {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(340, now);
          osc.frequency.exponentialRampToValueAtTime(190, now + 0.06);
          gain.gain.setValueAtTime(0.025, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.075);
        }
      } catch {
        // Audio blocked
      }
    },
    [getCtx]
  );

  // Play a track's preview. Called straight from the click so browsers allow the sound.
  const playTrack = useCallback(
    (idx: number) => {
      let audio = audioRef.current;
      if (!audio) {
        const el = new Audio();
        el.addEventListener("play", () => {
          setIsPlaying(true);
          track("play", ROCK_TRACKS[loadedTrackRef.current ?? 0].title);
        });
        el.addEventListener("pause", () => setIsPlaying(false));
        el.addEventListener("timeupdate", () => setElapsedSec(el.currentTime));
        el.addEventListener("loadedmetadata", () => {
          if (Number.isFinite(el.duration)) setPreviewSec(el.duration);
        });
        el.addEventListener("ended", () => {
          playTrackRef.current(((loadedTrackRef.current ?? 0) + 1) % ROCK_TRACKS.length);
        });
        el.addEventListener("error", () => {
          loadedTrackRef.current = null;
          setIsPlaying(false);
          showToast("This preview could not be loaded");
        });
        audioRef.current = el;
        audio = el;
      }
      if (loadedTrackRef.current !== idx) {
        loadedTrackRef.current = idx;
        audio.src = ROCK_TRACKS[idx].previewUrl;
        setTrackIndex(idx);
        setElapsedSec(0);
      }
      audio.play().catch(() => {
        // Interrupted by a track change, or blocked: the pause/error events hold the state
      });
    },
    [showToast]
  );

  const playTrackRef = useRef(playTrack);
  useEffect(() => {
    playTrackRef.current = playTrack;
  }, [playTrack]);

  useEffect(() => () => audioRef.current?.pause(), []);

  const togglePlay = useCallback(() => {
    if (audioRef.current && !audioRef.current.paused) audioRef.current.pause();
    else playTrack(trackIndex);
  }, [playTrack, trackIndex]);

  const cycleCalibre = useCallback(() => {
    playSound("click");
    setCalibreIndex((prev) => {
      const next = (prev + 1) % WATCH_CALIBRES.length;
      showToast(`Omega Seamaster · ${WATCH_CALIBRES[next].label}`);
      return next;
    });
  }, [playSound, showToast]);

  const openModal = useCallback((modal: ActiveModal) => {
    setActiveModal(modal);
  }, []);

  const closeModal = useCallback(() => {
    setActiveModal(null);
  }, []);

  const openEssay = useCallback((essay: EssayItem) => {
    setActiveEssay(essay);
    setActiveModal("essay");
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
      ) {
        return;
      }
      if (activeModal) return;

      if (e.key.length === 1 && /^[a-z0-9]$/i.test(e.key)) {
        keyBufferRef.current = (keyBufferRef.current + e.key.toLowerCase()).slice(-10);
        const buf = keyBufferRef.current;

        if (buf.endsWith("f1") || buf.endsWith("ferrari")) {
          keyBufferRef.current = "";
          playSound("radio");
          setActiveModal("f1");
        } else {
          const hit = [
            ["metallica", "the-unforgiven"],
            ["am", "i-wanna-be-yours"],
            ["teoman", "ben-zargana"],
          ].find(([word]) => buf.endsWith(word));
          if (hit) {
            keyBufferRef.current = "";
            playTrack(ROCK_TRACKS.findIndex((t) => t.id === hit[1]));
          }
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeModal, playSound, playTrack]);

  return (
    <AppContext.Provider
      value={{
        trackIndex,
        isPlaying,
        togglePlay,
        selectTrack: playTrack,
        elapsedSec,
        previewSec,
        calibreIndex,
        cycleCalibre,
        activeModal,
        openModal,
        closeModal,
        activeEssay,
        openEssay,
        playSound,
        showToast,
      }}
    >
      <MotionConfig reducedMotion="user">
        {children}

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none fixed right-0 bottom-6 left-0 z-50 flex justify-center px-4"
            style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
          >
            <div
              key={toast.id}
              className="liquid-glass px-4 py-2 font-mono-note text-[11.5px] text-[#f4f7ff]"
              data-active="true"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--brass)]" />
              <span>{toast.text}</span>
            </div>
          </div>
        )}
      </MotionConfig>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppShell");
  return ctx;
}
