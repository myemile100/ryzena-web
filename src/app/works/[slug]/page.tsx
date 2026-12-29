import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Check, ExternalLink, Monitor, Smartphone, Tablet } from "lucide-react";
import { PROJECTS, getProjectBySlug } from "@/data/projects";
import { MagneticButton } from "@/components/MagneticButton";
import { ConversionBanner } from "@/components/ConversionBanner";

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return {};

  return {
    title: `${project.title} — Case Study`,
    description: project.summary,
    alternates: { canonical: `/works/${project.slug}` },
    openGraph: {
      title: `${project.title} — Ryzena Case Study`,
      description: project.summary,
      images: [{ url: project.heroImage, alt: project.heroImageAlt }],
    },
  };
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const relatedProjects = PROJECTS.filter((p) => project.relatedSlugs.includes(p.slug));

  return (
    <>
      {/* Case Study Hero */}
      <section className="relative bg-obsidian bg-architectural-grid pt-36 pb-16 sm:pt-44 sm:pb-24">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <Link
            href="/works"
            className="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-[0.16em] text-stone transition-colors hover:text-alabaster"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Our Works
          </Link>

          <div className="mt-8 flex flex-wrap items-center gap-3 font-mono-tech text-xs uppercase tracking-[0.18em] text-cobalt-bright">
            <span>Case Study {project.index}</span>
            <span>/</span>
            <span>{project.category}</span>
          </div>

          <h1 className="mt-4 max-w-4xl font-display text-4xl font-bold leading-[1.05] tracking-tight text-alabaster sm:text-6xl">
            {project.title}
          </h1>

          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-alabaster/80 sm:text-xl">
            {project.tagline}
          </p>

          {/* Metadata Strip */}
          <div className="mt-10 grid gap-6 border-y border-alabaster/12 py-6 sm:grid-cols-3">
            <div>
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-stone">
                Context / Sector
              </p>
              <p className="mt-1.5 text-sm font-medium text-alabaster">{project.clientType}</p>
            </div>
            <div>
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-stone">
                Services Involved
              </p>
              <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-sm text-alabaster">
                {project.servicesInvolved.map((s) => (
                  <Link
                    key={s.slug}
                    href={`/services/${s.slug}`}
                    className="underline decoration-alabaster/30 underline-offset-4 hover:text-cobalt-bright"
                  >
                    {s.label}
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-stone">
                Live Reference
              </p>
              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-medium text-cobalt-bright hover:underline"
                >
                  {project.liveUrlLabel}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : (
                <p className="mt-1.5 text-sm text-stone">Product / Platform Showcase</p>
              )}
            </div>
          </div>

          {/* Primary Showcase Visual */}
          <div className="mt-12 overflow-hidden rounded-3xl border border-alabaster/12 bg-surface shadow-[0_32px_80px_-24px_rgba(0,0,0,0.85)]">
            <img
              src={project.heroImage}
              alt={project.heroImageAlt}
              className="h-auto w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Context, Challenge & Objectives */}
      <section className="border-t border-alabaster/10 bg-ink py-20 sm:py-28">
        <div className="mx-auto max-w-7xl space-y-16 px-6 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono-tech text-xs uppercase tracking-[0.18em] text-cobalt-bright">
                01 / Context &amp; Challenge
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold text-alabaster">
                Understanding the problem space.
              </h2>
            </div>
            <div className="space-y-6 lg:col-span-8">
              <div>
                <h3 className="font-mono-tech text-xs uppercase tracking-[0.14em] text-alabaster/70">
                  Background
                </h3>
                <p className="mt-2.5 text-base leading-relaxed text-stone">{project.context}</p>
              </div>
              <div>
                <h3 className="font-mono-tech text-xs uppercase tracking-[0.14em] text-alabaster/70">
                  The Challenge
                </h3>
                <p className="mt-2.5 text-base leading-relaxed text-stone">{project.challenge}</p>
              </div>
              <div className="rounded-2xl border border-alabaster/10 bg-surface/65 p-6 sm:p-7">
                <h3 className="font-mono-tech text-xs uppercase tracking-[0.16em] text-cobalt-bright">
                  Project Objectives
                </h3>
                <ul className="mt-4 space-y-3 text-sm text-alabaster/90">
                  {project.objectives.map((obj) => (
                    <li key={obj} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-cobalt-bright" aria-hidden="true" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Strategy, Creative Direction, UX & Development */}
          <div className="grid gap-6 border-t border-alabaster/10 pt-16 md:grid-cols-2">
            {[
              { label: "02 / Strategy", title: "Strategic Foundation", body: project.strategy },
              { label: "03 / Creative Direction", title: "Visual Language", body: project.creativeDirection },
              { label: "04 / UX & Interface", title: "User Experience Approach", body: project.uxDesignApproach },
              { label: "05 / Engineering", title: "Development Approach", body: project.developmentApproach },
            ].map((block) => (
              <div
                key={block.label}
                className="rounded-2xl border border-alabaster/10 bg-surface/60 p-7"
              >
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-cobalt-bright">
                  {block.label}
                </span>
                <h3 className="mt-2.5 font-display text-2xl font-semibold text-alabaster">
                  {block.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-stone sm:text-base">{block.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Key Features & Responsive Adaptation */}
      <section className="bg-alabaster py-20 text-obsidian sm:py-28">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <p className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#3c5a00]">
            06 / Architecture &amp; Features
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-obsidian sm:text-4xl">
            Key features &amp; responsive execution.
          </h2>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {project.keyFeatures.map((feat, idx) => (
              <div
                key={feat.title}
                className="rounded-2xl border border-obsidian/12 bg-white p-7"
              >
                <span className="font-mono-tech text-xs font-semibold text-[#3c5a00]">
                  0{idx + 1}
                </span>
                <h3 className="mt-2 font-display text-xl font-bold text-obsidian">{feat.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-obsidian/75">{feat.detail}</p>
              </div>
            ))}
          </div>

          {/* Responsive Interface Considerations */}
          <div className="mt-14 rounded-3xl border border-obsidian/12 bg-obsidian p-8 text-alabaster sm:p-10">
            <p className="font-mono-tech text-xs uppercase tracking-[0.18em] text-cobalt-bright">
              Responsive Interface System
            </p>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {project.responsiveHighlights.map((item, idx) => {
                const Icon = idx === 0 ? Monitor : idx === 1 ? Tablet : Smartphone;
                return (
                  <div key={item.viewport} className="space-y-2.5">
                    <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-alabaster/15 text-cobalt-bright">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-lg font-semibold">{item.viewport}</h3>
                    <p className="text-sm leading-relaxed text-stone">{item.focus}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Technical Highlights, Outcome & Insights */}
      <section className="border-t border-alabaster/10 bg-obsidian py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="font-mono-tech text-xs uppercase tracking-[0.18em] text-cobalt-bright">
                07 / Technical &amp; Creative Highlights
              </p>
              <ul className="mt-6 space-y-3.5">
                {project.technicalHighlights.map((h) => (
                  <li
                    key={h}
                    className="flex items-start gap-3 rounded-xl border border-alabaster/10 bg-surface/60 px-5 py-4 text-sm text-alabaster/90"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-cobalt-bright" aria-hidden="true" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-8 lg:col-span-6">
              <div className="rounded-2xl border border-alabaster/10 bg-surface/65 p-7">
                <p className="font-mono-tech text-xs uppercase tracking-[0.18em] text-cobalt-bright">
                  08 / Delivery &amp; Status
                </p>
                <p className="mt-3 text-base leading-relaxed text-alabaster/90">
                  {project.outcomeAndStatus}
                </p>
              </div>

              <div className="rounded-2xl border border-alabaster/10 bg-ink p-7">
                <p className="font-mono-tech text-xs uppercase tracking-[0.18em] text-stone">
                  Key Takeaways
                </p>
                <ul className="mt-4 space-y-3 text-sm leading-relaxed text-stone">
                  {project.lessonsAndInsights.map((lesson) => (
                    <li key={lesson} className="border-l-2 border-cobalt/45 pl-4 text-alabaster/80">
                      {lesson}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Related Case Studies */}
          {relatedProjects.length > 0 && (
            <div className="mt-20 border-t border-alabaster/10 pt-16">
              <div className="flex items-center justify-between">
                <p className="font-mono-tech text-xs uppercase tracking-[0.18em] text-stone">
                  Next Case Studies
                </p>
                <Link
                  href="/works"
                  className="font-mono-tech text-xs uppercase tracking-[0.14em] text-cobalt-bright hover:underline"
                >
                  All Works →
                </Link>
              </div>
              <div className="mt-6 grid gap-6 md:grid-cols-2">
                {relatedProjects.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={`/works/${rel.slug}`}
                    className="group flex items-center justify-between gap-4 rounded-2xl border border-alabaster/10 bg-surface/60 p-6 transition-colors hover:border-cobalt-bright"
                  >
                    <div>
                      <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-cobalt-bright">
                        {rel.category}
                      </span>
                      <h3 className="mt-1 font-display text-2xl font-bold text-alabaster group-hover:text-cobalt-bright transition-colors">
                        {rel.title}
                      </h3>
                      <p className="mt-1 text-sm text-stone line-clamp-2">{rel.tagline}</p>
                    </div>
                    <ArrowUpRight className="h-5 w-5 shrink-0 text-stone group-hover:text-cobalt-bright" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <ConversionBanner
        eyebrow="Build Something Similar"
        title={`Interested in a project like ${project.title}?`}
        primaryLabel="Discuss a Similar Project"
        primaryHref={`/contact?project=${project.slug}`}
      />
    </>
  );
}
