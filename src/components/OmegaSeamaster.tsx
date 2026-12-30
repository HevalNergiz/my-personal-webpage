"use client";

import React, { useCallback, useEffect, useId, useRef } from "react";
import { WATCH_CALIBRES } from "@/data/profile";
import { useApp } from "./AppShell";
import { WatchLoupe } from "./WatchLoupe";

/** How the watch lies on the desk, in degrees */
const TILT = -6;

const BATON_HOURS = [1, 2, 4, 5, 7, 8, 10, 11] as const;

const MINUTE_DOTS = Array.from({ length: 60 }, (_, i) => {
  const rad = ((i * 6 - 90) * Math.PI) / 180;
  const r = 132;
  return {
    cx: Number((Math.cos(rad) * r).toFixed(2)),
    cy: Number((Math.sin(rad) * r).toFixed(2)),
    isFive: i % 5 === 0,
  };
});

// Authentic official Omega Ω + OMEGA paths extracted from public/logos/omega.svg (viewBox 0 0 254 135)
const OFFICIAL_OMEGA_SYMBOL =
  "M 98.46 14.49 C 111.05 2.48 132.63 1.93 146.13 12.76 C 153.33 18.41 157.26 27.90 156.04 36.99 C 154.93 46.55 148.80 54.95 140.98 60.29 C 144.97 60.45 148.96 60.43 152.96 60.35 C 154.53 58.39 155.44 54.75 158.71 55.50 C 157.01 58.78 155.31 62.07 153.52 65.30 C 145.44 65.16 137.35 65.51 129.28 65.10 C 134.38 60.56 139.56 55.90 142.81 49.78 C 148.65 39.29 148.72 24.83 140.39 15.61 C 132.46 6.41 116.86 5.64 107.99 13.88 C 102.28 18.83 99.42 26.56 99.58 34.02 C 99.60 42.32 103.09 50.38 108.50 56.58 C 111.09 59.71 114.33 62.20 117.16 65.10 C 109.09 65.47 101.02 65.24 92.95 65.23 C 91.28 61.96 89.50 58.74 87.85 55.45 C 91.22 54.59 92.00 58.50 93.72 60.40 C 97.65 60.36 101.58 60.38 105.51 60.38 C 99.25 55.86 93.90 49.65 91.65 42.15 C 88.52 32.63 91.09 21.39 98.46 14.49 Z";

