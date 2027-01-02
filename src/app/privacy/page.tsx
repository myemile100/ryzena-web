import type { Metadata } from "next";
import React from "react";
import { SITE_CONFIG } from "@/data/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Ryzena collects, uses, and protects personal information submitted through our website.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <article className="bg-obsidian pt-36 pb-24 sm:pt-44 sm:pb-32">
      <div className="mx-auto max-w-3xl px-6 sm:px-8">
        <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-cobalt-bright">Legal</p>
        <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-alabaster sm:text-5xl">
          Privacy Policy
        </h1>
        <p className="mt-4 font-mono-tech text-xs text-stone">Last updated: December 2026</p>

        <div className="mt-10 space-y-8 text-sm leading-relaxed text-alabaster/80 sm:text-base">
          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-alabaster">1. Information We Collect</h2>
            <p>
              We only collect personal information that you voluntarily provide when you submit a
              project enquiry, email us directly, or subscribe to Ryzena Studio Notes. This may
              include your name, email address, organization name, website URL, and project details.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-alabaster">2. How We Use Information</h2>
            <p>
              Information submitted through our enquiry form is used strictly to evaluate your
              project brief, respond to your request, and prepare proposals or project
              communications. Newsletter email addresses are used solely to send occasional studio
              insights and updates. We never sell or rent your personal data.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-alabaster">3. Data Storage &amp; Security</h2>
            <p>
              We apply reasonable technical and organizational safeguards to protect submitted data
              from unauthorized access or disclosure and retain enquiry records only as long as
              necessary for communication, project delivery, or legal compliance.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-alabaster">4. Your Rights &amp; Contact</h2>
            <p>
              You may request access to, correction of, or deletion of your personal information at
              any time by emailing{" "}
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
