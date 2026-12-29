import type { Metadata } from "next";
import React from "react";
import { getAllPublishedInsights } from "@/lib/blog/posts";
import { InsightsCatalog } from "@/components/InsightsCatalog";
import { ConversionBanner } from "@/components/ConversionBanner";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Insights",
  description:
    "Editorial articles and technical notes from Ryzena on website design, WordPress architecture, UX/UI clarity, and creative web technology.",
  alternates: { canonical: "/insights" },
};

export default async function InsightsPage() {
  const articles = await getAllPublishedInsights();
  return (
    <>
      <section className="bg-obsidian pt-40 pb-16 sm:pt-48 sm:pb-20">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-cobalt">
            Insights
          </p>
          <h1 className="mt-5 max-w-4xl font-display text-4xl font-semibold leading-[1.0] tracking-[-0.06em] text-alabaster sm:text-6xl lg:text-[4.75rem]">
            Notes on craft{" "}
            <span className="text-[#747985]">&amp; the modern web.</span>
          </h1>
          <p className="mt-7 max-w-xl text-base leading-[1.8] text-stone">
            Practical writing from our work across brand identity, web design, WordPress
            engineering, and interactive motion.
          </p>
        </div>
      </section>

      <section className="bg-obsidian pb-24 sm:pb-32">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <InsightsCatalog articles={articles} />
        </div>
      </section>

      <ConversionBanner />
    </>
  );
}
