"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ArrowUpRight,
  Bot,
  CheckCircle2,
  ExternalLink,
  Globe2,
  Plus,
  RefreshCw,
  Save,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";

type TabId = "metadata" | "geo" | "redirects";

interface SeoPageRow {
  id: number;
  path: string;
  meta_title: string | null;
  meta_description: string | null;
  canonical_url: string | null;
  og_image: string | null;
  robots_index: boolean;
  robots_follow: boolean;
  json_ld: Record<string, unknown> | null;
  updated_at: string;
}

interface SeoRedirectRow {
  id: number;
  source_path: string;
  destination_url: string;
  status_code: number;
  is_active: boolean;
  hit_count: number;
}

interface GeoSettings {
  brand_summary: string;
  llms_txt_custom: string | null;
  allow_gptbot: boolean;
  allow_claudebot: boolean;
  allow_perplexitybot: boolean;
  allow_google_extended: boolean;
}

const PRESET_PATHS = [
  "/",
  "/about",
  "/services",
  "/works",
  "/insights",
  "/faq",
  "/contact",
];

export function SeoGeoDashboardClient() {
  const [tab, setTab] = useState<TabId>("metadata");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [pages, setPages] = useState<SeoPageRow[]>([]);
  const [redirects, setRedirects] = useState<SeoRedirectRow[]>([]);
  const [geo, setGeo] = useState<GeoSettings>({
    brand_summary: "",
    llms_txt_custom: "",
    allow_gptbot: true,
    allow_claudebot: true,
    allow_perplexitybot: true,
    allow_google_extended: true,
  });

  // Page SEO form state
  const [path, setPath] = useState("/");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDesc, setMetaDesc] = useState("");
  const [canonicalUrl, setCanonicalUrl] = useState("");
  const [ogImage, setOgImage] = useState("");
  const [robotsIndex, setRobotsIndex] = useState(true);
  const [robotsFollow, setRobotsFollow] = useState(true);
  const [jsonLdText, setJsonLdText] = useState("");

  // Redirect form state
  const [sourcePath, setSourcePath] = useState("");
  const [destUrl, setDestUrl] = useState("");
  const [statusCode, setStatusCode] = useState(301);

  const showToast = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/seo", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) {
        showToast("err", json.error || "Failed to load SEO settings.");
        return;
      }
      setPages(json.pages || []);
      setRedirects(json.redirects || []);
      if (json.geo) {
        setGeo({
          brand_summary: json.geo.brand_summary || "",
          llms_txt_custom: json.geo.llms_txt_custom || "",
          allow_gptbot: Boolean(json.geo.allow_gptbot),
          allow_claudebot: Boolean(json.geo.allow_claudebot),
          allow_perplexitybot: Boolean(json.geo.allow_perplexitybot),
          allow_google_extended: Boolean(json.geo.allow_google_extended),
        });
      }
    } catch {
      showToast("err", "Network error loading SEO & GEO data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function selectPageForEdit(targetPath: string) {
    setPath(targetPath);
    const existing = pages.find((p) => p.path === targetPath);
    if (existing) {
      setMetaTitle(existing.meta_title || "");
      setMetaDesc(existing.meta_description || "");
      setCanonicalUrl(existing.canonical_url || "");
      setOgImage(existing.og_image || "");
      setRobotsIndex(existing.robots_index);
      setRobotsFollow(existing.robots_follow);
      setJsonLdText(existing.json_ld ? JSON.stringify(existing.json_ld, null, 2) : "");
    } else {
      setMetaTitle("");
      setMetaDesc("");
      setCanonicalUrl("");
      setOgImage("");
      setRobotsIndex(true);
      setRobotsFollow(true);
      setJsonLdText("");
    }
  }

  async function savePageSeo(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/seo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "upsert_page",
          path,
          meta_title: metaTitle,
          meta_description: metaDesc,
          canonical_url: canonicalUrl,
          og_image: ogImage,
          robots_index: robotsIndex,
          robots_follow: robotsFollow,
          json_ld: jsonLdText,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast("err", json.error || "Could not save page metadata.");
        return;
      }
      showToast("ok", `Saved SEO metadata for ${path}`);
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  async function saveGeoSettings(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/seo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_geo",
          ...geo,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast("err", json.error || "Could not save GEO settings.");
        return;
      }
      showToast("ok", "Updated GEO settings, /llms.txt, and /robots.txt AI rules.");
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  async function createRedirect(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/seo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_redirect",
          source_path: sourcePath,
          destination_url: destUrl,
          status_code: statusCode,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast("err", json.error || "Could not create redirect.");
        return;
      }
      setSourcePath("");
      setDestUrl("");
      showToast("ok", `Redirect ${json.redirect.source_path} → ${json.redirect.destination_url} active.`);
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  async function toggleRedirect(row: SeoRedirectRow) {
    const res = await fetch("/api/admin/seo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle_redirect", id: row.id, is_active: !row.is_active }),
    });
    if (res.ok) await loadData();
  }

  async function deleteItem(type: "page" | "redirect", id: number) {
    const res = await fetch(`/api/admin/seo?type=${type}&id=${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("ok", `Deleted ${type}.`);
      await loadData();
    }
  }

  const titleLen = metaTitle.length;
  const descLen = metaDesc.length;

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col gap-6 border-b border-alabaster/[0.08] pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-cobalt">
            02 / Search &amp; Generative Engine Optimization
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.03em] text-alabaster sm:text-5xl">
            SEO &amp; <span className="text-stone">GEO Control.</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {[
            { href: "/llms.txt", label: "/llms.txt" },
            { href: "/robots.txt", label: "/robots.txt" },
            { href: "/sitemap.xml", label: "/sitemap.xml" },
          ].map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-alabaster/15 px-3.5 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-alabaster transition-colors hover:border-cobalt hover:text-cobalt"
            >
              {link.label}
              <ExternalLink className="h-3 w-3" />
            </a>
          ))}
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-full border border-alabaster/15 px-3.5 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-stone hover:text-alabaster"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Sync
          </button>
        </div>
      </div>

      {toast && (
        <div
          className={`flex items-center gap-2 rounded-lg border px-4 py-3 text-sm ${
            toast.type === "ok"
              ? "border-cobalt/40 bg-cobalt/10 text-cobalt"
              : "border-red-400/40 bg-red-500/10 text-red-200"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast.text}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-alabaster/[0.08] pb-4">
        {(
          [
            { id: "metadata", label: `Page SEO & SERP (${pages.length})` },
            { id: "geo", label: "GEO & /llms.txt" },
            { id: "redirects", label: `301 Redirects (${redirects.length})` },
          ] as Array<{ id: TabId; label: string }>
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-full px-4 py-1.5 font-mono-tech text-[11px] uppercase tracking-[0.12em] transition-colors ${
              tab === t.id
                ? "bg-alabaster font-semibold text-obsidian"
                : "text-stone hover:bg-alabaster/[0.06] hover:text-alabaster"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: PAGE METADATA & SERP PREVIEW */}
      {tab === "metadata" && (
        <div className="grid gap-10 lg:grid-cols-12">
          <form onSubmit={savePageSeo} className="space-y-6 lg:col-span-7">
            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.16em] text-stone">
                Quick Select Route
              </label>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {PRESET_PATHS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => selectPageForEdit(p)}
                    className={`rounded-full border px-3 py-1 font-mono-tech text-[11px] transition-colors ${
                      path === p
                        ? "border-cobalt bg-cobalt/10 text-cobalt"
                        : "border-alabaster/15 text-stone hover:text-alabaster"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.16em] text-stone">
                Route Path
              </label>
              <input
                type="text"
                value={path}
                onChange={(e) => setPath(e.target.value)}
                required
                placeholder="/services/website-design"
                className="mt-2 w-full rounded-lg border border-alabaster/15 bg-alabaster/[0.03] px-3.5 py-2.5 font-mono-tech text-sm text-alabaster focus:border-cobalt focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-stone">
                  Meta Title
                </label>
                <span
                  className={`font-mono-tech text-[10px] ${
                    titleLen >= 45 && titleLen <= 62
                      ? "text-cobalt"
                      : titleLen > 62
                      ? "text-amber-300"
                      : "text-stone"
                  }`}
                >
                  {titleLen} / 60 chars
                </span>
              </div>
              <input
                type="text"
                value={metaTitle}
                onChange={(e) => setMetaTitle(e.target.value)}
                placeholder="Ryzena — Independent Digital Studio | Web Design & Branding"
                className="mt-2 w-full rounded-lg border border-alabaster/15 bg-alabaster/[0.03] px-3.5 py-2.5 text-sm text-alabaster focus:border-cobalt focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-stone">
                  Meta Description
                </label>
                <span
                  className={`font-mono-tech text-[10px] ${
                    descLen >= 130 && descLen <= 160
                      ? "text-cobalt"
                      : descLen > 160
                      ? "text-amber-300"
                      : "text-stone"
                  }`}
                >
                  {descLen} / 160 chars
                </span>
              </div>
              <textarea
                rows={3}
                value={metaDesc}
                onChange={(e) => setMetaDesc(e.target.value)}
                placeholder="Concise, persuasive summary for Google & AI search snippets..."
                className="mt-2 w-full rounded-lg border border-alabaster/15 bg-alabaster/[0.03] px-3.5 py-2.5 text-sm text-alabaster focus:border-cobalt focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-mono-tech text-[10px] uppercase tracking-[0.16em] text-stone">
                  Canonical URL (Optional)
                </label>
                <input
                  type="text"
                  value={canonicalUrl}
                  onChange={(e) => setCanonicalUrl(e.target.value)}
                  placeholder="https://ryzena.online/services"
                  className="mt-2 w-full rounded-lg border border-alabaster/15 bg-alabaster/[0.03] px-3.5 py-2 text-sm text-alabaster focus:border-cobalt focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono-tech text-[10px] uppercase tracking-[0.16em] text-stone">
                  OG Social Image URL (Optional)
                </label>
                <input
                  type="text"
                  value={ogImage}
                  onChange={(e) => setOgImage(e.target.value)}
                  placeholder="/images/work-smart-school-os.jpg"
                  className="mt-2 w-full rounded-lg border border-alabaster/15 bg-alabaster/[0.03] px-3.5 py-2 text-sm text-alabaster focus:border-cobalt focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-alabaster">
                <input
                  type="checkbox"
                  checked={robotsIndex}
                  onChange={(e) => setRobotsIndex(e.target.checked)}
                  className="h-4 w-4 accent-[#c5ff65]"
                />
                Allow Search Indexing (<code className="font-mono-tech text-xs text-stone">index</code>)
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-alabaster">
                <input
                  type="checkbox"
                  checked={robotsFollow}
                  onChange={(e) => setRobotsFollow(e.target.checked)}
                  className="h-4 w-4 accent-[#c5ff65]"
                />
                Follow Links (<code className="font-mono-tech text-xs text-stone">follow</code>)
              </label>
            </div>

            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.16em] text-stone">
                Custom JSON-LD Schema (Optional)
              </label>
              <textarea
                rows={4}
                value={jsonLdText}
                onChange={(e) => setJsonLdText(e.target.value)}
                placeholder='{"@context":"https://schema.org","@type":"WebPage","name":"..."}'
                className="mt-2 w-full rounded-lg border border-alabaster/15 bg-alabaster/[0.03] px-3.5 py-2.5 font-mono-tech text-xs text-alabaster focus:border-cobalt focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-cobalt px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-obsidian transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "Saving..." : "Save Page SEO"}
            </button>
          </form>

          {/* Right Column: Live SERP Preview + Saved Overrides */}
          <div className="space-y-8 lg:col-span-5">
            <div className="rounded-xl border border-alabaster/[0.1] bg-alabaster/[0.02] p-6">
              <div className="mb-4 flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-cobalt">
                <Search className="h-3.5 w-3.5" />
                Live Google SERP Preview
              </div>
              <div className="rounded-lg bg-[#111318] p-5">
                <p className="text-xs text-stone">
                  https://ryzena.online{path === "/" ? "" : path}
                </p>
                <p className="mt-1.5 text-lg font-medium leading-snug text-[#8ab4f8]">
                  {metaTitle || "Ryzena — Independent Digital Studio | Branding & Web Development"}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#bdc1c6]">
                  {metaDesc ||
                    "Ryzena is an independent digital studio crafting brand identity, high-craft websites, WordPress platforms, and creative technology."}
                </p>
              </div>
            </div>

            <div className="border-t border-alabaster/[0.08] pt-6">
              <h3 className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-stone">
                Saved Page Overrides ({pages.length})
              </h3>
              {pages.length === 0 ? (
                <p className="mt-3 text-sm text-stone/70">
                  No custom overrides saved yet. Pick a route on the left to customize its SEO metadata.
                </p>
              ) : (
                <div className="mt-4 space-y-2.5">
                  {pages.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between rounded-lg border border-alabaster/[0.08] bg-alabaster/[0.02] px-3.5 py-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => selectPageForEdit(p.path)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <p className="font-mono-tech text-xs text-cobalt">{p.path}</p>
                        <p className="truncate text-xs text-stone">
                          {p.meta_title || "Default title"}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteItem("page", p.id)}
                        aria-label={`Delete ${p.path}`}
                        className="ml-3 text-stone transition-colors hover:text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: GEO & /LLMS.TXT */}
      {tab === "geo" && (
        <form onSubmit={saveGeoSettings} className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div>
              <label className="flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-cobalt">
                <Sparkles className="h-3.5 w-3.5" />
                AI Brand Summary (Top of /llms.txt)
              </label>
              <textarea
                rows={4}
                value={geo.brand_summary}
                onChange={(e) => setGeo({ ...geo, brand_summary: e.target.value })}
                className="mt-2 w-full rounded-lg border border-alabaster/15 bg-alabaster/[0.03] px-3.5 py-2.5 text-sm text-alabaster focus:border-cobalt focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.16em] text-stone">
                Additional /llms.txt Studio Context (Markdown)
              </label>
              <textarea
                rows={6}
                value={geo.llms_txt_custom || ""}
                onChange={(e) => setGeo({ ...geo, llms_txt_custom: e.target.value })}
                placeholder="- Location: Remote-first (Nigeria & UK clients)&#10;- Ideal Clients: Education platforms, ambitious brands, startups..."
                className="mt-2 w-full rounded-lg border border-alabaster/15 bg-alabaster/[0.03] px-3.5 py-2.5 font-mono-tech text-xs text-alabaster focus:border-cobalt focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-cobalt px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-obsidian transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "Saving..." : "Save GEO & /llms.txt Settings"}
            </button>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-alabaster/[0.1] bg-alabaster/[0.02] p-6">
              <div className="mb-4 flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-cobalt">
                <Bot className="h-3.5 w-3.5" />
                AI Crawler Permissions (/robots.txt)
              </div>
              <p className="mb-5 text-xs leading-relaxed text-stone">
                Control which AI search engines are allowed to index Ryzena for citations in
                ChatGPT, Claude, Perplexity, and Google AI Overviews.
              </p>

              <div className="space-y-3.5">
                {[
                  {
                    key: "allow_gptbot" as const,
                    name: "OpenAI (GPTBot / OAI-SearchBot)",
                    desc: "ChatGPT Search & citations",
                  },
                  {
                    key: "allow_claudebot" as const,
                    name: "Anthropic (ClaudeBot)",
                    desc: "Claude web search & citations",
                  },
                  {
                    key: "allow_perplexitybot" as const,
                    name: "Perplexity (PerplexityBot)",
                    desc: "Perplexity AI answer engine",
                  },
                  {
                    key: "allow_google_extended" as const,
                    name: "Google Gemini (Google-Extended)",
                    desc: "Gemini & AI Overviews",
                  },
                ].map((bot) => (
                  <label
                    key={bot.key}
                    className="flex cursor-pointer items-center justify-between rounded-lg border border-alabaster/[0.08] px-3.5 py-3 hover:border-alabaster/20"
                  >
                    <div>
                      <p className="text-sm font-medium text-alabaster">{bot.name}</p>
                      <p className="font-mono-tech text-[10px] text-stone">{bot.desc}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={geo[bot.key]}
                      onChange={(e) => setGeo({ ...geo, [bot.key]: e.target.checked })}
                      className="h-4 w-4 accent-[#c5ff65]"
                    />
                  </label>
                ))}
              </div>
            </div>

            <a
              href="/llms.txt"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between rounded-xl border border-cobalt/30 bg-cobalt/[0.05] px-5 py-4 transition-colors hover:border-cobalt"
            >
              <div>
                <p className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-cobalt">
                  Live AI Manifest
                </p>
                <p className="mt-1 text-sm text-alabaster">Inspect generated /llms.txt</p>
              </div>
              <ArrowUpRight className="h-4 w-4 text-cobalt" />
            </a>
          </div>
        </form>
      )}

      {/* TAB 3: 301 REDIRECTS */}
      {tab === "redirects" && (
        <div className="space-y-8">
          <form
            onSubmit={createRedirect}
            className="grid gap-4 rounded-xl border border-alabaster/[0.08] bg-alabaster/[0.02] p-5 sm:grid-cols-12"
          >
            <div className="sm:col-span-4">
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.14em] text-stone">
                From Path
              </label>
              <input
                type="text"
                required
                value={sourcePath}
                onChange={(e) => setSourcePath(e.target.value)}
                placeholder="/portfolio"
                className="mt-1.5 w-full rounded-lg border border-alabaster/15 bg-obsidian px-3 py-2 font-mono-tech text-xs text-alabaster focus:border-cobalt focus:outline-none"
              />
            </div>
            <div className="sm:col-span-5">
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.14em] text-stone">
                Destination Path or URL
              </label>
              <input
                type="text"
                required
                value={destUrl}
                onChange={(e) => setDestUrl(e.target.value)}
                placeholder="/works"
                className="mt-1.5 w-full rounded-lg border border-alabaster/15 bg-obsidian px-3 py-2 font-mono-tech text-xs text-alabaster focus:border-cobalt focus:outline-none"
              />
            </div>
            <div className="sm:col-span-1">
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.14em] text-stone">
                Code
              </label>
              <select
                value={statusCode}
                onChange={(e) => setStatusCode(Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-alabaster/15 bg-obsidian px-2 py-2 font-mono-tech text-xs text-alabaster focus:border-cobalt focus:outline-none"
              >
                <option value={301}>301</option>
                <option value={302}>302</option>
                <option value={307}>307</option>
                <option value={308}>308</option>
              </select>
            </div>
            <div className="flex items-end sm:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-cobalt px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-obsidian hover:opacity-90"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
          </form>

          <div className="overflow-x-auto rounded-xl border border-alabaster/[0.08]">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-alabaster/[0.08] bg-alabaster/[0.03] font-mono-tech text-[10px] uppercase tracking-[0.14em] text-stone">
                  <th className="px-4 py-3">Source Path</th>
                  <th className="px-4 py-3">Destination</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">State</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-alabaster/[0.06]">
                {redirects.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-stone">
                      <Globe2 className="mx-auto mb-2 h-5 w-5 text-stone/60" />
                      No redirects configured yet. Add old URLs above to preserve SEO link equity.
                    </td>
                  </tr>
                ) : (
                  redirects.map((r) => (
                    <tr key={r.id} className="hover:bg-alabaster/[0.02]">
                      <td className="px-4 py-3 font-mono-tech text-xs text-cobalt">
                        {r.source_path}
                      </td>
                      <td className="px-4 py-3 font-mono-tech text-xs text-alabaster">
                        {r.destination_url}
                      </td>
                      <td className="px-4 py-3 font-mono-tech text-xs text-stone">
                        {r.status_code}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => toggleRedirect(r)}
                          className={`rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] uppercase tracking-[0.12em] ${
                            r.is_active
                              ? "bg-cobalt/15 text-cobalt"
                              : "bg-alabaster/[0.08] text-stone"
                          }`}
                        >
                          {r.is_active ? "Active" : "Paused"}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => deleteItem("redirect", r.id)}
                          aria-label={`Delete redirect ${r.source_path}`}
                          className="text-stone transition-colors hover:text-red-300"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
