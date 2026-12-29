"use client";

import React, { useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { MagneticButton } from "./MagneticButton";
import { SITE_CONFIG } from "@/data/site";

interface ConversionBannerProps {
  eyebrow?: string;
  title?: string;
  description?: string;
  primaryLabel?: string;
  primaryHref?: string;
}

export function ConversionBanner({
  eyebrow = "Let's Talk",
  title = "Have an idea? Let's build it together.",
  description = "Not sure where to start or what tech you need? That's what we're here for. Tell us what you're trying to achieve and we'll reply within 1–2 business days.",
  primaryLabel = "Tell Us About Your Idea",
  primaryHref = "/contact",
}: ConversionBannerProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, px: 50, py: 50, active: false });
  const [ctaHovered, setCtaHovered] = useState(false);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
    setTilt({
      rx: (0.5 - ny) * 9,
      ry: (nx - 0.5) * 11,
      px: nx * 100,
      py: ny * 100,
      active: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, px: 50, py: 50, active: false });
    setCtaHovered(false);
  };

  return (
    <section
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative overflow-hidden border-t border-alabaster/[0.08] bg-obsidian py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        <div className="grid gap-14 lg:grid-cols-12 lg:items-center">
          {/* Left: Minimal Editorial CTA Copy */}
          <div className="lg:col-span-7">
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-cobalt">
              {eyebrow}
            </p>
            <h2 className="mt-5 max-w-2xl font-display text-4xl font-semibold leading-[1.01] tracking-[-0.055em] text-alabaster sm:text-6xl">
              {title}
            </h2>
            <p className="mt-6 max-w-xl text-base leading-[1.75] text-stone">
              {description}
            </p>

            <div
              className="mt-10 flex flex-wrap items-center gap-6"
              onMouseEnter={() => setCtaHovered(true)}
              onMouseLeave={() => setCtaHovered(false)}
            >
              <MagneticButton
                href={primaryHref}
                variant="primary"
                track={{ name: "cta_click", label: "conversion_banner_primary" }}
              >
                {primaryLabel}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </MagneticButton>

              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-alabaster/80 transition-colors hover:text-cobalt"
              >
                {SITE_CONFIG.email} ↗
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-alabaster/[0.08] pt-6 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-muted">
              <a
                href={SITE_CONFIG.phoneHref}
                className="transition-colors hover:text-alabaster"
              >
                {SITE_CONFIG.phone}
              </a>
              <span aria-hidden="true" className="text-alabaster/20">
                /
              </span>
              <a
                href={SITE_CONFIG.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-cobalt"
              >
                WhatsApp ↗
              </a>
            </div>
          </div>

          {/* Right: Interactive Editorial Human Portrait */}
          <div className="lg:col-span-5" style={{ perspective: "1100px" }}>
            <div
              className="group relative mx-auto max-w-sm overflow-hidden rounded-2xl border border-alabaster/[0.1] bg-surface transition-transform duration-500 ease-out will-change-transform lg:ml-auto lg:mr-0"
              style={{
                transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale(${
                  ctaHovered ? 1.025 : tilt.active ? 1.01 : 1
                })`,
              }}
            >
              <div className="aspect-[4/5] w-full overflow-hidden">
                <img
                  src="/images/cta-model.jpg"
                  alt="Ryzena creative studio editorial portrait"
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition-transform duration-700 ease-out"
                  style={{
                    transform: `scale(${ctaHovered ? 1.06 : 1.02}) translate3d(${(-tilt.ry * 0.7).toFixed(
                      1
                    )}px, ${(tilt.rx * 0.7).toFixed(1)}px, 0)`,
                  }}
                />
              </div>

              {/* Subtle cursor-following acid-lime specular rim sheen */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                style={{
                  opacity: ctaHovered ? 0.9 : tilt.active ? 0.55 : 0,
                  background: `radial-gradient(320px circle at ${tilt.px}% ${tilt.py}%, rgba(197, 255, 101, 0.2), transparent 65%)`,
                }}
              />

              {/* Bottom gradient & minimal human availability cue */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-obsidian/90 via-obsidian/45 to-transparent p-5">
                <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.16em]">
                  <span className="inline-flex items-center gap-2 text-alabaster/90">
                    <span
                      className={`h-1.5 w-1.5 rounded-full bg-cobalt transition-transform duration-300 ${
                        ctaHovered ? "scale-150 shadow-[0_0_12px_#c5ff65]" : ""
                      }`}
                      aria-hidden="true"
                    />
                    {ctaHovered ? "Let’s build together" : "Direct studio collaboration"}
                  </span>
                  <span className="text-cobalt">ryzena.online</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
