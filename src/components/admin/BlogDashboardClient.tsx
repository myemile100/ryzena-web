"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Copy,
  Eye,
  ExternalLink,
  FileText,
  GripVertical,
  Heading2,
  Image as ImageIcon,
  List,
  Minus,
  MousePointerClick,
  PanelLeft,
  PenTool,
  Plus,
  Quote,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
  Type,
  Upload,
  Video,
  X,
} from "lucide-react";
import {
  type BlogBlock,
  type BlogBlockType,
  createBlockId,
  createDefaultBlock,
  getEmbedVideoInfo,
  parseBlocksFromContent,
  serializeBlocks,
} from "@/lib/blog/blocks";
import { BlogBlockRenderer } from "@/components/BlogBlockRenderer";

interface BlogPostRow {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content_markdown: string;
  category: string;
  tags: string[];
  cover_image_url: string | null;
  author_name: string;
  reading_time_minutes: number;
  status: "draft" | "published" | "archived";
  featured: boolean;
  seo_title: string | null;
  seo_description: string | null;
  geo_summary: string | null;
  published_at: string | null;
  updated_at: string;
}

const CATEGORIES = [
  "Website Design",
  "Branding",
  "WordPress",
  "UX/UI",
  "Creative Technology",
  "Digital Strategy",
];

const COVER_PRESETS = [
  { label: "Studio Craft", url: "/images/studio-craft.svg" },
  { label: "Smart School OS", url: "/images/work-smart-school-os.jpg" },
  { label: "Agaye", url: "/images/work-agaye.jpg" },
  { label: "Portrait", url: "/images/cta-model.jpg" },
];

const BLOCK_WIDGETS: Array<{
  type: BlogBlockType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { type: "heading", label: "Heading", icon: Heading2 },
  { type: "paragraph", label: "Paragraph", icon: Type },
  { type: "image", label: "Image", icon: ImageIcon },
  { type: "video", label: "Video Embed", icon: Video },
  { type: "list", label: "List", icon: List },
  { type: "quote", label: "Quote", icon: Quote },
  { type: "callout", label: "Key Takeaway", icon: Sparkles },
  { type: "cta", label: "CTA Banner", icon: MousePointerClick },
  { type: "divider", label: "Divider", icon: Minus },
];

function createInitialBlocks(): BlogBlock[] {
  return [
    { id: createBlockId(), type: "heading", level: 2, text: "Introduction" },
    {
      id: createBlockId(),
      type: "paragraph",
      text: "Start writing your story here, or drag and drop blocks to build a rich editorial layout.",
    },
  ];
}

const EMPTY_META = {
  id: null as number | null,
  title: "",
  slug: "",
  excerpt: "",
  category: "Digital Strategy",
  tags: "",
  cover_image_url: "/images/studio-craft.svg",
  author_name: "Ryzena Studio",
  status: "draft" as "draft" | "published" | "archived",
  featured: false,
  seo_title: "",
  seo_description: "",
  geo_summary: "",
};

async function fileToCompressedDataUrl(file: File, maxWidth = 1400): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error("Invalid image file."));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/webp", 0.84));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function computeSeoGeoScore(meta: typeof EMPTY_META, blocks: BlogBlock[]) {
  const plainWords = blocks
    .map((b) => [b.title, b.text, b.caption, ...(b.items || [])].filter(Boolean).join(" "))
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const hasHeading = blocks.some((b) => b.type === "heading" && (b.text || "").trim().length > 2);
  const hasMedia = blocks.some(
    (b) => (b.type === "image" && Boolean(b.url)) || (b.type === "video" && Boolean(b.url))
  );

  const checks = [
    {
      label: "Title (25–75 chars)",
      pass: meta.title.trim().length >= 25 && meta.title.trim().length <= 75,
    },
    {
      label: "Featured Image Set",
      pass: meta.cover_image_url.trim().length > 0,
    },
    {
      label: "Excerpt / Meta (80–220 chars)",
      pass: meta.excerpt.trim().length >= 80 && meta.excerpt.trim().length <= 220,
    },
    {
      label: "GEO AI Summary (/llms.txt)",
      pass: meta.geo_summary.trim().length >= 40,
    },
    {
      label: "Section Headings (H2/H3)",
      pass: hasHeading,
    },
    {
      label: "Visual Media (Image or Video)",
      pass: hasMedia,
    },
    {
      label: `Editorial Depth (${plainWords}/150+ words)`,
      pass: plainWords >= 150,
    },
  ];

  const passed = checks.filter((c) => c.pass).length;
  return {
    score: Math.round((passed / checks.length) * 100),
    wordCount: plainWords,
    checks,
  };
}

