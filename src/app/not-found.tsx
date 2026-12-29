import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { MagneticButton } from "@/components/MagneticButton";

export default function NotFound() {
  return (
    <section className="flex min-h-[82vh] items-center bg-obsidian bg-architectural-grid pt-32 pb-20">
      <div className="mx-auto max-w-2xl px-6 text-center sm:px-8">
        <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-cobalt-bright">
          Error 404
        </p>
        <h1 className="mt-4 font-display text-5xl font-bold tracking-tight text-alabaster sm:text-7xl">
          Page not found.
        </h1>
        <p className="mt-5 text-base leading-relaxed text-stone">
          The page you are looking for may have moved or no longer exists. Explore our work,
          services, or return to the homepage.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <MagneticButton href="/" variant="primary">
            Return Home
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </MagneticButton>
          <Link
            href="/works"
            className="rounded-full border border-alabaster/15 px-6 py-3.5 text-sm text-alabaster/80 transition-colors hover:border-alabaster/40 hover:text-alabaster"
          >
            View Our Works
          </Link>
        </div>
      </div>
    </section>
  );
}
