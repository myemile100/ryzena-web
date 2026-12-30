"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";

const LETTERS = ["r", "y", "z", "e", "n", "a", "."];

export function FooterMonolithFinale() {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const letterWrapRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const scrollProgressRef = useRef(0);
  const burstRef = useRef<Array<{ x: number; y: number; r: number; maxR: number }>>([]);

  // 1. Live Interactive Particle Grid & Shockwave Canvas behind `ryzena.`
  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let rafId = 0;
    let isVisible = false;
    const pointer = { x: -9999, y: -9999, active: false };

    interface GridNode {
      ox: number;
      oy: number;
      x: number;
      y: number;
      vx: number;
      vy: number;
      phase: number;
    }

    let nodes: GridNode[] = [];

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width || window.innerWidth;
      h = rect.height || window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cols = w < 640 ? 12 : 24;
      const rows = w < 640 ? 8 : 12;
      nodes = [];
      for (let r = 0; r <= rows; r++) {
        for (let c = 0; c <= cols; c++) {
          const ox = (c / cols) * w;
          const oy = (r / rows) * h;
          nodes.push({ ox, oy, x: ox, y: oy, vx: 0, vy: 0, phase: (c + r) * 0.45 });
        }
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const p = scrollProgressRef.current;
      const time = performance.now() * 0.0014;
      const cx = w * 0.5;
      const cy = h * 0.5;

      // Subtle warp-speed starlines during the zoom-through phase (0.15 -> 0.7)
      const warpIntensity = Math.sin(Math.min(1, Math.max(0, (p - 0.1) / 0.62)) * Math.PI);

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const dxCenter = n.ox - cx;
        const dyCenter = n.oy - cy;

        // Radial expansion & wave tied to scroll progress
        const wave = Math.sin(time + n.phase + p * 6) * 8;
        const radialScale = 1 + warpIntensity * 0.16;
        const tx = cx + dxCenter * radialScale + wave * 0.4;
        const ty = cy + dyCenter * radialScale + wave;

        n.vx += (tx - n.x) * 0.08;
        n.vy += (ty - n.y) * 0.08;

        if (pointer.active) {
          const mx = pointer.x - n.x;
          const my = pointer.y - n.y;
          const md = Math.hypot(mx, my);
          if (md < 180 && md > 1) {
            const force = (1 - md / 180) * 6.5;
            const ang = Math.atan2(my, mx);
            n.vx -= Math.cos(ang) * force;
            n.vy -= Math.sin(ang) * force;
          }
        }

        // Shockwave push from clicked letters
        for (let b = 0; b < burstRef.current.length; b++) {
          const burst = burstRef.current[b];
          const bx = n.x - burst.x;
          const by = n.y - burst.y;
          const bd = Math.hypot(bx, by) || 1;
          if (Math.abs(bd - burst.r) < 38) {
            const push = (1 - burst.r / burst.maxR) * 8.5;
            n.vx += (bx / bd) * push;
            n.vy += (by / bd) * push;
          }
        }

        n.vx *= 0.84;
        n.vy *= 0.84;
        n.x += n.vx;
        n.y += n.vy;

        const distFromCenter = Math.hypot(n.x - cx, n.y - cy) / Math.max(1, Math.hypot(cx, cy));
        const alpha = (0.08 + p * 0.22) * (1 - distFromCenter * 0.45);
        const speed = Math.hypot(n.vx, n.vy);

        if (warpIntensity > 0.12) {
          ctx.strokeStyle = `rgba(197, 255, 101, ${alpha * warpIntensity * 0.55})`;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(n.x - dxCenter * 0.045 * warpIntensity, n.y - dyCenter * 0.045 * warpIntensity);
          ctx.stroke();
        }

        ctx.fillStyle =
          speed > 1.2 || i % 7 === 0
            ? `rgba(197, 255, 101, ${Math.min(0.85, alpha + speed * 0.08)})`
            : `rgba(244, 243, 240, ${alpha * 0.65})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, speed > 1.5 ? 1.8 : 1.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Render expanding shockwave rings
      for (let b = burstRef.current.length - 1; b >= 0; b--) {
        const burst = burstRef.current[b];
        burst.r += 11;
        const alpha = Math.max(0, 1 - burst.r / burst.maxR);
        ctx.strokeStyle = `rgba(197, 255, 101, ${alpha * 0.55})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(burst.x, burst.y, burst.r, 0, Math.PI * 2);
        ctx.stroke();
        if (burst.r >= burst.maxR) burstRef.current.splice(b, 1);
      }
    };

    const tick = () => {
      if (isVisible) draw();
      rafId = window.requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };

    resize();
    const obs = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
      },
      { threshold: 0.01 }
    );
    obs.observe(stage);

    window.addEventListener("resize", resize);
    stage.addEventListener("pointermove", onMove, { passive: true });
    stage.addEventListener("pointerleave", onLeave);

    if (!prefersReduced) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      obs.disconnect();
      window.removeEventListener("resize", resize);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  // 2. Awwwards Pinned GSAP ScrollTrigger Choreography
  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      if (prefersReduced) {
        gsap.set("[data-shutter-top]", { yPercent: -100 });
        gsap.set("[data-shutter-bot]", { yPercent: 100 });
        gsap.set("[data-laser-seam]", { scaleX: 0, opacity: 0 });
        gsap.set("[data-monolith-stage]", { scale: 1, rotateX: 0, letterSpacing: "-0.07em" });
        gsap.set("[data-echo-1], [data-echo-2]", { opacity: 0 });
        gsap.set("[data-letter-core]", { y: 0, rotateY: 0, opacity: 1, scale: 1 });
        gsap.set("[data-finale-ui]", { autoAlpha: 1, y: 0 });
        scrollProgressRef.current = 1;
        return;
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.85,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            scrollProgressRef.current = self.progress;
          },
        },
      });

      // ACT 1: Blinding Acid-Lime Laser Seam Ignites & Cinema Shutters Split Open
      tl.fromTo(
        "[data-laser-seam]",
        { scaleX: 0, opacity: 0 },
        { scaleX: 1, opacity: 1, duration: 0.16, ease: "power3.inOut" },
        0
      )
        .to("[data-shutter-top]", { yPercent: -102, duration: 0.34, ease: "power4.inOut" }, 0.12)
        .to("[data-shutter-bot]", { yPercent: 102, duration: 0.34, ease: "power4.inOut" }, 0.12)
        .to("[data-laser-seam]", { opacity: 0, scaleY: 8, duration: 0.22, ease: "power2.out" }, 0.22);

      // ACT 2: Colossal 3D Fly-Through Zoom-Slam + Chromatic Echo Trails
      tl.fromTo(
        "[data-monolith-stage]",
        {
          scale: 2.65,
          rotateX: 42,
          yPercent: 12,
          opacity: 0.08,
        },
        {
          scale: 1,
          rotateX: 0,
          yPercent: 0,
          opacity: 1,
          duration: 0.56,
          ease: "power3.out",
        },
        0.16
      );

      // Individual letters converge from scattered 3D depth
      tl.fromTo(
        "[data-letter-core]",
        {
          y: (i: number) => (i % 2 === 0 ? -70 : 70),
          rotateY: (i: number) => (i - 3) * 26,
          skewY: (i: number) => (i % 2 === 0 ? 10 : -10),
          opacity: 0,
        },
        {
          y: 0,
          rotateY: 0,
          skewY: 0,
          opacity: 1,
          duration: 0.48,
          stagger: { each: 0.045, from: "center" },
          ease: "power3.out",
        },
        0.2
      );

      // Kinetic Wireframe Echo Layers trail behind & collapse cleanly into the main wordmark
      tl.fromTo(
        "[data-echo-1]",
        { yPercent: -26, scale: 1.18, opacity: 0.55 },
        { yPercent: 0, scale: 1, opacity: 0, duration: 0.55, ease: "power3.out" },
        0.24
      ).fromTo(
        "[data-echo-2]",
        { yPercent: 26, scale: 0.88, opacity: 0.4 },
        { yPercent: 0, scale: 1, opacity: 0, duration: 0.55, ease: "power3.out" },
        0.24
      );

      // Horizontal acid-lime specular light sweep across `ryzena.`
      tl.fromTo(
        "[data-light-sweep]",
        { xPercent: -130, opacity: 0 },
        { xPercent: 140, opacity: 0.9, duration: 0.34, ease: "power2.inOut" },
        0.58
      ).to("[data-light-sweep]", { opacity: 0, duration: 0.1 }, 0.86);

      // ACT 3: Editorial Tagline & CTA Crystallize
      tl.fromTo(
        "[data-finale-ui]",
        { y: 26, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.24, stagger: 0.06, ease: "power3.out" },
        0.72
      );
    }, section);

    // Interactive 3D Liquid-Chrome Letter Bend + Spotlight
    const spot = spotlightRef.current;
    let cleanupPointer: (() => void) | undefined;

    if (!prefersReduced && window.matchMedia("(pointer: fine)").matches) {
      const xTo = spot ? gsap.quickTo(spot, "x", { duration: 0.3, ease: "power3.out" }) : null;
      const yTo = spot ? gsap.quickTo(spot, "y", { duration: 0.3, ease: "power3.out" }) : null;

      const onMove = (e: PointerEvent) => {
        const rect = stage.getBoundingClientRect();
        if (spot && xTo && yTo) {
          gsap.to(spot, { opacity: 1, duration: 0.25, overwrite: "auto" });
          xTo(e.clientX - rect.left);
          yTo(e.clientY - rect.top);
        }

        letterWrapRefs.current.forEach((btn) => {
          if (!btn) return;
          const r = btn.getBoundingClientRect();
          const cx = r.left + r.width * 0.5;
          const cy = r.top + r.height * 0.5;
          const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
          const radius = Math.max(170, r.width * 2.1);

          if (dist < radius) {
            const strength = Math.pow(1 - dist / radius, 1.45);
            const rotY = ((e.clientX - cx) / radius) * 28 * strength;
            const rotX = -((e.clientY - cy) / radius) * 24 * strength;
            gsap.to(btn, {
              y: -22 * strength,
              rotateY: rotY,
              rotateX: rotX,
              scaleY: 1 + 0.12 * strength,
              duration: 0.32,
              ease: "power2.out",
              overwrite: "auto",
            });
          } else {
            gsap.to(btn, {
              y: 0,
              rotateY: 0,
              rotateX: 0,
              scaleY: 1,
              duration: 0.75,
              ease: "elastic.out(1, 0.45)",
              overwrite: "auto",
            });
          }
        });
      };

      const onLeave = () => {
        if (spot) gsap.to(spot, { opacity: 0, duration: 0.35, overwrite: "auto" });
        letterWrapRefs.current.forEach((btn) => {
          if (!btn) return;
          gsap.to(btn, {
            y: 0,
            rotateY: 0,
            rotateX: 0,
            scaleY: 1,
            duration: 0.85,
            ease: "elastic.out(1, 0.45)",
            overwrite: "auto",
          });
        });
      };

      stage.addEventListener("pointermove", onMove);
      stage.addEventListener("pointerleave", onLeave);
      cleanupPointer = () => {
        stage.removeEventListener("pointermove", onMove);
        stage.removeEventListener("pointerleave", onLeave);
      };
    }

    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 250);

    return () => {
      window.clearTimeout(refreshTimer);
      cleanupPointer?.();
      ctx.revert();
    };
  }, []);

  // Domino Kinetic Shockwave when clicking any letter of `ryzena.`
  const triggerLetterWave = (clickedIdx: number, e: React.MouseEvent<HTMLButtonElement>) => {
    const stage = stageRef.current;
    if (stage) {
      const rect = stage.getBoundingClientRect();
      burstRef.current.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        r: 14,
        maxR: Math.max(rect.width, rect.height) * 0.75,
      });
    }

    letterWrapRefs.current.forEach((btn, idx) => {
      if (!btn) return;
      const distance = Math.abs(idx - clickedIdx);
      gsap.fromTo(
        btn,
        { y: -36 + distance * 4, scaleY: 1.18, rotateZ: idx < clickedIdx ? -6 : idx > clickedIdx ? 6 : 0 },
        {
          y: 0,
          scaleY: 1,
          rotateZ: 0,
          duration: 1.05,
          delay: distance * 0.045,
          ease: "elastic.out(1.15, 0.42)",
          overwrite: "auto",
        }
      );
    });
  };

  return (
    <div
      ref={sectionRef}
      aria-label="Ryzena Cinematic Finale"
      className="relative h-[220vh] bg-[#040508] sm:h-[260vh]"
    >
      {/* Sticky Full-Viewport Gravity Chamber */}
      <div
        ref={stageRef}
        className="sticky top-0 flex h-screen w-full flex-col items-center justify-center overflow-hidden px-4 sm:px-10"
        style={{ perspective: "1300px" }}
      >
        {/* Interactive Particle Grid & Shockwave Canvas */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        />

        {/* Cursor-Reactive Acid-Lime Spotlight */}
        <div
          ref={spotlightRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-[1] h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 mix-blend-screen"
          style={{
            background:
              "radial-gradient(circle, rgba(197, 255, 101, 0.24) 0%, rgba(197, 255, 101, 0.05) 46%, transparent 72%)",
          }}
        />

        {/* Top & Bottom Cinema Shutters that split open on scroll */}
        <div
          data-shutter-top
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-30 h-1/2 bg-[#050609]"
        />
        <div
          data-shutter-bot
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-1/2 bg-[#050609]"
        />

        {/* Blinding Acid-Lime Center Laser Seam */}
        <div
          data-laser-seam
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 z-40 h-[2px] -translate-y-1/2 origin-center bg-gradient-to-r from-transparent via-cobalt to-transparent shadow-[0_0_28px_rgba(197,255,101,0.95)]"
        />

        {/* Top Finale Tagline */}
        <div
          data-finale-ui
          className="relative z-20 mb-6 flex items-center gap-3 font-mono-tech text-[10px] uppercase tracking-[0.24em] text-cobalt sm:mb-10 sm:text-[11px]"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-cobalt" />
          <span>Ready When You Are · Click Any Letter</span>
        </div>

        {/* CENTER 3D FLY-THROUGH MONOLITH `ryzena.` */}
        <div
          data-monolith-stage
          className="relative z-20 w-full max-w-7xl will-change-transform"
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* Specular Light Sweep Beam */}
          <div
            data-light-sweep
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-30 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-cobalt/35 to-transparent blur-xl"
          />

          {/* Wireframe Echo Layer 1 */}
          <div
            data-echo-1
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-baseline justify-between font-display text-[clamp(4.2rem,18.2vw,16.8rem)] font-bold leading-[0.84] tracking-[-0.07em] text-transparent"
            style={{ WebkitTextStroke: "1.5px rgba(197, 255, 101, 0.42)" }}
          >
            {LETTERS.map((ch, idx) => (
              <span key={`e1-${idx}`}>{ch}</span>
            ))}
          </div>

          {/* Wireframe Echo Layer 2 */}
          <div
            data-echo-2
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-baseline justify-between font-display text-[clamp(4.2rem,18.2vw,16.8rem)] font-bold leading-[0.84] tracking-[-0.07em] text-transparent"
            style={{ WebkitTextStroke: "1px rgba(244, 243, 240, 0.22)" }}
          >
            {LETTERS.map((ch, idx) => (
              <span key={`e2-${idx}`}>{ch}</span>
            ))}
          </div>

          {/* Foreground Interactive 3D Letters */}
          <div className="relative flex items-baseline justify-between font-display text-[clamp(4.2rem,18.2vw,16.8rem)] font-bold leading-[0.84] tracking-[-0.07em]">
            {LETTERS.map((ch, idx) => {
              const isDot = ch === ".";
              return (
                <button
                  key={`${ch}-${idx}`}
                  ref={(el) => {
                    letterWrapRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={(e) => triggerLetterWave(idx, e)}
                  aria-label={`Animate letter ${ch}`}
                  className="group relative inline-block cursor-pointer select-none bg-transparent p-0 will-change-transform focus:outline-none"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  <span
                    data-letter-core
                    className={`inline-block transition-colors duration-300 ${
                      isDot
                        ? "text-cobalt drop-shadow-[0_0_32px_rgba(197,255,101,0.75)]"
                        : "text-alabaster group-hover:text-cobalt"
                    }`}
                  >
                    {ch}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Finale CTA */}
        <div
          data-finale-ui
          className="relative z-20 mt-10 flex flex-wrap items-center justify-center gap-5 sm:mt-14"
        >
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-full bg-cobalt px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-obsidian shadow-[0_0_40px_rgba(197,255,101,0.25)] transition-transform duration-300 hover:scale-105"
          >
            Start Your Project
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <a
            href="mailto:hello@ryzena.online"
            className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-stone transition-colors hover:text-alabaster"
          >
            hello@ryzena.online ↗
          </a>
        </div>
      </div>
    </div>
  );
}
