"use client";

import React from "react";

export function BlueprintAppIcon({
  id,
  size = "md",
}: {
  id: string;
  size?: "xs" | "md" | "lg";
}) {
  // Tightened corner radii to align cleanly with Saga's inner white blueprint frame
  const dim =
    size === "xs"
      ? "h-6 w-6 rounded-[5px]"
      : size === "lg"
        ? "h-[50px] w-[50px] rounded-[10px]"
        : "h-9 w-9 rounded-[7px]";

  if (id === "saga") {
    return (
      <img
        src="/logos/saga-blueprint.webp"
        alt="Saga"
        className={`${dim} shrink-0 shadow-[0_6px_16px_-4px_rgba(6,24,68,0.65)]`}
      />
    );
  }

  const config: Record<
    string,
    {
      gradient: string;
      src: string;
      alt: string;
      imgSize: Record<"xs" | "md" | "lg", string>;
    }
  > = {
    tum: {
      gradient: "linear-gradient(180deg, #1b5aa6 0%, #0a346e 100%)",
      src: "/logos/tum.svg",
      alt: "Technical University of Munich",
      imgSize: {
        xs: "h-[8px] w-auto brightness-0 invert",
        md: "h-[12px] w-auto brightness-0 invert",
        lg: "h-[17px] w-auto brightness-0 invert",
      },
    },
    rotaract: {
      gradient: "linear-gradient(180deg, #e6266b 0%, #a51147 100%)",
      src: "/logos/rotary-wheel.svg",
      alt: "Rotaract Club of Karşıyaka",
      imgSize: {
        xs: "h-[13px] w-[13px]",
        md: "h-[20px] w-[20px]",
        lg: "h-[28px] w-[28px]",
      },
    },
    ial: {
      gradient: "linear-gradient(180deg, #774ba3 0%, #4b2a6e 100%)",
      src: "/logos/ial-emblem.webp",
      alt: "İzmir Atatürk High School Alumni Association",
      imgSize: {
        xs: "h-[14px] w-[14px] object-contain",
        md: "h-[21px] w-[21px] object-contain",
        lg: "h-[30px] w-[30px] object-contain",
      },
    },
  };

  const c = config[id];
  if (!c) return null;

  return (
    <span
      className={`relative flex ${dim} shrink-0 items-center justify-center overflow-hidden`}
      style={{
        background: c.gradient,
        boxShadow:
          "0 6px 16px -4px rgba(4,16,44,0.65), inset 0 1px 0 rgba(255,255,255,0.28)",
      }}
    >
      <svg
        viewBox="0 0 64 64"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <g stroke="rgba(255,255,255,0.18)" strokeWidth="0.7" fill="none">
          <line x1="32" y1="0" x2="32" y2="64" />
          <line x1="0" y1="32" x2="64" y2="32" />
          <circle cx="32" cy="32" r="22" strokeOpacity="0.18" />
        </g>
        <rect
          x="3.2"
          y="3.2"
          width="57.6"
          height="57.6"
          rx="10.2"
          fill="none"
          stroke="rgba(255,255,255,0.86)"
          strokeWidth="1.65"
        />
      </svg>

      <img src={c.src} alt={c.alt} className={`relative z-10 ${c.imgSize[size]}`} />
    </span>
  );
}
