import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/data/site";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  let allowGptBot = true;
  let allowClaudeBot = true;
  let allowPerplexityBot = true;
  let allowGoogleExtended = true;

  const { isConfigured } = getSupabaseEnv();
  if (isConfigured) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from("geo_settings")
        .select("allow_gptbot,allow_claudebot,allow_perplexitybot,allow_google_extended")
        .eq("id", 1)
        .maybeSingle();

      if (data) {
        allowGptBot = Boolean(data.allow_gptbot);
        allowClaudeBot = Boolean(data.allow_claudebot);
        allowPerplexityBot = Boolean(data.allow_perplexitybot);
        allowGoogleExtended = Boolean(data.allow_google_extended);
      }
    } catch {
      // Fallback to default allow rules
    }
  }

  const privateDisallows = ["/api/", "/admin/", "/login", "/auth/"];

  const rules: MetadataRoute.Robots["rules"] = [
    {
      userAgent: "*",
      allow: "/",
      disallow: privateDisallows,
    },
    {
      userAgent: ["GPTBot", "OAI-SearchBot", "ChatGPT-User"],
      allow: allowGptBot ? "/" : undefined,
      disallow: allowGptBot ? privateDisallows : "/",
    },
    {
      userAgent: ["ClaudeBot", "Claude-Web", "anthropic-ai"],
      allow: allowClaudeBot ? "/" : undefined,
      disallow: allowClaudeBot ? privateDisallows : "/",
    },
    {
      userAgent: ["PerplexityBot", "Perplexity-User"],
      allow: allowPerplexityBot ? "/" : undefined,
      disallow: allowPerplexityBot ? privateDisallows : "/",
    },
    {
      userAgent: "Google-Extended",
      allow: allowGoogleExtended ? "/" : undefined,
      disallow: allowGoogleExtended ? privateDisallows : "/",
    },
  ];

  return {
    rules,
    sitemap: `${SITE_CONFIG.url}/sitemap.xml`,
  };
}
