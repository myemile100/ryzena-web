import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

/**
 * Lightweight Supabase keep-alive ping.
 * Scheduled via vercel.json every 3 days so Supabase Free Tier
 * never hits the 7-day inactivity auto-pause threshold.
 */
export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET?.trim();
  if (cronSecret) {
    const authHeader = request.headers.get("authorization");
    const querySecret = request.nextUrl.searchParams.get("secret");
    if (authHeader !== `Bearer ${cronSecret}` && querySecret !== cronSecret) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }
  }

  const { isConfigured } = getSupabaseEnv();
  if (!isConfigured) {
    return NextResponse.json({ ok: false, reason: "supabase_not_configured" }, { status: 503 });
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.from("geo_settings").select("id").limit(1);

    if (error) {
      return NextResponse.json(
        { ok: false, alive: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      alive: true,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, alive: false, error: err instanceof Error ? err.message : "Ping failed" },
      { status: 500 }
    );
  }
}
