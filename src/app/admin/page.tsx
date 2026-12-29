import React from "react";
import Link from "next/link";
import { ArrowUpRight, BarChart3, Globe2, PenTool, ShieldCheck } from "lucide-react";

const MODULES = [
  {
    index: "01",
    title: "Analytics",
    status: "Live",
    href: "/admin/analytics",
    icon: BarChart3,
    description:
      "First-party visitor tracking with device/OS/browser breakdown, IP address logs, country/city geolocation, conversion funnels, and AI crawler detection.",
  },
  {
    index: "02",
    title: "SEO & GEO",
    status: "Live",
    href: "/admin/seo",
    icon: Globe2,
    description:
      "Per-page metadata editor, live SERP preview, JSON-LD schema manager, 301 redirects, and auto-generated /llms.txt for AI search engines.",
  },
  {
    index: "03",
    title: "Blog Publishing",
    status: "Live",
    href: "/admin/blog",
    icon: PenTool,
    description:
      "Database-backed Insights CMS with draft/published workflow, cover image presets, categories, tags, and pre-publish SEO + GEO scoring.",
  },
];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-12">
      <div className="flex flex-col justify-between gap-4 border-b border-alabaster/[0.08] pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-cobalt">
            Protected Workspace
          </p>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.055em] text-alabaster sm:text-5xl">
            Ryzena <span className="text-[#747985]">Command Center.</span>
          </h1>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-cobalt/30 bg-cobalt/10 px-3.5 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-cobalt">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Supabase Auth Verified
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        {MODULES.map((mod) => {
          const content = (
            <div
              className={`group border-t pt-6 transition-colors ${
                mod.href
                  ? "border-cobalt/40 hover:border-cobalt"
                  : "border-alabaster/[0.12]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-[10px] text-cobalt">{mod.index}</span>
                <span
                  className={`font-mono-tech text-[10px] uppercase tracking-[0.14em] ${
                    mod.href ? "text-cobalt" : "text-muted"
                  }`}
                >
                  {mod.status}
                </span>
              </div>
              <div className="mt-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <mod.icon className="h-5 w-5 text-alabaster" aria-hidden="true" />
                  <h2 className="font-display text-2xl font-semibold tracking-[-0.035em] text-alabaster">
                    {mod.title}
                  </h2>
                </div>
                {mod.href && (
                  <ArrowUpRight className="h-4 w-4 text-cobalt transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                )}
              </div>
              <p className="mt-3 text-sm leading-relaxed text-stone">{mod.description}</p>
              {mod.href && (
                <p className="mt-5 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-cobalt">
                  Open Dashboard →
                </p>
              )}
            </div>
          );

          return mod.href ? (
            <Link key={mod.index} href={mod.href} className="block">
              {content}
            </Link>
          ) : (
            <div key={mod.index}>{content}</div>
          );
        })}
      </div>
    </div>
  );
}
