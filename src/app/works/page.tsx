import type { Metadata } from "next";
import React from "react";
import { PROJECTS } from "@/data/projects";
import { WorksCatalog } from "@/components/WorksCatalog";
import { ConversionBanner } from "@/components/ConversionBanner";

export const metadata: Metadata = {
  title: "Our Works",
  description:
    "Explore selected Ryzena case studies across educational technology, community publishing, and academic agency platforms—including Smart School OS, Agaye, Vintage Man House, and Phychembio Tutors.",
  alternates: { canonical: "/works" },
};

export default function WorksPage() {
  return (
    <>
      <section className="bg-obsidian pt-40 pb-16 sm:pt-48 sm:pb-20">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-cobalt">
            Our Works
          </p>
          <h1 className="mt-5 max-w-4xl font-display text-4xl font-semibold leading-[1.0] tracking-[-0.06em] text-alabaster sm:text-6xl lg:text-[4.75rem]">
            Selected platforms{" "}
            <span className="text-[#747985]">&amp; case studies.</span>
          </h1>
          <p className="mt-7 max-w-xl text-base leading-[1.8] text-stone">
            Digital products, educational websites, and community platforms designed and engineered
            by Ryzena.
          </p>
        </div>
      </section>

      <section className="bg-obsidian pb-24 sm:pb-32">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <WorksCatalog projects={PROJECTS} />
        </div>
      </section>

      <ConversionBanner
        eyebrow="Start Something Similar"
        title="Planning a new platform or flagship website?"
      />
    </>
  );
}
