"use client";

import React, { useMemo, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { AFFILIATIONS, type AffiliationItem } from "@/data/profile";
import { ESSAYS } from "@/data/essays";
import { BlueprintAppIcon } from "./BlueprintAppIcon";
import { GlassTabs } from "./liquid-glass/glass-tabs";
import { NarcissusAboutVisual } from "./NarcissusAboutVisual";
import { useApp } from "./AppShell";
import { GridRule } from "./GridRule";

function CoordCity({ name, coords }: { name: string; coords: string }) {
  return (
    <span
      title={coords}
      className="cursor-help border-b border-dotted border-[var(--line-strong)] text-[var(--ink)]"
    >
      {name}
    </span>
  );
}

/** Inline link to one of the places in AFFILIATIONS */
function OrgLink({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <a
      href={AFFILIATIONS.find((org) => org.id === id)?.href}
      target="_blank"
      rel="noreferrer"
      className="text-[var(--ink)] underline decoration-[var(--line-strong)] underline-offset-4 transition-colors hover:decoration-current"
    >
      {children}
    </a>
  );
}

/* Slight tilt per print, as if taped down by hand */
const PRINT_LAYOUT = [
  { tilt: -3.2, tape: -4, offset: "lg:mt-0" },
  { tilt: 2.4, tape: 3, offset: "lg:mt-16" },
  { tilt: -1.6, tape: -2, offset: "lg:mt-4" },
  { tilt: 3, tape: 5, offset: "lg:mt-20" },
] as const;

function SectionHeader({ id, title }: { id: string; title: string }) {
  return (
    <div>
      <h2
        id={id}
        className="pb-4 font-sans text-[clamp(1.9rem,3vw,2.6rem)] font-semibold tracking-[-0.03em] text-[var(--ink)]"
      >
        {title}
      </h2>
      <GridRule step={20} />
    </div>
  );
}

/** One instant-film print: Instax proportions, washi tape, gloss, film date imprint */
function InstantPrint({ org, idx }: { org: AffiliationItem; idx: number }) {
  const layout = PRINT_LAYOUT[idx % PRINT_LAYOUT.length];

  return (
    <a
      href={org.href}
      target="_blank"
      rel="noreferrer"
      aria-label={`${org.name}: ${org.photo.alt}`}
      className="group relative block"
    >
      <figure
        className="relative rounded-[2px] p-[10px] pb-[58px] transition-transform duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-active:scale-[0.985]"
        style={{
          transform: `rotate(${layout.tilt}deg)`,
          background: "linear-gradient(172deg, #fbf9f4 0%, #f2eee5 100%)",
          boxShadow:
            "0 1px 1px rgba(0,0,0,0.18), 0 10px 18px -8px rgba(2,10,28,0.55), 0 34px 60px -24px rgba(2,10,28,0.85)",
        }}
      >
        {/* Washi tape holding the print to the blueprint sheet */}
        <span
          aria-hidden="true"
          className="absolute -top-[13px] left-1/2 z-20 h-[26px] w-[92px] -translate-x-1/2"
          style={{
            transform: `translateX(-50%) rotate(${layout.tape}deg)`,
            background:
              "linear-gradient(180deg, rgba(232,226,208,0.78), rgba(220,212,190,0.7))",
            clipPath:
              "polygon(0 8%, 4% 0, 9% 10%, 14% 2%, 100% 0, 97% 30%, 100% 55%, 96% 80%, 100% 100%, 6% 96%, 0 100%, 3% 70%, 0 45%, 4% 25%)",
            boxShadow: "0 1px 2px rgba(0,0,0,0.12)",
          }}
        />

        {/* Photo window */}
        <div className="relative overflow-hidden bg-[#161616]">
          <img
            src={org.photo.src}
            alt={org.photo.alt}
            loading="lazy"
            className="aspect-[4/5] w-full object-cover"
            style={{ filter: "contrast(1.04) saturate(0.92) sepia(0.06)" }}
          />
          {/* emulsion edge + vignette */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              boxShadow:
                "inset 0 0 0 1px rgba(0,0,0,0.35), inset 0 0 38px rgba(0,0,0,0.32)",
            }}
          />
          {/* gloss sheen */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(128deg, rgba(255,255,255,0.20) 0%, rgba(255,255,255,0.04) 32%, rgba(255,255,255,0) 55%)",
            }}
          />
          {/* orange film-camera date imprint */}
          <span className="film-date absolute right-2.5 bottom-2 text-[11px]">
            {org.photo.stamp}
          </span>
        </div>

        {/* Handwritten caption + app icon stamped on the frame */}
        <figcaption className="absolute right-[10px] bottom-[10px] left-[14px] flex items-center justify-between gap-2">
          <span className="font-hand truncate text-[21px] leading-none text-[#2c2b36]">
            {org.photo.caption}
          </span>
          <BlueprintAppIcon id={org.id} size="md" />
        </figcaption>
      </figure>
    </a>
  );
}

