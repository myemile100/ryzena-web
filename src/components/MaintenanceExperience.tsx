"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { MagneticVortexCanvas } from "./MagneticVortexCanvas";
import { SITE_CONFIG } from "@/data/site";

export function MaintenanceExperience() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const [year, setYear] = useState<number>(2026);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isFine = window.matchMedia("(pointer: fine)").matches;

    const ctx = gsap.context(() => {
      if (prefersReduced) {
        gsap.set(
          "[data-mnt='topbar'], [data-mnt='eyebrow'], [data-mnt='headline'], [data-mnt='desc'], [data-mnt='progress'], [data-mnt='bottom']",
          { autoAlpha: 1, y: 0 }
        );
        return;
      }

      gsap.set("[data-mnt='topbar'], [data-mnt='bottom']", { autoAlpha: 0, y: 18 });
      gsap.set("[data-mnt='eyebrow']", { autoAlpha: 0, y: 16 });
      gsap.set("[data-mnt='headline']", { autoAlpha: 0, y: 35 });
      gsap.set("[data-mnt='desc']", { autoAlpha: 0, y: 20 });
      gsap.set("[data-mnt='progress']", { autoAlpha: 0, y: 14 });

      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .to("[data-mnt='topbar']", { autoAlpha: 1, y: 0, duration: 1 }, 0.15)
        .to("[data-mnt='eyebrow']", { autoAlpha: 1, y: 0, duration: 0.8 }, 0.35)
        .to("[data-mnt='headline']", { autoAlpha: 1, y: 0, duration: 1.15, ease: "power4.out" }, 0.5)
        .to("[data-mnt='desc']", { autoAlpha: 1, y: 0, duration: 0.85 }, 0.85)
        .to("[data-mnt='progress']", { autoAlpha: 1, y: 0, duration: 0.75 }, 1.05)
        .to("[data-mnt='bottom']", { autoAlpha: 1, y: 0, duration: 0.85 }, 1.15);

      gsap.to("[data-mnt='fill']", {
        scaleX: 1.7,
        duration: 2.2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        transformOrigin: "left center",
      });

      gsap.to("[data-mnt='dot']", {
        scale: 1.45,
        duration: 1.2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }, root);

    // Subtle magnetic hover effect on brand + footer links
    const magnetics = Array.from(root.querySelectorAll<HTMLElement>("[data-magnetic]"));
    const cleanups: Array<() => void> = [];

    if (!prefersReduced && isFine) {
      magnetics.forEach((el) => {
        const strength = 18;
        const onMove = (e: MouseEvent) => {
          const r = el.getBoundingClientRect();
          const x = e.clientX - (r.left + r.width / 2);
          const y = e.clientY - (r.top + r.height / 2);
          gsap.to(el, {
            x: (x / r.width) * strength,
            y: (y / r.height) * strength,
            duration: 0.35,
            ease: "power2.out",
          });
        };
        const onLeave = () => {
          gsap.to(el, {
            x: 0,
            y: 0,
            duration: 0.65,
            ease: "elastic.out(1, 0.35)",
          });
        };
        el.addEventListener("mousemove", onMove);
        el.addEventListener("mouseleave", onLeave);
        cleanups.push(() => {
          el.removeEventListener("mousemove", onMove);
          el.removeEventListener("mouseleave", onLeave);
        });
      });

      // Soft acid-lime ambient cursor glow
      const glow = glowRef.current;
      if (glow) {
        const xTo = gsap.quickTo(glow, "x", { duration: 0.5, ease: "power2.out" });
        const yTo = gsap.quickTo(glow, "y", { duration: 0.5, ease: "power2.out" });
        const onPointer = (e: PointerEvent) => {
          glow.style.opacity = "1";
          xTo(e.clientX);
          yTo(e.clientY);
        };
        const onLeave = () => {
          glow.style.opacity = "0";
        };
        window.addEventListener("pointermove", onPointer, { passive: true });
        document.addEventListener("pointerleave", onLeave);
        cleanups.push(() => {
          window.removeEventListener("pointermove", onPointer);
          document.removeEventListener("pointerleave", onLeave);
        });
      }
    }

    return () => {
      ctx.revert();
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return (
    <div
      ref={rootRef}
      style={{
        fontFamily: "var(--font-manrope), Manrope, system-ui, sans-serif",
        background:
          "radial-gradient(ellipse at 50% 42%, rgba(40, 46, 61, 0.25), transparent 55%), #08090d",
      }}
      className="relative min-h-[100svh] overflow-x-hidden overflow-y-auto text-[#f4f3f0]"
    >
      {/* Film grain texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[5] opacity-[0.12]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.24'/%3E%3C/svg%3E\")",
        }}
      />

      {/* Interactive acid-lime magnetic dust vortex */}
      <MagneticVortexCanvas />

      {/* Soft cursor glow */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[1] hidden h-[260px] w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 mix-blend-screen transition-opacity duration-300 md:block"
        style={{
          background: "radial-gradient(circle, rgba(197, 255, 101, 0.08), transparent 68%)",
        }}
      />

      {/* Main single-page shell */}
      <div className="relative z-[2] flex min-h-[100svh] flex-col px-[22px] pt-[22px] pb-[20px] sm:px-[5vw] sm:pt-[28px] sm:pb-[25px]">
        {/* Topbar */}
        <header
          data-mnt="topbar"
          className="mx-auto flex w-full max-w-[1600px] items-center justify-between opacity-0"
        >
          <a
            href="/"
            data-magnetic
            className="inline-flex items-center gap-[11px] text-[20px] font-extrabold tracking-[-0.055em] text-[#f4f3f0] no-underline sm:text-[23px]"
          >
            <span className="relative inline-grid h-[25px] w-[25px] -rotate-[20deg] place-items-center" aria-hidden="true">
              <span className="absolute h-[15px] w-[15px] rounded-[4px] border-2 border-[#c5ff65]" />
              <span className="absolute h-[15px] w-[15px] translate-x-[5px] -translate-y-[4px] rounded-[4px] border-2 border-[#c5ff65] opacity-55" />
            </span>
            <span>ryzena</span>
          </a>

          <div
            style={{ fontFamily: "var(--font-dm-mono), 'DM Mono', ui-monospace, monospace" }}
            className="flex items-center gap-[10px] text-[9px] uppercase tracking-[0.06em] text-[#c6c8ce] sm:text-[11px] sm:tracking-[0.12em]"
          >
            <span
              data-mnt="dot"
              aria-hidden="true"
              className="h-[7px] w-[7px] rounded-full bg-[#c5ff65] shadow-[0_0_15px_rgba(197,255,101,0.7)]"
            />
            <span>Digital evolution in progress</span>
          </div>
        </header>

        {/* Centerpiece */}
        <main className="mx-auto flex w-full max-w-[1000px] flex-1 items-center justify-center py-[45px] text-center sm:py-[50px]">
          <section className="relative w-full max-w-[850px]">
            {/* Soft dark radial readability cushion behind typography — fades invisibly into obsidian */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-10 -inset-y-12 -z-10"
              style={{
                background:
                  "radial-gradient(ellipse 68% 62% at 50% 50%, rgba(8, 9, 13, 0.82) 0%, rgba(8, 9, 13, 0.54) 48%, rgba(8, 9, 13, 0) 80%)",
              }}
            />

            <p
              data-mnt="eyebrow"
              style={{ fontFamily: "var(--font-dm-mono), 'DM Mono', ui-monospace, monospace" }}
              className="mb-[26px] text-[11px] uppercase tracking-[0.18em] text-[#c5ff65] opacity-0 drop-shadow-[0_2px_14px_rgba(8,9,13,0.95)]"
            >
              A little pause. A bigger picture.
            </p>

            <h1
              data-mnt="headline"
              className="m-0 text-balance text-[clamp(45px,12.5vw,70px)] font-semibold leading-[0.99] tracking-[-0.075em] text-[#f4f3f0] opacity-0 drop-shadow-[0_4px_28px_rgba(8,9,13,0.9)] sm:text-[clamp(48px,8.3vw,112px)] sm:tracking-[-0.085em]"
            >
              We’re shaping
              <br />
              <span className="text-[#9ea4b2]">what’s next.</span>
            </h1>

            <p
              data-mnt="desc"
              className="mx-auto mt-[27px] max-w-[340px] text-balance text-[clamp(14px,1.55vw,17px)] leading-[1.8] text-[#d2d6df] opacity-0 drop-shadow-[0_2px_18px_rgba(8,9,13,0.95)] sm:max-w-[540px]"
            >
              Ryzena is getting a fresh perspective. We’re refining the details, rethinking the
              experience, and building something worth the wait.
            </p>

            <div data-mnt="progress" className="mx-auto mt-[38px] w-[220px] opacity-0">
              <div
                style={{ fontFamily: "var(--font-dm-mono), 'DM Mono', ui-monospace, monospace" }}
                className="mb-[10px] flex justify-between text-[9px] uppercase tracking-[0.09em] text-[#bcc2ce] drop-shadow-[0_1px_10px_rgba(8,9,13,0.95)]"
              >
                <span>Recalibrating</span>
                <span>In progress</span>
              </div>
              <div className="h-[2px] overflow-hidden bg-white/[0.13]">
                <div
                  data-mnt="fill"
                  className="h-full w-[38%] origin-left bg-[#c5ff65] shadow-[0_0_12px_rgba(197,255,101,0.6)]"
                />
              </div>
            </div>
          </section>
        </main>

        {/* Bottom 3-column metadata bar (centered on mobile, 3-col on desktop) */}
        <footer
          data-mnt="bottom"
          style={{ fontFamily: "var(--font-dm-mono), 'DM Mono', ui-monospace, monospace" }}
          className="mx-auto flex w-full max-w-[1600px] flex-col items-center justify-between gap-4 pt-4 text-center text-[10px] uppercase tracking-[0.08em] text-[#727783] opacity-0 sm:flex-row sm:items-end sm:gap-[20px] sm:pt-0 sm:text-left"
        >
          <div className="leading-[1.7]">
            Good things take a little shaping.
            <br />
            <strong className="font-normal text-[#b8bbc3]">© {year} Ryzena Studio</strong>
          </div>

          <div className="hidden text-center leading-[1.7] sm:block">
            Independent digital studio
            <br />
            Ideas into digital impact.
          </div>

          <nav aria-label="Maintenance links" className="flex flex-wrap items-center justify-center gap-5 sm:justify-end sm:gap-[22px]">
            <a
              data-magnetic
              href={`mailto:${SITE_CONFIG.email}`}
              className="text-[#a6a9b2] no-underline tracking-[0.06em] transition-colors hover:text-[#c5ff65]"
            >
              GET IN TOUCH ↗
            </a>
            <a
              data-magnetic
              href="https://www.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#a6a9b2] no-underline tracking-[0.06em] transition-colors hover:text-[#c5ff65]"
            >
              INSTAGRAM ↗
            </a>
          </nav>
        </footer>
      </div>
    </div>
  );
}
