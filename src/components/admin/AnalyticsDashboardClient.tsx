"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  Bot,
  Clock,
  Download,
  Globe2,
  Laptop,
  MapPin,
  MousePointerClick,
  RefreshCw,
  Search,
  ShieldAlert,
  Smartphone,
  Tablet,
  Users,
} from "lucide-react";

type RangeOption = "24h" | "7d" | "30d" | "90d";
type TabOption = "overview" | "locations" | "devices" | "visitors" | "ai_crawlers";

interface AnalyticsResponse {
  schemaReady: boolean;
  message?: string;
  range?: string;
  summary?: {
    activeVisitors: number;
    pageviews: number;
    uniqueVisitors: number;
    sessions: number;
    bounceRate: number;
    avgDurationMs: number;
    avgScrollPercent: number;
    ctaClicks: number;
    aiBotHits: number;
  };
  timeseries?: Array<{ label: string; views: number; visitors: number }>;
  topPages?: Array<{ path: string; views: number; visitors: number }>;
  referrers?: Array<{ label: string; count: number }>;
  utmSources?: Array<{ label: string; count: number }>;
  countries?: Array<{ country: string; code: string; count: number }>;
  cities?: Array<{ city: string; country: string; count: number }>;
  devices?: Array<{ label: string; count: number }>;
  deviceModels?: Array<{ label: string; count: number }>;
  operatingSystems?: Array<{ label: string; count: number }>;
  browsers?: Array<{ label: string; count: number }>;
  screens?: Array<{ label: string; count: number }>;
  conversions?: Array<{ label: string; count: number }>;
  aiBots?: Array<{ label: string; count: number }>;
  recentLogs?: Array<{
    id: number;
    created_at: string;
    event_type: string;
    event_name: string | null;
    path: string;
    ip_address: string;
    country: string;
    country_code: string;
    region: string | null;
    city: string;
    timezone: string | null;
    device_type: string;
    device_label: string;
    os_label: string;
    browser_label: string;
    screen: string | null;
    referrer_host: string;
    is_bot: boolean;
    is_ai_bot: boolean;
    bot_name: string | null;
    session_id: string;
  }>;
}

