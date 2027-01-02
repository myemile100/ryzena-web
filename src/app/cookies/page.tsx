import type { Metadata } from "next";
import React from "react";
import { SITE_CONFIG } from "@/data/site";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "Ryzena's privacy-first approach to cookies and browser storage.",
  alternates: { canonical: "/cookies" },
};

export default function CookiesPage() {
  return (
    <article className="bg-obsidian pt-36 pb-24 sm:pt-44 sm:pb-32">
      <div className="mx-auto max-w-3xl px-6 sm:px-8">
        <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-cobalt-bright">Legal</p>
        <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-alabaster sm:text-5xl">
          Cookie Policy
        </h1>
        <p className="mt-4 font-mono-tech text-xs text-stone">Last updated: December 2026</p>

        <div className="mt-10 space-y-8 text-sm leading-relaxed text-alabaster/80 sm:text-base">
          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-alabaster">Minimal, Privacy-Conscious Approach</h2>
            <p>
              Ryzena does not deploy intrusive advertising trackers or third-party behavioural
              profiling cookies. By default, this website operates without requiring tracking
              cookies.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-alabaster">Essential Functionality</h2>
            <p>
              Standard browser capabilities may be used solely to support essential site performance,
              security rate-limiting, and responsive user preferences such as reduced motion.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-alabaster">Analytics</h2>
            <p>
              If privacy-first analytics (such as Plausible or Umami) are enabled on this domain,
              they measure aggregate page views and conversion interactions without storing
              cross-site personal identifiers. Questions? Email{" "}
              <a href={`mailto:${SITE_CONFIG.supportEmail}`} className="text-cobalt-bright underline">
                {SITE_CONFIG.supportEmail}
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </article>
  );
}
