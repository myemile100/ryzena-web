import type { Metadata } from "next";
import React, { Suspense } from "react";
import Link from "next/link";
import { CheckCircle2, ArrowUpRight } from "lucide-react";
import { MagneticButton } from "@/components/MagneticButton";
import { ReferenceBadge } from "@/components/ReferenceBadge";

export const metadata: Metadata = {
  title: "Enquiry Received",
  description: "Thank you for sending your project brief to Ryzena.",
  robots: { index: false, follow: false },
};

export default function ThankYouPage() {
  return (
    <section className="flex min-h-[82vh] items-center bg-obsidian pt-32 pb-20">
      <div className="mx-auto max-w-2xl px-6 text-center sm:px-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-cobalt/40 bg-cobalt/15 text-cobalt">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </div>

        <p className="mt-6 font-mono-tech text-[11px] uppercase tracking-[0.2em] text-cobalt">
          Project Brief Received
        </p>

        <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.05em] text-alabaster sm:text-5xl">
          Thank you for reaching out.
        </h1>

        <Suspense fallback={null}>
          <ReferenceBadge />
        </Suspense>

        <p className="mt-5 text-base leading-relaxed text-stone">
          Your project enquiry has been logged securely. We review every brief personally and will
          reply to your email within 1–2 business days with thoughtful next steps.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <MagneticButton href="/works" variant="primary">
            Explore Our Case Studies
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </MagneticButton>
          <Link
            href="/"
            className="rounded-full border border-alabaster/15 px-6 py-3.5 text-sm text-alabaster/80 transition-colors hover:border-alabaster/40 hover:text-alabaster"
          >
            Return Home
          </Link>
        </div>
      </div>
    </section>
  );
}
