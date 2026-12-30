"use client";

import React, { useEffect } from "react";

/**
 * A horizontal rule that always lands exactly on a line of the body's
 * blueprint grid (minor 20px / major 100px, origin at document top).
 * <GridSnapper /> pads each rule with margin-top until its top edge sits on
 * a multiple of its step, so section dividers never float between grid lines.
 */
export function GridRule({
  step = 20,
  variant = "solid",
  className = "",
}: {
  step?: 20 | 100;
  variant?: "solid" | "dashed";
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      data-grid-snap={step}
      className={`h-px w-full ${
        variant === "dashed"
          ? "bg-[repeating-linear-gradient(to_right,rgba(162,208,255,0.42)_0_4px,transparent_4px_8px)]"
          : step === 100
            ? "bg-[rgba(162,208,255,0.34)]"
            : "bg-[rgba(162,208,255,0.2)]"
      } ${className}`}
    />
  );
}

export function GridSnapper() {
  useEffect(() => {
    let raf = 0;

    const snap = () => {
      const rules = document.querySelectorAll<HTMLElement>("[data-grid-snap]");
      rules.forEach((el) => {
        const step = Number(el.dataset.gridSnap) || 20;
        const current = parseFloat(el.style.marginTop) || 0;
        const top = el.getBoundingClientRect().top + window.scrollY;
        const base = top - current;
        const target = Math.ceil((base - 0.5) / step) * step;
        const next = Math.max(0, Math.round(target - base));
        if (Math.abs(next - current) > 0.5) el.style.marginTop = `${next}px`;
      });
    };

    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(snap);
    };

    schedule();
    document.fonts?.ready.then(schedule).catch(() => {});
    const ro = new ResizeObserver(schedule);
    ro.observe(document.body);
    window.addEventListener("load", schedule);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("load", schedule);
    };
  }, []);

  return null;
}

export default GridRule;
