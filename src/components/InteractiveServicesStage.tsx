"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ServiceItem } from "@/data/services";

interface InteractiveServicesStageProps {
  services: ServiceItem[];
  theme?: "dark" | "lime";
}

export function InteractiveServicesStage({
  services,
  theme = "dark",
}: InteractiveServicesStageProps) {
  const isLime = theme === "lime";
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div>
      {/* Desktop: Horizontal Expanding Obsidian Architectural Blades */}
      <div className="hidden h-[560px] gap-2.5 lg:flex">
        {services.map((service, idx) => {
          const isOpen = idx === activeIndex;

          return (
            <div
              key={service.slug}
              onMouseEnter={() => setActiveIndex(idx)}
              onClick={() => setActiveIndex(idx)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setActiveIndex(idx);
                }
              }}
              aria-expanded={isOpen}
              style={{
                flexGrow: isOpen ? 5.2 : 0.72,
              }}
              className={`group relative flex basis-0 cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border backdrop-blur-2xl transition-[flex-grow,border-color,background-color,box-shadow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isOpen
                  ? isLime
                    ? "border-obsidian bg-obsidian text-alabaster shadow-[0_28px_80px_-20px_rgba(0,0,0,0.6)]"
                    : "border-cobalt/40 bg-[#0d1018]/80 text-alabaster shadow-[0_28px_80px_-20px_rgba(0,0,0,0.75)]"
                  : isLime
                  ? "border-obsidian/20 bg-obsidian/90 text-alabaster/65 hover:border-obsidian hover:bg-obsidian"
                  : "border-alabaster/[0.1] bg-alabaster/[0.035] text-alabaster/60 hover:border-cobalt/35 hover:bg-alabaster/[0.06]"
              }`}
            >
              {/* Subtle Acid-Lime Top Glow Inside Active Blade */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                  isOpen ? "opacity-100" : "opacity-0"
                }`}
                style={{
                  background:
                    "radial-gradient(ellipse 85% 55% at 85% 10%, rgba(197,255,101,0.14), transparent 65%)",
                }}
              />

              {/* Collapsed Vertical Spine View */}
              <div
                aria-hidden={isOpen}
                className={`absolute inset-0 z-10 flex flex-col items-center justify-between py-7 transition-opacity duration-300 ${
                  isOpen ? "pointer-events-none opacity-0" : "opacity-100"
                }`}
              >
                <span className="font-mono-tech text-xs text-cobalt">{service.index}</span>

                <span
                  style={{ writingMode: "vertical-rl" }}
                  className="rotate-180 whitespace-nowrap font-display text-sm font-semibold tracking-[-0.02em] text-alabaster/75 transition-colors group-hover:text-alabaster"
                >
                  {service.shortTitle || service.title}
                </span>

                <span className="h-2 w-2 rounded-full border border-cobalt/50 transition-colors group-hover:bg-cobalt" />
              </div>

              {/* Expanded Panoramic Obsidian Showcase View */}
              <div
                aria-hidden={!isOpen}
                className={`absolute inset-0 z-10 flex flex-col justify-between p-8 transition-all duration-500 xl:p-9 ${
                  isOpen
                    ? "translate-y-0 opacity-100 delay-150"
                    : "pointer-events-none translate-y-4 opacity-0"
                }`}
              >
                {/* Ghosted Oversized Numeral */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-3 -top-5 select-none font-display text-[9rem] font-bold leading-none tracking-[-0.06em] text-alabaster/[0.04]"
                >
                  {service.index}
                </span>

                <div className="min-w-[420px]">
                  <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.2em]">
                    <span className="inline-flex items-center gap-2 text-cobalt">
                      <span className="h-1.5 w-1.5 rounded-full bg-cobalt shadow-[0_0_10px_#c5ff65]" />
                      {service.index} / {service.category}
                    </span>
                    <span className="text-stone">0{idx + 1} — 0{services.length}</span>
                  </div>

                  <h3 className="mt-5 font-display text-3xl font-semibold leading-[1.06] tracking-[-0.04em] text-alabaster xl:text-[2.25rem]">
                    {service.title}
                  </h3>

                  <p className="mt-3.5 max-w-xl text-sm leading-[1.72] text-stone">
                    {service.overview}
                  </p>
                </div>

                <div className="min-w-[420px]">
                  <div className="border-t border-alabaster/10 pt-4">
                    <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-cobalt">
                      Deliverables
                    </p>
                    <ul className="mt-3 grid grid-cols-2 gap-2.5">
                      {service.deliverables.slice(0, 4).map((d, i) => (
                        <li
                          key={d}
                          className="flex items-start gap-2 rounded-xl border border-alabaster/[0.08] bg-alabaster/[0.03] px-3 py-2 text-xs leading-snug text-alabaster/85"
                        >
                          <span className="font-mono-tech text-[10px] text-cobalt">
                            0{i + 1}
                          </span>
                          <span className="line-clamp-2">{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-4 border-t border-alabaster/10 pt-4">
                    <Link
                      href={`/services/${service.slug}`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-alabaster/80 transition-colors hover:text-cobalt"
                    >
                      Full Details
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>

                    <Link
                      href={`/contact?service=${service.slug}`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-2 rounded-full bg-cobalt px-6 py-2.5 font-mono-tech text-[11px] font-semibold uppercase tracking-[0.16em] text-obsidian transition-transform duration-300 hover:scale-105"
                    >
                      Enquire Now
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile & Tablet: Stacked Expanding Obsidian Cards */}
      <div className="space-y-3 lg:hidden">
        {services.map((service, idx) => {
          const isOpen = idx === activeIndex;
          return (
            <div
              key={service.slug}
              className="overflow-hidden rounded-2xl border border-obsidian/20 bg-obsidian text-alabaster"
            >
              <button
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
              >
                <div className="flex items-baseline gap-4">
                  <span className="font-mono-tech text-xs text-cobalt">{service.index}</span>
                  <span className="font-display text-lg font-semibold tracking-[-0.02em]">
                    {service.title}
                  </span>
                </div>
                <ArrowUpRight
                  className={`h-4 w-4 shrink-0 text-cobalt transition-transform duration-300 ${
                    isOpen ? "rotate-45" : ""
                  }`}
                />
              </button>

              <div
                className={`grid transition-[grid-template-rows] duration-400 ease-out ${
                  isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="space-y-5 border-t border-alabaster/10 px-5 pb-6 pt-4">
                    <p className="text-sm leading-relaxed text-stone">{service.overview}</p>
                    <ul className="space-y-2 text-xs text-alabaster/80">
                      {service.deliverables.slice(0, 4).map((d) => (
                        <li key={d} className="flex items-baseline gap-2">
                          <span className="font-mono-tech text-cobalt">—</span>
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="flex flex-wrap items-center gap-4 pt-2">
                      <Link
                        href={`/contact?service=${service.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-cobalt px-5 py-2.5 font-mono-tech text-[11px] font-semibold uppercase tracking-[0.14em] text-obsidian"
                      >
                        Enquire <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        href={`/services/${service.slug}`}
                        className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-alabaster/80 hover:text-cobalt"
                      >
                        Details ↗
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
