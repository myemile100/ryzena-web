"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

interface FluidDropSectionProps {
  children: React.ReactNode;
  id?: string;
  tone?: "lime" | "white" | "glass";
}

/**
 * Fluid liquid water-drop fill transition ("lime" #c5ff65, "white" #f4f3f0, or "glass" dark frosted obsidian):
 * - When entering viewport: a luminous liquid droplet falls from the top edge,
 *   impacts with expanding concentric fluid ripples, and floods the entire section
 *   in a smooth radial liquid wave—then reveals typography cleanly.
 */
export function FluidDropSection({
  children,
  id,
  tone = "lime",
}: FluidDropSectionProps) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const dropRef = useRef<SVGSVGElement | null>(null);
  const rippleOneRef = useRef<HTMLDivElement | null>(null);
  const rippleTwoRef = useRef<HTMLDivElement | null>(null);
  const fillRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  const isWhite = tone === "white";
  const isGlass = tone === "glass";

  useEffect(() => {
    const outer = outerRef.current;
    const drop = dropRef.current;
    const rippleOne = rippleOneRef.current;
    const rippleTwo = rippleTwoRef.current;
    const fill = fillRef.current;
    const content = contentRef.current;
    if (!outer || !drop || !rippleOne || !rippleTwo || !fill || !content) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      gsap.set(fill, { clipPath: "circle(160% at 50% 14%)", opacity: 1 });
      gsap.set(content, { opacity: 1, y: 0 });
      gsap.set([drop, rippleOne, rippleTwo], { opacity: 0 });
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    let activeTl: gsap.core.Timeline | null = null;

    gsap.set(fill, { clipPath: "circle(0% at 50% 14%)", opacity: 1 });
    gsap.set(content, { opacity: 0, y: 22 });
    gsap.set(drop, { y: -90, scaleX: 0.75, scaleY: 1.35, opacity: 0, transformOrigin: "50% 80%" });
    gsap.set([rippleOne, rippleTwo], { scale: 0.1, opacity: 0 });

    const playDropFill = () => {
      activeTl?.kill();
      activeTl = gsap.timeline({ delay: 0.08 });

      activeTl
        .set(fill, { clipPath: "circle(0% at 50% 14%)", opacity: 1 })
        .set(content, { opacity: 0, y: 22 })
        .set([rippleOne, rippleTwo], { scale: 0.1, opacity: 0 })
        .fromTo(
          drop,
          { y: -96, scaleX: 0.7, scaleY: 1.4, opacity: 0 },
          { y: 12, scaleX: 1.15, scaleY: 0.78, opacity: 1, duration: 0.38, ease: "power3.in" }
        )
        .to(drop, {
          scaleX: 1.9,
          scaleY: 0.25,
          opacity: 0,
          duration: 0.14,
          ease: "power2.out",
        })
        .fromTo(
          rippleOne,
          { scale: 0.15, opacity: 0.85 },
          { scale: 3.4, opacity: 0, duration: 0.85, ease: "power2.out" },
          "<"
        )
        .fromTo(
          rippleTwo,
          { scale: 0.15, opacity: 0.65 },
          { scale: 4.8, opacity: 0, duration: 1.05, ease: "power2.out" },
          "<+0.08"
        )
        .to(
          fill,
          {
            clipPath: "circle(160% at 50% 14%)",
            duration: 1.05,
            ease: "power3.inOut",
          },
          "<+0.02"
        )
        .to(
          content,
          {
            opacity: 1,
            y: 0,
            duration: 0.52,
            ease: "power3.out",
          },
          "-=0.58"
        );
    };

    const playDrain = () => {
      activeTl?.kill();
      activeTl = gsap.timeline();

      activeTl
        .to(content, {
          opacity: 0,
          y: 14,
          duration: 0.2,
          ease: "power2.in",
        })
        .to(
          fill,
          {
            clipPath: "circle(0% at 50% 14%)",
            duration: 0.55,
            ease: "power3.inOut",
          },
          "-=0.06"
        );
    };

    const st = ScrollTrigger.create({
      trigger: outer,
      start: "top 62%",
      end: "bottom 22%",
      onEnter: playDropFill,
      onEnterBack: playDropFill,
      onLeaveBack: playDrain,
      onLeave: playDrain,
    });

    if (st.isActive) {
      playDropFill();
    }

    return () => {
      activeTl?.kill();
      st.kill();
    };
  }, []);

  return (
    <div ref={outerRef} id={id} className="relative overflow-hidden bg-obsidian">
      {/* Falling Liquid Water Droplet */}
      <svg
        ref={dropRef}
        width="30"
        height="44"
        viewBox="0 0 30 44"
        fill="none"
        aria-hidden="true"
        className={`pointer-events-none absolute top-[12%] left-1/2 z-30 -translate-x-1/2 -translate-y-1/2 will-change-transform ${
          isWhite
            ? "drop-shadow-[0_0_24px_rgba(244,243,240,0.9)]"
            : "drop-shadow-[0_0_22px_rgba(197,255,101,0.85)]"
        }`}
      >
        <path
          d="M15 2C15 2 28 19.2 28 29C28 36.18 22.18 42 15 42C7.82 42 2 36.18 2 29C2 19.2 15 2 15 2Z"
          fill={isWhite ? "#f4f3f0" : "#c5ff65"}
        />
        <ellipse
          cx="10.5"
          cy="28"
          rx="2.6"
          ry="5"
          transform="rotate(-14 10.5 28)"
          fill="#ffffff"
          fillOpacity={isWhite ? "0.85" : "0.45"}
        />
      </svg>

      {/* Expanding Concentric Fluid Ripples */}
      <div
        ref={rippleOneRef}
        aria-hidden="true"
        className={`pointer-events-none absolute top-[14%] left-1/2 z-20 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 will-change-transform ${
          isWhite ? "border-[#f4f3f0]" : "border-[#c5ff65]"
        }`}
      />
      <div
        ref={rippleTwoRef}
        aria-hidden="true"
        className={`pointer-events-none absolute top-[14%] left-1/2 z-20 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full border will-change-transform ${
          isWhite ? "border-[#f4f3f0]/65" : "border-[#c5ff65]/70"
        }`}
      />

      {/* Full-Bleed Fluid Liquid Fill Layer */}
      <div
        ref={fillRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 will-change-[clip-path]"
        style={{
          background: isGlass
            ? "radial-gradient(ellipse 85% 68% at 50% 12%, #c9e194 0%, #b5d27b 52%, #a2c267 100%)"
            : isWhite
            ? "radial-gradient(ellipse 90% 70% at 50% 10%, #ffffff 0%, #f4f3f0 52%, #e9e8e3 100%)"
            : "radial-gradient(ellipse 90% 70% at 50% 10%, #d8ff8f 0%, #c5ff65 48%, #b3f24b 100%)",
        }}
      >
        {isGlass && (
          <div
            className="absolute inset-0 bg-white/12 backdrop-blur-[20px]"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(8,9,13,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(8,9,13,0.045) 1px, transparent 1px)",
              backgroundSize: "64px 64px",
            }}
          />
        )}
      </div>

      {/* Foreground Content */}
      <div
        ref={contentRef}
        className="relative z-10 text-obsidian will-change-[opacity,transform]"
      >
        {children}
      </div>
    </div>
  );
}
