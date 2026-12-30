"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PROJECTS } from "@/data/projects";

function clamp(v: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(t: number): number {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
}

function rangeProgress(progress: number, start: number, end: number): number {
  if (end <= start) return 0;
  return clamp((progress - start) / (end - start));
}

const MANIFESTO_LINES = [
  { text: "No confusing tech talk.", accent: false },
  { text: "We build websites & apps", accent: false },
  { text: "that look great and bring you clients.", accent: true },
];

export function CinematicScrollChapter() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onMqChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onMqChange);

    let rafId = 0;
    let targetP = 0;
    let currentP = 0;

    const computeScrollTarget = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = el.offsetHeight - window.innerHeight;
      if (scrollable <= 0) {
        targetP = 0;
        return;
      }
      targetP = clamp(-rect.top / scrollable, 0, 1);
    };

    const tick = () => {
      computeScrollTarget();
      currentP += (targetP - currentP) * 0.095;
      if (Math.abs(targetP - currentP) < 0.00025) {
        currentP = targetP;
      }
      setProgress(currentP);
      rafId = window.requestAnimationFrame(tick);
    };

    if (!mq.matches) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      mq.removeEventListener("change", onMqChange);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Reduced-motion static fallback
  if (reducedMotion) {
    return (
      <section className="border-t border-alabaster/[0.08] bg-obsidian py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-cobalt">
            Ryzena // Spotlight
          </p>
          <h2 className="mt-5 max-w-4xl font-display text-4xl font-semibold leading-[1.05] tracking-[-0.05em] text-alabaster sm:text-6xl">
            Complex tech, <span className="text-cobalt">made simple.</span>
          </h2>
          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {PROJECTS.map((project) => (
              <Link
                key={project.slug}
                href={`/works/${project.slug}`}
                className="group overflow-hidden rounded-2xl border border-alabaster/10 bg-surface"
              >
                <div className="aspect-[16/10] overflow-hidden">
                  <img
                    src={project.heroImage}
                    alt={project.heroImageAlt}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-6">
                  <p className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-cobalt">
                    {project.category}
                  </p>
                  <p className="mt-1 font-display text-2xl font-semibold text-alabaster">
                    {project.title}
                  </p>
                  <p className="mt-2 text-sm text-stone">{project.tagline}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Act 1: Aperture Reveal (0.00 -> 0.17)
  const act1In = smoothstep(rangeProgress(progress, 0.0, 0.1));
  const act1Out = smoothstep(rangeProgress(progress, 0.12, 0.18));
  const act1Opacity = clamp(1 - act1Out);

  const splitOffset = (1 - act1In) * 12 + act1Out * 12;
  const insetY = Math.max(0, 30 * (1 - act1In));
  const insetX = Math.max(0, 24 * (1 - act1In));

  // Act 2: Full-Bleed 3D Stacked Card Peel (0.16 -> 0.80)
  // 4 projects evenly spaced across 0.18 -> 0.76 (3 transitions between 4 cards)
  const deckIn = smoothstep(rangeProgress(progress, 0.15, 0.21));
  const deckOut = smoothstep(rangeProgress(progress, 0.77, 0.83));
  const deckOpacity = clamp(deckIn * (1 - deckOut));

  // Continuous card position: 0.0 = Card 1, 1.0 = Card 2, 2.0 = Card 3, 3.0 = Card 4
  const deckPhase = rangeProgress(progress, 0.22, 0.74) * (PROJECTS.length - 1);
  const activeProjectIdx = Math.min(PROJECTS.length - 1, Math.round(deckPhase));

  // Act 3: Focus-Pull Editorial Manifesto (0.81 -> 1.00)
  const act3In = smoothstep(rangeProgress(progress, 0.81, 0.88));
  const act3Scale = 0.96 + act3In * 0.04;

  const activeChapter =
    progress < 0.17
      ? "01 / 03 · APERTURE"
      : progress < 0.8
      ? `02 / 03 · SPOTLIGHT (${String(activeProjectIdx + 1).padStart(2, "0")}/${String(
          PROJECTS.length
        ).padStart(2, "0")})`
      : "03 / 03 · OUR PROMISE";

  const pctDisplay = String(Math.round(progress * 100)).padStart(2, "0");

  return (
    <section
      ref={containerRef}
      aria-label="Ryzena Cinematic Showcase"
      className="relative h-[460vh] bg-[#06070a] sm:h-[580vh]"
    >
      {/* Sticky Full-Viewport Cinema Stage */}
      <div className="sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden px-5 py-24 sm:px-10 sm:py-28">
        {/* Ambient Moving Radial Spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(circle at ${24 + progress * 52}% ${
              36 + Math.sin(progress * Math.PI) * 22
            }%, rgba(197, 255, 101, 0.1) 0%, rgba(6, 7, 10, 0) 56%)`,
          }}
        />

        {/* Cinema Letterbox Hairlines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-20 h-px bg-alabaster/[0.06]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-14 h-px bg-alabaster/[0.06]"
        />

        {/* Top Cinema HUD */}
        <div className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="h-1.5 w-1.5 rounded-full bg-cobalt" />
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-alabaster/80">
              RYZENA // {activeChapter}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden h-1 w-28 overflow-hidden rounded-full bg-alabaster/10 sm:block">
              <div
                className="h-full rounded-full bg-cobalt"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>
            <span className="font-mono-tech text-[10px] tracking-[0.16em] text-cobalt">
              {pctDisplay}%
            </span>
          </div>
        </div>

        {/* CENTER CINEMA STAGE */}
        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center justify-center">
          {/* ACT 1: Aperture Shutter & Split Kinetic Display */}
          <div
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
            style={{
              opacity: act1Opacity,
              visibility: act1Opacity > 0.01 ? "visible" : "hidden",
            }}
          >
            <div
              className="relative h-[44vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-alabaster/15 bg-obsidian shadow-2xl sm:h-[52vh]"
              style={{
                clipPath: `inset(${insetY}% ${insetX}% ${insetY}% ${insetX}% round 18px)`,
                transform: `scale(${0.92 + act1In * 0.08})`,
              }}
            >
              <img
                src="/images/work-smart-school-os.jpg"
                alt="Ryzena flagship digital craft showcase"
                className="h-full w-full object-cover opacity-55"
                style={{ transform: `scale(${1.18 - act1In * 0.14})` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#06070a] via-[#06070a]/35 to-transparent" />
            </div>

            <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
              <p
                className="font-display text-4xl font-semibold leading-[0.95] tracking-[-0.06em] text-alabaster sm:text-7xl lg:text-[6.2rem]"
                style={{ transform: `translate3d(${-splitOffset}%, 0, 0)` }}
              >
                COMPLEX TECH,
              </p>
              <p
                className="font-display text-4xl font-semibold leading-[0.95] tracking-[-0.06em] text-cobalt sm:text-7xl lg:text-[6.2rem]"
                style={{ transform: `translate3d(${splitOffset}%, 0, 0)` }}
              >
                MADE SIMPLE.
              </p>
            </div>
          </div>

          {/* ACT 2: Full-Bleed 3D Stacked Card Peel (Zero Edge Clipping) */}
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{
              opacity: deckOpacity,
              pointerEvents: deckOpacity > 0.35 ? "auto" : "none",
              visibility: deckOpacity > 0.01 ? "visible" : "hidden",
              perspective: "1400px",
            }}
          >
            <div className="relative h-[58vh] w-full max-w-6xl sm:h-[66vh]">
              {PROJECTS.map((project, idx) => {
                // rel < 0: card hasn't entered yet (waiting below)
                // rel === 0: card is front-and-center in full spotlight
                // rel > 0: card is peeling back into 3D stack behind the next card
                const rel = deckPhase - idx;

                // Smooth entry from below when rel goes -1 -> 0
                const enterT = idx === 0 ? 1 : smoothstep(clamp(rel + 1, 0, 1));
                // Smooth 3D peel-back when rel goes 0 -> 1.5
                const exitT = smoothstep(clamp(rel, 0, 1.35) / 1.35);

                const translateY = idx === 0 ? -exitT * 9 : (1 - enterT) * 108 - exitT * 9;
                const scale = (idx === 0 ? 1 : 0.93 + enterT * 0.07) - exitT * 0.12;
                const rotateX = exitT * 7;
                const cardOpacity =
                  idx === 0
                    ? clamp(1 - exitT * 0.72, 0.18, 1)
                    : clamp(enterT * (1 - exitT * 0.72), 0, 1);

                // Subtle image zoom while active
                const imgScale = 1.08 - enterT * 0.08 + exitT * 0.05;
                const isFront = activeProjectIdx === idx;

                return (
                  <article
                    key={project.slug}
                    className="absolute inset-0 overflow-hidden rounded-3xl border border-alabaster/15 bg-obsidian shadow-[0_30px_90px_rgba(0,0,0,0.75)] will-change-transform"
                    style={{
                      zIndex: idx + 1,
                      transform: `translate3d(0, ${translateY}%, 0) scale(${scale}) rotateX(${rotateX}deg)`,
                      opacity: cardOpacity,
                      pointerEvents: isFront ? "auto" : "none",
                      transformOrigin: "50% 0%",
                    }}
                  >
                    {/* Full-bleed Project Visual */}
                    <img
                      src={project.heroImage}
                      alt={project.heroImageAlt}
                      className="h-full w-full object-cover will-change-transform"
                      style={{ transform: `scale(${imgScale})` }}
                    />

                    {/* Deep Editorial Readability Scrim */}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050609] via-[#050609]/55 to-transparent" />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050609]/80 via-transparent to-transparent" />

                    {/* Top-Left Index Badge */}
                    <div className="absolute top-5 left-5 flex items-center gap-2.5 rounded-full border border-alabaster/15 bg-obsidian/70 px-3.5 py-1.5 backdrop-blur-md sm:top-7 sm:left-7">
                      <span className="font-mono-tech text-[10px] text-cobalt">
                        0{idx + 1} / 0{PROJECTS.length}
                      </span>
                      <span className="text-alabaster/25">·</span>
                      <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-alabaster/85">
                        {project.category}
                      </span>
                    </div>

                    {/* Bottom Full-Width Editorial Overlay */}
                    <div className="absolute inset-x-0 bottom-0 flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-end sm:p-10">
                      <div className="max-w-2xl">
                        <h3 className="font-display text-3xl font-semibold leading-[1.02] tracking-[-0.045em] text-alabaster sm:text-5xl">
                          {project.title}
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-alabaster/80 sm:text-base">
                          {project.tagline}
                        </p>
                      </div>

                      <Link
                        href={`/works/${project.slug}`}
                        className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-cobalt px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-obsidian transition-transform duration-300 hover:scale-105 sm:self-end"
                      >
                        View Case Study
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                );
              })}

              {/* Vertical Chapter Stepper Indicators (Right Edge) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 -right-5 hidden -translate-y-1/2 flex-col gap-2.5 xl:flex"
              >
                {PROJECTS.map((p, i) => (
                  <span
                    key={p.slug}
                    className={`w-1 rounded-full transition-all duration-300 ${
                      activeProjectIdx === i ? "h-8 bg-cobalt" : "h-2 bg-alabaster/20"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* ACT 3: Focus-Pull Editorial Manifesto */}
          <div
            className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center"
            style={{
              opacity: act3In,
              transform: `scale(${act3Scale})`,
              pointerEvents: act3In > 0.4 ? "auto" : "none",
              visibility: act3In > 0.01 ? "visible" : "hidden",
            }}
          >
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-cobalt">
              Our Promise
            </p>

            <div className="mt-6 max-w-4xl space-y-2 sm:space-y-3">
              {MANIFESTO_LINES.map((line, i) => {
                const lineStart = 0.83 + i * 0.035;
                const lit = smoothstep(rangeProgress(progress, lineStart, lineStart + 0.06));
                return (
                  <p
                    key={line.text}
                    className={`font-display text-3xl font-semibold leading-[1.08] tracking-[-0.045em] transition-colors sm:text-5xl lg:text-6xl ${
                      line.accent ? "text-cobalt" : "text-alabaster"
                    }`}
                    style={{
                      opacity: 0.22 + lit * 0.78,
                      transform: `translate3d(0, ${(1 - lit) * 14}px, 0)`,
                    }}
                  >
                    {line.text}
                  </p>
                );
              })}
            </div>

            <div
              className="mt-10 flex flex-wrap items-center justify-center gap-4"
              style={{
                opacity: smoothstep(rangeProgress(progress, 0.9, 0.96)),
              }}
            >
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-cobalt px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-obsidian transition-opacity hover:opacity-90"
              >
                Start a Project
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/works"
                className="inline-flex items-center gap-2 rounded-full border border-alabaster/20 px-6 py-3 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-alabaster transition-colors hover:border-cobalt hover:text-cobalt"
              >
                Explore All Work
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Subtle Scroll Hint */}
        <div className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.18em] text-stone">
          <span>KEEP SCROLLING</span>
          <span className="hidden sm:inline">WEBSITES · BRANDING · APPS</span>
        </div>
      </div>
    </section>
  );
}
