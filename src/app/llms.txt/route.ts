import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { SITE_CONFIG } from "@/data/site";
import { SERVICES } from "@/data/services";
import { PROJECTS } from "@/data/projects";
import { INSIGHTS } from "@/data/insights";

export const dynamic = "force-dynamic";

export async function GET() {
  const baseUrl = SITE_CONFIG.url.replace(/\/$/, "");
  let brandSummary = SITE_CONFIG.description;
  let customSection = "";
  let dbPosts: Array<{ slug: string; title: string; excerpt: string; geo_summary: string | null }> = [];

  const { isConfigured } = getSupabaseEnv();
  if (isConfigured) {
    try {
      const supabase = await createClient();
      const [geoRes, postsRes] = await Promise.all([
        supabase.from("geo_settings").select("brand_summary,llms_txt_custom").eq("id", 1).maybeSingle(),
        supabase
          .from("blog_posts")
          .select("slug,title,excerpt,geo_summary")
          .eq("status", "published")
          .order("published_at", { ascending: false })
          .limit(30),
      ]);

      if (geoRes.data?.brand_summary) {
        brandSummary = geoRes.data.brand_summary;
      }
      if (geoRes.data?.llms_txt_custom) {
        customSection = geoRes.data.llms_txt_custom.trim();
      }
      if (Array.isArray(postsRes.data)) {
        dbPosts = postsRes.data;
      }
    } catch {
      // Fall back gracefully to static data
    }
  }

  const lines: string[] = [
    `# ${SITE_CONFIG.name}`,
    "",
    `> ${brandSummary}`,
    "",
    `- Website: ${baseUrl}`,
    `- Contact Email: ${SITE_CONFIG.email}`,
    `- Phone: ${SITE_CONFIG.phone}`,
    "",
    "## Core Pages",
    `- [Home](${baseUrl}/): Independent digital studio overview, selected work, and capabilities`,
    `- [About](${baseUrl}/about): Studio philosophy, design & engineering approach`,
    `- [Services](${baseUrl}/services): Complete service catalogue and deliverables`,
    `- [Our Works](${baseUrl}/works): Curated portfolio and case studies`,
    `- [Insights](${baseUrl}/insights): Editorial articles on branding, UX/UI, WordPress, and creative technology`,
    `- [FAQ](${baseUrl}/faq): Common questions about process, timelines, and engagement`,
    `- [Contact](${baseUrl}/contact): Project onboarding and enquiry form`,
    "",
    "## Services",
    ...SERVICES.map((s) => `- [${s.title}](${baseUrl}/services/${s.slug}): ${s.summary}`),
    "",
    "## Selected Case Studies",
    ...PROJECTS.map((p) => `- [${p.title}](${baseUrl}/works/${p.slug}) (${p.category}): ${p.summary}`),
    "",
    "## Insights & Articles",
    ...dbPosts.map(
      (post) =>
        `- [${post.title}](${baseUrl}/insights/${post.slug}): ${post.geo_summary || post.excerpt}`
    ),
    ...INSIGHTS.filter((a) => !dbPosts.some((p) => p.slug === a.slug)).map(
      (a) => `- [${a.title}](${baseUrl}/insights/${a.slug}): ${a.excerpt}`
    ),
  ];

  if (customSection) {
    lines.push("", "## Additional Studio Context", customSection);
  }

  return new NextResponse(lines.join("\n") + "\n", {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
