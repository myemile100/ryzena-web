import React from "react";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { type BlogBlock, getEmbedVideoInfo } from "@/lib/blog/blocks";

export function BlogBlockRenderer({ blocks }: { blocks: BlogBlock[] }) {
  return (
    <div className="space-y-8">
      {blocks.map((block) => {
        switch (block.type) {
          case "heading": {
            const text = (block.text || "").trim();
            if (!text) return null;
            if (block.level === 3) {
              return (
                <h3
                  key={block.id}
                  className="pt-2 font-display text-xl font-semibold tracking-tight text-alabaster sm:text-2xl"
                >
                  {text}
                </h3>
              );
            }
            return (
              <h2
                key={block.id}
                className="pt-4 font-display text-2xl font-bold tracking-tight text-alabaster sm:text-3xl"
              >
                {text}
              </h2>
            );
          }

          case "paragraph": {
            const text = (block.text || "").trim();
            if (!text) return null;
            return (
              <p
                key={block.id}
                className="whitespace-pre-line text-base leading-relaxed text-alabaster/80 sm:text-lg"
              >
                {text}
              </p>
            );
          }

          case "image": {
            if (!block.url) return null;
            return (
              <figure key={block.id} className="my-8 space-y-3">
                <div className="overflow-hidden rounded-2xl border border-alabaster/10 bg-surface">
                  <img
                    src={block.url}
                    alt={block.alt || block.caption || "Article visual"}
                    className="h-auto w-full object-cover"
                    loading="lazy"
                  />
                </div>
                {block.caption && (
                  <figcaption className="font-mono-tech text-xs text-stone">
                    {block.caption}
                  </figcaption>
                )}
              </figure>
            );
          }

          case "video": {
            const embed = getEmbedVideoInfo(block.url);
            if (embed.kind === "invalid") return null;
            return (
              <figure key={block.id} className="my-8 space-y-3">
                <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-alabaster/10 bg-obsidian">
                  {embed.kind === "iframe" ? (
                    <iframe
                      src={embed.src}
                      title={block.caption || "Embedded video"}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  ) : (
                    <video
                      src={embed.src}
                      controls
                      playsInline
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                {block.caption && (
                  <figcaption className="font-mono-tech text-xs text-stone">
                    {block.caption}
                  </figcaption>
                )}
              </figure>
            );
          }

          case "list": {
            const items = (block.items || []).map((i) => i.trim()).filter(Boolean);
            if (items.length === 0) return null;
            if (block.style === "ordered") {
              return (
                <ol
                  key={block.id}
                  className="list-decimal space-y-2.5 pl-6 text-base leading-relaxed text-alabaster/80 marker:font-mono-tech marker:text-cobalt sm:text-lg"
                >
                  {items.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ol>
              );
            }
            return (
              <ul
                key={block.id}
                className="list-disc space-y-2.5 pl-6 text-base leading-relaxed text-alabaster/80 marker:text-cobalt sm:text-lg"
              >
                {items.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            );
          }

          case "quote": {
            const text = (block.text || "").trim();
            if (!text) return null;
            return (
              <blockquote
                key={block.id}
                className="my-8 border-l-2 border-cobalt pl-6 py-1"
              >
                <p className="font-display text-xl font-medium leading-snug text-alabaster sm:text-2xl">
                  &ldquo;{text}&rdquo;
                </p>
                {block.title && (
                  <footer className="mt-3 font-mono-tech text-xs uppercase tracking-[0.14em] text-stone">
                    — {block.title}
                  </footer>
                )}
              </blockquote>
            );
          }

          case "callout": {
            const text = (block.text || "").trim();
            if (!text && !block.title) return null;
            return (
              <div
                key={block.id}
                className="my-8 rounded-2xl border border-cobalt/30 bg-cobalt/[0.05] p-6"
              >
                <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-cobalt">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{block.title || "Key Takeaway"}</span>
                </div>
                {text && (
                  <p className="mt-3 text-base leading-relaxed text-alabaster/90">
                    {text}
                  </p>
                )}
              </div>
            );
          }

          case "cta": {
            const href = (block.url || "/contact").trim();
            const isExternal = href.startsWith("http");
            return (
              <div
                key={block.id}
                className="my-10 flex flex-col items-start justify-between gap-5 rounded-2xl border border-alabaster/12 bg-surface/70 p-6 sm:flex-row sm:items-center sm:p-8"
              >
                <div>
                  {block.title && (
                    <h3 className="font-display text-xl font-semibold text-alabaster">
                      {block.title}
                    </h3>
                  )}
                  {block.text && (
                    <p className="mt-1.5 text-sm leading-relaxed text-stone">
                      {block.text}
                    </p>
                  )}
                </div>
                {isExternal ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex shrink-0 items-center gap-2 rounded-full bg-cobalt px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-obsidian transition-opacity hover:opacity-90"
                  >
                    {block.buttonLabel || "Learn More"}
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <Link
                    href={href}
                    className="inline-flex shrink-0 items-center gap-2 rounded-full bg-cobalt px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-obsidian transition-opacity hover:opacity-90"
                  >
                    {block.buttonLabel || "Start a Project"}
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                )}
              </div>
            );
          }

          case "divider":
            return <hr key={block.id} className="my-10 border-alabaster/10" />;

          default:
            return null;
        }
      })}
    </div>
  );
}
