"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Check } from "lucide-react";
import { SITE_CONFIG } from "@/data/site";

interface ConversionBannerProps {
  eyebrow?: string;
  title?: string;
  description?: string;
  primaryLabel?: string;
  hoverLabel?: string;
  primaryHref?: string;
}

const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789✦/#→";

function splitHeadline(text: string): [string, string] {
  const words = text.trim().split(/\s+/);
  if (words.length <= 2) return [text, ""];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
}

export function ConversionBanner({
  eyebrow = "Let's Talk",
  title = "Have an idea? Let's build it together.",
  description = "Not sure where to start or what tech you need? Tell us what you're trying to achieve and we'll reply within 1–2 business days.",
  primaryLabel = "Tell Us About Your Idea",
  hoverLabel = "Let's Make It Real",
  primaryHref = "/contact",
}: ConversionBannerProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgLayerRef = useRef<HTMLDivElement | null>(null);
  const oceanCurtainRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const btnRef = useRef<HTMLAnchorElement | null>(null);
  const arrowWrapRef = useRef<HTMLSpanElement | null>(null);
  const scrambleRafRef = useRef<number>(0);

  const [hoveredBtn, setHoveredBtn] = useState(false);
  const [displayLabel, setDisplayLabel] = useState(primaryLabel);
  const [copied, setCopied] = useState(false);
  const boostRef = useRef(0);

  const [lineOne, lineTwo] = splitHeadline(title);

  // Sync resting label if prop changes
  useEffect(() => {
    setDisplayLabel(primaryLabel);
  }, [primaryLabel]);

  // Text Scramble micro-interaction (left-to-right glyph resolution)
  const runScramble = (targetText: string) => {
    cancelAnimationFrame(scrambleRafRef.current);

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setDisplayLabel(targetText);
      return;
    }

    const totalFrames = 24;
    let frame = 0;

    const tick = () => {
      frame += 1;
      const progress = frame / totalFrames;
      const resolvedCount = Math.floor(progress * targetText.length);

      let next = "";
      for (let i = 0; i < targetText.length; i++) {
        const ch = targetText[i];
        if (ch === " ") {
          next += " ";
        } else if (i < resolvedCount) {
          next += ch;
        } else {
          const randIdx = Math.floor(Math.random() * SCRAMBLE_CHARS.length);
          next += SCRAMBLE_CHARS[randIdx];
        }
      }

      setDisplayLabel(next);

      if (frame < totalFrames) {
        scrambleRafRef.current = requestAnimationFrame(tick);
      } else {
        setDisplayLabel(targetText);
      }
    };

    scrambleRafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => cancelAnimationFrame(scrambleRafRef.current);
  }, []);

  // Sync CTA hover boost into the 60fps wave animation loop
  useEffect(() => {
    gsap.to(boostRef, {
      current: hoveredBtn ? 1 : 0,
      duration: 0.6,
      ease: "power2.out",
    });
  }, [hoveredBtn]);

  // 1. Live 60fps Full-Bleed Animated Liquid Waves (refracted through frosted glass)
  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let width = 0;
    let height = 0;
    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, active: false };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      width = section.clientWidth;
      height = section.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onMove = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      if (e.clientY >= rect.top && e.clientY <= rect.bottom) {
        pointer.tx = (e.clientX - rect.left) / Math.max(1, rect.width);
        pointer.ty = (e.clientY - rect.top) / Math.max(1, rect.height);
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });

    let t = 0;

    const drawWaveBand = (
      yBaseRatio: number,
      amp: number,
      freq: number,
      speed: number,
      phase: number,
      topColor: string,
      bottomColor: string,
      strokeColor: string
    ) => {
      const boost = boostRef.current;
      const mx = pointer.x * width;
      const my = pointer.y * height;

      ctx.beginPath();
      ctx.moveTo(0, height);

      for (let x = 0; x <= width + 24; x += 18) {
        const nx = x / Math.max(1, width);
        const dist = Math.abs(x - mx);
        const influence = Math.max(0, 1 - dist / (width * 0.34));
        const pointerPull = pointer.active ? influence * (my - height * yBaseRatio) * 0.34 : 0;

        const y =
          height * yBaseRatio +
          Math.sin(nx * freq + t * speed + phase) * (amp * (1 + boost * 0.45)) +
          Math.cos(nx * (freq * 0.55) - t * (speed * 0.7) + phase) * (amp * 0.45) +
          pointerPull;

        ctx.lineTo(x, y);
      }

      ctx.lineTo(width, height);
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, height * (yBaseRatio - 0.25), 0, height);
      grad.addColorStop(0, topColor);
      grad.addColorStop(1, bottomColor);
      ctx.fillStyle = grad;
      ctx.fill();

      // Luminous crest edge
      ctx.beginPath();
      for (let x = 0; x <= width + 24; x += 18) {
        const nx = x / Math.max(1, width);
        const dist = Math.abs(x - mx);
        const influence = Math.max(0, 1 - dist / (width * 0.34));
        const pointerPull = pointer.active ? influence * (my - height * yBaseRatio) * 0.34 : 0;
        const y =
          height * yBaseRatio +
          Math.sin(nx * freq + t * speed + phase) * (amp * (1 + boost * 0.45)) +
          Math.cos(nx * (freq * 0.55) - t * (speed * 0.7) + phase) * (amp * 0.45) +
          pointerPull;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2.5 + boost * 1.5;
      ctx.stroke();
    };

    const draw = () => {
      const boost = boostRef.current;
      t += prefersReduced ? 0 : 0.022 + boost * 0.012;
      pointer.x += (pointer.tx - pointer.x) * 0.065;
      pointer.y += (pointer.ty - pointer.y) * 0.065;

      // Obsidian base
      ctx.fillStyle = "#08090d";
      ctx.fillRect(0, 0, width, height);

      // Interactive glowing pointer orb behind glass
      const mx = pointer.x * width;
      const my = pointer.y * height;
      const orb = ctx.createRadialGradient(
        mx,
        my,
        12,
        mx,
        my,
        Math.max(width, height) * (0.34 + boost * 0.14)
      );
      orb.addColorStop(0, `rgba(197, 255, 101, ${0.34 + boost * 0.22})`);
      orb.addColorStop(0.45, `rgba(74, 222, 128, ${0.14 + boost * 0.08})`);
      orb.addColorStop(1, "rgba(8, 9, 13, 0)");
      ctx.fillStyle = orb;
      ctx.fillRect(0, 0, width, height);

      // 3 Layered Flowing Liquid Waves (clearly visible through frosted fluted glass)
      drawWaveBand(
        0.52,
        46,
        5.2,
        1.05,
        0.0,
        "rgba(205, 230, 215, 0.22)",
        "rgba(8, 9, 13, 0.0)",
        "rgba(220, 240, 225, 0.28)"
      );
      drawWaveBand(
        0.64,
        54,
        6.0,
        1.35,
        1.9,
        "rgba(74, 222, 128, 0.44)",
        "rgba(16, 68, 38, 0.06)",
        "rgba(134, 239, 172, 0.55)"
      );
      drawWaveBand(
        0.74,
        44,
        4.6,
        1.65,
        3.7,
        "rgba(197, 255, 101, 0.62)",
        "rgba(8, 9, 13, 0.12)",
        "rgba(197, 255, 101, 0.9)"
      );

      if (!prefersReduced) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  // 2. GSAP Bidirectional Wavy Ocean Cinematic Entrance & Exit:
  //    A luminous rolling ocean-wave curtain swells up from the bottom edge,
  //    flooding open the wavy glassmorphism stage while the CTA rises buoyantly.
  useEffect(() => {
    const section = sectionRef.current;
    const bgLayer = bgLayerRef.current;
    const oceanCurtain = oceanCurtainRef.current;
    const content = contentRef.current;
    if (!section || !bgLayer || !oceanCurtain || !content) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const items = content.querySelectorAll("[data-cta-item]");
      const waveSvgs = oceanCurtain.querySelectorAll("[data-ocean-wave]");

      // Continuous subtle horizontal ocean drift on the wave curtain paths
      gsap.to(waveSvgs[0], {
        xPercent: -25,
        duration: 4.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
      if (waveSvgs[1]) {
        gsap.to(waveSvgs[1], {
          xPercent: 25,
          duration: 6,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 95%",
          end: "bottom 5%",
          scrub: 0.85,
        },
      });

      // Phase 1 (0% -> 34%): Rolling ocean wave surges up & washes over the viewport
      tl.fromTo(
        oceanCurtain,
        { yPercent: 105, opacity: 0.95 },
        { yPercent: -115, opacity: 0, duration: 0.34, ease: "sine.inOut" },
        0
      )
        .fromTo(
          bgLayer,
          { clipPath: "inset(100% 0% 0% 0%)", opacity: 0.45, scale: 1.08 },
          { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, scale: 1, duration: 0.3, ease: "power2.out" },
          0.02
        )
        // Buoyant tide reveal for centered CTA content
        .fromTo(
          items,
          { opacity: 0, y: 68, rotate: -1.4, filter: "blur(7px)" },
          {
            opacity: 1,
            y: 0,
            rotate: 0,
            filter: "blur(0px)",
            stagger: 0.055,
            duration: 0.28,
            ease: "power3.out",
          },
          0.1
        )
        // Phase 2 (34% -> 72%): Calm open ocean hold in viewport center
        .to(items, { opacity: 1, y: 0, duration: 0.34 }, 0.38)
        // Phase 3 (72% -> 100%): Ebb-tide exit as user scrolls past
        .to(
          items,
          {
            opacity: 0,
            y: -58,
            rotate: 1.2,
            filter: "blur(6px)",
            stagger: 0.04,
            duration: 0.26,
            ease: "sine.in",
          },
          0.74
        )
        .to(
          bgLayer,
          { clipPath: "inset(0% 0% 100% 0%)", opacity: 0.35, scale: 1.05, duration: 0.26, ease: "sine.inOut" },
          0.74
        );
    }, section);

    return () => ctx.revert();
  }, []);

  // 3. Magnetic pointer pull micro-interaction on button + independent arrow drift
  const handleBtnEnter = () => {
    setHoveredBtn(true);
    runScramble(hoverLabel);
  };

  const handleBtnMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const btn = btnRef.current;
    if (!btn) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = btn.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.24;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.24;
    gsap.to(btn, { x: dx, y: dy, duration: 0.35, ease: "power3.out" });
    if (arrowWrapRef.current) {
      gsap.to(arrowWrapRef.current, {
        x: dx * 0.35,
        y: dy * 0.35,
        duration: 0.28,
        ease: "power2.out",
      });
    }
  };

  const handleBtnLeave = () => {
    setHoveredBtn(false);
    runScramble(primaryLabel);
    const btn = btnRef.current;
    if (btn) {
      gsap.to(btn, { x: 0, y: 0, duration: 0.55, ease: "elastic.out(1, 0.45)" });
    }
    if (arrowWrapRef.current) {
      gsap.to(arrowWrapRef.current, {
        x: 0,
        y: 0,
        duration: 0.5,
        ease: "elastic.out(1, 0.5)",
      });
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${SITE_CONFIG.email}`;
    }
  };

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[72vh] w-full items-center justify-center overflow-hidden border-t border-alabaster/[0.08] bg-obsidian py-28 sm:min-h-[82vh] sm:py-36"
    >
      {/* Full-Bleed Animated Wave + Fluted Glassmorphism Layer (NO Box!) */}
      <div
        ref={bgLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden will-change-transform"
      >
        {/* Live 60fps Liquid Wave Canvas */}
        <canvas
          ref={canvasRef}
          className="h-full w-full scale-105 blur-[14px]"
        />

        {/* Fluted / Micro-Grid Frosted Glassmorphism Overlay */}
        <div
          className="absolute inset-0 backdrop-blur-[16px]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, rgba(255,255,255,0.07) 0px, rgba(255,255,255,0.01) 3px, rgba(0,0,0,0.28) 6px, rgba(255,255,255,0.03) 10px), repeating-linear-gradient(0deg, rgba(255,255,255,0.035) 0px, rgba(0,0,0,0.18) 5px, rgba(255,255,255,0.02) 10px)",
            backgroundSize: "10px 10px",
          }}
        />

        {/* Soft edge fade into top & bottom obsidian sections so it flows seamlessly */}
        <div className="absolute inset-0 bg-gradient-to-b from-obsidian via-transparent to-obsidian" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_58%_55%_at_50%_50%,rgba(8,9,13,0.58)_0%,rgba(8,9,13,0.12)_72%,rgba(8,9,13,0.45)_100%)]" />
      </div>

      {/* Rolling Luminous Ocean Wave Surge Curtain */}
      <div
        ref={oceanCurtainRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 overflow-hidden will-change-transform"
        style={{ transform: "translateY(105%)" }}
      >
        {/* Back emerald swell wave */}
        <svg
          data-ocean-wave
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          className="absolute -left-[25%] top-0 h-[55%] w-[150%] opacity-65 blur-[6px]"
        >
          <path
            fill="url(#ryzenaOceanBack)"
            d="M0,192 C180,96 360,288 540,192 C720,96 900,288 1080,192 C1260,96 1350,224 1440,160 L1440,320 L0,320 Z"
          />
          <defs>
            <linearGradient id="ryzenaOceanBack" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4ade80" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#08090d" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>

        {/* Front acid-lime luminous ocean crest */}
        <svg
          data-ocean-wave
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          className="absolute -left-[25%] top-[8%] h-[65%] w-[150%] drop-shadow-[0_-10px_35px_rgba(197,255,101,0.55)]"
        >
          <path
            fill="url(#ryzenaOceanFront)"
            d="M0,160 C220,270 420,40 720,160 C1020,280 1220,70 1440,170 L1440,320 L0,320 Z"
          />
          <path
            fill="none"
            stroke="#c5ff65"
            strokeOpacity="0.85"
            strokeWidth="3"
            d="M0,160 C220,270 420,40 720,160 C1020,280 1220,70 1440,170"
          />
          <defs>
            <linearGradient id="ryzenaOceanFront" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#c5ff65" stopOpacity="0.48" />
              <stop offset="45%" stopColor="#166534" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#08090d" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Minimal Centered Editorial Foreground (Reference Image 1 Simplicity) */}
      <div
        ref={contentRef}
        className="relative z-10 mx-auto flex max-w-3xl flex-col items-center px-6 text-center sm:px-10"
      >
        {/* Interactive Micro-Interaction Pill (Click to copy email) */}
        <button
          type="button"
          data-cta-item
          onClick={handleCopyEmail}
          title="Click to copy studio email"
          className="group inline-flex items-center gap-2.5 rounded-full border border-alabaster/[0.16] bg-obsidian/65 px-4 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-alabaster/85 backdrop-blur-xl transition-all duration-300 hover:border-cobalt/60 hover:bg-obsidian/85"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-cobalt" aria-hidden="true" />
              <span className="text-cobalt">Copied {SITE_CONFIG.email}</span>
            </>
          ) : (
            <>
              <span className="h-2 w-2 rounded-full bg-cobalt shadow-[0_0_12px_#c5ff65] transition-transform duration-300 group-hover:scale-125" />
              <span>{eyebrow}</span>
              <span className="hidden text-alabaster/35 sm:inline">·</span>
              <span className="hidden text-alabaster/55 transition-colors group-hover:text-cobalt sm:inline">
                {SITE_CONFIG.email}
              </span>
            </>
          )}
        </button>

        {/* Crisp Two-Tone Centered Headline */}
        <h2
          data-cta-item
          className="mt-7 font-display text-4xl font-semibold leading-[1.03] tracking-[-0.05em] sm:text-6xl lg:text-[4.5rem]"
        >
          <span className="block text-alabaster">{lineOne}</span>
          {lineTwo && <span className="block text-[#9ca3af]">{lineTwo}</span>}
        </h2>

        {/* Short Muted Subcopy */}
        <p
          data-cta-item
          className="mt-6 max-w-lg text-sm leading-[1.78] text-alabaster/70 sm:text-base"
        >
          {description}
        </p>

        {/* Minimal Editorial Mono CTA Link with Kinetic Text Scramble & Independent Arrow */}
        <div data-cta-item className="mt-10">
          <Link
            ref={btnRef}
            href={primaryHref}
            onMouseEnter={handleBtnEnter}
            onMouseMove={handleBtnMove}
            onMouseLeave={handleBtnLeave}
            className="group relative inline-flex items-center gap-3 py-2 font-mono-tech text-xs font-medium uppercase tracking-[0.2em] text-alabaster transition-colors duration-300 hover:text-cobalt sm:text-sm"
          >
            {/* Stable-width scrambling text slot */}
            <span className="relative inline-grid place-items-center">
              <span className="invisible col-start-1 row-start-1" aria-hidden="true">
                {primaryLabel.length >= hoverLabel.length ? primaryLabel : hoverLabel}
              </span>
              <span className="col-start-1 row-start-1 whitespace-nowrap">
                {displayLabel}
              </span>
            </span>

            {/* Independent Bare Directional Arrow */}
            <span
              ref={arrowWrapRef}
              className="relative inline-flex h-4 w-4 shrink-0 items-center justify-center overflow-hidden"
            >
              <ArrowUpRight
                className="h-4 w-4 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-5 group-hover:translate-x-5 group-hover:opacity-0"
                aria-hidden="true"
              />
              <ArrowUpRight
                className="absolute h-4 w-4 -translate-x-5 translate-y-5 opacity-0 transition-all duration-500 delay-75 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100"
                aria-hidden="true"
              />
            </span>

            {/* Minimal Acid-Lime Hairline Underline on Hover */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-cobalt transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
