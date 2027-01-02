import type { Metadata } from "next";
import React, { Suspense } from "react";
import { SITE_CONFIG } from "@/data/site";
import { ProjectEnquiryForm } from "@/components/ProjectEnquiryForm";

export const metadata: Metadata = {
  title: "Let's Talk — Start a Project",
  description:
    "Start a brand identity, website design, web development, or WordPress project with Ryzena. Complete our structured project brief and receive a personal response within 1–2 business days.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <section className="bg-obsidian pt-40 pb-28 sm:pt-48 sm:pb-36">
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        <div className="grid gap-16 lg:grid-cols-12">
          {/* Left Minimal Onboarding Context */}
          <div className="space-y-10 lg:col-span-5">
            <div>
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-cobalt">
                Let&apos;s Talk
              </p>
              <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.0] tracking-[-0.06em] text-alabaster sm:text-6xl">
                Tell us what <span className="text-[#747985]">you&apos;re building.</span>
              </h1>
              <p className="mt-6 text-base leading-[1.8] text-stone">
                Share a brief overview of your goals, services needed, and timeline. We review every
                enquiry personally and respond within 1–2 business days.
              </p>
            </div>

            <div className="space-y-5 border-t border-alabaster/[0.08] pt-8 text-sm">
              <div>
                <p className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-muted">
                  Project Enquiries
                </p>
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="mt-1 block text-base text-alabaster transition-colors hover:text-cobalt"
                >
                  {SITE_CONFIG.email}
                </a>
              </div>

              <div>
                <p className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-muted">
                  Support &amp; Complaints
                </p>
                <a
                  href={`mailto:${SITE_CONFIG.supportEmail}`}
                  className="mt-1 block text-base text-alabaster transition-colors hover:text-cobalt"
                >
                  {SITE_CONFIG.supportEmail}
                </a>
              </div>

              <div>
                <p className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-muted">
                  Phone &amp; WhatsApp
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-x-5 gap-y-1">
                  <a
                    href={SITE_CONFIG.phoneHref}
                    className="text-base text-alabaster transition-colors hover:text-cobalt"
                  >
                    {SITE_CONFIG.phone}
                  </a>
                  <a
                    href={SITE_CONFIG.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-cobalt hover:underline"
                  >
                    WhatsApp ↗
                  </a>
                </div>
              </div>

              <div>
                <p className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-muted">
                  Response Window
                </p>
                <p className="mt-1 text-stone">1–2 business days</p>
              </div>

              <div>
                <p className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-muted">
                  Location
                </p>
                <p className="mt-1 text-stone">{SITE_CONFIG.locationNote}</p>
              </div>
            </div>
          </div>

          {/* Right Multi-Step Enquiry Form */}
          <div className="lg:col-span-7">
            <Suspense
              fallback={
                <div className="border-t border-alabaster/[0.08] pt-8 text-sm text-stone">
                  Loading project enquiry form...
                </div>
              }
            >
              <ProjectEnquiryForm />
            </Suspense>
          </div>
        </div>
      </div>
    </section>
  );
}
