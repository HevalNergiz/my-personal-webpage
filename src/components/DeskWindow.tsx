"use client";

import React from "react";
import { ESSAYS, type EssayItem } from "@/data/essays";
import { PROFILE } from "@/data/profile";
import { useApp } from "./AppShell";
import { useNativeDialog } from "./Modals";

const VCARD = `data:text/vcard;charset=utf-8,${encodeURIComponent(
  [
    "BEGIN:VCARD",
    "VERSION:3.0",
    "N:Nergiz;Heval;;;",
    `FN:${PROFILE.name}`,
    "ORG:Saga",
    "TITLE:Software Developer",
    `EMAIL:${PROFILE.email}`,
    "URL:https://hevalnergiz.com",
    "END:VCARD",
    "",
  ].join("\r\n")
)}`;

/** The essay's own first page, small */
function Page({ essay }: { essay: EssayItem }) {
  return (
    <span
      lang={essay.lang.toLowerCase()}
      className="relative block h-[148px] w-[112px] overflow-hidden rounded-[3px] bg-[#faf7f0] px-[11px] pt-[13px] text-left shadow-[0_1px_1px_rgba(0,0,0,0.2),0_14px_24px_-10px_rgba(2,8,26,0.75)]"
    >
      <span className="block font-editorial text-[10.5px] leading-[1.15] font-medium tracking-[-0.01em] text-[#1c1a17]">
        {essay.title}
      </span>
      <span className="mt-[7px] block font-editorial text-[4.6px] leading-[1.55] text-[#5c564c]">
        {essay.paragraphs.join(" ").slice(0, 900)}
      </span>
      <span className="absolute inset-x-0 bottom-0 h-9 bg-gradient-to-t from-[#faf7f0] to-transparent" />
    </span>
  );
}

function LightsIcon() {
  return (
    <svg
      viewBox="0 0 112 112"
      className="h-28 w-28 drop-shadow-[0_12px_16px_rgba(2,8,26,0.5)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="lights-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b3d44" />
          <stop offset="1" stopColor="#17181c" />
        </linearGradient>
        <radialGradient id="lights-lamp" cx=".4" cy=".35" r=".7">
          <stop offset="0" stopColor="#ff8a78" />
          <stop offset=".45" stopColor="#ff2a1a" />
          <stop offset="1" stopColor="#b30d04" />
        </radialGradient>
      </defs>
      <rect width="112" height="112" rx="26" fill="url(#lights-body)" />
      <rect x=".5" y=".5" width="111" height="111" rx="25.5" fill="none" stroke="#fff" strokeOpacity=".16" />
      {[20, 38, 56, 74, 92].map((x, i) => (
        <g key={x}>
          <rect x={x - 8} y="33" width="16" height="46" rx="6" fill="#08080a" />
          <circle cx={x} cy="46" r="5.6" fill={i < 4 ? "url(#lights-lamp)" : "#33120f"} />
          <circle cx={x} cy="66" r="5.6" fill={i < 4 ? "url(#lights-lamp)" : "#33120f"} />
        </g>
      ))}
    </svg>
  );
}

function ContactCard() {
  return (
    <span className="flex h-[86px] w-[140px] items-center gap-2.5 rounded-[7px] bg-[#faf7f0] px-2.5 text-left shadow-[0_1px_1px_rgba(0,0,0,0.2),0_14px_24px_-10px_rgba(2,8,26,0.75)]">
      <img
        src={PROFILE.portrait}
        alt=""
        className="h-[62px] w-[46px] shrink-0 rounded-[4px] object-cover object-[50%_38%]"
      />
      <span className="font-editorial text-[15px] leading-[1.05] font-medium tracking-[-0.02em] text-[#1c1a17]">
        Heval
        <br />
        <i>Nergiz</i>
      </span>
    </span>
  );
}

function Item({
  preview,
  name,
  detail,
}: {
  preview: React.ReactNode;
  name: string;
  detail: string;
}) {
  return (
    <>
      <span className="flex h-[152px] items-center justify-center transition-transform duration-200 ease-out group-hover:-translate-y-1">
        {preview}
      </span>
      <span className="mt-3 line-clamp-2 text-[13px] leading-[1.35] font-medium text-white">
        {name}
      </span>
      <span className="mt-0.5 text-[12px] text-[var(--ink-secondary)]">{detail}</span>
    </>
  );
}

const ITEM =
  "pressable group flex h-full w-full cursor-pointer flex-col items-center rounded-[12px] px-2 py-3 text-center";

export function DeskWindow({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { openEssay, openModal, playSound } = useApp();
  const ref = useNativeDialog(open, onClose);

  return (
    <dialog
      ref={ref}
      aria-labelledby="desk-window-title"
      {...({ closedby: "any" } as Record<string, string>)}
      className="native-modal desk-window"
    >
      <header className="flex shrink-0 items-center gap-4 px-5 pt-5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close window"
            className="group relative flex h-3 w-3 cursor-pointer items-center justify-center rounded-full bg-[#ff5f57] after:absolute after:-inset-3.5"
          >
            <svg
              viewBox="0 0 8 8"
              aria-hidden="true"
              className="h-2 w-2 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
            >
              <path d="m1.5 1.5 5 5m0-5-5 5" stroke="#5e0d08" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
          </button>
          <span aria-hidden="true" className="h-3 w-3 rounded-full bg-white/20" />
          <span aria-hidden="true" className="h-3 w-3 rounded-full bg-white/20" />
        </div>
        <h2 id="desk-window-title" className="text-[15px] font-semibold tracking-[-0.01em] text-white">
          heval_desk
        </h2>
      </header>

      <ul className="grid min-h-0 grid-cols-2 gap-x-2 gap-y-3 overflow-y-auto overscroll-contain px-3 pt-4 pb-5 sm:grid-cols-4 sm:px-4 sm:pt-6 sm:pb-6">
        {ESSAYS.map((essay) => (
          <li key={essay.id}>
            <button
              type="button"
              className={ITEM}
              onClick={() => {
                playSound("click");
                openEssay(essay);
              }}
            >
              <Item preview={<Page essay={essay} />} name={essay.title} detail={essay.year} />
            </button>
          </li>
        ))}
        <li>
          <button
            type="button"
            className={ITEM}
            onClick={() => {
              playSound("radio");
              openModal("f1");
            }}
          >
            <Item preview={<LightsIcon />} name="Lights Out" detail="Reaction game" />
          </button>
        </li>
        <li>
          <a href={VCARD} download="Heval Nergiz.vcf" className={ITEM}>
            <Item preview={<ContactCard />} name="Heval Nergiz" detail="Save contact" />
          </a>
        </li>
      </ul>
    </dialog>
  );
}
