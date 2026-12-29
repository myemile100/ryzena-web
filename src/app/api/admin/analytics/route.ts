import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv, isAuthorizedAdmin } from "@/lib/supabase/env";

interface AnalyticsRow {
  id: number;
  created_at: string;
  event_type: string;
  event_name: string | null;
  path: string;
  page_title: string | null;
  referrer_host: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  session_id: string;
  visitor_id: string;
  ip_address: string | null;
  country: string | null;
  country_code: string | null;
  region: string | null;
  city: string | null;
  timezone: string | null;
  device_type: string;
  device_vendor: string | null;
  device_model: string | null;
  os_name: string | null;
  os_version: string | null;
  browser_name: string | null;
  browser_version: string | null;
  screen_width: number | null;
  screen_height: number | null;
  language: string | null;
  duration_ms: number | null;
  scroll_percent: number | null;
  is_bot: boolean;
  is_ai_bot: boolean;
  bot_name: string | null;
}

function getRangeMs(range: string): { ms: number; bucket: "hour" | "day" } {
  switch (range) {
    case "24h":
      return { ms: 24 * 60 * 60 * 1000, bucket: "hour" };
    case "30d":
      return { ms: 30 * 24 * 60 * 60 * 1000, bucket: "day" };
    case "90d":
      return { ms: 90 * 24 * 60 * 60 * 1000, bucket: "day" };
    case "7d":
    default:
      return { ms: 7 * 24 * 60 * 60 * 1000, bucket: "day" };
  }
}

function toSortedList(map: Map<string, number>, limit = 12) {
  return Array.from(map.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([label, count]) => ({ label, count }));
}

