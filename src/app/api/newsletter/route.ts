import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { extractClientIp } from "@/lib/analytics/parse";

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const email = String(body.email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  const { isConfigured } = getSupabaseEnv();
  if (!isConfigured) {
    return NextResponse.json({ error: "Newsletter signup is temporarily unavailable." }, { status: 503 });
  }

  const supabase = await createClient();
  const { error } = await supabase.from("newsletter_subscribers").insert({
    email: email.slice(0, 160),
    source_path: String(body.sourcePath || "/").slice(0, 256),
    ip_address: extractClientIp(request.headers),
  });

  if (error && error.code !== "23505") {
    return NextResponse.json({ error: "Could not subscribe right now." }, { status: 500 });
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
