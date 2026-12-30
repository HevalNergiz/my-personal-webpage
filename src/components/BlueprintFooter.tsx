"use client";

import React, { useState } from "react";
import { PROFILE } from "@/data/profile";
import { useApp } from "./AppShell";
import { GridRule } from "./GridRule";

export function BlueprintFooter() {
  const { playSound, showToast } = useApp();
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    playSound("click");
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      showToast(`Copied ${PROFILE.email}`);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <footer
      aria-label="Footer"
      className="relative z-10 w-full"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10 lg:px-12">
        <GridRule step={20} />
        <div className="flex flex-col gap-6 py-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-sans text-[22px] font-semibold tracking-[-0.025em] text-white">
              Heval Nergiz
            </p>
            <button
              type="button"
              onClick={copyEmail}
              className="mt-1.5 cursor-pointer text-[14px] text-[var(--brass)]"
              aria-label={`Copy ${PROFILE.email}`}
            >
              {copied ? "Copied" : PROFILE.email}
            </button>
          </div>

          <nav
            aria-label="Footer social links"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px]"
          >
            {PROFILE.socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                className="editorial-link text-[var(--ink-secondary)] hover:text-white"
              >
                {s.label}
              </a>
            ))}
          </nav>
        </div>
        <div className="flex justify-between pb-8 text-[12.5px] text-[var(--ink-muted)]">
          <span>Heilbronn</span>
          <span>© 2026</span>
        </div>
      </div>
    </footer>
  );
}
