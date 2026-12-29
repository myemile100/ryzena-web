import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { ConversionBanner } from "@/components/ConversionBanner";
import { RyzenaLogo } from "@/components/RyzenaLogo";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about Ryzena—an independent digital studio uniting brand identity, editorial web design, and reliable full-stack & WordPress engineering.",
  alternates: { canonical: "/about" },
};

const VALUES = [
  {
    index: "01",
    title: "Clarity over noise",
    body: "We remove unnecessary decoration and jargon so visitors immediately understand what you offer, why it is credible, and what to do next.",
  },
  {
    index: "02",
    title: "Craft that performs",
    body: "Visual restraint only matters when paired with fast load times, accessible navigation, clean code, and responsive ergonomics on every screen.",
  },
  {
    index: "03",
    title: "Honest positioning",
    body: "We never rely on inflated claims or hollow buzzwords. Trust is built through clear structure, verified work, and transparent process.",
  },
  {
    index: "04",
    title: "Built to evolve",
    body: "Whether we ship a custom Next.js site or a disciplined WordPress platform, the architecture stays clean enough for your team to grow with.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="bg-obsidian pt-40 pb-20 sm:pt-48 sm:pb-28">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-cobalt">
            About Ryzena
          </p>
          <h1 className="mt-5 max-w-4xl font-display text-4xl font-semibold leading-[1.0] tracking-[-0.06em] text-alabaster sm:text-6xl lg:text-[4.75rem]">
            An independent studio built on{" "}
            <span className="text-[#747985]">brand craft &amp; engineering.</span>
          </h1>
          <p className="mt-7 max-w-xl text-base leading-[1.8] text-stone">
            Ryzena helps organizations present themselves with precision online—combining brand
            identity, graphic design, bespoke website design, and dependable web development under
            one roof.
          </p>
        </div>
      </section>

      <section className="border-t border-alabaster/[0.08] bg-obsidian py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-cobalt">
                Approach
              </p>
              <h2 className="mt-4 font-display text-3xl font-semibold tracking-[-0.045em] text-alabaster">
                One integrated <span className="text-[#747985]">discipline.</span>
              </h2>
            </div>

            <div className="space-y-6 text-base leading-[1.8] text-stone lg:col-span-8">
              <p>
                Digital projects often fracture in the handoff between disconnected specialists: a
                brand designer delivers static slides, a designer styles layouts without considering
                performance, and an engineer compromises the visual intent to hit a deadline.
              </p>
              <p>
                At Ryzena, strategy, visual direction, interaction choreography, and production
                engineering happen together. Typography considers real browser rendering, motion
                respects accessibility and mobile speed, and every page supports search visibility
                and clear conversion paths.
              </p>
              <p>
                From educational agencies like Vintage Man House and UK-based Phychembio Tutors to
                community platforms like Agaye and EdTech architecture like Smart School OS, we
                focus on work that solves real organizational needs with quiet confidence.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Minimal Light & Dark Brand Mark Lockups */}
      <section className="border-t border-alabaster/[0.08] bg-obsidian py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-cobalt">
                Identity
              </p>
              <h2 className="mt-4 font-display text-3xl font-semibold tracking-[-0.045em] text-alabaster">
                Minimal by <span className="text-[#747985]">design.</span>
              </h2>
              <p className="mt-4 text-sm leading-[1.8] text-stone">
                Two interlocking rotated squares paired with tight-tracked geometric Manrope
                typography—built to stay sharp across dark and light environments.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              <div className="flex flex-col items-center justify-center rounded-xl bg-[#f4f3f0] py-12">
                <RyzenaLogo variant="light" height={34} />
                <span className="mt-6 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-obsidian/55">
                  Light Surface
                </span>
              </div>
              <div className="flex flex-col items-center justify-center rounded-xl border border-alabaster/[0.08] bg-[#08090d] py-12">
                <RyzenaLogo variant="dark" height={34} />
                <span className="mt-6 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-muted">
                  Dark Surface
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values — Minimal Hairline Grid */}
      <section className="border-t border-alabaster/[0.08] bg-obsidian py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <div className="grid gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-4">
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-cobalt">
                Principles
              </p>
              <h2 className="mt-4 font-display text-3xl font-semibold tracking-[-0.045em] text-alabaster">
                How we define <span className="text-[#747985]">finished.</span>
              </h2>
              <Link
                href="/works"
                className="mt-6 inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-stone transition-colors hover:text-cobalt"
              >
                View Selected Work
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Reveal>

            <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:col-span-8">
              {VALUES.map((val) => (
                <div key={val.index} className="border-t border-alabaster/[0.08] pt-5">
                  <span className="font-mono-tech text-[10px] text-cobalt">{val.index}</span>
                  <h3 className="mt-3 font-display text-xl font-medium text-alabaster">
                    {val.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-stone">{val.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <ConversionBanner
        eyebrow="Work With Ryzena"
        title="Ready to elevate your brand or rebuild your website?"
      />
    </>
  );
}
