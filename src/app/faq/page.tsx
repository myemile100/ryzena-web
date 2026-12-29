import type { Metadata } from "next";
import React from "react";
import { FAQS } from "@/data/faqs";
import { FAQAccordion } from "@/components/FAQAccordion";
import { ConversionBanner } from "@/components/ConversionBanner";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Answers to common questions about working with Ryzena—services, project process, timelines, pricing approach, WordPress, redesigns, and post-launch support.",
  alternates: { canonical: "/faq" },
};

const CATEGORIES = [
  "Studio & Services",
  "Process & Timelines",
  "Pricing & Scope",
  "Technology & Support",
] as const;

export default function FAQPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <section className="bg-obsidian pt-40 pb-16 sm:pt-48 sm:pb-20">
        <div className="mx-auto max-w-5xl px-6 sm:px-10">
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-cobalt">
            FAQ
          </p>
          <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.0] tracking-[-0.06em] text-alabaster sm:text-6xl">
            Clear answers <span className="text-[#747985]">before we start.</span>
          </h1>
          <p className="mt-7 max-w-xl text-base leading-[1.8] text-stone">
            Straightforward policies on how Ryzena approaches discovery, design, engineering,
            revisions, WordPress, and post-launch care.
          </p>
        </div>
      </section>

      <section className="border-t border-alabaster/[0.08] bg-obsidian py-20 sm:py-28">
        <div className="mx-auto max-w-5xl space-y-20 px-6 sm:px-10">
          {CATEGORIES.map((category) => {
            const group = FAQS.filter((f) => f.category === category);
            return (
              <div key={category}>
                <h2 className="mb-6 font-mono-tech text-[11px] uppercase tracking-[0.18em] text-cobalt">
                  {category}
                </h2>
                <FAQAccordion items={group} theme="dark" />
              </div>
            );
          })}
        </div>
      </section>

      <ConversionBanner
        eyebrow="Still Have Questions?"
        title="Send us your question or project outline directly."
      />
    </>
  );
}
