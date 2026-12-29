"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

interface ScrollThemeBandProps {
  children: React.ReactNode;
  variant: "warm-light" | "cool-light";
  className?: string;
  id?: string;
}

/**
 * High-impact CRT TV-on / TV-off viewport transition:
 * - Delayed trigger (top 54% + 0.14s beat) so the user clearly watches the dark frame ignite.
 * - TV On: center phosphor dot spark -> bright 4px horizontal beam -> vertical snap open -> phosphor flash dissolve -> content reveal.
 * - TV Off: content cut -> vertical collapse into bright horizontal beam -> horizontal collapse to glowing center dot -> phosphor dot fade-out.
 */
export function ScrollThemeBand({
  children,
  variant,
  className = "",
  id,
}: ScrollThemeBandProps) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const surfaceRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const scanlineRef = useRef<HTMLDivElement | null>(null);
  const sparkDotRef = useRef<HTMLDivElement | null>(null);
  const flashRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const surface = surfaceRef.current;
    const content = contentRef.current;
    const scanline = scanlineRef.current;
    const sparkDot = sparkDotRef.current;
    const flash = flashRef.current;
    if (!outer || !surface || !content || !scanline || !sparkDot || !flash) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      gsap.set(surface, { scaleX: 1, scaleY: 1, opacity: 1 });
      gsap.set(content, { opacity: 1 });
      gsap.set([scanline, sparkDot, flash], { opacity: 0 });
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    let activeTl: gsap.core.Timeline | null = null;

    // Resting "TV Off" state
    gsap.set(surface, {
      scaleX: 0,
      scaleY: 0.005,
      opacity: 0,
      transformOrigin: "50% 22%",
    });
    gsap.set(content, { opacity: 0, y: 12 });
    gsap.set(scanline, { scaleX: 0, opacity: 0, top: "22%", transformOrigin: "50% 50%" });
    gsap.set(sparkDot, { scale: 0, opacity: 0, top: "22%" });
    gsap.set(flash, { opacity: 0 });

    const playTvOn = (edge: "top" | "bottom") => {
      const originY = edge === "top" ? "22%" : "78%";
      activeTl?.kill();
      activeTl = gsap.timeline({ delay: 0.14 });

      activeTl
        .set(surface, { opacity: 0, scaleY: 0.005, scaleX: 0, transformOrigin: `50% ${originY}` })
        .set(scanline, { opacity: 0, scaleX: 0, top: originY })
        .set(sparkDot, { opacity: 1, scale: 0, top: originY })
        .set(flash, { opacity: 0 })
        .set(content, { opacity: 0, y: 14 })
        // 1. Center phosphor spark ignites
        .to(sparkDot, {
          scale: 1.5,
          duration: 0.14,
          ease: "power2.out",
        })
        // 2. Horizontal scanline beam shoots across the entire width
        .set(surface, { opacity: 1 })
        .set(scanline, { opacity: 1 })
        .to([surface, scanline], {
          scaleX: 1,
          duration: 0.28,
          ease: "power4.out",
        })
        .to(
          sparkDot,
          {
            scale: 0,
            opacity: 0,
            duration: 0.16,
            ease: "power2.in",
          },
          "<"
        )
        // Brief dramatic CRT charge hold
        .to({}, { duration: 0.08 })
        // 3. Screen snaps open vertically with bright phosphor flash
        .to(surface, {
          scaleY: 1,
          duration: 0.62,
          ease: "expo.out",
        })
        .fromTo(
          flash,
          { opacity: 0.72 },
          { opacity: 0, duration: 0.45, ease: "power2.out" },
          "<"
        )
        .to(
          scanline,
          {
            opacity: 0,
            duration: 0.32,
            ease: "power2.out",
          },
          "<+0.06"
        )
        // 4. Case studies resolve cleanly onto the white surface
        .to(
          content,
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            ease: "power3.out",
          },
          "-=0.34"
        );
    };

    const playTvOff = (edge: "top" | "bottom") => {
      const originY = edge === "top" ? "22%" : "78%";
      activeTl?.kill();
      activeTl = gsap.timeline();

      activeTl
        .set(surface, { transformOrigin: `50% ${originY}` })
        .set(scanline, { top: originY })
        .set(sparkDot, { top: originY, scale: 0, opacity: 0 })
        // 1. Quick phosphor flash + content cut
        .to(content, {
          opacity: 0,
          duration: 0.14,
          ease: "power2.in",
        })
        .fromTo(
          flash,
          { opacity: 0 },
          { opacity: 0.55, duration: 0.14, ease: "power2.in" },
          "<"
        )
        // 2. Vertical collapse into a blazing horizontal CRT line
        .to(
          surface,
          {
            scaleY: 0.005,
            duration: 0.34,
            ease: "power4.in",
          },
          "-=0.04"
        )
        .to(
          scanline,
          {
            opacity: 1,
            scaleX: 1,
            duration: 0.18,
            ease: "power2.out",
          },
          "-=0.18"
        )
        .set(flash, { opacity: 0 })
        // 3. Horizontal beam collapses inward into a single glowing dot
        .to([surface, scanline], {
          scaleX: 0,
          duration: 0.28,
          ease: "power4.in",
        })
        .to(
          sparkDot,
          {
            opacity: 1,
            scale: 1.35,
            duration: 0.14,
            ease: "power2.out",
          },
          "-=0.1"
        )
        .set([surface, scanline], { opacity: 0 })
        // 4. Classic CRT center dot lingers briefly, then fades to black
        .to(sparkDot, {
          scale: 0,
          opacity: 0,
          duration: 0.26,
          delay: 0.08,
          ease: "power3.in",
        });
    };

    const st = ScrollTrigger.create({
      trigger: outer,
      start: "top 54%",
      end: "bottom 42%",
      onEnter: () => playTvOn("top"),
      onEnterBack: () => playTvOn("bottom"),
      onLeave: () => playTvOff("bottom"),
      onLeaveBack: () => playTvOff("top"),
    });

    if (st.isActive) {
      playTvOn("top");
    }

    return () => {
      activeTl?.kill();
      st.kill();
    };
  }, []);

  const surfaceBg = variant === "warm-light" ? "bg-[#f4f3f0]" : "bg-[#efeff2]";

  return (
    <div ref={outerRef} id={id} className="relative overflow-hidden bg-obsidian">
      {/* Center phosphor spark dot (TV on ignition & TV off afterglow) */}
      <div
        ref={sparkDotRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 z-30 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_28px_10px_rgba(244,243,240,0.95),0_0_52px_16px_rgba(197,255,101,0.75)] will-change-transform"
      />

      {/* Blazing horizontal CRT scanline beam */}
      <div
        ref={scanlineRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 z-20 h-[4px] -translate-y-1/2 bg-white shadow-[0_0_32px_8px_rgba(244,243,240,0.85),0_0_56px_14px_rgba(197,255,101,0.55)] will-change-transform"
      />

      <div
        ref={surfaceRef}
        className={`relative overflow-hidden text-obsidian will-change-transform ${surfaceBg} ${className}`}
      >
        {/* Brief phosphor flash overlay when snapping open/shut */}
        <div
          ref={flashRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 bg-white mix-blend-screen will-change-[opacity]"
        />

        <div ref={contentRef} className="will-change-[opacity,transform]">
          {children}
        </div>
      </div>
    </div>
  );
}
