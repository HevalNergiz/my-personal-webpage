"use client";

import React from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ChevronsDown } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { BlueprintFrame } from "./BlueprintFrame";
import { OmegaSeamaster } from "./OmegaSeamaster";
import { MacFolder } from "./MacFolder";
import { PortraitMatch } from "./PortraitMatch";
import { OrganizationFolder } from "./OrganizationFolder";
import { TurntablePlayer } from "./TurntablePlayer";
import { F1TeamRadio } from "./F1TeamRadio";
import { HeilbronnMapChip } from "./HeilbronnMapChip";

function HeroBio() {
  return (
    <>
      Software developer at{" "}
      <a
        href="https://www.sagalegal.io"
        target="_blank"
        rel="noreferrer"
        className="editorial-link text-[var(--ink)]"
      >
        Saga
      </a>{" "}
      and Information Engineering student at{" "}
      <a
        href="https://www.tum.de"
        target="_blank"
        rel="noreferrer"
        className="editorial-link text-[var(--ink)]"
      >
        TUM
      </a>
      , based in Heilbronn.
    </>
  );
}

export function StudioCanvas() {
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();

  const watchY = useTransform(
    scrollY,
    [0, 700],
    reduceMotion
      ? ["translate3d(0px, 0px, 0)", "translate3d(0px, 0px, 0)"]
      : ["translate3d(0px, 0px, 0)", "translate3d(0px, -32px, 0)"]
  );

  return (
    <section
      aria-label="Blueprint Desk Hero"
      className="relative z-10 flex min-h-[100svh] w-full flex-col justify-between overflow-clip px-5 py-7 sm:px-10 lg:px-12"
    >
      {/* Glass narcissus hanging from the top-right corner, close to the viewer */}
      <img
        src="/images/desk/narcissus-glass-alpha.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -top-[70px] -right-[126px] z-0 h-auto w-[370px] max-w-none rotate-[-158deg] select-none drop-shadow-[0_22px_40px_rgba(3,12,34,0.45)] sm:-top-[165px] sm:-right-[190px] sm:w-[520px] sm:rotate-[-136deg] lg:-top-[100px] lg:-right-[79px] lg:w-[450px] xl:-top-[120px] xl:-right-[45px] xl:w-[540px]"
      />

      {/*
        Every desk object exists once. Below lg they follow the page in the same
        left / right rhythm; from lg up each one is pinned to its place on the desk.
      */}
      <motion.div
        style={{ transform: watchY }}
        className="absolute top-9 left-5 z-30 sm:left-10 lg:top-[7%] lg:left-[5%] xl:left-[6.5%]"
      >
        <BlueprintFrame label="Omega Seamaster">
          <OmegaSeamaster className="w-[122px] sm:w-[168px] lg:w-[min(214px,23svh)] xl:w-[min(228px,23svh)]" />
        </BlueprintFrame>
      </motion.div>

      {/* Name and portrait */}
      <div className="relative z-10 mx-auto flex w-full max-w-[680px] flex-col items-center pt-[244px] text-center sm:pt-[290px] lg:my-auto lg:justify-center lg:pt-0">
        <h1 aria-label="Heval Nergiz" className="relative flex flex-col items-center select-none">
          <span className="relative z-10 font-editorial text-[clamp(5.4rem,27vw,9rem)] font-medium leading-[0.84] tracking-[-0.035em] text-[var(--ink)] lg:text-[clamp(5.2rem,11.6vw,9.8rem)]">
            Heval
          </span>

          <PortraitMatch />

          <span className="relative z-30 font-editorial text-[clamp(5.4rem,27vw,9rem)] font-medium italic leading-[0.86] tracking-[-0.035em] text-[var(--ink)] drop-shadow-[0_8px_22px_rgba(4,16,44,0.68)] lg:text-[clamp(5.2rem,11.6vw,9.8rem)]">
            Nergiz
          </span>
        </h1>
      </div>

      <div className="relative z-20 mx-auto mt-12 flex w-full max-w-[440px] flex-wrap items-center justify-between gap-y-14 lg:contents">
        <div className="relative w-[272px] lg:absolute lg:top-[50%] lg:left-[2%] lg:z-20 xl:left-[2.5%]">
          <BlueprintFrame label="Bio · Note">
            <p className="text-left text-[13px] leading-[1.68] text-[var(--ink-secondary)]">
              <HeroBio />
            </p>
          </BlueprintFrame>
          {/* lies across the corner of the frame, the way the loupe lies on the watch's */}
          <HeilbronnMapChip className="absolute -top-[34px] -right-[54px] w-[96px] rotate-[5deg]" />
        </div>

        {/* Above its neighbours so the song list can open over them */}
        <div className="relative z-30 ml-auto lg:absolute lg:top-[51%] lg:right-[2.5%] xl:right-[3.5%]">
          <BlueprintFrame label="Hi-Fi Deck · 33⅓ RPM">
            <TurntablePlayer />
          </BlueprintFrame>
        </div>

        <div className="lg:absolute lg:bottom-[4.5%] lg:left-[8%] lg:z-20 xl:left-[10%]">
          <BlueprintFrame label="App Library · Part of">
            <OrganizationFolder />
          </BlueprintFrame>
        </div>

        <div className="lg:absolute lg:right-[19%] lg:bottom-[5.5%] lg:z-20 xl:right-[18.5%]">
          <BlueprintFrame label="macOS Folder">
            <MacFolder />
          </BlueprintFrame>
        </div>

        <div className="relative z-30 ml-auto lg:absolute lg:right-[2.5%] lg:bottom-[5.5%] xl:right-[3.5%]">
          <BlueprintFrame label="Scuderia Ferrari · Radio">
            <F1TeamRadio />
          </BlueprintFrame>
        </div>
      </div>

      {/* =================================================================== */}
      {/* BOTTOM-CENTER: SEPARATE CHANNELS & CONTACT BLUEPRINT OBJECT         */}
      {/* =================================================================== */}
      <div className="relative z-20 mt-14 flex flex-col items-center gap-9 lg:mt-0 lg:gap-3">
        <BlueprintFrame label="Channels · Contact">
          <nav
            aria-label="Social links"
            className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 px-2 py-0.5 text-[13px]"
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
            <a href={`mailto:${PROFILE.email}`} className="editorial-link text-[var(--brass)]">
              {PROFILE.email}
            </a>
          </nav>
        </BlueprintFrame>

        <a
          href="#about"
          aria-label="Scroll to chapters"
          className="text-[var(--ink-muted)] opacity-70 transition-opacity hover:opacity-100"
        >
          <ChevronsDown className="h-4 w-4" />
        </a>
      </div>
    </section>
  );
}