const OFFICIAL_OMEGA_WORDMARK = [
  "M 2.92 92.05 C 8.19 81.41 21.72 75.85 32.92 79.93 C 45.06 83.61 52.45 97.41 49.32 109.62 C 46.73 120.88 35.56 129.53 23.94 128.69 C 11.37 128.51 0.54 117.41 0.00 104.96 L 0.00 102.58 C 0.34 98.94 1.16 95.28 2.92 92.05 M 19.32 86.57 C 8.34 89.87 3.74 104.50 10.23 113.76 C 15.45 122.32 28.33 124.29 36.00 117.93 C 43.83 112.04 44.95 99.62 38.78 92.14 C 34.30 86.45 26.13 84.18 19.32 86.57 Z",
  "M 51.59 127.55 C 57.17 111.38 61.51 94.78 67.33 78.70 C 72.06 89.49 76.76 100.30 81.18 111.21 C 85.97 100.25 90.80 89.30 95.24 78.19 C 100.68 94.60 105.67 111.15 110.87 127.64 C 108.38 127.66 105.88 127.67 103.38 127.68 C 100.21 118.03 97.49 108.24 94.23 98.62 C 90.10 108.87 85.66 119.01 81.21 129.12 C 76.97 118.95 72.65 108.80 68.17 98.74 C 65.28 108.39 62.18 117.98 59.28 127.63 C 56.71 127.70 54.15 127.68 51.59 127.55 Z",
  "M 116.88 79.63 C 126.65 79.66 136.41 79.64 146.17 79.64 C 146.14 81.97 146.16 84.31 146.18 86.64 C 138.87 86.71 131.56 86.67 124.25 86.66 C 124.23 91.16 124.22 95.66 124.28 100.16 C 131.36 100.15 138.45 100.12 145.53 100.18 C 145.52 102.52 145.49 104.87 145.49 107.21 C 138.40 107.13 131.32 107.18 124.24 107.17 C 124.22 111.66 124.26 116.15 124.23 120.64 C 131.54 120.63 138.85 120.58 146.16 120.67 C 146.14 122.99 146.16 125.31 146.18 127.64 C 136.42 127.70 126.65 127.71 116.88 127.62 C 116.91 111.63 116.91 95.63 116.88 79.63 Z",
  "M 171.91 79.46 C 181.82 76.56 192.76 81.02 198.82 89.15 C 196.85 90.57 194.90 91.99 192.94 93.41 C 188.48 86.69 179.27 83.77 171.79 86.85 C 163.24 89.97 158.45 100.21 161.21 108.83 C 163.22 116.58 171.04 122.27 179.05 121.65 C 186.58 121.57 193.35 116.00 195.50 108.89 C 189.88 108.85 184.27 108.92 178.65 108.84 C 178.65 106.51 178.67 104.17 178.66 101.84 C 186.87 101.85 195.08 101.87 203.30 101.83 C 203.55 109.12 201.02 116.60 195.61 121.63 C 189.26 128.12 179.20 130.35 170.61 127.58 C 160.22 124.34 152.78 113.78 153.27 102.90 C 153.46 92.10 161.42 82.06 171.91 79.46 Z",
  "M 228.22 76.88 C 236.99 93.63 245.28 110.64 254.00 127.42 L 254.00 127.67 C 251.29 127.67 248.59 127.66 245.89 127.62 C 244.26 124.34 242.59 121.07 241.00 117.78 C 232.55 117.79 224.11 117.80 215.67 117.77 C 213.96 121.04 212.32 124.34 210.68 127.65 C 207.93 127.67 205.18 127.67 202.43 127.67 C 211.16 110.81 219.66 93.83 228.22 76.88 M 219.15 110.68 C 225.23 110.92 231.32 110.76 237.41 110.79 C 234.37 104.82 231.42 98.80 228.24 92.90 C 225.20 98.82 222.28 104.81 219.15 110.68 Z",
];

function getGermanyParts(now: Date) {
  const fmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Berlin",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  const parts = fmt.formatToParts(now);
  return {
    h: Number(parts.find((p) => p.type === "hour")?.value ?? 10),
    m: Number(parts.find((p) => p.type === "minute")?.value ?? 10),
    s: Number(parts.find((p) => p.type === "second")?.value ?? 0),
    ms: now.getMilliseconds(),
  };
}

interface PlateRefs {
  hrKo: SVGGElement | null;
  minKo: SVGGElement | null;
  hr: SVGGElement | null;
  min: SVGGElement | null;
  sec: SVGGElement | null;
  crown: SVGGElement | null;
}

const BP_BG = "#0b2659";
const BP_LINE = "#eef4ff";

