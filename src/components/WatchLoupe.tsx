"use client";

import React, { useEffect, useRef } from "react";

/**
 * A watchmaker's eye loupe seen straight on: thick black eye cup, stepped bore, lens.
 * It rests beside the watch and already shows what is under it. Pick it up and it
 * comes closer, with the live drawing enlarged in the lens; let go and it slides back.
 *
 * Everything is written straight to the DOM, so React does not render during a drag.
 * It must sit in a box exactly as large as the watch, on top of it.
 */

type Vec = { x: number; y: number };

/** Mouth centre at rest and mouth radius, as fractions of the watch width */
const REST = { x: 1.12, y: 1.02 };
const REST_RADIUS = 0.225;
const WATCH_RATIO = 670 / 520;
const VIEW_W = 520;

/** Everything below is in mouth radii */
const LENS_R = 0.7;
const BORE = [0.875, 0.835, 0.795, 0.75];

/** Width of the drawing visible in the lens, in watch units */
const SPAN_REST = 150;
const SPAN_LIFTED = 92;

const disc = (r: number): React.CSSProperties => ({
  width: `${r * 2}em`,
  height: `${r * 2}em`,
  left: `${1 - r}em`,
  top: `${1 - r}em`,
});
export function WatchLoupe({
  children,
  svgRef,
  tilt,
}: {
  /** A second copy of the watch drawing */
  children: React.ReactNode;
  /** That copy's <svg>; its viewBox is moved to whatever is under the lens */
  svgRef: React.RefObject<SVGSVGElement | null>;
  /** Rotation of the watch on the page, in degrees */
  tilt: number;
}) {
  const rootRef = useRef<HTMLButtonElement | null>(null);
  const shadowRef = useRef<HTMLSpanElement | null>(null);
  const gridRef = useRef<HTMLSpanElement | null>(null);
  const frameRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const box = root?.parentElement;
    const shadow = shadowRef.current;
    if (!root || !box || !shadow) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const angle = (-tilt * Math.PI) / 180;

    // offset from the resting place, and how far it is lifted (0..1)
    const pos: Vec = { x: 0, y: 0 };
    const vel: Vec = { x: 0, y: 0 };
    let lift = 0;
    let mode: "rest" | "drag" | "keys" = "rest";
    let pointer: Vec = { x: 0, y: 0 };
    let grab: Vec = { x: 0, y: 0 };
    let held: Vec = { x: 0, y: 0 };
    let keyTarget: Vec = { x: 0, y: 0 };
    let raf = 0;
    let last = 0;
    let width = 1;
    let restR = 1;
    let liftedR = 1;
    let paintedLift = -1;

    const measure = () => {
      width = box.offsetWidth || 1;
      restR = REST_RADIUS * width;
      liftedR = width > 150 ? 90 : 74;
      paintedLift = -1;
    };

    const draw = () => {
      const R = restR + (liftedR - restR) * lift;
      root.style.transform = `translate3d(${pos.x.toFixed(2)}px, ${pos.y.toFixed(2)}px, 0)`;

      if (lift !== paintedLift) {
        paintedLift = lift;
        root.style.fontSize = `${R.toFixed(2)}px`;
        // short and tight on the sheet, long and soft once it is in the air
        shadow.style.transform = `translate(${(0.08 + lift * 0.2).toFixed(3)}em, ${(0.12 + lift * 0.3).toFixed(3)}em)`;
        shadow.style.filter = `blur(${(R * (0.07 + lift * 0.1)).toFixed(1)}px)`;
        shadow.style.opacity = (0.8 - lift * 0.25).toFixed(3);
      }

      // what lies under the lens, turned into the drawing's own axes
      const cx = REST.x * width + pos.x;
      const cy = REST.y * width + pos.y;
      const dx = cx - width / 2;
      const dy = cy - (width * WATCH_RATIO) / 2;
      const unit = VIEW_W / width;
      const ux = (dx * Math.cos(angle) - dy * Math.sin(angle)) * unit;
      const uy = (dx * Math.sin(angle) + dy * Math.cos(angle)) * unit;
      const span = SPAN_REST + (SPAN_LIFTED - SPAN_REST) * lift;
      const lens = LENS_R * 2 * R;
      const zoom = (lens / span) * unit;
      svgRef.current?.setAttribute(
        "viewBox",
        `${(ux - span / 2).toFixed(2)} ${(uy - span / 2).toFixed(2)} ${span.toFixed(2)} ${span.toFixed(2)}`
      );

      // the sheet behind the watch: page grid and the dashed frame
      if (gridRef.current) {
        const r = box.getBoundingClientRect();
        const pageX = r.left + window.scrollX + cx;
        const pageY = r.top + window.scrollY + cy;
        const at = `${(lens / 2 - pageX * zoom).toFixed(1)}px ${(lens / 2 - pageY * zoom).toFixed(1)}px`;
        const minor = `${20 * zoom}px ${20 * zoom}px`;
        const major = `${100 * zoom}px ${100 * zoom}px`;
        gridRef.current.style.backgroundSize = `${minor}, ${minor}, ${major}, ${major}`;
        gridRef.current.style.backgroundPosition = `${at}, ${at}, ${at}, ${at}`;
      }
      const frame = box.parentElement;
      if (frameRef.current && frame) {
        const s = frameRef.current.style;
        s.width = `${frame.offsetWidth}px`;
        s.height = `${frame.offsetHeight}px`;
        const fx = cx + box.offsetLeft + frame.clientLeft;
        const fy = cy + box.offsetTop + frame.clientTop;
        s.transform = `translate(${(lens / 2 - fx * zoom).toFixed(1)}px, ${(lens / 2 - fy * zoom).toFixed(1)}px) scale(${zoom.toFixed(3)})`;
      }
    };

    const step = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      const up = mode === "rest" ? 0 : 1;
      const instant = reduced.matches;

      lift += instant ? up - lift : (up - lift) * (1 - Math.exp(-dt * (up ? 11 : 8)));
      if (Math.abs(up - lift) < 0.002) lift = up;

      if (mode === "drag") {
        // the grip slides from where it was grabbed to where it is held once upright
        pos.x = pointer.x - (grab.x + (held.x - grab.x) * lift);
        pos.y = pointer.y - (grab.y + (held.y - grab.y) * lift);
      } else {
        const goal = mode === "keys" ? keyTarget : { x: 0, y: 0 };
        for (const k of ["x", "y"] as const) {
          if (instant) {
            pos[k] = goal[k];
            vel[k] = 0;
          } else {
            vel[k] += ((goal[k] - pos[k]) * 170 - vel[k] * 21) * dt;
            pos[k] += vel[k] * dt;
          }
        }
        const still =
          lift === up &&
          Math.abs(goal.x - pos.x) + Math.abs(goal.y - pos.y) < 0.15 &&
          Math.abs(vel.x) + Math.abs(vel.y) < 2;
        if (still) {
          pos.x = goal.x;
          pos.y = goal.y;
          vel.x = vel.y = 0;
          draw();
          raf = 0;
          return;
        }
      }

      draw();
      raf = requestAnimationFrame(step);
    };

    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(step);
    };

    /** Pointer position measured from the mouth centre at rest */
    const toLocal = (e: PointerEvent): Vec => {
      const r = box.getBoundingClientRect();
      return {
        x: e.clientX - r.left - REST.x * width,
        y: e.clientY - r.top - REST.y * width,
      };
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      root.setPointerCapture(e.pointerId);
      pointer = toLocal(e);
      grab = { x: pointer.x - pos.x, y: pointer.y - pos.y };
      if (e.pointerType === "touch") {
        // hold it by its lower edge, so the finger does not hide the lens
        held = { x: 0, y: liftedR * 1.05 };
      } else {
        const reach = Math.min(1, (liftedR * 0.8) / (Math.hypot(grab.x, grab.y) || 1));
        held = { x: grab.x * reach, y: grab.y * reach };
      }
      if (lift > 0) {
        // caught while settling: start from the current grip without a jump
        const rest = 1 - Math.min(0.98, lift);
        grab = { x: (grab.x - held.x * (1 - rest)) / rest, y: (grab.y - held.y * (1 - rest)) / rest };
      }
      vel.x = vel.y = 0;
      mode = "drag";
      root.dataset.held = "true";
      wake();
    };
    const onMove = (e: PointerEvent) => {
      if (mode !== "drag") return;
      pointer = toLocal(e);
      wake();
    };
    const putDown = () => {
      if (mode === "rest") return;
      mode = "rest";
      delete root.dataset.held;
      wake();
    };
    const onUp = () => {
      if (mode === "drag") putDown();
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return putDown();
      const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[
        e.key
      ];
      if (!dir || mode === "drag") return;
      e.preventDefault();
      if (mode === "rest") {
        mode = "keys";
        keyTarget = { ...pos };
      }
      const by = width * (e.shiftKey ? 0.12 : 0.04);
      const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
      keyTarget = {
        x: clamp(keyTarget.x + dir[0] * by, -REST.x * width, width * 0.2),
        y: clamp(keyTarget.y + dir[1] * by, -REST.y * width, width * 0.2),
      };
      wake();
    };

    const ro = new ResizeObserver(() => {
      if (box.offsetWidth === width) return;
      measure();
      draw();
    });
    measure();
    draw();
    root.style.visibility = "visible";
    ro.observe(box);

    root.addEventListener("pointerdown", onDown);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerup", onUp);
    root.addEventListener("pointercancel", onUp);
    root.addEventListener("lostpointercapture", onUp);
    root.addEventListener("keydown", onKey);
    root.addEventListener("blur", putDown);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerup", onUp);
      root.removeEventListener("pointercancel", onUp);
      root.removeEventListener("lostpointercapture", onUp);
      root.removeEventListener("keydown", onKey);
      root.removeEventListener("blur", putDown);
    };
  }, [svgRef, tilt]);

  return (
    <button
      ref={rootRef}
      type="button"
      aria-label="Watchmaker's loupe. Drag it over the watch to look closer, or move it with the arrow keys."
      className="invisible pointer-events-none absolute z-30 block rounded-full select-none focus-visible:outline-offset-[8px] [&[data-held]_[data-grip]]:cursor-grabbing"
      style={{
        width: "2em",
        height: "2em",
        margin: "-1em 0 0 -1em",
        left: `${REST.x * 100}%`,
        top: `${(REST.y / WATCH_RATIO) * 100}%`,
        touchAction: "none",
        willChange: "transform",
      }}
    >
      <span
        ref={shadowRef}
        aria-hidden="true"
        className="absolute inset-0 block rounded-full bg-[#01050f]"
      />

      <span
        data-grip
        aria-hidden="true"
        className="pointer-events-auto absolute inset-0 block cursor-grab rounded-full"
        style={{
          touchAction: "none",
          // satin lip of the eye cup
          background:
            "conic-gradient(from -45deg, #85888e 0deg, #4b4d52 24deg, #26272a 64deg, #17181a 120deg, #2b2c30 172deg, #3a3c41 188deg, #1a1b1d 226deg, #1f2023 290deg, #55575c 336deg, #85888e 360deg)",
          boxShadow: "inset 0 0 0.03em 0.012em rgba(0,0,0,0.9)",
        }}
      >
        <svg viewBox="-100 -100 200 200" className="absolute inset-0 h-full w-full">
          <path id="loupe-mark" d="M-93.2 0 A93.2 93.2 0 0 0 93.2 0" fill="none" />
          <text fill="#e9e6dc" fillOpacity="0.62" fontSize="7" fontWeight="600" letterSpacing="0.6">
            <textPath href="#loupe-mark" startOffset="50%" textAnchor="middle">
              10×
            </textPath>
          </text>
        </svg>

        {/* The bore, cut away at the mouth */}
        <span className="absolute block overflow-hidden rounded-full bg-[#050506]" style={disc(0.89)}>
          <span className="absolute block" style={{ left: "-0.11em", top: "-0.11em", width: "2em", height: "2em" }}>
            {BORE.map((r, i) => (
              <span
                key={r}
                className="absolute block rounded-full"
                style={{
                  ...disc(r),
                  // inner walls catch the light on the far side
                  background: `conic-gradient(from 135deg, rgb(${74 - i * 11},${76 - i * 11},${82 - i * 11}) 0deg, #1b1c1f 46deg, #08080a 110deg, #030304 180deg, #08080a 250deg, #1b1c1f 314deg, rgb(${74 - i * 11},${76 - i * 11},${82 - i * 11}) 360deg)`,
                  boxShadow: "inset 0 0 0.05em 0.02em #000",
                }}
              />
            ))}

            {/* Lens */}
            <span
              className="absolute block overflow-hidden rounded-full bg-[#0b2659]"
              style={disc(LENS_R)}
            >
              <span
                ref={gridRef}
                className="absolute inset-0 block"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, var(--bp-grid-minor) 1.5px, transparent 1.5px), linear-gradient(to bottom, var(--bp-grid-minor) 1.5px, transparent 1.5px), linear-gradient(to right, var(--bp-grid-major) 2px, transparent 2px), linear-gradient(to bottom, var(--bp-grid-major) 2px, transparent 2px)",
                }}
              />
              <span
                ref={frameRef}
                className="absolute top-0 left-0 block origin-top-left border border-dashed border-[#8ecaff]/35"
              />
              <span className="absolute inset-0 block" style={{ transform: `rotate(${tilt}deg)` }}>
                {children}
              </span>
              {/* A thick lens darkens and splits colour at its edge */}
              <span
                className="absolute inset-0 block rounded-full"
                style={{
                  background:
                    "radial-gradient(closest-side, transparent 70%, rgba(3,10,30,0.22) 84%, rgba(150,195,255,0.16) 91%, rgba(2,6,18,0.72) 98%, #020308 100%)",
                  boxShadow:
                    "inset 1.5px 1.5px 1px rgba(255,190,140,0.2), inset -1.5px -1.5px 1px rgba(120,200,255,0.28)",
                }}
              />
              {/* Coated-glass reflection and its bounce */}
              <span
                className="absolute top-[4%] left-[8%] block h-[36%] w-[54%] rounded-[50%]"
                style={{
                  transform: "rotate(-40deg)",
                  background:
                    "linear-gradient(180deg, rgba(226,222,255,0.4) 0%, rgba(190,200,255,0.1) 40%, transparent 66%)",
                }}
              />
              <span
                className="absolute inset-[4%] block rounded-full"
                style={{
                  background:
                    "conic-gradient(from 108deg, transparent 0deg, rgba(200,225,255,0.5) 26deg, transparent 56deg)",
                  WebkitMask: "radial-gradient(closest-side, transparent 93%, #000 95%)",
                  mask: "radial-gradient(closest-side, transparent 93%, #000 95%)",
                }}
              />
            </span>
          </span>
        </span>
      </span>
    </button>
  );
}
