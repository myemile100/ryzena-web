import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { SERVICES } from "@/data/services";
import { PROJECTS } from "@/data/projects";
import { INSIGHTS } from "@/data/insights";

export const metadata: Metadata = {
  title: "Sitemap",
  description: "Complete directory of pages, services, case studies, and insights on Ryzena.",
  alternates: { canonical: "/sitemap" },
};

export default function HtmlSitemapPage() {
  return (
    <section className="bg-obsidian pt-36 pb-24 sm:pt-44 sm:pb-32">
      <div className="mx-auto max-w-5xl px-6 sm:px-8">
        <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-cobalt-bright">
          Directory
        </p>
        <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-alabaster sm:text-5xl">
          Sitemap
        </h1>

        <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <h2 className="font-mono-tech text-xs uppercase tracking-[0.16em] text-cobalt-bright">
              Core Pages
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-alabaster/85">
              {[
                { label: "Home", href: "/" },
                { label: "About Ryzena", href: "/about" },
                { label: "Services Overview", href: "/services" },
                { label: "Our Works / Portfolio", href: "/works" },
                { label: "Insights / Blog", href: "/insights" },
                { label: "FAQ", href: "/faq" },
                { label: "Contact & Project Enquiry", href: "/contact" },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-cobalt-bright transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-mono-tech text-xs uppercase tracking-[0.16em] text-cobalt-bright">
              Services
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-alabaster/85">
              {SERVICES.map((s) => (
                <li key={s.slug}>
                  <Link href={`/services/${s.slug}`} className="hover:text-cobalt-bright transition-colors">
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-8">
            <div>
              <h2 className="font-mono-tech text-xs uppercase tracking-[0.16em] text-cobalt-bright">
                Case Studies
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-alabaster/85">
                {PROJECTS.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/works/${p.slug}`} className="hover:text-cobalt-bright transition-colors">
                      {p.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-mono-tech text-xs uppercase tracking-[0.16em] text-cobalt-bright">
                Insights
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-alabaster/85">
                {INSIGHTS.map((a) => (
                  <li key={a.slug}>
                    <Link href={`/insights/${a.slug}`} className="hover:text-cobalt-bright transition-colors">
                      {a.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-mono-tech text-xs uppercase tracking-[0.16em] text-stone">
                Legal &amp; Policies
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-stone">
                <li><Link href="/privacy" className="hover:text-alabaster">Privacy Policy</Link></li>
                <li><Link href="/terms" className="hover:text-alabaster">Terms of Service</Link></li>
                <li><Link href="/cookies" className="hover:text-alabaster">Cookie Policy</Link></li>
                <li><Link href="/accessibility" className="hover:text-alabaster">Accessibility Statement</Link></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
