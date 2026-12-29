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
  const [activeIndex, setActiveIndex] = useState(0);
  const active = services[activeIndex] || services[0];
  const isLime = theme === "lime";

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
      {/* Left Minimal Hairline Index */}
      <div
        className={`divide-y border-y lg:col-span-7 ${
          isLime
            ? "divide-obsidian/15 border-obsidian/15"
            : "divide-alabaster/[0.08] border-alabaster/[0.08]"
        }`}
      >
        {services.map((service, idx) => {
          const isSelected = idx === activeIndex;
          return (
            <div
              key={service.slug}
              onMouseEnter={() => setActiveIndex(idx)}
              onFocus={() => setActiveIndex(idx)}
            >
              <Link
                href={`/services/${service.slug}`}
                className="group flex items-baseline justify-between gap-4 py-6 transition-colors"
              >
                <div className="flex items-baseline gap-5">
                  <span
                    className={`font-mono-tech text-[11px] transition-colors ${
                      isLime
                        ? isSelected
                          ? "text-obsidian font-medium"
                          : "text-obsidian/50"
                        : isSelected
                        ? "text-cobalt"
                        : "text-muted"
                    }`}
                  >
                    {service.index}
                  </span>
                  <div>
                    <h3
                      className={`font-display text-xl font-semibold tracking-[-0.03em] transition-all duration-300 sm:text-2xl ${
                        isLime
                          ? isSelected
                            ? "translate-x-1 text-obsidian"
                            : "text-obsidian/60 group-hover:text-obsidian"
                          : isSelected
                          ? "text-alabaster"
                          : "text-stone group-hover:text-alabaster"
                      }`}
                    >
                      {service.title}
                    </h3>
                    <p
                      className={`mt-1.5 text-xs leading-relaxed lg:hidden ${
                        isLime ? "text-obsidian/75" : "text-muted"
                      }`}
                    >
                      {service.summary}
                    </p>
                  </div>
                </div>

                <ArrowUpRight
                  className={`h-4 w-4 shrink-0 transition-all duration-300 ${
                    isLime
                      ? isSelected
                        ? "translate-x-0.5 -translate-y-0.5 text-obsidian"
                        : "text-obsidian/45 group-hover:text-obsidian"
                      : isSelected
                      ? "translate-x-0.5 -translate-y-0.5 text-cobalt"
                      : "text-muted group-hover:text-alabaster"
                  }`}
                  aria-hidden="true"
                />
              </Link>
            </div>
          );
        })}
      </div>

      {/* Right Minimal Sticky Detail Column (Desktop) */}
      <div className="hidden lg:col-span-5 lg:block lg:sticky lg:top-28">
        <div
          className={`border-t pt-7 ${
            isLime ? "border-obsidian/25" : "border-alabaster/[0.12]"
          }`}
        >
          <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.16em]">
            <span className={isLime ? "font-medium text-obsidian" : "text-cobalt"}>
              {active.index} / {active.category}
            </span>
            <span className={isLime ? "text-obsidian/55" : "text-muted"}>Overview</span>
          </div>

          <h3
            className={`mt-5 font-display text-2xl font-semibold tracking-[-0.04em] ${
              isLime ? "text-obsidian" : "text-alabaster"
            }`}
          >
            {active.title}
          </h3>

          <p
            className={`mt-4 text-sm leading-[1.75] ${
              isLime ? "text-obsidian/80" : "text-stone"
            }`}
          >
            {active.overview}
          </p>

          <div
            className={`mt-7 border-t pt-6 ${
              isLime ? "border-obsidian/15" : "border-alabaster/[0.08]"
            }`}
          >
            <p
              className={`font-mono-tech text-[10px] uppercase tracking-[0.16em] ${
                isLime ? "text-obsidian/60" : "text-muted"
              }`}
            >
              Deliverables
            </p>
            <ul
              className={`mt-4 space-y-2.5 text-sm ${
                isLime ? "text-obsidian/90" : "text-alabaster/80"
              }`}
            >
              {active.deliverables.slice(0, 4).map((d) => (
                <li key={d} className="flex items-baseline gap-3">
                  <span
                    className={`font-mono-tech text-[10px] ${
                      isLime ? "text-obsidian" : "text-cobalt"
                    }`}
                  >
                    —
                  </span>
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 flex items-center gap-5">
            <Link
              href={`/services/${active.slug}`}
              className={`inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.14em] transition-colors ${
                isLime
                  ? "text-obsidian hover:opacity-70"
                  : "text-alabaster hover:text-cobalt"
              }`}
            >
              Details
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href={`/contact?service=${active.slug}`}
              className={
                isLime
                  ? "inline-flex items-center gap-1.5 rounded-full bg-obsidian px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-cobalt transition-opacity hover:opacity-90"
                  : "inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-cobalt hover:underline"
              }
            >
              Enquire ↗
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
