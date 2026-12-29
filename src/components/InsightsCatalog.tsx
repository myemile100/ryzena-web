"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import type { InsightArticle } from "@/data/insights";

interface InsightsCatalogProps {
  articles: InsightArticle[];
}

export function InsightsCatalog({ articles }: InsightsCatalogProps) {
  const categories = ["All", ...Array.from(new Set(articles.map((a) => a.category)))];
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [query, setQuery] = useState("");

  const filtered = articles.filter((article) => {
    const matchesCategory = selectedCategory === "All" || article.category === selectedCategory;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      article.title.toLowerCase().includes(q) ||
      article.excerpt.toLowerCase().includes(q) ||
      article.tags.some((t) => t.toLowerCase().includes(q));
    return matchesCategory && matchesQuery;
  });

  return (
    <div>
      {/* Minimal filter tabs + underline search */}
      <div className="flex flex-col gap-6 border-b border-alabaster/[0.08] pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div role="tablist" aria-label="Filter articles by topic" className="flex flex-wrap gap-x-7 gap-y-3">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`font-mono-tech text-[11px] uppercase tracking-[0.14em] transition-colors ${
                  active ? "text-cobalt" : "text-muted hover:text-alabaster"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full border-b border-alabaster/15 pb-1.5 lg:max-w-xs focus-within:border-cobalt transition-colors">
          <label htmlFor="insights-search" className="sr-only">
            Search articles
          </label>
          <Search
            className="pointer-events-none absolute left-0 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            id="insights-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search..."
            className="w-full bg-transparent pl-6 text-sm text-alabaster placeholder:text-muted focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-sm text-stone">No articles matched your search.</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("All");
              setQuery("");
            }}
            className="mt-4 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-cobalt hover:underline"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="mt-14 grid gap-x-10 gap-y-16 md:grid-cols-2">
          {filtered.map((article) => (
            <article key={article.slug} className="group flex flex-col">
              <Link
                href={`/insights/${article.slug}`}
                className="block aspect-[16/10] overflow-hidden rounded-xl bg-surface"
              >
                <img
                  src={article.coverImage}
                  alt={article.coverAlt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </Link>
              <div className="mt-5 flex flex-wrap items-center gap-2.5 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-muted">
                <span className="text-cobalt">{article.category}</span>
                <span>·</span>
                <time dateTime={article.publishedAt}>{article.publishedAt}</time>
                <span>·</span>
                <span>{article.readingTime}</span>
              </div>
              <h2 className="mt-3 font-display text-2xl font-medium leading-snug tracking-[-0.03em] text-alabaster transition-colors group-hover:text-cobalt">
                <Link href={`/insights/${article.slug}`}>{article.title}</Link>
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-stone">{article.excerpt}</p>
              <Link
                href={`/insights/${article.slug}`}
                className="mt-4 inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-alabaster/80 group-hover:text-cobalt"
              >
                Read
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
