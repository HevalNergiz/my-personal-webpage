"use client";

import React, { useId } from "react";

interface HeilbronnMapChipProps {
  size?: "sm" | "md";
  className?: string;
}

/**
 * Horizontal rectangular Apple Maps-style chip showing Germany with a live
 * Apple Maps blue location beacon pinpointing Heilbronn (49.1427° N, 9.2109° E).
 */
export function HeilbronnMapChip({ size = "md", className = "" }: HeilbronnMapChipProps) {
  const uid = useId().replace(/:/g, "");
  const isSm = size === "sm";

  return (
    <a
      href="https://maps.apple.com/?q=Heilbronn,Germany&ll=49.1427,9.2109"
      target="_blank"
      rel="noreferrer"
      title="Heilbronn, Germany · 49.1427° N, 9.2109° E · Open in Apple Maps"
      aria-label="Heilbronn location on Apple Maps of Germany"
      className={`group relative inline-flex select-none items-center overflow-hidden rounded-[9px] border border-white/30 bg-[#eef3ec] align-middle shadow-[0_8px_22px_-6px_rgba(2,10,28,0.68),inset_0_1px_0_rgba(255,255,255,0.8)] transition-transform duration-200 hover:border-white/55 active:scale-[0.98] ${
        isSm ? "h-[36px] w-[144px]" : "h-[46px] w-[178px]"
      } ${className}`}
    >
      {/* Full-bleed Apple Maps Day-Style Germany Vector Map */}
      <svg
        viewBox="0 0 178 48"
        className="h-full w-full"
        aria-hidden="true"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          {/* Apple Maps coastal sea tint */}
          <linearGradient id={`${uid}-am-water`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#b2d7fa" />
            <stop offset="100%" stopColor="#cde5fc" />
          </linearGradient>
          {/* Subtle Apple Maps green elevation wash inside Germany */}
          <linearGradient id={`${uid}-am-de-land`} x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stopColor="#f6f8f4" />
            <stop offset="60%" stopColor="#eef4ea" />
            <stop offset="100%" stopColor="#e1eedb" />
          </linearGradient>
          {/* Frosted Apple Maps label backing fade on right half */}
          <linearGradient id={`${uid}-am-label-scrim`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#f7f9fc" stopOpacity="0" />
            <stop offset="28%" stopColor="#f7f9fc" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#f7f9fc" stopOpacity="0.97" />
          </linearGradient>
        </defs>

        {/* Sea backdrop (North Sea & Baltic Sea) */}
        <rect x="0" y="0" width="178" height="48" fill={`url(#${uid}-am-water)`} />

        {/* Surrounding European landmasses (France, Benelux, Switzerland, Austria, Czechia, Poland) */}
        <path
          d="M -4 14 L 22 14 L 30 12 L 38 14 L 46 8 L 54 11 L 68 12 L 88 10 L 178 6 L 178 48 L -4 48 Z"
          fill="#e7eaee"
        />

        {/* Denmark jutland peninsula hint at top */}
        <path
          d="M 41 0 L 49 0 L 50 6 L 43 7 Z"
          fill="#e7eaee"
          stroke="#cfd6df"
          strokeWidth="0.5"
        />

        {/* Subtle Neighbor Country Borders */}
        <path
          d="M 0 26 L 26 26 M 24 38 L 0 43 M 59 42 L 74 48 M 62 29 L 86 35 M 64 14 L 84 18"
          stroke="#cfd6df"
          strokeWidth="0.6"
          fill="none"
        />

        {/* Accurate Germany (Deutschland) Silhouette — centered cleanly on the left half */}
        <path
          d="M 42.5 5.2
             L 46.2 4.6
             L 48.0 7.4
             L 52.8 8.3
             L 57.6 8.0
             L 61.2 10.6
             L 62.6 14.4
             L 64.0 18.8
             L 65.2 22.8
             L 62.4 25.0
             L 58.6 26.8
             L 56.8 29.8
             L 61.8 34.4
             L 62.0 37.8
             L 58.8 41.2
             L 56.2 42.6
             L 52.6 42.2
             L 49.4 43.2
             L 45.2 42.2
             L 41.2 42.6
             L 38.2 41.8
             L 38.6 37.4
             L 39.2 34.2
             L 35.4 33.4
             L 33.4 29.6
             L 32.8 25.2
             L 32.0 21.0
             L 34.6 17.8
             L 36.0 13.8
             L 40.6 11.4
             L 41.8 8.2 Z"
          fill={`url(#${uid}-am-de-land)`}
          stroke="#9aa8ba"
          strokeWidth="0.85"
          strokeLinejoin="round"
        />

        {/* Rhine & Neckar river hints (Apple Maps light blue) */}
        <path
          d="M 35.6 22.5 C 37.2 27.5, 39.6 31.8, 39.4 41.5"
          stroke="#99caf8"
          strokeWidth="0.75"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M 41.2 34.6 C 43.5 34.8, 44.2 36.6, 45.2 38.6"
          stroke="#99caf8"
          strokeWidth="0.65"
          fill="none"
          strokeLinecap="round"
        />

        {/* Apple Maps Autobahn hints (A81 / A6 / A7 crisp amber hairlines) */}
        <path
          d="M 44.8 11.5 L 44.4 27.0 L 43.8 35.5 L 42.8 41.2"
          stroke="#f3c969"
          strokeWidth="0.6"
          strokeOpacity="0.85"
          fill="none"
        />
        <path
          d="M 36.5 34.2 L 43.8 35.4 L 55.6 36.2"
          stroke="#f3c969"
          strokeWidth="0.6"
          strokeOpacity="0.85"
          fill="none"
        />

        {/* Subtle city reference dots (Berlin & Munich tiny neutral Apple Maps dots) */}
        <circle cx="57.4" cy="17.2" r="0.9" fill="#8b97a8" />
        <circle cx="53.6" cy="39.4" r="0.9" fill="#8b97a8" />

        {/* Frosted Apple Maps scrim on right half for razor-sharp Heilbronn label */}
        <rect x="68" y="0" width="110" height="48" fill={`url(#${uid}-am-label-scrim)`} />

        {/* Apple Maps Pulsing Blue Accuracy Halo + Core Location Beacon on Heilbronn (49.14°N, 9.21°E) */}
        <g transform="translate(43.8, 35.4)">
          <circle r="7.2" fill="#007AFF" fillOpacity="0.18">
            <animate
              attributeName="r"
              values="5.2;8.6;5.2"
              dur="2.8s"
              repeatCount="indefinite"
            />
            <animate
              attributeName="fill-opacity"
              values="0.28;0.06;0.28"
              dur="2.8s"
              repeatCount="indefinite"
            />
          </circle>
          <circle r="4.1" fill="#007AFF" fillOpacity="0.26" />
          <circle r="2.75" fill="#007AFF" stroke="#ffffff" strokeWidth="1.25" />
        </g>

        {/* Crisp pointer hair-line from Heilbronn pin toward label */}
        <path
          d="M 48.2 35.4 L 68 35.4 L 74 28"
          stroke="#007AFF"
          strokeOpacity="0.35"
          strokeWidth="0.7"
          strokeDasharray="1.5 1.5"
          fill="none"
        />

        {/* Apple Maps Location Label on Right Side of Horizontal Chip */}
        <g transform="translate(76, 0)">
          {/* Tiny Apple Maps Blue Navigation Arrow */}
          <path
            d="M 1.5 19.8 L 8.2 17.0 L 5.4 23.7 L 4.7 20.6 Z"
            fill="#007AFF"
          />
          <text
            x="11.5"
            y="22.8"
            fill="#0f172a"
            fontSize="11.2"
            fontWeight="600"
            fontFamily="var(--font-sans, -apple-system, BlinkMacSystemFont, sans-serif)"
            letterSpacing="-0.02em"
          >
            Heilbronn
          </text>
          <text
            x="1.5"
            y="34.5"
            fill="#475569"
            fontSize="7.4"
            fontWeight="500"
            fontFamily="var(--font-mono, monospace)"
            letterSpacing="0.06em"
          >
            49.14° N · DE
          </text>
        </g>
      </svg>

      {/* Subtle Apple-style inner specular rim highlight */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[9px] ring-1 ring-inset ring-black/10"
      />
    </a>
  );
}