export async function GET(request: NextRequest) {
  const { isConfigured } = getSupabaseEnv();
  if (!isConfigured) {
    return NextResponse.json({ error: "Supabase Auth is not configured." }, { status: 503 });
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const claims = claimsData?.claims as Record<string, unknown> | undefined;

  if (!claims) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isAuthorizedAdmin(claims)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const range = request.nextUrl.searchParams.get("range") || "7d";
  const includeBots = request.nextUrl.searchParams.get("includeBots") === "true";
  const { ms, bucket } = getRangeMs(range);
  const sinceIso = new Date(Date.now() - ms).toISOString();

  const { data, error } = await supabase
    .from("analytics_events")
    .select(
      "id,created_at,event_type,event_name,path,page_title,referrer_host,utm_source,utm_medium,utm_campaign,session_id,visitor_id,ip_address,country,country_code,region,city,timezone,device_type,device_vendor,device_model,os_name,os_version,browser_name,browser_version,screen_width,screen_height,language,duration_ms,scroll_percent,is_bot,is_ai_bot,bot_name"
    )
    .gte("created_at", sinceIso)
    .order("created_at", { ascending: false })
    .limit(5000);

  if (error) {
    // Missing table error codes (Postgres 42P01 / PostgREST PGRST205)
    if (error.code === "42P01" || error.code === "PGRST205" || error.message.includes("analytics_events")) {
      return NextResponse.json({
        schemaReady: false,
        message: "Run the Supabase SQL migration to initialize analytics_events.",
      });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const allRows = (data || []) as AnalyticsRow[];
  const rows = includeBots ? allRows : allRows.filter((r) => !r.is_bot);

  const pageviews = rows.filter((r) => r.event_type === "pageview");
  const exits = rows.filter((r) => r.event_type === "page_exit");
  const ctaClicks = rows.filter((r) => r.event_type === "cta_click" || r.event_type === "form_submit");
  const aiBotRows = allRows.filter((r) => r.is_ai_bot);

  // Realtime active visitors (last 5 minutes)
  const fiveMinAgo = Date.now() - 5 * 60 * 1000;
  const activeVisitorSet = new Set<string>();
  for (const r of rows) {
    if (new Date(r.created_at).getTime() >= fiveMinAgo) {
      activeVisitorSet.add(r.visitor_id);
    }
  }

  // Unique visitors, sessions, bounce rate
  const uniqueVisitors = new Set<string>();
  const sessionPageCounts = new Map<string, number>();

  for (const pv of pageviews) {
    uniqueVisitors.add(pv.visitor_id);
    sessionPageCounts.set(pv.session_id, (sessionPageCounts.get(pv.session_id) || 0) + 1);
  }

  const totalSessions = sessionPageCounts.size;
  let singlePageSessions = 0;
  for (const count of sessionPageCounts.values()) {
    if (count === 1) singlePageSessions++;
  }
  const bounceRate = totalSessions > 0 ? Math.round((singlePageSessions / totalSessions) * 100) : 0;

  // Avg duration & scroll depth
  const validDurations = exits.map((e) => e.duration_ms).filter((d): d is number => typeof d === "number" && d > 0);
  const avgDurationMs =
    validDurations.length > 0
      ? Math.round(validDurations.reduce((a, b) => a + b, 0) / validDurations.length)
      : 0;

  const validScrolls = exits.map((e) => e.scroll_percent).filter((s): s is number => typeof s === "number");
  const avgScrollPercent =
    validScrolls.length > 0
      ? Math.round(validScrolls.reduce((a, b) => a + b, 0) / validScrolls.length)
      : 0;

  // Time-series buckets
  const bucketMap = new Map<string, { label: string; views: number; visitors: Set<string> }>();
  const now = new Date();
  const bucketCount = bucket === "hour" ? 24 : range === "30d" ? 30 : range === "90d" ? 90 : 7;

  for (let i = bucketCount - 1; i >= 0; i--) {
    const d = new Date(now);
    if (bucket === "hour") {
      d.setMinutes(0, 0, 0);
      d.setHours(d.getHours() - i);
      const key = d.toISOString().slice(0, 13);
      const label = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
      bucketMap.set(key, { label, views: 0, visitors: new Set() });
    } else {
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
      bucketMap.set(key, { label, views: 0, visitors: new Set() });
    }
  }

  for (const pv of pageviews) {
    const key = bucket === "hour" ? pv.created_at.slice(0, 13) : pv.created_at.slice(0, 10);
    const entry = bucketMap.get(key);
    if (entry) {
      entry.views += 1;
      entry.visitors.add(pv.visitor_id);
    }
  }

  const timeseries = Array.from(bucketMap.values()).map((b) => ({
    label: b.label,
    views: b.views,
    visitors: b.visitors.size,
  }));

  // Breakdowns
  const pageStats = new Map<string, { views: number; visitors: Set<string> }>();
  const referrers = new Map<string, number>();
  const utmSources = new Map<string, number>();
  const countries = new Map<string, { country: string; code: string; count: number }>();
  const cities = new Map<string, { city: string; country: string; count: number }>();
  const devices = new Map<string, number>();
  const deviceModels = new Map<string, number>();
  const operatingSystems = new Map<string, number>();
  const browsers = new Map<string, number>();
  const screens = new Map<string, number>();
  const conversions = new Map<string, number>();
  const aiBots = new Map<string, number>();

  for (const pv of pageviews) {
    const ps = pageStats.get(pv.path) || { views: 0, visitors: new Set<string>() };
    ps.views += 1;
    ps.visitors.add(pv.visitor_id);
    pageStats.set(pv.path, ps);

    const refLabel = pv.referrer_host || "Direct / None";
    referrers.set(refLabel, (referrers.get(refLabel) || 0) + 1);

    if (pv.utm_source) {
      const utmLabel = [pv.utm_source, pv.utm_medium, pv.utm_campaign].filter(Boolean).join(" / ");
      utmSources.set(utmLabel, (utmSources.get(utmLabel) || 0) + 1);
    }

    const countryName = pv.country || "Unknown";
    const countryCode = pv.country_code || "--";
    const existingCountry = countries.get(countryCode) || {
      country: countryName,
      code: countryCode,
      count: 0,
    };
    existingCountry.count += 1;
    countries.set(countryCode, existingCountry);

    const cityName = pv.city || "Unknown";
    const cityKey = `${cityName}::${countryName}`;
    const existingCity = cities.get(cityKey) || {
      city: cityName,
      country: countryName,
      count: 0,
    };
    existingCity.count += 1;
    cities.set(cityKey, existingCity);

    devices.set(pv.device_type || "desktop", (devices.get(pv.device_type || "desktop") || 0) + 1);

    const modelLabel = [pv.device_vendor, pv.device_model].filter(Boolean).join(" ") || "Desktop / Generic";
    deviceModels.set(modelLabel, (deviceModels.get(modelLabel) || 0) + 1);

    const osLabel = pv.os_name || "Unknown";
    operatingSystems.set(osLabel, (operatingSystems.get(osLabel) || 0) + 1);

    const browserLabel = pv.browser_name || "Unknown";
    browsers.set(browserLabel, (browsers.get(browserLabel) || 0) + 1);

    if (pv.screen_width && pv.screen_height) {
      const screenLabel = `${pv.screen_width}×${pv.screen_height}`;
      screens.set(screenLabel, (screens.get(screenLabel) || 0) + 1);
    }
  }

  for (const c of ctaClicks) {
    const label = c.event_name || c.event_type;
    conversions.set(label, (conversions.get(label) || 0) + 1);
  }

  for (const bot of aiBotRows) {
    const name = bot.bot_name || "AI Crawler";
    aiBots.set(name, (aiBots.get(name) || 0) + 1);
  }

  const topPages = Array.from(pageStats.entries())
    .map(([path, stats]) => ({
      path,
      views: stats.views,
      visitors: stats.visitors.size,
    }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 15);

  // Recent visitor & IP log (most recent 150 pageviews/conversions including IP, location, device)
  const recentLogs = allRows
    .filter((r) => r.event_type !== "page_exit")
    .slice(0, 150)
    .map((r) => ({
      id: r.id,
      created_at: r.created_at,
      event_type: r.event_type,
      event_name: r.event_name,
      path: r.path,
      ip_address: r.ip_address || "Hidden / Local",
      country: r.country || "Unknown",
      country_code: r.country_code || "--",
      region: r.region,
      city: r.city || "Unknown",
      timezone: r.timezone,
      device_type: r.device_type,
      device_label: [r.device_vendor, r.device_model].filter(Boolean).join(" ") || r.device_type,
      os_label: [r.os_name, r.os_version].filter(Boolean).join(" ") || "Unknown",
      browser_label: [r.browser_name, r.browser_version?.split(".")[0]].filter(Boolean).join(" ") || "Unknown",
      screen: r.screen_width && r.screen_height ? `${r.screen_width}×${r.screen_height}` : null,
      referrer_host: r.referrer_host || "Direct",
      is_bot: r.is_bot,
      is_ai_bot: r.is_ai_bot,
      bot_name: r.bot_name,
      session_id: r.session_id,
    }));

  return NextResponse.json({
    schemaReady: true,
    range,
    includeBots,
    summary: {
      activeVisitors: activeVisitorSet.size,
      pageviews: pageviews.length,
      uniqueVisitors: uniqueVisitors.size,
      sessions: totalSessions,
      bounceRate,
      avgDurationMs,
      avgScrollPercent,
      ctaClicks: ctaClicks.length,
      aiBotHits: aiBotRows.length,
    },
    timeseries,
    topPages,
    referrers: toSortedList(referrers, 10),
    utmSources: toSortedList(utmSources, 8),
    countries: Array.from(countries.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 12),
    cities: Array.from(cities.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 12),
    devices: toSortedList(devices, 6),
    deviceModels: toSortedList(deviceModels, 10),
    operatingSystems: toSortedList(operatingSystems, 8),
    browsers: toSortedList(browsers, 8),
    screens: toSortedList(screens, 8),
    conversions: toSortedList(conversions, 8),
    aiBots: toSortedList(aiBots, 10),
    recentLogs,
  });
}
