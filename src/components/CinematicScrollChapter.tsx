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
  const trackViewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const [progress, setProgress] = useState(0);
  const [maxPanPx, setMaxPanPx] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onMqChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onMqChange);

    const measureTrack = () => {
      const vp = trackViewportRef.current;
      const track = trackRef.current;
      if (!vp || !track) return;
      const overflow = Math.max(0, track.scrollWidth - vp.clientWidth);
      setMaxPanPx(overflow);
    };

    measureTrack();
    window.addEventListener("resize", measureTrack);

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
      // Smooth, even cinematic damping (symmetric forward & reverse)
      currentP += (targetP - currentP) * 0.085;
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
      window.removeEventListener("resize", measureTrack);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Reduced-motion static fallback
  if (reducedMotion) {
    return (
      <section className="border-t border-alabaster/[0.08] bg-obsidian py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-cobalt">
            Ryzena // Craft Reel
          </p>
          <h2 className="mt-5 max-w-4xl font-display text-4xl font-semibold leading-[1.05] tracking-[-0.05em] text-alabaster sm:text-6xl">
            We don&apos;t build templates.{" "}
            <span className="text-cobalt">We engineer digital presence that converts.</span>
          </h2>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PROJECTS.map((project) => (
              <Link
                key={project.slug}
                href={`/works/${project.slug}`}
                className="group overflow-hidden rounded-xl border border-alabaster/10 bg-surface"
              >
                <div className="aspect-[16/10] overflow-hidden">
                  <img
                    src={project.heroImage}
                    alt={project.heroImageAlt}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <p className="font-display text-base font-semibold text-alabaster">
                    {project.title}
                  </p>
                  <p className="mt-1 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-stone">
                    {project.category}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Act 1: Aperture Reveal (0.00 -> 0.22) — symmetric smoothstep so forward & reverse feel identical
  const act1In = smoothstep(rangeProgress(progress, 0.01, 0.14));
  const act1Out = smoothstep(rangeProgress(progress, 0.16, 0.22));
  const act1Opacity = clamp(1 - act1Out);

  const splitOffset = (1 - act1In) * 12 + act1Out * 12;
  const insetY = Math.max(0, 30 * (1 - act1In));
  const insetX = Math.max(0, 24 * (1 - act1In));

  // Act 2: Constant-speed 1:1 Horizontal Filmstrip (0.21 -> 0.80)
  // Calm dwell at start (0.21-0.28) and at end (0.70-0.75) so neither forward nor reverse scrolling ever rushes
  const act2In = smoothstep(rangeProgress(progress, 0.21, 0.27));
  const act2Pan = rangeProgress(progress, 0.28, 0.7);
  const act2Out = smoothstep(rangeProgress(progress, 0.74, 0.8));
  const act2Opacity = clamp(act2In * (1 - act2Out));

  const translatePx = -(act2Pan * maxPanPx);
  const ghostTextX = -4 + act2Pan * 14;
  const activeProjectIdx = Math.min(
    PROJECTS.length - 1,
    Math.floor(act2Pan * PROJECTS.length)
  );

  // Act 3: Editorial Focus-Pull Manifesto (0.79 -> 1.00) with calm hold at the end before un-pinning
  const act3In = smoothstep(rangeProgress(progress, 0.79, 0.86));
  const act3Scale = 0.96 + act3In * 0.04;

  const activeChapter =
    progress < 0.22
      ? "01 / 03 · APERTURE"
      : progress < 0.78
      ? `02 / 03 · FILMSTRIP (${String(activeProjectIdx + 1).padStart(2, "0")}/${String(
          PROJECTS.length
        ).padStart(2, "0")})`
      : "03 / 03 · MANIFESTO";

  const pctDisplay = String(Math.round(progress * 100)).padStart(2, "0");

  return (
    <section
      ref={containerRef}
      aria-label="Ryzena Cinematic Showcase"
      className="relative h-[440vh] bg-[#06070a] sm:h-[560vh]"
    >
      {/* Sticky Full-Viewport Cinema Stage */}
      <div className="sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden px-5 py-24 sm:px-10 sm:py-28">
        {/* Ambient Moving Radial Spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(circle at ${22 + progress * 58}% ${
              35 + Math.sin(progress * Math.PI) * 25
            }%, rgba(197, 255, 101, 0.11) 0%, rgba(6, 7, 10, 0) 54%)`,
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

          {/* ACT 2: Exact-Measured Horizontal Widescreen Filmstrip */}
          <div
            ref={trackViewportRef}
            className="absolute inset-0 flex flex-col justify-center overflow-hidden"
            style={{
              opacity: act2Opacity,
              pointerEvents: act2Opacity > 0.35 ? "auto" : "none",
              visibility: act2Opacity > 0.01 ? "visible" : "hidden",
            }}
          >
            {/* Counter-scrolling Ghost Marquee Behind Cards */}
            <p
              aria-hidden="true"
              className="pointer-events-none select-none whitespace-nowrap font-display text-[11vw] font-bold leading-none tracking-[-0.06em] text-alabaster/[0.035]"
              style={{ transform: `translate3d(${ghostTextX}%, 0, 0)` }}
            >
              WEBSITES · BRANDING · APPS · GROWTH
            </p>

            {/* Horizontal Sliding Filmstrip — Exact pixel pan from first card to last card */}
            <div
              ref={trackRef}
              className="relative -mt-10 flex w-max items-stretch gap-6 pr-6 sm:-mt-16 sm:gap-8 sm:pr-10"
              style={{
                transform: `translate3d(${translatePx}px, 0, 0)`,
                willChange: "transform",
              }}
            >
              {PROJECTS.map((project, index) => (
                <Link
                  key={project.slug}
                  href={`/works/${project.slug}`}
                  className="group relative w-[82vw] shrink-0 overflow-hidden rounded-2xl border border-alabaster/12 bg-obsidian/90 transition-colors hover:border-cobalt/60 sm:w-[54vw] lg:w-[40vw]"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden">
                    <img
                      src={project.heroImage}
                      alt={project.heroImageAlt}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex items-end justify-between gap-4 p-5 sm:p-6">
                    <div>
                      <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-cobalt">
                        0{index + 1} / {project.category}
                      </span>
                      <h3 className="mt-1.5 font-display text-xl font-semibold tracking-tight text-alabaster sm:text-2xl">
                        {project.title}
                      </h3>
                    </div>
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-alabaster/15 text-alabaster transition-colors group-hover:border-cobalt group-hover:bg-cobalt group-hover:text-obsidian">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>

            {/* Subtle Filmstrip Progress Bar */}
            <div className="mt-6 flex items-center justify-between gap-4">
              <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-alabaster/10">
                <div
                  className="h-full rounded-full bg-cobalt"
                  style={{ width: `${Math.max(8, Math.round(act2Pan * 100))}%` }}
                />
              </div>
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-stone">
                {String(activeProjectIdx + 1).padStart(2, "0")} / {String(PROJECTS.length).padStart(2, "0")} PROJECTS
              </span>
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
                const lineStart = 0.81 + i * 0.035;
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
                opacity: smoothstep(rangeProgress(progress, 0.88, 0.94)),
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
