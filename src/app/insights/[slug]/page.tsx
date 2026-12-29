import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { INSIGHTS } from "@/data/insights";
import { getAllPublishedInsights, getPublishedInsightBySlug } from "@/lib/blog/posts";
import { SITE_CONFIG } from "@/data/site";
import { ShareArticleButton } from "@/components/ShareArticleButton";
import { ConversionBanner } from "@/components/ConversionBanner";
import { BlogBlockRenderer } from "@/components/BlogBlockRenderer";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return INSIGHTS.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedInsightBySlug(slug);
  if (!article) return {};

  return {
    title: article.title,
    description: article.excerpt,
    alternates: { canonical: `/insights/${article.slug}` },
    openGraph: {
      type: "article",
      publishedTime: article.publishedAt,
      title: article.title,
      description: article.excerpt,
      images: [{ url: article.coverImage, alt: article.coverAlt }],
    },
  };
}

export default async function InsightArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getPublishedInsightBySlug(slug);
  if (!article) notFound();

  const allArticles = await getAllPublishedInsights();
  const related = allArticles.filter((a) => a.slug !== article.slug).slice(0, 2);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    datePublished: article.publishedAt,
    author: {
      "@type": "Organization",
      name: SITE_CONFIG.name,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      <article className="bg-obsidian pt-36 pb-20 sm:pt-44 sm:pb-28">
        <div className="mx-auto max-w-4xl px-6 sm:px-8">
          <Link
            href="/insights"
            className="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-[0.16em] text-stone transition-colors hover:text-alabaster"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            All Insights
          </Link>

          <div className="mt-8 flex flex-wrap items-center gap-3 font-mono-tech text-xs uppercase tracking-[0.16em] text-stone">
            <span className="text-cobalt-bright">{article.category}</span>
            <span>·</span>
            <time dateTime={article.publishedAt}>{article.publishedAt}</time>
            <span>·</span>
            <span>{article.readingTime}</span>
          </div>

          <h1 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight text-alabaster sm:text-5xl">
            {article.title}
          </h1>

          <p className="mt-5 text-lg leading-relaxed text-alabaster/80">
            {article.excerpt}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-y border-alabaster/10 py-4">
            <div className="text-sm">
              <span className="font-medium text-alabaster">{article.author.name}</span>
              <span className="mx-2 text-stone">·</span>
              <span className="text-stone">{article.author.role}</span>
            </div>
            <ShareArticleButton title={article.title} />
          </div>

          <div className="mt-10 overflow-hidden rounded-2xl border border-alabaster/10 bg-surface">
            <img
              src={article.coverImage}
              alt={article.coverAlt}
              className="h-auto w-full object-cover"
            />
          </div>

          {/* Article Body */}
          <div className="mt-12">
            {article.blocks && article.blocks.length > 0 ? (
              <BlogBlockRenderer blocks={article.blocks} />
            ) : (
              <div className="space-y-10">
                {article.sections.map((section) => (
                  <section key={section.heading} className="space-y-4">
                    <h2 className="font-display text-2xl font-bold text-alabaster sm:text-3xl">
                      {section.heading}
                    </h2>
                    {section.paragraphs.map((p) => (
                      <p key={p} className="text-base leading-relaxed text-alabaster/80 sm:text-lg">
                        {p}
                      </p>
                    ))}
                    {section.bullets && (
                      <ul className="space-y-2.5 pl-5 text-base leading-relaxed text-stone list-disc marker:text-cobalt-bright">
                        {section.bullets.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}
              </div>
            )}
          </div>

          {/* Tags & Related Service */}
          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-alabaster/10 pt-8">
            <div className="flex flex-wrap gap-2">
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-alabaster/12 bg-surface px-3.5 py-1 font-mono-tech text-xs text-stone"
                >
                  #{tag}
                </span>
              ))}
            </div>
            <Link
              href={`/services/${article.relatedServiceSlug}`}
              className="inline-flex items-center gap-1.5 font-mono-tech text-xs uppercase tracking-[0.14em] text-cobalt-bright hover:underline"
            >
              Explore Related Service
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </article>

      {/* Related Articles */}
      <section className="border-t border-alabaster/10 bg-ink py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-6 sm:px-8">
          <p className="font-mono-tech text-xs uppercase tracking-[0.18em] text-stone">
            Continue Reading
          </p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/insights/${item.slug}`}
                className="group rounded-2xl border border-alabaster/10 bg-surface/65 p-6 transition-colors hover:border-cobalt-bright"
              >
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-cobalt-bright">
                  {item.category}
                </span>
                <h3 className="mt-2 font-display text-lg font-semibold text-alabaster group-hover:text-cobalt-bright transition-colors">
                  {item.title}
                </h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <ConversionBanner />
    </>
  );
}
