"use client";

import React, { useId } from "react";
import { useApp } from "./AppShell";

/** macOS folder on the desk. Opens the heval_desk Finder window (DeskWindow). */
export function MacFolder({ className = "" }: { className?: string }) {
  const { playSound, openModal } = useApp();
  const uid = useId().replace(/:/g, "");

  const open = (e: React.MouseEvent<HTMLButtonElement>) => {
    // The window grows out of the folder and shrinks back into it
    const r = e.currentTarget.getBoundingClientRect();
    const root = document.documentElement.style;
    root.setProperty("--desk-x", `${r.left + r.width / 2 - window.innerWidth / 2}px`);
    root.setProperty("--desk-y", `${r.top + r.height / 2 - window.innerHeight / 2}px`);
    playSound("flip");
    openModal("desk");
  };

  return (
    <div className={`flex flex-col items-center select-none ${className}`}>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        aria-label="Open the heval_desk folder"
        className="desk-folder pressable cursor-pointer"
      >
        <svg
          width="96"
          height="78"
          viewBox="0 0 96 78"
          fill="none"
          aria-hidden="true"
          className="overflow-visible drop-shadow-[0_14px_24px_rgba(2,10,28,0.68)]"
        >
          <defs>
            <linearGradient id={`${uid}-back`} x1="0" y1="0" x2="0" y2="78" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#65b8ff" />
              <stop offset="100%" stopColor="#3c8de8" />
            </linearGradient>
            <linearGradient id={`${uid}-front`} x1="0" y1="18" x2="0" y2="78" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#8fd1ff" />
              <stop offset="48%" stopColor="#5db1fb" />
              <stop offset="100%" stopColor="#3d8fea" />
            </linearGradient>
          </defs>
          <path
            d="M4 14C4 9.58 7.58 6 12 6H34.5C37.2 6 39.7 7.35 41.2 9.6L43.5 13H84C88.42 13 92 16.58 92 21V66C92 70.42 88.42 74 84 74H12C7.58 74 4 70.42 4 66V14Z"
            fill={`url(#${uid}-back)`}
          />
          <rect className="desk-paper" x="14" y="15" width="68" height="30" rx="2" fill="#d9e6fa" />
          <rect className="desk-paper" x="11" y="17" width="74" height="30" rx="2" fill="#f7f9ff" />
          <rect
            x="4"
            y="21"
            width="88"
            height="53"
            rx="8"
            fill={`url(#${uid}-front)`}
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="0.9"
          />
          <line x1="8" y1="68" x2="88" y2="68" stroke="rgba(16,54,118,0.22)" strokeWidth="0.8" />
        </svg>
      </button>

      <span className="mt-1.5 text-[12px] font-medium text-[var(--ink)]">heval_desk</span>
    </div>
  );
}
