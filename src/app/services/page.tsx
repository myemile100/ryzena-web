import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SERVICES } from "@/data/services";
import { ConversionBanner } from "@/components/ConversionBanner";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Explore Ryzena's full suite of digital services: brand identity, graphic design, website design, web development, WordPress engineering, UI/UX design, redesigns, and creative technology.",
  alternates: { canonical: "/services" },
};

const CATEGORIES = [
  "Brand & Identity",
  "Design & Experience",
  "Engineering & Platforms",
  "Strategy & Growth",
] as const;

export default function ServicesPage() {
  return (
    <>
      <section className="bg-obsidian pt-40 pb-20 sm:pt-48 sm:pb-24">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-cobalt">
            Services
          </p>
          <h1 className="mt-5 max-w-4xl font-display text-4xl font-semibold leading-[1.0] tracking-[-0.06em] text-alabaster sm:text-6xl lg:text-[4.75rem]">
            From positioning{" "}
            <span className="text-[#747985]">to production.</span>
          </h1>
          <p className="mt-7 max-w-xl text-base leading-[1.8] text-stone">
            Focused capabilities scoped around clear deliverables, accessible performance, and
            long-term maintainability.
          </p>

          <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 border-t border-alabaster/[0.08] pt-6">
            {CATEGORIES.map((cat) => (
              <a
                key={cat}
                href={`#${cat.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-muted transition-colors hover:text-cobalt"
              >
                {cat}
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-alabaster/[0.08] bg-obsidian py-20 sm:py-28">
        <div className="mx-auto max-w-7xl space-y-24 px-6 sm:px-10">
          {CATEGORIES.map((category) => {
            const group = SERVICES.filter((s) => s.category === category);
            return (
              <div
                key={category}
                id={category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}
                className="scroll-mt-32"
              >
                <div className="mb-8 flex items-center justify-between border-b border-alabaster/[0.08] pb-4">
                  <h2 className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-cobalt">
                    {category}
                  </h2>
                  <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-muted">
                    0{group.length}
                  </span>
                </div>

                <div className="divide-y divide-alabaster/[0.08]">
                  {group.map((service) => (
                    <article
                      key={service.slug}
                      className="group grid gap-6 py-10 lg:grid-cols-12 lg:items-start"
                    >
                      <div className="lg:col-span-5">
                        <span className="font-mono-tech text-[10px] text-muted">
                          {service.index}
                        </span>
                        <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.035em] text-alabaster sm:text-3xl">
                          <Link
                            href={`/services/${service.slug}`}
                            className="transition-colors hover:text-cobalt"
                          >
                            {service.title}
                          </Link>
                        </h3>
                      </div>

                      <div className="space-y-5 lg:col-span-5">
                        <p className="text-sm leading-[1.8] text-stone">{service.summary}</p>
                        <ul className="space-y-1.5 text-xs text-alabaster/75">
                          {service.deliverables.slice(0, 3).map((item) => (
                            <li key={item} className="flex items-baseline gap-2.5">
                              <span className="font-mono-tech text-[10px] text-cobalt">—</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex items-center gap-5 lg:col-span-2 lg:flex-col lg:items-end lg:gap-3">
                        <Link
                          href={`/services/${service.slug}`}
                          className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-alabaster transition-colors hover:text-cobalt"
                        >
                          Details
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                        <Link
                          href={`/contact?service=${service.slug}`}
                          className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-cobalt hover:underline"
                        >
                          Enquire ↗
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <ConversionBanner />
    </>
  );
}
