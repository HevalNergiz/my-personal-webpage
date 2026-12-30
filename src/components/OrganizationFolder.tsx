"use client";

import React from "react";
import { AFFILIATIONS } from "@/data/profile";
import { GlassCard } from "./liquid-glass/glass-card";
import { BlueprintAppIcon } from "./BlueprintAppIcon";
import { useApp } from "./AppShell";

/**
 * Authentic large iOS App Library Category Folder Widget (154x154px)
 * powered by real WebGL2 liquidglass.onemorethink.dev GlassCard.
 * All 4 macOS Blueprint App Icons are directly clickable inside the glass tile
 * with zero clunky popup overlay.
 */
export function OrganizationFolder({ className = "" }: { className?: string }) {
  const { playSound } = useApp();

  const jumpToOrg = (id: string) => {
    playSound("click");
    document.getElementById(`org-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
  };

  return (
    <div className={`flex flex-col items-center select-none ${className}`}>
      <GlassCard
        surface="liquid"
        tint={0.22}
        blur={14}
        className="grid h-[154px] w-[154px] grid-cols-2 place-items-center gap-3 rounded-[30px] p-3.5"
      >
        {AFFILIATIONS.map((org) => (
          <button
            key={org.id}
            type="button"
            onClick={() => jumpToOrg(org.id)}
            title={org.name}
            aria-label={`Jump to ${org.name}`}
            className="pressable relative z-10 cursor-pointer rounded-[12px]"
          >
            <BlueprintAppIcon id={org.id} size="lg" />
          </button>
        ))}
      </GlassCard>

      <span className="mt-2 font-mono-note text-[10px] tracking-[0.06em] text-[var(--ink-secondary)]">
        Part of
      </span>
    </div>
  );
}
