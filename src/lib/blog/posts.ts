import { INSIGHTS, type InsightArticle } from "@/data/insights";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { parseBlocksFromContent } from "@/lib/blog/blocks";

export interface DbBlogPost {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content_markdown: string;
  category: string;
  tags: string[] | null;
  cover_image_url: string | null;
  author_name: string | null;
  reading_time_minutes: number | null;
  status: "draft" | "published" | "archived";
  featured: boolean;
  seo_title: string | null;
  seo_description: string | null;
  geo_summary: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

const VALID_CATEGORIES = new Set<InsightArticle["category"]>([
  "Branding",
  "Website Design",
  "WordPress",
  "UX/UI",
  "Creative Technology",
  "Digital Strategy",
]);

function normalizeCategory(raw: string): InsightArticle["category"] {
  if (VALID_CATEGORIES.has(raw as InsightArticle["category"])) {
    return raw as InsightArticle["category"];
  }
  return "Digital Strategy";
}

function relatedServiceForCategory(category: InsightArticle["category"]): string {
  switch (category) {
    case "Branding":
      return "brand-identity-graphic-design";
    case "Website Design":
      return "website-design";
    case "WordPress":
      return "wordpress-development";
    case "UX/UI":
      return "ui-ux-design";
    case "Creative Technology":
      return "creative-technology";
    case "Digital Strategy":
    default:
      return "digital-strategy";
  }
}

export function parseMarkdownToSections(markdown: string): InsightArticle["sections"] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const sections: InsightArticle["sections"] = [];

  let currentHeading = "Overview";
  let currentParagraphs: string[] = [];
  let currentBullets: string[] = [];
  let paragraphBuffer: string[] = [];

  const flushParagraph = () => {
    if (paragraphBuffer.length > 0) {
      currentParagraphs.push(paragraphBuffer.join(" ").trim());
      paragraphBuffer = [];
    }
  };

  const flushSection = () => {
    flushParagraph();
    if (currentParagraphs.length > 0 || currentBullets.length > 0) {
      sections.push({
        heading: currentHeading,
        paragraphs: currentParagraphs,
        bullets: currentBullets.length > 0 ? currentBullets : undefined,
      });
    }
    currentParagraphs = [];
    currentBullets = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (/^#{1,3}\s+/.test(line)) {
      flushSection();
      currentHeading = line.replace(/^#{1,3}\s+/, "").trim();
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      flushParagraph();
      currentBullets.push(line.replace(/^[-*]\s+/, "").trim());
      continue;
    }

    if (line === "") {
      flushParagraph();
      continue;
    }

    paragraphBuffer.push(line);
  }

  flushSection();

  if (sections.length === 0) {
    return [
      {
        heading: "Article",
        paragraphs: [markdown.trim() || "Content coming soon."],
      },
    ];
  }

  return sections;
}

export function dbPostToInsightArticle(post: DbBlogPost): InsightArticle {
  const category = normalizeCategory(post.category);
  const dateStr = (post.published_at || post.created_at || new Date().toISOString()).slice(0, 10);

  return {
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt || post.seo_description || "",
    category,
    tags: Array.isArray(post.tags) && post.tags.length > 0 ? post.tags : [category],
    publishedAt: dateStr,
    readingTime: `${Math.max(1, post.reading_time_minutes || 4)} min read`,
    author: {
      name: post.author_name || "Ryzena Studio",
      role: "Editorial",
    },
    coverImage: post.cover_image_url || "/images/studio-craft.svg",
    coverAlt: post.title,
    sections: parseMarkdownToSections(post.content_markdown || post.excerpt || ""),
    blocks: parseBlocksFromContent(post.content_markdown || post.excerpt || ""),
    relatedServiceSlug: relatedServiceForCategory(category),
  };
}

export async function getAllPublishedInsights(): Promise<InsightArticle[]> {
  const { isConfigured } = getSupabaseEnv();
  let dbArticles: InsightArticle[] = [];

  if (isConfigured) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from("blog_posts")
        .select("*")
        .eq("status", "published")
        .order("published_at", { ascending: false });

      if (Array.isArray(data)) {
        dbArticles = (data as DbBlogPost[]).map(dbPostToInsightArticle);
      }
    } catch {
      // Fallback gracefully to static insights
    }
  }

  const dbSlugs = new Set(dbArticles.map((a) => a.slug));
  return [...dbArticles, ...INSIGHTS.filter((a) => !dbSlugs.has(a.slug))];
}

export async function getPublishedInsightBySlug(slug: string): Promise<InsightArticle | null> {
  const { isConfigured } = getSupabaseEnv();

  if (isConfigured) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from("blog_posts")
        .select("*")
        .eq("slug", slug)
        .eq("status", "published")
        .maybeSingle();

      if (data) {
        return dbPostToInsightArticle(data as DbBlogPost);
      }
    } catch {
      // Fallback to static insights
    }
  }

  return INSIGHTS.find((a) => a.slug === slug) || null;
}
