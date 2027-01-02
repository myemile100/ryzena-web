import type { Metadata } from "next";
import React from "react";
import { SITE_CONFIG } from "@/data/site";

export const metadata: Metadata = {
  title: "Accessibility Statement",
  description: "Ryzena's commitment to digital accessibility, keyboard usability, and reduced-motion support.",
  alternates: { canonical: "/accessibility" },
};

export default function AccessibilityPage() {
  return (
    <article className="bg-obsidian pt-36 pb-24 sm:pt-44 sm:pb-32">
      <div className="mx-auto max-w-3xl px-6 sm:px-8">
        <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-cobalt-bright">
          Standards &amp; Inclusion
        </p>
        <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-alabaster sm:text-5xl">
          Accessibility Statement
        </h1>

        <div className="mt-10 space-y-8 text-sm leading-relaxed text-alabaster/80 sm:text-base">
          <p>
            Ryzena is committed to making our website accessible and usable for everyone, guided by
            the Web Content Accessibility Guidelines (WCAG) 2.1 Level AA.
          </p>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-alabaster">Measures We Implement</h2>
            <ul className="list-disc space-y-2 pl-5 text-stone marker:text-cobalt-bright">
              <li>Semantic HTML landmarks, logical heading hierarchy, and skip-to-content links.</li>
              <li>Full keyboard navigation and focus management across headers, overlays, and accordions.</li>
              <li>Explicit form labels, accessible validation feedback, and clear focus indicators.</li>
              <li>Automatic support for <code className="text-alabaster">prefers-reduced-motion</code> across GSAP choreography and the interactive hero canvas.</li>
              <li>High-contrast typography across both dark and light editorial surfaces.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-alabaster">Feedback</h2>
            <p>
              If you encounter any accessibility barrier on this site, please email{" "}
              <a href={`mailto:${SITE_CONFIG.supportEmail}`} className="text-cobalt-bright underline">
                {SITE_CONFIG.supportEmail}
              </a>{" "}
              and we will address it promptly.
            </p>
          </section>
        </div>
      </div>
    </article>
  );
}
