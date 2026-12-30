"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowUpRight } from "lucide-react";
import { MagneticHeroCanvas } from "./MagneticHeroCanvas";
import { MagneticButton } from "./MagneticButton";

export function HomeHero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isFine = window.matchMedia("(pointer: fine)").matches;

    const ctx = gsap.context(() => {
      if (prefersReduced) {
        gsap.set("[data-hero]", { autoAlpha: 1, y: 0 });
        return;
      }

      gsap.set("[data-hero='eyebrow']", { autoAlpha: 0, y: 16 });
      gsap.set("[data-hero='headline']", { autoAlpha: 0, y: 34 });
      gsap.set("[data-hero='desc']", { autoAlpha: 0, y: 20 });
      gsap.set("[data-hero='actions']", { autoAlpha: 0, y: 16 });
      gsap.set("[data-hero='bottom']", { autoAlpha: 0, y: 16 });

      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .to("[data-hero='eyebrow']", { autoAlpha: 1, y: 0, duration: 0.8 }, 0.18)
        .to("[data-hero='headline']", { autoAlpha: 1, y: 0, duration: 1.1, ease: "power4.out" }, 0.32)
        .to("[data-hero='desc']", { autoAlpha: 1, y: 0, duration: 0.85 }, 0.65)
        .to("[data-hero='actions']", { autoAlpha: 1, y: 0, duration: 0.75 }, 0.82)
        .to("[data-hero='bottom']", { autoAlpha: 1, y: 0, duration: 0.8 }, 0.95);
    }, el);

    // Soft acid-lime ambient cursor glow inside hero
    let removeGlow: (() => void) | undefined;
    const glow = glowRef.current;
    if (!prefersReduced && isFine && glow) {
      const xTo = gsap.quickTo(glow, "x", { duration: 0.5, ease: "power2.out" });
      const yTo = gsap.quickTo(glow, "y", { duration: 0.5, ease: "power2.out" });
      const onMove = (e: PointerEvent) => {
        const rect = el.getBoundingClientRect();
        if (e.clientY >= rect.top && e.clientY <= rect.bottom) {
          glow.style.opacity = "1";
          xTo(e.clientX - rect.left);
          yTo(e.clientY - rect.top);
        } else {
          glow.style.opacity = "0";
        }
      };
      const onLeave = () => {
        glow.style.opacity = "0";
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);
      removeGlow = () => {
        window.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerleave", onLeave);
      };
    }

    return () => {
      ctx.revert();
      removeGlow?.();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Ryzena Studio Introduction"
      style={{
        background:
          "radial-gradient(ellipse at 50% 44%, rgba(40, 46, 61, 0.25), transparent 55%), #08090d",
      }}
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden pt-28 pb-6 sm:pt-32 sm:pb-7"
    >
      {/* Interactive Acid-Lime Magnetic Vortex + Rotating Natural Earth Globe */}
      <MagneticHeroCanvas />

      {/* Soft acid-lime ambient cursor glow */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 z-[1] hidden h-[260px] w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 mix-blend-screen transition-opacity duration-300 md:block"
        style={{
          background: "radial-gradient(circle, rgba(197, 255, 101, 0.08), transparent 68%)",
        }}
      />

      {/* Film grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] ryzena-aura-grain"
      />

      {/* Centered Editorial Hero Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1000px] flex-1 items-center justify-center px-6 py-10 text-center sm:px-10">
        <div className="relative w-full max-w-[880px]">
          {/* Soft dark radial readability cushion behind typography */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-10 -inset-y-12 -z-10"
            style={{
              background:
                "radial-gradient(ellipse 68% 62% at 50% 50%, rgba(8, 9, 13, 0.82) 0%, rgba(8, 9, 13, 0.54) 48%, rgba(8, 9, 13, 0) 80%)",
            }}
          />

          <p
            data-hero="eyebrow"
            className="mb-6 font-mono-tech text-[11px] uppercase tracking-[0.18em] text-cobalt opacity-0 drop-shadow-[0_2px_14px_rgba(8,9,13,0.95)]"
          >
            Websites · Branding · Digital Products
          </p>

          <h1
            data-hero="headline"
            className="m-0 text-balance font-display text-[clamp(44px,11.5vw,70px)] font-semibold leading-[1.01] tracking-[-0.04em] text-alabaster opacity-0 drop-shadow-[0_4px_28px_rgba(8,9,13,0.9)] sm:text-[clamp(54px,7.6vw,102px)] sm:tracking-[-0.045em]"
          >
            We turn your ideas
            <br />
            <span className="text-[#9ea4b2]">into websites that work.</span>
          </h1>

          <p
            data-hero="desc"
            className="mx-auto mt-7 max-w-[340px] text-balance text-[clamp(14px,1.55vw,17px)] leading-[1.8] text-[#d2d6df] opacity-0 drop-shadow-[0_2px_18px_rgba(8,9,13,0.95)] sm:max-w-[540px]"
          >
            You don&apos;t need to know code or complicated tech. Tell us what your business needs,
            and we&apos;ll handle the branding, design, setup, and launch—step by step.
          </p>

          <div
            data-hero="actions"
            className="mt-9 flex flex-wrap items-center justify-center gap-6 opacity-0"
          >
            <MagneticButton
              href="/contact"
              variant="primary"
              track={{ name: "cta_click", label: "hero_start_project" }}
            >
              Start a Project
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </MagneticButton>

            <Link
              href="/works"
              className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.15em] text-alabaster/85 transition-colors hover:text-cobalt drop-shadow-[0_1px_10px_rgba(8,9,13,0.95)]"
            >
              See Our Work ↗
            </Link>
          </div>
        </div>
      </div>

      {/* Minimal 3-Column Bottom Telemetry Bar (centered on mobile, 3-col on desktop) */}
      <div
        data-hero="bottom"
        className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-col items-center justify-between gap-3 px-6 pt-4 text-center font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#727783] opacity-0 sm:flex-row sm:items-end sm:px-[5vw] sm:text-left"
      >
        <div className="leading-[1.7]">
          Branding · Websites · Web Apps
          <br />
          <strong className="font-normal text-[#b8bbc3]">Working Worldwide</strong>
        </div>

        <div className="hidden text-center leading-[1.7] sm:block">
          Friendly digital studio
          <br />
          Simple process. Real results.
        </div>

        <a
          href="#selected-work"
          className="text-[#a6a9b2] transition-colors hover:text-cobalt"
        >
          EXPLORE WORK ↓
        </a>
      </div>
    </section>
  );
}
