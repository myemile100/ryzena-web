import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv, isAuthorizedAdmin } from "@/lib/supabase/env";

async function requireAdmin() {
  const { isConfigured } = getSupabaseEnv();
  if (!isConfigured) {
    return { error: NextResponse.json({ error: "Supabase Auth is not configured." }, { status: 503 }) };
  }
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims as Record<string, unknown> | undefined;
  if (!claims) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  if (!isAuthorizedAdmin(claims)) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { supabase };
}

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const { supabase } = auth;

  const [pagesRes, redirectsRes, geoRes] = await Promise.all([
    supabase.from("seo_pages").select("*").order("path", { ascending: true }),
    supabase.from("seo_redirects").select("*").order("created_at", { ascending: false }),
    supabase.from("geo_settings").select("*").eq("id", 1).maybeSingle(),
  ]);

  const firstError = pagesRes.error || redirectsRes.error || geoRes.error;
  if (firstError) {
    return NextResponse.json({ error: firstError.message }, { status: 500 });
  }

  return NextResponse.json({
    pages: pagesRes.data || [],
    redirects: redirectsRes.data || [],
    geo: geoRes.data || {
      id: 1,
      brand_summary:
        "Ryzena is an independent digital studio crafting brand identity, high-craft websites, WordPress platforms, and creative technology.",
      llms_txt_custom: "",
      allow_gptbot: true,
      allow_claudebot: true,
      allow_perplexitybot: true,
      allow_google_extended: true,
      organization_json_ld: {},
    },
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const { supabase } = auth;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const action = String(body.action || "");

  if (action === "upsert_page") {
    const rawPath = String(body.path || "").trim();
    if (!rawPath || !rawPath.startsWith("/")) {
      return NextResponse.json({ error: "Path must start with '/'." }, { status: 400 });
    }
    const normalizedPath = rawPath.length > 1 ? rawPath.replace(/\/+$/, "") : "/";

    let parsedJsonLd: unknown = null;
    if (typeof body.json_ld === "string" && body.json_ld.trim()) {
      try {
        parsedJsonLd = JSON.parse(body.json_ld);
      } catch {
        return NextResponse.json({ error: "JSON-LD must be valid JSON." }, { status: 400 });
      }
    } else if (body.json_ld && typeof body.json_ld === "object") {
      parsedJsonLd = body.json_ld;
    }

    const { data, error } = await supabase
      .from("seo_pages")
      .upsert(
        {
          path: normalizedPath,
          meta_title: String(body.meta_title || "").trim() || null,
          meta_description: String(body.meta_description || "").trim() || null,
          canonical_url: String(body.canonical_url || "").trim() || null,
          og_image: String(body.og_image || "").trim() || null,
          robots_index: body.robots_index !== false,
          robots_follow: body.robots_follow !== false,
          json_ld: parsedJsonLd,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "path" }
      )
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, page: data });
  }

  if (action === "update_geo") {
    const { data, error } = await supabase
      .from("geo_settings")
      .upsert(
        {
          id: 1,
          brand_summary: String(body.brand_summary || "").trim(),
          llms_txt_custom: String(body.llms_txt_custom || "").trim() || null,
          allow_gptbot: Boolean(body.allow_gptbot),
          allow_claudebot: Boolean(body.allow_claudebot),
          allow_perplexitybot: Boolean(body.allow_perplexitybot),
          allow_google_extended: Boolean(body.allow_google_extended),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      )
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, geo: data });
  }

  if (action === "create_redirect") {
    const sourceRaw = String(body.source_path || "").trim();
    const destRaw = String(body.destination_url || "").trim();
    const statusCode = Number(body.status_code || 301);

    if (!sourceRaw.startsWith("/")) {
      return NextResponse.json({ error: "Source path must start with '/'." }, { status: 400 });
    }
    if (!destRaw || (!destRaw.startsWith("/") && !destRaw.startsWith("https://") && !destRaw.startsWith("http://"))) {
      return NextResponse.json({ error: "Destination must be a relative path or full URL." }, { status: 400 });
    }
    if (![301, 302, 307, 308].includes(statusCode)) {
      return NextResponse.json({ error: "Status code must be 301, 302, 307, or 308." }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("seo_redirects")
      .upsert(
        {
          source_path: sourceRaw.length > 1 ? sourceRaw.replace(/\/+$/, "") : "/",
          destination_url: destRaw,
          status_code: statusCode,
          is_active: true,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "source_path" }
      )
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, redirect: data });
  }

  if (action === "toggle_redirect") {
    const id = Number(body.id);
    if (!id) return NextResponse.json({ error: "Missing redirect id." }, { status: 400 });
    const { data, error } = await supabase
      .from("seo_redirects")
      .update({ is_active: Boolean(body.is_active), updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, redirect: data });
  }

  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const { supabase } = auth;

  const type = request.nextUrl.searchParams.get("type");
  const id = Number(request.nextUrl.searchParams.get("id"));
  if (!id || (type !== "redirect" && type !== "page")) {
    return NextResponse.json({ error: "Invalid delete parameters." }, { status: 400 });
  }

  const table = type === "redirect" ? "seo_redirects" : "seo_pages";
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true });
}