export function BlogDashboardClient() {
  const [posts, setPosts] = useState<BlogPostRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPostsDrawer, setShowPostsDrawer] = useState(false);
  const [filter, setFilter] = useState<"all" | "published" | "draft">("all");
  const [mode, setMode] = useState<"compose" | "preview">("compose");
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [meta, setMeta] = useState(EMPTY_META);
  const [blocks, setBlocks] = useState<BlogBlock[]>(() => createInitialBlocks());

  // Drag & Drop state
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const showToast = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4500);
  };

  const loadPosts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/blog", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) {
        showToast("err", json.error || "Failed to load posts.");
        return;
      }
      setPosts(json.posts || []);
    } catch {
      showToast("err", "Network error loading blog posts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  function startNewPost() {
    setMeta(EMPTY_META);
    setBlocks(createInitialBlocks());
    setMode("compose");
    setShowPostsDrawer(false);
  }

  function openPost(post: BlogPostRow) {
    setMeta({
      id: post.id,
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt || "",
      category: post.category || "Digital Strategy",
      tags: (post.tags || []).join(", "),
      cover_image_url: post.cover_image_url || "",
      author_name: post.author_name || "Ryzena Studio",
      status: post.status,
      featured: Boolean(post.featured),
      seo_title: post.seo_title || "",
      seo_description: post.seo_description || "",
      geo_summary: post.geo_summary || "",
    });
    setBlocks(parseBlocksFromContent(post.content_markdown));
    setMode("compose");
    setShowPostsDrawer(false);
  }

  async function savePost(targetStatus?: "draft" | "published" | "archived") {
    if (!meta.title.trim()) {
      showToast("err", "Please add a post title before saving.");
      return;
    }
    setSaving(true);
    try {
      const statusToSave = targetStatus || meta.status;
      const res = await fetch("/api/admin/blog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...meta,
          status: statusToSave,
          content_markdown: serializeBlocks(blocks),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast("err", json.error || "Failed to save post.");
        return;
      }
      const saved = json.post as BlogPostRow;
      setMeta((prev) => ({
        ...prev,
        id: saved.id,
        slug: saved.slug,
        status: saved.status,
      }));
      showToast(
        "ok",
        saved.status === "published"
          ? `Published "${saved.title}" — live at /insights/${saved.slug}`
          : `Saved draft "${saved.title}"`
      );
      await loadPosts();
    } finally {
      setSaving(false);
    }
  }

  async function deletePost(id: number) {
    if (!confirm("Delete this post permanently?")) return;
    const res = await fetch(`/api/admin/blog?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      if (meta.id === id) startNewPost();
      showToast("ok", "Post deleted.");
      await loadPosts();
    }
  }

  // Block operations
  function addBlock(type: BlogBlockType, afterIndex?: number) {
    const newBlock = createDefaultBlock(type);
    setBlocks((prev) => {
      if (typeof afterIndex === "number") {
        const next = [...prev];
        next.splice(afterIndex + 1, 0, newBlock);
        return next;
      }
      return [...prev, newBlock];
    });
  }

  function updateBlock(id: string, patch: Partial<BlogBlock>) {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  }

  function removeBlock(id: string) {
    setBlocks((prev) => (prev.length <= 1 ? prev : prev.filter((b) => b.id !== id)));
  }

  function duplicateBlock(index: number) {
    setBlocks((prev) => {
      const target = prev[index];
      if (!target) return prev;
      const copy: BlogBlock = {
        ...target,
        id: createBlockId(),
        items: target.items ? [...target.items] : undefined,
      };
      const next = [...prev];
      next.splice(index + 1, 0, copy);
      return next;
    });
  }

  function moveBlock(index: number, direction: -1 | 1) {
    setBlocks((prev) => {
      const targetIdx = index + direction;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(targetIdx, 0, moved);
      return next;
    });
  }

  function handleDrop(targetId: string) {
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null);
      setDragOverId(null);
      return;
    }
    setBlocks((prev) => {
      const fromIdx = prev.findIndex((b) => b.id === draggedId);
      const toIdx = prev.findIndex((b) => b.id === targetId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
    setDraggedId(null);
    setDragOverId(null);
  }

  async function handleImageFileUpload(
    file: File | undefined,
    onDone: (dataUrl: string) => void
  ) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("err", "Please select an image file (JPG, PNG, WebP, SVG).");
      return;
    }
    try {
      const dataUrl = await fileToCompressedDataUrl(file);
      onDone(dataUrl);
      showToast("ok", `Added image "${file.name}"`);
    } catch {
      showToast("err", "Could not process that image file.");
    }
  }

  const filteredPosts = useMemo(() => {
    if (filter === "all") return posts;
    return posts.filter((p) => p.status === filter);
  }, [posts, filter]);

  const { score, wordCount, checks } = useMemo(
    () => computeSeoGeoScore(meta, blocks),
    [meta, blocks]
  );

  return (
    <div className="space-y-6">
      {/* WordPress-style Top Publishing Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-alabaster/[0.08] pb-5">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowPostsDrawer((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.14em] transition-colors ${
              showPostsDrawer
                ? "border-cobalt bg-cobalt/10 text-cobalt"
                : "border-alabaster/15 text-alabaster hover:border-cobalt"
            }`}
          >
            <PanelLeft className="h-3.5 w-3.5" />
            Posts ({posts.length})
          </button>

          <button
            type="button"
            onClick={startNewPost}
            className="inline-flex items-center gap-1.5 rounded-full border border-alabaster/15 px-3.5 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-stone hover:border-alabaster/40 hover:text-alabaster"
          >
            <Plus className="h-3.5 w-3.5" />
            New Post
          </button>

          <span className="hidden font-mono-tech text-[10px] uppercase tracking-[0.14em] text-stone sm:inline">
            {meta.id ? `Post #${meta.id}` : "Unsaved Draft"} · {blocks.length} blocks · {wordCount}{" "}
            words
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-alabaster/15 p-0.5">
            <button
              type="button"
              onClick={() => setMode("compose")}
              className={`rounded-full px-3 py-1 font-mono-tech text-[10px] uppercase tracking-[0.12em] ${
                mode === "compose"
                  ? "bg-alabaster font-semibold text-obsidian"
                  : "text-stone hover:text-alabaster"
              }`}
            >
              Compose
            </button>
            <button
              type="button"
              onClick={() => setMode("preview")}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono-tech text-[10px] uppercase tracking-[0.12em] ${
                mode === "preview"
                  ? "bg-alabaster font-semibold text-obsidian"
                  : "text-stone hover:text-alabaster"
              }`}
            >
              <Eye className="h-3 w-3" />
              Preview
            </button>
          </div>

          {meta.status === "published" && meta.slug && (
            <a
              href={`/insights/${meta.slug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-cobalt/40 px-3.5 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-cobalt hover:bg-cobalt/10"
            >
              View Live
              <ExternalLink className="h-3 w-3" />
            </a>
          )}

          <button
            type="button"
            onClick={() => savePost("draft")}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-full border border-alabaster/20 px-4 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-alabaster hover:border-alabaster/40 disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            Save Draft
          </button>

          <button
            type="button"
            onClick={() => savePost("published")}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-full bg-cobalt px-4 py-1.5 font-mono-tech text-[10px] font-semibold uppercase tracking-[0.14em] text-obsidian hover:opacity-90 disabled:opacity-50"
          >
            <PenTool className="h-3.5 w-3.5" />
            {saving ? "Saving..." : meta.status === "published" ? "Update Live" : "Publish"}
          </button>
        </div>
      </div>

      {toast && (
        <div
          className={`flex items-center justify-between gap-2 rounded-lg border px-4 py-3 text-sm ${
            toast.type === "ok"
              ? "border-cobalt/40 bg-cobalt/10 text-cobalt"
              : "border-red-400/40 bg-red-500/10 text-red-200"
          }`}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{toast.text}</span>
          </div>
          <button type="button" onClick={() => setToast(null)} aria-label="Dismiss">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Collapsible Posts Library Drawer */}
      {showPostsDrawer && (
        <div className="rounded-xl border border-alabaster/12 bg-alabaster/[0.025] p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {(["all", "published", "draft"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={`rounded-full px-3 py-1 font-mono-tech text-[10px] uppercase tracking-[0.12em] ${
                    filter === f
                      ? "bg-alabaster font-semibold text-obsidian"
                      : "text-stone hover:text-alabaster"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={loadPosts}
              disabled={loading}
              className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-stone hover:text-alabaster"
            >
              <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>

          {filteredPosts.length === 0 ? (
            <p className="py-6 text-center text-sm text-stone">
              No saved posts yet. Compose your first article below and click Publish.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredPosts.map((post) => (
                <div
                  key={post.id}
                  className={`flex items-start justify-between gap-2 rounded-lg border p-3.5 transition-colors ${
                    meta.id === post.id
                      ? "border-cobalt bg-cobalt/[0.06]"
                      : "border-alabaster/[0.08] bg-obsidian hover:border-alabaster/25"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => openPost(post)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono-tech text-[9px] uppercase ${
                          post.status === "published"
                            ? "bg-cobalt/15 text-cobalt"
                            : "bg-alabaster/10 text-stone"
                        }`}
                      >
                        {post.status}
                      </span>
                      <span className="truncate font-mono-tech text-[10px] text-stone">
                        {post.category}
                      </span>
                    </div>
                    <p className="mt-1.5 truncate text-sm font-medium text-alabaster">
                      {post.title}
                    </p>
                    <p className="mt-0.5 truncate font-mono-tech text-[10px] text-stone">
                      /insights/{post.slug}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => deletePost(post.id)}
                    aria-label={`Delete ${post.title}`}
                    className="text-stone hover:text-red-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Main 2-Column WordPress Workspace: Center Block Canvas + Right Inspector */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* CENTER BLOCK CANVAS (8 cols) */}
        <div className="space-y-6 lg:col-span-8">
          {mode === "preview" ? (
            <article className="rounded-2xl border border-alabaster/[0.08] bg-obsidian p-6 sm:p-10">
              <div className="flex flex-wrap items-center gap-3 font-mono-tech text-xs uppercase tracking-[0.16em] text-stone">
                <span className="text-cobalt">{meta.category}</span>
                <span>·</span>
                <span>{meta.author_name || "Ryzena Studio"}</span>
                <span>·</span>
                <span>{Math.max(1, Math.round(wordCount / 200))} min read</span>
              </div>
              <h1 className="mt-4 font-display text-3xl font-bold leading-tight text-alabaster sm:text-5xl">
                {meta.title || "Untitled Article"}
              </h1>
              {meta.excerpt && (
                <p className="mt-4 text-lg leading-relaxed text-alabaster/80">{meta.excerpt}</p>
              )}
              {meta.cover_image_url && (
                <div className="mt-8 overflow-hidden rounded-2xl border border-alabaster/10">
                  <img
                    src={meta.cover_image_url}
                    alt={meta.title || "Featured cover"}
                    className="h-auto w-full object-cover"
                  />
                </div>
              )}
              <div className="mt-10">
                <BlogBlockRenderer blocks={blocks} />
              </div>
            </article>
          ) : (
            <div className="space-y-5">
              {/* Post Title Canvas Input */}
              <div className="rounded-xl border border-alabaster/[0.08] bg-alabaster/[0.02] p-6">
                <label className="block font-mono-tech text-[10px] uppercase tracking-[0.16em] text-stone">
                  Post Title
                </label>
                <input
                  type="text"
                  value={meta.title}
                  onChange={(e) => setMeta({ ...meta, title: e.target.value })}
                  placeholder="Add an editorial headline..."
                  className="mt-2 w-full bg-transparent font-display text-2xl font-semibold tracking-tight text-alabaster placeholder:text-stone/40 focus:outline-none sm:text-4xl"
                />
              </div>

              {/* Drag-and-Drop Blocks Stack */}
              <div className="space-y-3">
                {blocks.map((block, idx) => {
                  const isDragging = draggedId === block.id;
                  const isDragOver = dragOverId === block.id && draggedId !== block.id;

                  return (
                    <div
                      key={block.id}
                      draggable
                      onDragStart={(e) => {
                        setDraggedId(block.id);
                        e.dataTransfer.effectAllowed = "move";
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        if (dragOverId !== block.id) setDragOverId(block.id);
                      }}
                      onDragLeave={() => {
                        if (dragOverId === block.id) setDragOverId(null);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        handleDrop(block.id);
                      }}
                      onDragEnd={() => {
                        setDraggedId(null);
                        setDragOverId(null);
                      }}
                      className={`group rounded-xl border transition-all ${
                        isDragOver
                          ? "border-cobalt bg-cobalt/[0.06]"
                          : isDragging
                          ? "border-alabaster/30 opacity-50"
                          : "border-alabaster/[0.09] bg-alabaster/[0.02] hover:border-alabaster/20"
                      }`}
                    >
                      {/* Block Toolbar */}
                      <div className="flex items-center justify-between border-b border-alabaster/[0.06] px-3.5 py-2">
                        <div className="flex items-center gap-2">
                          <span
                            title="Drag to reorder"
                            className="cursor-grab text-stone hover:text-alabaster active:cursor-grabbing"
                          >
                            <GripVertical className="h-4 w-4" />
                          </span>
                          <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-cobalt">
                            {block.type}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveBlock(idx, -1)}
                            disabled={idx === 0}
                            title="Move up"
                            className="rounded p-1 text-stone hover:bg-alabaster/10 hover:text-alabaster disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveBlock(idx, 1)}
                            disabled={idx === blocks.length - 1}
                            title="Move down"
                            className="rounded p-1 text-stone hover:bg-alabaster/10 hover:text-alabaster disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => duplicateBlock(idx)}
                            title="Duplicate block"
                            className="rounded p-1 text-stone hover:bg-alabaster/10 hover:text-alabaster"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeBlock(block.id)}
                            disabled={blocks.length <= 1}
                            title="Remove block"
                            className="rounded p-1 text-stone hover:bg-red-500/15 hover:text-red-300 disabled:opacity-30"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Block Editor Body */}
                      <div className="p-4">
                        {block.type === "heading" && (
                          <div className="flex items-center gap-3">
                            <div className="inline-flex shrink-0 rounded-lg border border-alabaster/15 p-0.5">
                              {([2, 3] as const).map((lvl) => (
                                <button
                                  key={lvl}
                                  type="button"
                                  onClick={() => updateBlock(block.id, { level: lvl })}
                                  className={`rounded px-2 py-1 font-mono-tech text-[10px] ${
                                    (block.level || 2) === lvl
                                      ? "bg-cobalt font-semibold text-obsidian"
                                      : "text-stone hover:text-alabaster"
                                  }`}
                                >
                                  H{lvl}
                                </button>
                              ))}
                            </div>
                            <input
                              type="text"
                              value={block.text || ""}
                              onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                              placeholder="Section heading..."
                              className="w-full bg-transparent font-display text-xl font-semibold text-alabaster placeholder:text-stone/50 focus:outline-none"
                            />
                          </div>
                        )}

                        {block.type === "paragraph" && (
                          <textarea
                            rows={4}
                            value={block.text || ""}
                            onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                            placeholder="Write paragraph text..."
                            className="w-full resize-y bg-transparent text-sm leading-relaxed text-alabaster/90 placeholder:text-stone/50 focus:outline-none"
                          />
                        )}

                        {block.type === "image" && (
                          <div className="space-y-3">
                            {block.url && (
                              <div className="overflow-hidden rounded-lg border border-alabaster/10 bg-obsidian">
                                <img
                                  src={block.url}
                                  alt={block.alt || "Block preview"}
                                  className="max-h-64 w-full object-cover"
                                />
                              </div>
                            )}
                            <div className="flex flex-wrap items-center gap-2">
                              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-cobalt/40 bg-cobalt/10 px-3 py-1 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-cobalt hover:bg-cobalt/20">
                                <Upload className="h-3 w-3" />
                                Upload Image
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) =>
                                    handleImageFileUpload(e.target.files?.[0], (url) =>
                                      updateBlock(block.id, { url })
                                    )
                                  }
                                />
                              </label>
                              {COVER_PRESETS.map((p) => (
                                <button
                                  key={p.url}
                                  type="button"
                                  onClick={() => updateBlock(block.id, { url: p.url })}
                                  className="rounded-full border border-alabaster/15 px-2.5 py-1 font-mono-tech text-[9px] text-stone hover:text-alabaster"
                                >
                                  {p.label}
                                </button>
                              ))}
                            </div>
                            <input
                              type="text"
                              value={block.url || ""}
                              onChange={(e) => updateBlock(block.id, { url: e.target.value })}
                              placeholder="Or paste image URL (https://... or /images/...)"
                              className="w-full rounded-lg border border-alabaster/15 bg-obsidian px-3 py-2 font-mono-tech text-xs text-alabaster focus:border-cobalt focus:outline-none"
                            />
                            <div className="grid gap-2.5 sm:grid-cols-2">
                              <input
                                type="text"
                                value={block.alt || ""}
                                onChange={(e) => updateBlock(block.id, { alt: e.target.value })}
                                placeholder="Alt text (for SEO & accessibility)"
                                className="w-full rounded-lg border border-alabaster/15 bg-obsidian px-3 py-1.5 text-xs text-alabaster focus:border-cobalt focus:outline-none"
                              />
                              <input
                                type="text"
                                value={block.caption || ""}
                                onChange={(e) => updateBlock(block.id, { caption: e.target.value })}
                                placeholder="Optional caption below image"
                                className="w-full rounded-lg border border-alabaster/15 bg-obsidian px-3 py-1.5 text-xs text-alabaster focus:border-cobalt focus:outline-none"
                              />
                            </div>
                          </div>
                        )}

                        {block.type === "video" && (
                          <div className="space-y-3">
                            <input
                              type="text"
                              value={block.url || ""}
                              onChange={(e) => updateBlock(block.id, { url: e.target.value })}
                              placeholder="Paste YouTube, Vimeo, Loom, or direct .mp4 video URL..."
                              className="w-full rounded-lg border border-alabaster/15 bg-obsidian px-3 py-2 font-mono-tech text-xs text-alabaster focus:border-cobalt focus:outline-none"
                            />
                            {(() => {
                              const embed = getEmbedVideoInfo(block.url);
                              if (embed.kind === "iframe") {
                                return (
                                  <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-alabaster/10 bg-obsidian">
                                    <iframe
                                      src={embed.src}
                                      title="Video preview"
                                      className="h-full w-full border-0"
                                      allowFullScreen
                                    />
                                  </div>
                                );
                              }
                              if (embed.kind === "video") {
                                return (
                                  <video
                                    src={embed.src}
                                    controls
                                    className="aspect-video w-full rounded-lg border border-alabaster/10 bg-obsidian"
                                  />
                                );
                              }
                              return (
                                <p className="font-mono-tech text-[11px] text-stone">
                                  Supports YouTube (`youtube.com/watch?v=...`, `youtu.be/...`),
                                  Vimeo, Loom, or direct `.mp4` links.
                                </p>
                              );
                            })()}
                            <input
                              type="text"
                              value={block.caption || ""}
                              onChange={(e) => updateBlock(block.id, { caption: e.target.value })}
                              placeholder="Optional video caption"
                              className="w-full rounded-lg border border-alabaster/15 bg-obsidian px-3 py-1.5 text-xs text-alabaster focus:border-cobalt focus:outline-none"
                            />
                          </div>
                        )}

                        {block.type === "list" && (
                          <div className="space-y-2.5">
                            <div className="flex items-center gap-2">
                              {(["unordered", "ordered"] as const).map((st) => (
                                <button
                                  key={st}
                                  type="button"
                                  onClick={() => updateBlock(block.id, { style: st })}
                                  className={`rounded-full px-3 py-0.5 font-mono-tech text-[10px] uppercase ${
                                    (block.style || "unordered") === st
                                      ? "bg-cobalt font-semibold text-obsidian"
                                      : "border border-alabaster/15 text-stone"
                                  }`}
                                >
                                  {st === "unordered" ? "Bullets" : "Numbered"}
                                </button>
                              ))}
                            </div>

                            {(block.items || [""]).map((item, itemIdx) => (
                              <div key={itemIdx} className="flex items-center gap-2">
                                <span className="w-5 text-right font-mono-tech text-xs text-cobalt">
                                  {block.style === "ordered" ? `${itemIdx + 1}.` : "•"}
                                </span>
                                <input
                                  type="text"
                                  value={item}
                                  onChange={(e) => {
                                    const nextItems = [...(block.items || [""])];
                                    nextItems[itemIdx] = e.target.value;
                                    updateBlock(block.id, { items: nextItems });
                                  }}
                                  placeholder="List item..."
                                  className="flex-1 rounded-lg border border-alabaster/12 bg-obsidian px-3 py-1.5 text-sm text-alabaster focus:border-cobalt focus:outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const nextItems = (block.items || [""]).filter(
                                      (_, i) => i !== itemIdx
                                    );
                                    updateBlock(block.id, {
                                      items: nextItems.length ? nextItems : [""],
                                    });
                                  }}
                                  className="text-stone hover:text-red-300"
                                >
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ))}

                            <button
                              type="button"
                              onClick={() =>
                                updateBlock(block.id, { items: [...(block.items || []), ""] })
                              }
                              className="inline-flex items-center gap-1 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-cobalt hover:underline"
                            >
                              <Plus className="h-3 w-3" />
                              Add List Item
                            </button>
                          </div>
                        )}

                        {block.type === "quote" && (
                          <div className="space-y-2.5 border-l-2 border-cobalt pl-4">
                            <textarea
                              rows={2}
                              value={block.text || ""}
                              onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                              placeholder="Enter pull quote..."
                              className="w-full bg-transparent text-base font-medium text-alabaster placeholder:text-stone/50 focus:outline-none"
                            />
                            <input
                              type="text"
                              value={block.title || ""}
                              onChange={(e) => updateBlock(block.id, { title: e.target.value })}
                              placeholder="Attribution (e.g. Ryzena Design Team)"
                              className="w-full bg-transparent font-mono-tech text-xs text-stone placeholder:text-stone/50 focus:outline-none"
                            />
                          </div>
                        )}

                        {block.type === "callout" && (
                          <div className="space-y-2 rounded-lg border border-cobalt/30 bg-cobalt/[0.04] p-3.5">
                            <input
                              type="text"
                              value={block.title || ""}
                              onChange={(e) => updateBlock(block.id, { title: e.target.value })}
                              placeholder="Callout label (e.g. Key Takeaway)"
                              className="w-full bg-transparent font-mono-tech text-xs uppercase tracking-[0.14em] text-cobalt focus:outline-none"
                            />
                            <textarea
                              rows={2}
                              value={block.text || ""}
                              onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                              placeholder="Concise, high-signal takeaway for readers & AI citations..."
                              className="w-full bg-transparent text-sm text-alabaster focus:outline-none"
                            />
                          </div>
                        )}

                        {block.type === "cta" && (
                          <div className="grid gap-2.5 sm:grid-cols-2">
                            <input
                              type="text"
                              value={block.title || ""}
                              onChange={(e) => updateBlock(block.id, { title: e.target.value })}
                              placeholder="CTA Headline"
                              className="sm:col-span-2 rounded-lg border border-alabaster/15 bg-obsidian px-3 py-1.5 text-sm font-medium text-alabaster focus:border-cobalt focus:outline-none"
                            />
                            <input
                              type="text"
                              value={block.text || ""}
                              onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                              placeholder="Supporting copy"
                              className="sm:col-span-2 rounded-lg border border-alabaster/15 bg-obsidian px-3 py-1.5 text-xs text-alabaster focus:border-cobalt focus:outline-none"
                            />
                            <input
                              type="text"
                              value={block.buttonLabel || ""}
                              onChange={(e) =>
                                updateBlock(block.id, { buttonLabel: e.target.value })
                              }
                              placeholder="Button label (e.g. Start a Project)"
                              className="rounded-lg border border-alabaster/15 bg-obsidian px-3 py-1.5 text-xs text-alabaster focus:border-cobalt focus:outline-none"
                            />
                            <input
                              type="text"
                              value={block.url || ""}
                              onChange={(e) => updateBlock(block.id, { url: e.target.value })}
                              placeholder="Destination URL (/contact)"
                              className="rounded-lg border border-alabaster/15 bg-obsidian px-3 py-1.5 font-mono-tech text-xs text-alabaster focus:border-cobalt focus:outline-none"
                            />
                          </div>
                        )}

                        {block.type === "divider" && (
                          <div className="py-2">
                            <hr className="border-alabaster/15" />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Add Widget / Block Inserter Palette */}
              <div className="rounded-xl border border-dashed border-alabaster/20 bg-alabaster/[0.015] p-5">
                <p className="mb-3 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-stone">
                  + Add Widget Block (Drag blocks above to reorder)
                </p>
                <div className="flex flex-wrap gap-2">
                  {BLOCK_WIDGETS.map((w) => {
                    const Icon = w.icon;
                    return (
                      <button
                        key={w.type}
                        type="button"
                        onClick={() => addBlock(w.type)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-alabaster/15 bg-obsidian px-3.5 py-2 text-xs text-alabaster transition-colors hover:border-cobalt hover:text-cobalt"
                      >
                        <Icon className="h-3.5 w-3.5 text-cobalt" />
                        {w.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT WORDPRESS SETTINGS INSPECTOR (4 cols) */}
        <aside className="space-y-5 lg:col-span-4">
          {/* 1. Pre-Publish SEO + GEO Score */}
          <div className="rounded-xl border border-alabaster/[0.09] bg-alabaster/[0.02] p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-cobalt">
                Pre-Publish SEO + GEO
              </span>
              <span
                className={`font-mono-tech text-sm font-semibold ${
                  score >= 80 ? "text-cobalt" : score >= 50 ? "text-amber-300" : "text-stone"
                }`}
              >
                {score} / 100
              </span>
            </div>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-alabaster/10">
              <div
                className="h-full rounded-full bg-cobalt transition-all duration-300"
                style={{ width: `${score}%` }}
              />
            </div>
            <div className="mt-4 space-y-2">
              {checks.map((c) => (
                <div key={c.label} className="flex items-center gap-2 text-xs">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      c.pass ? "bg-cobalt" : "bg-alabaster/20"
                    }`}
                  />
                  <span className={c.pass ? "text-alabaster" : "text-stone"}>{c.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 2. Featured Image Widget */}
          <div className="rounded-xl border border-alabaster/[0.09] bg-alabaster/[0.02] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-stone">
                Featured Image
              </span>
              {meta.cover_image_url && (
                <button
                  type="button"
                  onClick={() => setMeta({ ...meta, cover_image_url: "" })}
                  className="font-mono-tech text-[10px] text-stone hover:text-red-300"
                >
                  Remove
                </button>
              )}
            </div>

            {meta.cover_image_url ? (
              <div className="overflow-hidden rounded-lg border border-alabaster/10 bg-obsidian">
                <img
                  src={meta.cover_image_url}
                  alt="Featured cover preview"
                  className="aspect-video w-full object-cover"
                />
              </div>
            ) : (
              <div className="flex aspect-video items-center justify-center rounded-lg border border-dashed border-alabaster/15 text-xs text-stone">
                No featured image set
              </div>
            )}

            <div className="flex flex-wrap gap-1.5">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-cobalt/40 bg-cobalt/10 px-3 py-1 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-cobalt hover:bg-cobalt/20">
                <Upload className="h-3 w-3" />
                Upload
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    handleImageFileUpload(e.target.files?.[0], (url) =>
                      setMeta((prev) => ({ ...prev, cover_image_url: url }))
                    )
                  }
                />
              </label>
              {COVER_PRESETS.map((p) => (
                <button
                  key={p.url}
                  type="button"
                  onClick={() => setMeta({ ...meta, cover_image_url: p.url })}
                  className="rounded-full border border-alabaster/15 px-2.5 py-1 font-mono-tech text-[9px] text-stone hover:text-alabaster"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <input
              type="text"
              value={meta.cover_image_url}
              onChange={(e) => setMeta({ ...meta, cover_image_url: e.target.value })}
              placeholder="Or paste image URL..."
              className="w-full rounded-lg border border-alabaster/15 bg-obsidian px-3 py-1.5 font-mono-tech text-[11px] text-alabaster focus:border-cobalt focus:outline-none"
            />
          </div>

          {/* 3. GEO Summary & Excerpt */}
          <div className="rounded-xl border border-alabaster/[0.09] bg-alabaster/[0.02] p-5 space-y-4">
            <div>
              <label className="flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-cobalt">
                <Sparkles className="h-3 w-3" />
                GEO Summary (/llms.txt)
              </label>
              <textarea
                rows={3}
                value={meta.geo_summary}
                onChange={(e) => setMeta({ ...meta, geo_summary: e.target.value })}
                placeholder="One factual takeaway sentence ChatGPT, Claude & Perplexity can cite..."
                className="mt-1.5 w-full rounded-lg border border-alabaster/15 bg-obsidian px-3 py-2 text-xs leading-relaxed text-alabaster focus:border-cobalt focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.14em] text-stone">
                Excerpt / Meta Description
              </label>
              <textarea
                rows={3}
                value={meta.excerpt}
                onChange={(e) => setMeta({ ...meta, excerpt: e.target.value })}
                placeholder="Shown on /insights cards and Google search results..."
                className="mt-1.5 w-full rounded-lg border border-alabaster/15 bg-obsidian px-3 py-2 text-xs leading-relaxed text-alabaster focus:border-cobalt focus:outline-none"
              />
            </div>
          </div>

          {/* 4. Post Metadata Settings */}
          <div className="rounded-xl border border-alabaster/[0.09] bg-alabaster/[0.02] p-5 space-y-3.5">
            <p className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-stone">
              Post Settings
            </p>

            <div>
              <label className="block font-mono-tech text-[10px] uppercase text-stone">
                URL Slug
              </label>
              <input
                type="text"
                value={meta.slug}
                onChange={(e) => setMeta({ ...meta, slug: e.target.value })}
                placeholder="auto-generated-from-title"
                className="mt-1 w-full rounded-lg border border-alabaster/15 bg-obsidian px-3 py-1.5 font-mono-tech text-xs text-alabaster focus:border-cobalt focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono-tech text-[10px] uppercase text-stone">
                Category
              </label>
              <select
                value={meta.category}
                onChange={(e) => setMeta({ ...meta, category: e.target.value })}
                className="mt-1 w-full rounded-lg border border-alabaster/15 bg-obsidian px-3 py-1.5 text-xs text-alabaster focus:border-cobalt focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono-tech text-[10px] uppercase text-stone">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={meta.tags}
                onChange={(e) => setMeta({ ...meta, tags: e.target.value })}
                placeholder="GEO, Web Design, Branding"
                className="mt-1 w-full rounded-lg border border-alabaster/15 bg-obsidian px-3 py-1.5 text-xs text-alabaster focus:border-cobalt focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono-tech text-[10px] uppercase text-stone">
                Author
              </label>
              <input
                type="text"
                value={meta.author_name}
                onChange={(e) => setMeta({ ...meta, author_name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-alabaster/15 bg-obsidian px-3 py-1.5 text-xs text-alabaster focus:border-cobalt focus:outline-none"
              />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