/** Four prints side by side on desktop; a swipeable strip where they do not fit */
function PartOf() {
  return (
    <section id="part-of" aria-labelledby="part-of-heading" className="w-full py-16 lg:py-24">
      <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-10 lg:px-12">
        <SectionHeader id="part-of-heading" title="Part of" />
      </div>

      <ul
        aria-label="Places I am part of"
        className="no-scrollbar mt-6 flex snap-x snap-mandatory scroll-px-5 gap-10 overflow-x-auto overscroll-x-contain px-5 pt-10 pb-12 sm:scroll-px-10 sm:px-10 lg:mx-auto lg:grid lg:max-w-[1320px] lg:grid-cols-4 lg:gap-9 lg:overflow-visible lg:px-12"
      >
        {AFFILIATIONS.map((org, idx) => (
          <li
            id={`org-${org.id}`}
            key={org.id}
            className={`w-[min(74vw,340px)] shrink-0 snap-start lg:w-auto ${PRINT_LAYOUT[idx].offset}`}
          >
            <InstantPrint org={org} idx={idx} />
            <a
              href={org.href}
              target="_blank"
              rel="noreferrer"
              className="mt-8 inline-flex items-start gap-1.5 font-sans text-[18px] font-semibold leading-[1.3] tracking-[-0.02em] text-[var(--ink)]"
            >
              <span>{org.name}</span>
              <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-[var(--ink-muted)]" />
            </a>
            <p className="mt-1 text-[14px] text-[var(--brass)]">{org.role}</p>
            <p className="mt-2 text-[14px] leading-[1.65] text-[var(--ink-secondary)]">
              {org.summary}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function EditorialSections() {
  const { openEssay, playSound } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(ESSAYS.map((e) => e.category)));
    return ["All", ...unique];
  }, []);

  const tabOptions = useMemo(
    () => categories.map((cat) => ({ value: cat, label: cat })),
    [categories]
  );

  const filteredEssays = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ESSAYS.filter((essay) => {
      const matchCat = selectedCategory === "All" || essay.category === selectedCategory;
      const matchQuery =
        !q ||
        essay.title.toLowerCase().includes(q) ||
        essay.subtitle.toLowerCase().includes(q) ||
        essay.category.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="relative z-10 w-full">
      {/* =================================================================== */}
      {/* 1. About, with the engraved Narcissus beside it                     */}
      {/* =================================================================== */}
      <section
        id="about"
        aria-labelledby="about-heading"
        className="mx-auto w-full max-w-[1320px] px-5 pt-16 pb-4 sm:px-10 lg:px-12 lg:pt-24"
      >
        <SectionHeader id="about-heading" title="About" />

        <div className="mt-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6 xl:col-span-5">
            <div className="space-y-5 text-[16.5px] leading-[1.75] text-[var(--ink-secondary)]">
              <p>I am Heval. My first name means friend, and my last name is a flower.</p>
              <p>
                I was born in <CoordCity name="Mardin" coords="37.3129° N, 40.7340° E" />, moved to{" "}
                <CoordCity name="İzmir" coords="38.4237° N, 27.1428° E" /> for{" "}
                <OrgLink id="ial">one of the best high schools in Turkey</OrgLink>, and now I live in{" "}
                <CoordCity name="Heilbronn" coords="49.1427° N, 9.2109° E" />.
              </p>
              <p>
                I design and build software at <OrgLink id="saga">Saga</OrgLink> and study at{" "}
                <OrgLink id="tum">TUM</OrgLink>. In high school, I also designed rockets and built
                robots.
              </p>
              <p>
                I am curious, and I love digging into things until I understand them. I like things
                made with care: a mechanical watch, a good song, a clean line of code, wine and
                chocolate. I like it when the smell of coffee stays on my clothes. On Sundays I watch
                Formula 1 with the tifosi, even when it hurts.
              </p>
              <p>
                The projects that excite me most are the ones that can change someone&apos;s life.
                Some of them I build at work. Others need no code at all, just time, so I{" "}
                <OrgLink id="rotaract">volunteer</OrgLink>.
              </p>
              <p>
                I believe people are most interesting in their details: what they are curious about,
                what they take care of, what they do when nobody asks them to.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 xl:col-span-7">
            <NarcissusAboutVisual />
          </div>
        </div>
      </section>

      <PartOf />

      {/* =================================================================== */}
      {/* 2. Writings                                                          */}
      {/* =================================================================== */}
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10 lg:px-12">
        <section id="writings" aria-labelledby="writings-heading" className="pt-10 pb-16 lg:pb-20">
          <SectionHeader id="writings-heading" title="Writings" />

          {ESSAYS.length > 5 && (
            <div className="flex flex-wrap items-center gap-3 pt-5">
              <GlassTabs
                aria-label="Filter writings by category"
                value={selectedCategory}
                onValueChange={(next) => {
                  playSound("click");
                  setSelectedCategory(next);
                }}
                options={tabOptions}
                size="sm"
                surface="liquid"
                className="border border-white/15 bg-[#081b44]/75"
                highlightClassName="bg-[#2a6cf0]"
              />

              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search"
                  aria-label="Search writings"
                  className="w-40 rounded-full border border-[var(--line-strong)] bg-white/[0.06] py-1.5 pr-3 pl-8 text-[var(--ink)] placeholder:text-[var(--ink-muted)]"
                />
              </div>
            </div>
          )}

          <ul>
            {filteredEssays.map((essay) => (
              <li key={essay.id}>
                <button
                  type="button"
                  onClick={() => openEssay(essay)}
                  className="group block w-full py-6 text-left lg:py-7"
                >
                  <span className="flex items-baseline justify-between gap-6">
                    <span
                      lang={essay.lang.toLowerCase()}
                      className="font-editorial text-[clamp(1.35rem,2vw,1.75rem)] leading-[1.25] tracking-[-0.015em] text-[var(--ink)] underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-[var(--line-strong)]"
                    >
                      {essay.title}
                    </span>
                    <span className="tabular shrink-0 text-[14px] text-[var(--ink-muted)]">
                      {essay.year}
                    </span>
                  </span>
                  <span
                    lang={essay.lang.toLowerCase()}
                    className="mt-1.5 block max-w-[62ch] text-[14.5px] leading-[1.6] text-[var(--ink-secondary)]"
                  >
                    {essay.subtitle}
                  </span>
                </button>
                <GridRule step={20} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
