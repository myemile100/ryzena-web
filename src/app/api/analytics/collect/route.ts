import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import {
  extractClientIp,
  extractGeoFromHeaders,
  extractReferrerHost,
  parseUserAgent,
} from "@/lib/analytics/parse";

interface CollectPayload {
  event_type?: string;
  event_name?: string | null;
  path?: string;
  page_title?: string | null;
  referrer?: string | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  session_id?: string;
  visitor_id?: string;
  screen_width?: number | null;
  screen_height?: number | null;
  language?: string | null;
  timezone?: string | null;
  duration_ms?: number | null;
  scroll_percent?: number | null;
  metadata?: Record<string, unknown> | null;
}

const ALLOWED_EVENTS = new Set([
  "pageview",
  "click",
  "cta_click",
  "form_submit",
  "scroll_depth",
  "page_exit",
  "custom",
]);

function trimOrNull(val: unknown, max = 256): string | null {
  if (typeof val !== "string") return null;
  const trimmed = val.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, max);
}

export async function POST(request: NextRequest) {
  const { isConfigured } = getSupabaseEnv();
  if (!isConfigured) {
    return NextResponse.json({ ok: false, reason: "not_configured" }, { status: 202 });
  }

  let body: CollectPayload;
  try {
    const rawText = await request.text();
    body = JSON.parse(rawText) as CollectPayload;
  } catch {
    return NextResponse.json({ ok: false, reason: "invalid_json" }, { status: 400 });
  }

  const path = trimOrNull(body.path, 512);
  const sessionId = trimOrNull(body.session_id, 128);
  const visitorId = trimOrNull(body.visitor_id, 128);

  if (!path || !sessionId || !visitorId) {
    return NextResponse.json({ ok: false, reason: "missing_fields" }, { status: 400 });
  }

  // Never log admin or auth routes in public visitor analytics
  if (path.startsWith("/admin") || path.startsWith("/login") || path.startsWith("/auth")) {
    return NextResponse.json({ ok: true, skipped: true }, { status: 202 });
  }

  const eventType =
    typeof body.event_type === "string" && ALLOWED_EVENTS.has(body.event_type)
      ? body.event_type
      : "pageview";

  const ip = extractClientIp(request.headers);
  const uaString = request.headers.get("user-agent");
  const ua = parseUserAgent(uaString);
  const geo = extractGeoFromHeaders(request.headers, ip, trimOrNull(body.timezone, 64));
  const referrer = trimOrNull(body.referrer, 512);
  const referrerHost = extractReferrerHost(referrer, request.headers.get("host"));

  const screenWidth =
    typeof body.screen_width === "number" && body.screen_width > 0 && body.screen_width < 20000
      ? Math.round(body.screen_width)
      : null;
  const screenHeight =
    typeof body.screen_height === "number" && body.screen_height > 0 && body.screen_height < 20000
      ? Math.round(body.screen_height)
      : null;

  const durationMs =
    typeof body.duration_ms === "number" && body.duration_ms >= 0 && body.duration_ms < 86_400_000
      ? Math.round(body.duration_ms)
      : null;

  const scrollPercent =
    typeof body.scroll_percent === "number" && body.scroll_percent >= 0 && body.scroll_percent <= 100
      ? Math.round(body.scroll_percent)
      : null;

  try {
    const supabase = await createClient();
    const { error } = await supabase.from("analytics_events").insert({
      event_type: eventType,
      event_name: trimOrNull(body.event_name, 128),
      path,
      page_title: trimOrNull(body.page_title, 256),
      referrer,
      referrer_host: referrerHost,
      utm_source: trimOrNull(body.utm_source, 128),
      utm_medium: trimOrNull(body.utm_medium, 128),
      utm_campaign: trimOrNull(body.utm_campaign, 128),
      session_id: sessionId,
      visitor_id: visitorId,
      ip_address: ip,
      country: geo.country,
      country_code: geo.country_code,
      region: geo.region,
      city: geo.city,
      latitude: geo.latitude,
      longitude: geo.longitude,
      timezone: geo.timezone,
      device_type: ua.device_type,
      device_vendor: ua.device_vendor,
      device_model: ua.device_model,
      os_name: ua.os_name,
      os_version: ua.os_version,
      browser_name: ua.browser_name,
      browser_version: ua.browser_version,
      screen_width: screenWidth,
      screen_height: screenHeight,
      language: trimOrNull(body.language, 32),
      duration_ms: durationMs,
      scroll_percent: scrollPercent,
      is_bot: ua.is_bot,
      is_ai_bot: ua.is_ai_bot,
      bot_name: ua.bot_name,
      user_agent: trimOrNull(uaString, 512),
      metadata: body.metadata && typeof body.metadata === "object" ? body.metadata : {},
    });

    if (error) {
      // Gracefully accept without throwing 500s if schema hasn't been applied yet
      return NextResponse.json({ ok: false, reason: "storage_pending" }, { status: 202 });
    }

    return NextResponse.json({ ok: true }, { status: 202 });
  } catch {
    return NextResponse.json({ ok: false, reason: "unexpected_error" }, { status: 202 });
  }
}
