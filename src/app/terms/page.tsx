import type { Metadata } from "next";
import React from "react";
import { SITE_CONFIG } from "@/data/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms governing the use of the Ryzena website and engagement inquiries.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <article className="bg-obsidian pt-36 pb-24 sm:pt-44 sm:pb-32">
      <div className="mx-auto max-w-3xl px-6 sm:px-8">
        <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-cobalt-bright">Legal</p>
        <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-alabaster sm:text-5xl">
          Terms of Service
        </h1>
        <p className="mt-4 font-mono-tech text-xs text-stone">Last updated: December 2026</p>

        <div className="mt-10 space-y-8 text-sm leading-relaxed text-alabaster/80 sm:text-base">
          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-alabaster">1. Website Use</h2>
            <p>
              By accessing this website, you agree to use it lawfully and refrain from attempting to
              disrupt site functionality, abuse submission endpoints, or copy proprietary studio
              content without permission.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-alabaster">2. Project Engagements</h2>
            <p>
              Submitting a project enquiry through this website initiates a scoping conversation and
              does not constitute a binding contract. All client engagements are governed by a
              separate written proposal and project agreement detailing scope, milestones,
              intellectual property transfer, and payment terms.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-alabaster">3. Intellectual Property</h2>
            <p>
              All Ryzena brand marks, copy, custom graphics, and code presented on this website are
              the property of Ryzena unless otherwise credited to respective clients and partners.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-alabaster">4. External Links</h2>
            <p>
              Case studies may link to live client websites operated independently by those
              organizations. Ryzena is not responsible for the ongoing content or privacy practices
              of external websites.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-alabaster">5. Questions</h2>
            <p>
              For questions regarding these terms, contact{" "}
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
