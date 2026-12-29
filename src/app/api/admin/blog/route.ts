import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv, isAuthorizedAdmin } from "@/lib/supabase/env";
import { extractPlainTextFromContent } from "@/lib/blog/blocks";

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

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 96);
}

function estimateReadingMinutes(content: string): number {
  const plain = extractPlainTextFromContent(content);
  const words = plain.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.min(60, Math.round(words / 200)));
}

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const { supabase } = auth;

  const { data, error } = await supabase
    .from("blog_posts")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ posts: data || [] });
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

  const id = body.id ? Number(body.id) : null;
  const title = String(body.title || "").trim();
  if (!title) {
    return NextResponse.json({ error: "Post title is required." }, { status: 400 });
  }

  const slug = slugify(String(body.slug || "") || title);
  if (!slug) {
    return NextResponse.json({ error: "Could not generate a valid slug." }, { status: 400 });
  }

  const contentMarkdown = String(body.content_markdown || "");
  const statusRaw = String(body.status || "draft");
  const status = ["draft", "published", "archived"].includes(statusRaw) ? statusRaw : "draft";

  const tagsRaw = Array.isArray(body.tags)
    ? body.tags.map((t) => String(t).trim()).filter(Boolean)
    : String(body.tags || "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

  const nowIso = new Date().toISOString();
  const payload = {
    slug,
    title,
    excerpt: String(body.excerpt || "").trim(),
    content_markdown: contentMarkdown,
    category: String(body.category || "Digital Strategy").trim(),
    tags: tagsRaw,
    cover_image_url: String(body.cover_image_url || "").trim() || null,
    author_name: String(body.author_name || "Ryzena Studio").trim() || "Ryzena Studio",
    reading_time_minutes: estimateReadingMinutes(contentMarkdown),
    status,
    featured: Boolean(body.featured),
    seo_title: String(body.seo_title || "").trim() || null,
    seo_description: String(body.seo_description || "").trim() || null,
    geo_summary: String(body.geo_summary || "").trim() || null,
    published_at:
      status === "published"
        ? String(body.published_at || "").trim() || nowIso
        : (body.published_at as string | null) || null,
    updated_at: nowIso,
  };

  if (id) {
    const { data, error } = await supabase
      .from("blog_posts")
      .update(payload)
      .eq("id", id)
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, post: data });
  }

  const { data, error } = await supabase
    .from("blog_posts")
    .insert(payload)
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { error: "A post with that slug already exists. Choose a unique slug." },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, post: data }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const { supabase } = auth;

  const id = Number(request.nextUrl.searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "Missing post id." }, { status: 400 });
  }

  const { error } = await supabase.from("blog_posts").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true });
}