function SeamasterBlueprintSVG({
  prefix,
  refs,
  svgRef,
}: {
  prefix: string;
  refs: React.MutableRefObject<PlateRefs>;
  svgRef?: React.Ref<SVGSVGElement>;
}) {
  return (
    <svg ref={svgRef} viewBox="-260 -335 520 670" className="h-full w-full select-none" aria-hidden="true">
      <defs>
        <pattern id={`${prefix}-brush`} width="4" height="22" patternUnits="userSpaceOnUse">
          <line x1="1" y1="0" x2="1" y2="22" stroke={BP_LINE} strokeOpacity="0.18" strokeWidth="0.4" />
          <line x1="3" y1="0" x2="3" y2="22" stroke={BP_LINE} strokeOpacity="0.08" strokeWidth="0.3" />
        </pattern>

        <pattern
          id={`${prefix}-hatch`}
          width="4.2"
          height="4.2"
          patternTransform="rotate(45)"
          patternUnits="userSpaceOnUse"
        >
          <line x1="0" y1="0" x2="0" y2="4.2" stroke={BP_LINE} strokeOpacity="0.32" strokeWidth="0.52" />
        </pattern>

        <pattern
          id={`${prefix}-hatch-dense`}
          width="2.5"
          height="2.5"
          patternTransform="rotate(45)"
          patternUnits="userSpaceOnUse"
        >
          <line x1="0" y1="0" x2="0" y2="2.5" stroke={BP_LINE} strokeOpacity="0.22" strokeWidth="0.42" />
        </pattern>

        <linearGradient id={`${prefix}-strap-grad`} x1="0" y1="-330" x2="0" y2="330" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="black" />
          <stop offset="17%" stopColor="white" />
          <stop offset="83%" stopColor="white" />
          <stop offset="100%" stopColor="black" />
        </linearGradient>
        <mask id={`${prefix}-strap-mask`}>
          <rect x="-260" y="-335" width="520" height="670" fill={`url(#${prefix}-strap-grad)`} />
        </mask>

        <linearGradient id={`${prefix}-shade-grad`} x1="-175" y1="-175" x2="175" y2="175" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="black" />
          <stop offset="48%" stopColor="#323232" />
          <stop offset="100%" stopColor="white" />
        </linearGradient>
        <mask id={`${prefix}-shade-mask`}>
          <rect x="-260" y="-335" width="520" height="670" fill={`url(#${prefix}-shade-grad)`} />
        </mask>

        <path id={`${prefix}-top-arc`} d="M-112 -46 A121 121 0 0 1 112 -46" />
        <path id={`${prefix}-bot-arc`} d="M-112 52 A121 121 0 0 0 112 52" />
      </defs>

      {/* Blueprint Construction Crosshair & Diameter Arc */}
      <g stroke={BP_LINE} strokeOpacity="0.24" strokeWidth="0.6" strokeDasharray="14 3 2 3">
        <line x1="-248" y1="0" x2="248" y2="0" />
        <line x1="0" y1="-320" x2="0" y2="320" />
        <circle cx="0" cy="0" r="188" fill="none" strokeOpacity="0.14" strokeDasharray="5 5" />
      </g>

      {/* Saddle-Stitched Leather Strap */}
      <g mask={`url(#${prefix}-strap-mask)`} fill="none">
        <path d="M-86 -170 L-82 -330 L82 -330 L86 -170" stroke={BP_LINE} strokeOpacity="0.56" strokeWidth="1.15" />
        <line x1="-73" y1="-176" x2="-70" y2="-325" stroke={BP_LINE} strokeOpacity="0.34" strokeWidth="0.78" strokeDasharray="3.2 2.8" />
        <line x1="73" y1="-176" x2="70" y2="-325" stroke={BP_LINE} strokeOpacity="0.34" strokeWidth="0.78" strokeDasharray="3.2 2.8" />
        <path d="M-72 -215 Q0 -210 72 -215" stroke={BP_LINE} strokeOpacity="0.18" strokeWidth="0.65" />
        <path d="M-71 -252 Q0 -248 71 -252" stroke={BP_LINE} strokeOpacity="0.18" strokeWidth="0.65" />

        <path d="M-86 170 L-82 330 L82 330 L86 170" stroke={BP_LINE} strokeOpacity="0.56" strokeWidth="1.15" />
        <line x1="-73" y1="176" x2="-70" y2="325" stroke={BP_LINE} strokeOpacity="0.34" strokeWidth="0.78" strokeDasharray="3.2 2.8" />
        <line x1="73" y1="176" x2="70" y2="325" stroke={BP_LINE} strokeOpacity="0.34" strokeWidth="0.78" strokeDasharray="3.2 2.8" />
        <path d="M-72 215 Q0 210 72 215" stroke={BP_LINE} strokeOpacity="0.18" strokeWidth="0.65" />
        <path d="M-71 252 Q0 248 71 252" stroke={BP_LINE} strokeOpacity="0.18" strokeWidth="0.65" />
      </g>

      {/* Authentic 1950s Straight Tapered Faceted Lugs */}
      {[
        { sx: 1, sy: 1 },
        { sx: -1, sy: 1 },
        { sx: 1, sy: -1 },
        { sx: -1, sy: -1 },
      ].map((q, idx) => (
        <g key={idx} transform={`scale(${q.sx} ${q.sy})`}>
          <path
            d="M84 -152 L92 -218 L116 -218 C126 -184 142 -156 156 -126 Z"
            fill={BP_BG}
            stroke={BP_LINE}
            strokeOpacity="0.9"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path
            d="M104 -216 C113 -186 125 -162 140 -138"
            fill="none"
            stroke={BP_LINE}
            strokeOpacity="0.48"
            strokeWidth="0.75"
          />
          <path
            d="M84 -152 L92 -218 L116 -218 C126 -184 142 -156 156 -126 Z"
            fill={`url(#${prefix}-brush)`}
          />
        </g>
      ))}

      {/* Fluted Vintage 3 o'clock Winding Crown */}
      <g
        ref={(el) => {
          refs.current.crown = el;
        }}
        transform="translate(174 0)"
      >
        <rect
          x="0"
          y="-22"
          width="24"
          height="44"
          rx="4.5"
          fill={BP_BG}
          stroke={BP_LINE}
          strokeOpacity="0.9"
          strokeWidth="1.3"
        />
        <rect x="0" y="-22" width="24" height="44" rx="4.5" fill={`url(#${prefix}-hatch-dense)`} />
        {[-16, -10.5, -5.2, 0, 5.2, 10.5, 16].map((y, idx) => (
          <line
            key={idx}
            x1="4"
            y1={y}
            x2="21"
            y2={y}
            stroke={BP_LINE}
            strokeOpacity="0.78"
            strokeWidth="1"
            strokeLinecap="round"
          />
        ))}
        <line x1="24" y1="-8" x2="24" y2="8" stroke="#ebd4a2" strokeWidth="1.6" strokeLinecap="round" />
      </g>

      {/* Stepped Vintage Bezel */}
      <circle cx="0" cy="0" r="174" fill={BP_BG} stroke={BP_LINE} strokeOpacity="0.92" strokeWidth="1.55" />
      <circle cx="0" cy="0" r="174" fill={`url(#${prefix}-hatch)`} mask={`url(#${prefix}-shade-mask)`} />

      <circle cx="0" cy="0" r="159" fill={BP_BG} stroke={BP_LINE} strokeOpacity="0.88" strokeWidth="1.2" />
      <circle cx="0" cy="0" r="159" fill={`url(#${prefix}-hatch-dense)`} mask={`url(#${prefix}-shade-mask)`} />

      <circle cx="0" cy="0" r="146" fill={BP_BG} stroke={BP_LINE} strokeOpacity="0.88" strokeWidth="1.25" />
      <circle cx="0" cy="0" r="141" fill="none" stroke={BP_LINE} strokeOpacity="0.24" strokeWidth="0.6" />

      {/* 60 Perimeter Minute Dots */}
      {MINUTE_DOTS.map((dot, idx) => (
        <circle
          key={idx}
          cx={dot.cx}
          cy={dot.cy}
          r={dot.isFive ? "1.45" : "0.75"}
          fill={BP_LINE}
          fillOpacity={dot.isFive ? "0.92" : "0.55"}
        />
      ))}

      {/* Applied Faceted Baton Hour Markers */}
      {BATON_HOURS.map((hr) => (
        <g key={hr} transform={`rotate(${hr * 30})`}>
          <polygon
            points="-3.2,-124 3.2,-124 2.2,-96 -2.2,-96"
            fill={BP_BG}
            stroke={BP_LINE}
            strokeOpacity="0.92"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <line x1="0" y1="-123" x2="0" y2="-97" stroke={BP_LINE} strokeOpacity="0.55" strokeWidth="0.6" />
        </g>
      ))}

      <polygon
        points="-2.4,124 2.4,124 1.8,113 -1.8,113"
        fill={BP_BG}
        stroke={BP_LINE}
        strokeOpacity="0.85"
        strokeWidth="0.9"
      />

      {/* Mid-Century Arabic 12, 3, 9 */}
      <g
        fill={BP_LINE}
        fillOpacity="0.16"
        stroke={BP_LINE}
        strokeWidth="1.15"
        fontFamily="var(--font-sans), sans-serif"
        fontWeight="500"
        textAnchor="middle"
        dominantBaseline="central"
      >
        <text x="0" y="-108" fontSize="29" letterSpacing="-1.2">12</text>
        <text x="108" y="0" fontSize="28">3</text>
        <text x="-108" y="0" fontSize="28">9</text>
      </g>

      {/* OFFICIAL OMEGA Ω + OMEGA VECTOR LOGO */}
      <g transform="translate(-31.75 -82) scale(0.25)" fill={BP_LINE} fillOpacity="0.94">
        <path d={OFFICIAL_OMEGA_SYMBOL} fill="#ebd4a2" />
        {OFFICIAL_OMEGA_WORDMARK.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>

      <text
        x="0"
        y="-31"
        textAnchor="middle"
        fill={BP_LINE}
        fillOpacity="0.88"
        fontFamily="var(--font-serif), Georgia, serif"
        fontStyle="italic"
        fontSize="17"
        letterSpacing="0.5"
      >
        Seamaster
      </text>

      <text
        x="0"
        y="137"
        textAnchor="middle"
        fill={BP_LINE}
        fillOpacity="0.62"
        fontFamily="var(--font-mono), monospace"
        fontSize="4.6"
        letterSpacing="1.3"
      >
        SWISS MADE
      </text>

      {/* Micro-Engravings only readable through the loupe */}
      <g
        fill="#ebd4a2"
        fillOpacity="0.9"
        fontFamily="var(--font-mono), monospace"
        fontSize="6.4"
        letterSpacing="1"
      >
        <text textAnchor="middle">
          <textPath href={`#${prefix}-top-arc`} startOffset="50%">
            I LOVE YOU 3000
          </textPath>
        </text>
        {/* split so the 6 o'clock baton stands between the words */}
        <text textAnchor="end">
          <textPath href={`#${prefix}-bot-arc`} startOffset="46%">
            REMEMBER WHO
          </textPath>
        </text>
        <text textAnchor="start">
          <textPath href={`#${prefix}-bot-arc`} startOffset="54%">
            YOU ARE
          </textPath>
        </text>
      </g>

      {/* 6 o'clock Crosshair Small-Seconds Subdial */}
      <g transform="translate(0 64)">
        <circle cx="0" cy="0" r="39" fill="none" stroke={BP_LINE} strokeOpacity="0.24" strokeWidth="0.6" />
        <line x1="-38" y1="0" x2="38" y2="0" stroke={BP_LINE} strokeOpacity="0.6" strokeWidth="0.65" />
        <line x1="0" y1="-38" x2="0" y2="38" stroke={BP_LINE} strokeOpacity="0.6" strokeWidth="0.65" />
        <g
          ref={(el) => {
            refs.current.sec = el;
          }}
          transform="rotate(0)"
        >
          <line x1="0" y1="11" x2="0" y2="-34" stroke="#ff4b3e" strokeWidth="1.3" strokeLinecap="round" />
          <circle cx="0" cy="0" r="3.2" fill={BP_BG} stroke="#ebd4a2" strokeWidth="1.1" />
          <circle cx="0" cy="0" r="1.2" fill="#ff4b3e" />
        </g>
      </g>

      {/* Knockout Layer Beneath Dauphine Hands */}
      <g fill={BP_BG}>
        <g
          ref={(el) => {
            refs.current.hrKo = el;
          }}
          transform="rotate(306)"
        >
          <path d="M-5.5 14 L-6.8 -8 L0 -76 L6.8 -8 L5.5 14 Z" />
        </g>
        <g
          ref={(el) => {
            refs.current.minKo = el;
          }}
          transform="rotate(54)"
        >
          <path d="M-4.6 18 L-5.6 -10 L0 -122 L5.6 -10 L4.6 18 Z" />
        </g>
      </g>

      {/* Live Faceted Champagne-Gold Dauphine Hands */}
      <g>
        <g
          ref={(el) => {
            refs.current.hr = el;
          }}
          transform="rotate(306)"
        >
          <polygon
            points="0,-75 -6.2,-8 0,13 6.2,-8"
            fill="rgba(235,212,162,0.28)"
            stroke="#ebd4a2"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
          <line x1="0" y1="-73" x2="0" y2="11" stroke="#fff6df" strokeWidth="0.65" />
        </g>

        <g
          ref={(el) => {
            refs.current.min = el;
          }}
          transform="rotate(54)"
        >
          <polygon
            points="0,-121 -5,-10 0,16 5,-10"
            fill="rgba(235,212,162,0.28)"
            stroke="#ebd4a2"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <line x1="0" y1="-119" x2="0" y2="14" stroke="#fff6df" strokeWidth="0.6" />
        </g>

        <circle cx="0" cy="0" r="7.2" fill={BP_BG} stroke="#ebd4a2" strokeWidth="1.25" />
        <circle cx="0" cy="0" r="3.2" fill="rgba(235,212,162,0.32)" stroke="#ebd4a2" strokeWidth="0.8" />
        <circle cx="0" cy="0" r="1.3" fill={BP_BG} />
      </g>
    </svg>
  );
}

export function OmegaSeamaster({ className = "" }: { className?: string }) {
  const { calibreIndex, cycleCalibre } = useApp();
  const uid = useId().replace(/:/g, "");
  const loupeSvgRef = useRef<SVGSVGElement | null>(null);
  const baseRefs = useRef<PlateRefs>({ hrKo: null, minKo: null, hr: null, min: null, sec: null, crown: null });
  const loupeRefs = useRef<PlateRefs>({ hrKo: null, minKo: null, hr: null, min: null, sec: null, crown: null });
  const recoilRef = useRef({ active: false, start: 0 });

  const calibre = WATCH_CALIBRES[calibreIndex];

  const applyAngles = useCallback((hr: number, min: number, sec: number, crownShift: number) => {
    const setGroup = (r: PlateRefs) => {
      if (r.hrKo) r.hrKo.setAttribute("transform", `rotate(${hr.toFixed(2)})`);
      if (r.hr) r.hr.setAttribute("transform", `rotate(${hr.toFixed(2)})`);
      if (r.minKo) r.minKo.setAttribute("transform", `rotate(${min.toFixed(2)})`);
      if (r.min) r.min.setAttribute("transform", `rotate(${min.toFixed(2)})`);
      if (r.sec) r.sec.setAttribute("transform", `rotate(${sec.toFixed(2)})`);
      if (r.crown) r.crown.setAttribute("transform", `translate(${(174 + crownShift).toFixed(2)} 0)`);
    };
    setGroup(baseRefs.current);
    setGroup(loupeRefs.current);
  }, []);

  useEffect(() => {
    let rafId = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const tick = (nowMs: number) => {
      const { h, m, s, ms } = getGermanyParts(new Date());
      let secVal = s;
      if (!reduced && calibre.beatRate > 1) {
        secVal = s + Math.floor((ms / 1000) * calibre.beatRate) / calibre.beatRate;
      }

      let recoilDeg = 0;
      let crownShift = 0;
      if (recoilRef.current.active) {
        const dt = (nowMs - recoilRef.current.start) / 1000;
        if (dt > 0.55) {
          recoilRef.current.active = false;
        } else {
          const decay = Math.exp(-8.5 * dt);
          recoilDeg = 5.2 * decay * Math.cos(18 * dt);
          crownShift = 3.2 * decay;
        }
      }

      const minAngle = (m + s / 60) * 6 + recoilDeg;
      const hrAngle = ((h % 12) + m / 60) * 30 + recoilDeg / 12;
      const secAngle = secVal * 6;
      applyAngles(hrAngle, minAngle, secAngle, crownShift);

      if (!reduced) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    tick(performance.now());
    if (reduced) {
      const id = window.setInterval(() => tick(performance.now()), 1000);
      return () => window.clearInterval(id);
    }
    return () => window.cancelAnimationFrame(rafId);
  }, [calibre.beatRate, applyAngles]);

  const handleCrown = () => {
    recoilRef.current = { active: true, start: performance.now() };
    cycleCalibre();
  };

  return (
    <div className={`relative aspect-[520/670] select-none ${className}`}>
      <div className="absolute inset-0" style={{ transform: `rotate(${TILT}deg)` }}>
        <SeamasterBlueprintSVG prefix={`${uid}-base`} refs={baseRefs} />

        <button
          type="button"
          onClick={handleCrown}
          aria-label="Wind the Omega Seamaster crown"
          className="pressable absolute top-1/2 left-[81%] h-14 w-11 -translate-y-1/2 cursor-pointer rounded-full bg-transparent"
        />
      </div>

      <WatchLoupe svgRef={loupeSvgRef} tilt={TILT}>
        <SeamasterBlueprintSVG prefix={`${uid}-loupe`} refs={loupeRefs} svgRef={loupeSvgRef} />
      </WatchLoupe>
    </div>
  );
}