function formatDuration(ms: number): string {
  if (!ms || ms < 1000) return "0s";
  const totalSec = Math.round(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch {
    return iso;
  }
}

function DeviceIcon({ type }: { type: string }) {
  if (type === "mobile") return <Smartphone className="h-3.5 w-3.5 text-cobalt" />;
  if (type === "tablet") return <Tablet className="h-3.5 w-3.5 text-cobalt" />;
  if (type === "bot") return <Bot className="h-3.5 w-3.5 text-amber-300" />;
  return <Laptop className="h-3.5 w-3.5 text-alabaster/80" />;
}

function BarList({
  title,
  items,
  emptyLabel = "No data yet",
}: {
  title: string;
  items: Array<{ label: string; sublabel?: string; count: number }>;
  emptyLabel?: string;
}) {
  const max = Math.max(1, ...items.map((i) => i.count));
  const total = Math.max(1, items.reduce((sum, i) => sum + i.count, 0));

  return (
    <div className="border-t border-alabaster/[0.08] pt-6">
      <div className="mb-5 flex items-center justify-between">
        <h3 className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-stone">
          {title}
        </h3>
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-stone/60">
          Events
        </span>
      </div>

      {items.length === 0 ? (
        <p className="py-6 text-sm text-stone/70">{emptyLabel}</p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const pct = Math.round((item.count / total) * 100);
            const widthPct = Math.max(4, Math.round((item.count / max) * 100));
            return (
              <div key={`${item.label}-${item.sublabel || ""}`} className="group">
                <div className="mb-1.5 flex items-baseline justify-between gap-4 text-sm">
                  <div className="min-w-0 truncate text-alabaster">
                    <span>{item.label}</span>
                    {item.sublabel && (
                      <span className="ml-2 font-mono-tech text-[11px] text-stone">
                        {item.sublabel}
                      </span>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2 font-mono-tech text-xs">
                    <span className="text-alabaster">{item.count.toLocaleString()}</span>
                    <span className="w-9 text-right text-stone">{pct}%</span>
                  </div>
                </div>
                <div className="h-1 w-full overflow-hidden rounded-full bg-alabaster/[0.06]">
                  <div
                    className="h-full rounded-full bg-cobalt/80 transition-all duration-300 group-hover:bg-cobalt"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function AnalyticsDashboardClient() {
  const [range, setRange] = useState<RangeOption>("7d");
  const [tab, setTab] = useState<TabOption>("overview");
  const [includeBots, setIncludeBots] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/admin/analytics?range=${range}&includeBots=${includeBots ? "true" : "false"}`,
        { cache: "no-store" }
      );
      const json = (await res.json()) as AnalyticsResponse & { error?: string };
      if (!res.ok) {
        setError(json.error || "Failed to load analytics.");
        return;
      }
      setData(json);
    } catch {
      setError("Network error while fetching analytics.");
    } finally {
      setLoading(false);
    }
  }, [range, includeBots]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const filteredLogs = useMemo(() => {
    const logs = data?.recentLogs || [];
    const q = search.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter(
      (r) =>
        r.ip_address.toLowerCase().includes(q) ||
        r.country.toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q) ||
        r.path.toLowerCase().includes(q) ||
        r.device_label.toLowerCase().includes(q) ||
        r.os_label.toLowerCase().includes(q) ||
        r.browser_label.toLowerCase().includes(q) ||
        (r.bot_name || "").toLowerCase().includes(q)
    );
  }, [data?.recentLogs, search]);

  function exportCsv() {
    if (!filteredLogs.length) return;
    const headers = [
      "Timestamp",
      "Event",
      "Path",
      "IP Address",
      "City",
      "Region",
      "Country",
      "Device Type",
      "Device",
      "OS",
      "Browser",
      "Screen",
      "Referrer",
      "Bot",
    ];
    const rows = filteredLogs.map((r) => [
      r.created_at,
      r.event_name ? `${r.event_type}:${r.event_name}` : r.event_type,
      r.path,
      r.ip_address,
      r.city,
      r.region || "",
      r.country,
      r.device_type,
      r.device_label,
      r.os_label,
      r.browser_label,
      r.screen || "",
      r.referrer_host,
      r.bot_name || (r.is_bot ? "Yes" : "No"),
    ]);
    const csv = [headers, ...rows]
      .map((line) => line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ryzena-analytics-${range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Schema not initialized yet in Supabase
  if (data && !data.schemaReady) {
    return (
      <div className="rounded-xl border border-cobalt/30 bg-cobalt/[0.04] p-8">
        <div className="flex items-start gap-4">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-cobalt" />
          <div className="space-y-4">
            <div>
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-cobalt">
                One-Time Database Setup Required
              </p>
              <h2 className="mt-2 text-2xl font-medium tracking-tight text-alabaster">
                Run the Ryzena SQL migration in Supabase
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone">
                Your authentication is active, and the analytics tracker is already live in your app.
                To start recording visitors, devices, IP addresses, and locations, run the migration file{" "}
                <code className="rounded bg-alabaster/10 px-1.5 py-0.5 font-mono-tech text-xs text-alabaster">
                  supabase/migrations/20261229000001_ryzena_command_center.sql
                </code>{" "}
                once in your <strong>Supabase Dashboard → SQL Editor → New Query</strong>.
              </p>
            </div>
            <button
              type="button"
              onClick={fetchAnalytics}
              className="inline-flex items-center gap-2 rounded-full bg-cobalt px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-obsidian transition-opacity hover:opacity-90"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Re-check Database
            </button>
          </div>
        </div>
      </div>
    );
  }

  const summary = data?.summary;
  const timeseries = data?.timeseries || [];
  const maxViews = Math.max(1, ...timeseries.map((t) => t.views));

  return (
    <div className="space-y-10">
      {/* Header & Controls */}
      <div className="flex flex-col gap-6 border-b border-alabaster/[0.08] pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-cobalt">
              01 / First-Party Analytics
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cobalt/30 bg-cobalt/10 px-2.5 py-0.5 font-mono-tech text-[10px] text-cobalt">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cobalt" />
              {summary?.activeVisitors ?? 0} live now
            </span>
          </div>
          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.03em] text-alabaster sm:text-5xl">
            Traffic &amp; <span className="text-stone">Audience.</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-full border border-alabaster/15 p-1">
            {(["24h", "7d", "30d", "90d"] as RangeOption[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`rounded-full px-3 py-1 font-mono-tech text-[11px] uppercase tracking-[0.12em] transition-colors ${
                  range === r
                    ? "bg-cobalt font-semibold text-obsidian"
                    : "text-stone hover:text-alabaster"
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setIncludeBots((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.12em] transition-colors ${
              includeBots
                ? "border-cobalt/50 bg-cobalt/10 text-cobalt"
                : "border-alabaster/15 text-stone hover:text-alabaster"
            }`}
          >
            <Bot className="h-3.5 w-3.5" />
            {includeBots ? "Bots Included" : "Humans Only"}
          </button>

          <button
            type="button"
            onClick={fetchAnalytics}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-full border border-alabaster/15 px-3.5 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-alabaster transition-colors hover:border-cobalt hover:text-cobalt disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>

          <button
            type="button"
            onClick={exportCsv}
            disabled={!filteredLogs.length}
            className="inline-flex items-center gap-1.5 rounded-full border border-alabaster/15 px-3.5 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-alabaster transition-colors hover:border-cobalt hover:text-cobalt disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Pageviews",
            value: summary?.pageviews.toLocaleString() ?? "—",
            sub: `${summary?.sessions.toLocaleString() ?? 0} sessions`,
            icon: Activity,
          },
          {
            label: "Unique Visitors",
            value: summary?.uniqueVisitors.toLocaleString() ?? "—",
            sub: `${summary?.bounceRate ?? 0}% bounce rate`,
            icon: Users,
          },
          {
            label: "Avg. Time / Scroll",
            value: formatDuration(summary?.avgDurationMs ?? 0),
            sub: `${summary?.avgScrollPercent ?? 0}% avg scroll depth`,
            icon: Clock,
          },
          {
            label: "CTAs & AI Crawlers",
            value: `${summary?.ctaClicks ?? 0} / ${summary?.aiBotHits ?? 0}`,
            sub: "Conversions / AI bot visits",
            icon: MousePointerClick,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-xl border border-alabaster/[0.08] bg-alabaster/[0.02] p-5"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-stone">
                  {kpi.label}
                </span>
                <Icon className="h-4 w-4 text-cobalt/80" />
              </div>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-alabaster">
                {kpi.value}
              </p>
              <p className="mt-1 font-mono-tech text-[11px] text-stone">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-alabaster/[0.08] pb-4">
        {(
          [
            { id: "overview", label: "Overview" },
            { id: "visitors", label: `IP & Visitor Log (${filteredLogs.length})` },
            { id: "locations", label: "Locations" },
            { id: "devices", label: "Devices & Tech" },
            { id: "ai_crawlers", label: `AI Crawlers (${summary?.aiBotHits ?? 0})` },
          ] as Array<{ id: TabOption; label: string }>
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-full px-4 py-1.5 font-mono-tech text-[11px] uppercase tracking-[0.12em] transition-colors ${
              tab === t.id
                ? "bg-alabaster text-obsidian font-semibold"
                : "text-stone hover:bg-alabaster/[0.06] hover:text-alabaster"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB: OVERVIEW */}
      {tab === "overview" && (
        <div className="space-y-12">
          {/* Interactive Bar Chart */}
          <div className="rounded-xl border border-alabaster/[0.08] bg-alabaster/[0.02] p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-stone">
                  Pageviews Over Time ({range})
                </h2>
                {hoveredIdx !== null && timeseries[hoveredIdx] && (
                  <p className="mt-1 font-mono-tech text-xs text-cobalt">
                    {timeseries[hoveredIdx].label}: {timeseries[hoveredIdx].views} views ·{" "}
                    {timeseries[hoveredIdx].visitors} visitors
                  </p>
                )}
              </div>
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-stone">
                Peak: {maxViews}
              </span>
            </div>

            <div className="flex h-48 items-end gap-1.5 pt-4">
              {timeseries.map((point, idx) => {
                const heightPct = Math.max(3, Math.round((point.views / maxViews) * 100));
                return (
                  <div
                    key={`${point.label}-${idx}`}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className="group relative flex h-full flex-1 flex-col items-center justify-end"
                  >
                    <div
                      className={`w-full rounded-t-sm transition-all duration-200 ${
                        point.views > 0
                          ? "bg-cobalt/75 group-hover:bg-cobalt"
                          : "bg-alabaster/[0.07]"
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                );
              })}
            </div>
            {timeseries.length > 0 && (
              <div className="mt-3 flex justify-between font-mono-tech text-[10px] text-stone">
                <span>{timeseries[0].label}</span>
                <span>{timeseries[Math.floor(timeseries.length / 2)]?.label}</span>
                <span>{timeseries[timeseries.length - 1].label}</span>
              </div>
            )}
          </div>

          {/* 2-Column Breakdowns */}
          <div className="grid gap-10 lg:grid-cols-2">
            <BarList
              title="Top Pages"
              items={(data?.topPages || []).map((p) => ({
                label: p.path,
                sublabel: `${p.visitors} unique`,
                count: p.views,
              }))}
              emptyLabel="Visit any page on your site to see pageviews appear here."
            />
            <BarList
              title="Traffic Sources & Referrers"
              items={data?.referrers || []}
            />
            <BarList
              title="Top Countries"
              items={(data?.countries || []).map((c) => ({
                label: c.country,
                sublabel: c.code,
                count: c.count,
              }))}
            />
            <BarList
              title="Devices"
              items={(data?.devices || []).map((d) => ({
                label: d.label.charAt(0).toUpperCase() + d.label.slice(1),
                count: d.count,
              }))}
            />
          </div>
        </div>
      )}

      {/* TAB: IP & VISITOR LOG */}
      {tab === "visitors" && (
        <div className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative max-w-md flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by IP, city, country, path, device, browser..."
                className="w-full rounded-full border border-alabaster/15 bg-alabaster/[0.03] py-2 pl-10 pr-4 text-sm text-alabaster placeholder:text-stone/60 focus:border-cobalt focus:outline-none"
              />
            </div>
            <p className="font-mono-tech text-[11px] text-stone">
              Showing {filteredLogs.length} recent events (IP + Geo + Device)
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-alabaster/[0.08]">
            <table className="w-full min-w-[920px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-alabaster/[0.08] bg-alabaster/[0.03] font-mono-tech text-[10px] uppercase tracking-[0.14em] text-stone">
                  <th className="px-4 py-3">Time</th>
                  <th className="px-4 py-3">IP Address</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Device / OS / Browser</th>
                  <th className="px-4 py-3">Page / Event</th>
                  <th className="px-4 py-3">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-alabaster/[0.06]">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-stone">
                      No matching visitor events yet. Browse a public page on your site and click Refresh.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => (
                    <tr
                      key={log.id}
                      className="transition-colors hover:bg-alabaster/[0.025]"
                    >
                      <td className="whitespace-nowrap px-4 py-3 font-mono-tech text-xs text-stone">
                        {formatTime(log.created_at)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono-tech text-xs text-cobalt">
                        {log.ip_address}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5 text-alabaster">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-stone" />
                          <span>
                            {log.city}, {log.country}
                          </span>
                        </div>
                        {log.timezone && (
                          <p className="mt-0.5 pl-5 font-mono-tech text-[10px] text-stone">
                            {log.timezone}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5 text-alabaster">
                          <DeviceIcon type={log.device_type} />
                          <span>{log.device_label}</span>
                        </div>
                        <p className="mt-0.5 pl-5 font-mono-tech text-[10px] text-stone">
                          {log.os_label} · {log.browser_label}
                          {log.screen ? ` · ${log.screen}` : ""}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-mono-tech text-xs text-alabaster">{log.path}</div>
                        <span
                          className={`mt-1 inline-block rounded px-1.5 py-0.5 font-mono-tech text-[9px] uppercase tracking-[0.12em] ${
                            log.is_ai_bot
                              ? "bg-amber-400/15 text-amber-300"
                              : log.event_type === "cta_click"
                              ? "bg-cobalt/15 text-cobalt"
                              : "bg-alabaster/[0.06] text-stone"
                          }`}
                        >
                          {log.is_ai_bot
                            ? `AI: ${log.bot_name}`
                            : log.event_name || log.event_type}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono-tech text-xs text-stone">
                        {log.referrer_host}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: LOCATIONS */}
      {tab === "locations" && (
        <div className="grid gap-10 lg:grid-cols-2">
          <BarList
            title="Countries"
            items={(data?.countries || []).map((c) => ({
              label: c.country,
              sublabel: c.code,
              count: c.count,
            }))}
          />
          <BarList
            title="Cities"
            items={(data?.cities || []).map((c) => ({
              label: c.city,
              sublabel: c.country,
              count: c.count,
            }))}
          />
          <div className="lg:col-span-2 rounded-xl border border-alabaster/[0.08] bg-alabaster/[0.02] p-5 text-xs leading-relaxed text-stone">
            <Globe2 className="mb-2 h-4 w-4 text-cobalt" />
            On <strong>Vercel</strong> production deployments, city, region, country, and timezone
            are automatically populated at the edge from Vercel geo headers with zero external API
            latency. On local development (<code className="text-alabaster">localhost</code>), visits
            are tagged as <code className="text-alabaster">Localhost / Local Network</code>.
          </div>
        </div>
      )}

      {/* TAB: DEVICES & TECH */}
      {tab === "devices" && (
        <div className="grid gap-10 lg:grid-cols-2">
          <BarList
            title="Device Categories"
            items={(data?.devices || []).map((d) => ({
              label: d.label.charAt(0).toUpperCase() + d.label.slice(1),
              count: d.count,
            }))}
          />
          <BarList title="Device Vendors & Models" items={data?.deviceModels || []} />
          <BarList title="Operating Systems" items={data?.operatingSystems || []} />
          <BarList title="Browsers" items={data?.browsers || []} />
          <BarList title="Screen Resolutions" items={data?.screens || []} />
          <BarList title="CTA & Conversion Events" items={data?.conversions || []} />
        </div>
      )}

      {/* TAB: AI CRAWLERS */}
      {tab === "ai_crawlers" && (
        <div className="grid gap-10 lg:grid-cols-2">
          <BarList
            title="AI Search Engine Crawlers (GEO)"
            items={data?.aiBots || []}
            emptyLabel="No AI crawlers (GPTBot, ClaudeBot, PerplexityBot, OAI-SearchBot) detected yet in this window."
          />
          <div className="border-t border-alabaster/[0.08] pt-6">
            <h3 className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-stone">
              Tracked AI Agents
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-stone">
              Every request to Ryzena is automatically inspected for AI search &amp; training
              agents including <span className="text-alabaster">GPTBot</span>,{" "}
              <span className="text-alabaster">OAI-SearchBot</span>,{" "}
              <span className="text-alabaster">ChatGPT-User</span>,{" "}
              <span className="text-alabaster">ClaudeBot</span>,{" "}
              <span className="text-alabaster">PerplexityBot</span>, and{" "}
              <span className="text-alabaster">Google-Extended</span>. Use this alongside Module 02
              (SEO &amp; GEO) to measure how often AI engines index your site and{" "}
              <code className="text-alabaster">/llms.txt</code>.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
