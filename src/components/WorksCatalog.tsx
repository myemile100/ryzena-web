"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { CaseStudy } from "@/data/projects";
import { trackEvent } from "@/lib/analytics";

interface WorksCatalogProps {
  projects: CaseStudy[];
}

export function WorksCatalog({ projects }: WorksCatalogProps) {
  const categories = ["All", ...Array.from(new Set(projects.map((p) => p.category)))];
  const [activeCategory, setActiveCategory] = useState<string>("All");

  const filtered =
    activeCategory === "All"
      ? projects
      : projects.filter((p) => p.category === activeCategory);

  return (
    <div>
      {/* Minimal underline filter tabs */}
      <div
        role="tablist"
        aria-label="Filter projects by category"
        className="flex flex-wrap gap-x-7 gap-y-3 border-b border-alabaster/[0.08] pb-5"
      >
        {categories.map((cat) => {
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveCategory(cat)}
              className={`font-mono-tech text-[11px] uppercase tracking-[0.14em] transition-colors ${
                active ? "text-cobalt" : "text-muted hover:text-alabaster"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Minimal 2-column editorial grid */}
      <div className="mt-14 grid gap-x-10 gap-y-20 md:grid-cols-2">
        {filtered.map((project, idx) => (
          <article key={project.slug} className="group">
            <Link
              href={`/works/${project.slug}`}
              onClick={() => trackEvent("case_study_open", { slug: project.slug })}
              className="block overflow-hidden rounded-xl bg-surface"
            >
              <div className="aspect-[16/10] w-full overflow-hidden">
                <img
                  src={project.heroImage}
                  alt={project.heroImageAlt}
                  loading={idx < 2 ? "eager" : "lazy"}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </Link>

            <div className="mt-6 flex items-baseline justify-between gap-4">
              <h2 className="font-display text-2xl font-semibold tracking-[-0.035em] text-alabaster">
                <Link
                  href={`/works/${project.slug}`}
                  onClick={() => trackEvent("case_study_open", { slug: project.slug })}
                  className="transition-colors hover:text-cobalt"
                >
                  {project.title}
                </Link>
              </h2>
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-muted">
                {project.category}
              </span>
            </div>

            <p className="mt-2.5 text-sm leading-relaxed text-stone">
              {project.summary}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-6">
              <Link
                href={`/works/${project.slug}`}
                onClick={() => trackEvent("case_study_open", { slug: project.slug })}
                className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-alabaster transition-colors hover:text-cobalt"
              >
                Case Study
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("external_project_visit", { slug: project.slug })}
                  className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-muted hover:text-alabaster transition-colors"
                >
                  {project.liveUrlLabel}
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
