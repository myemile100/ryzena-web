"use client";

import React, { useState } from "react";
import { Check, Share2 } from "lucide-react";

export function ShareArticleButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      className="inline-flex items-center gap-2 rounded-full border border-alabaster/15 bg-surface px-4 py-2 text-xs font-mono-tech uppercase tracking-[0.14em] text-alabaster/85 transition-colors hover:border-cobalt-bright hover:text-alabaster"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-cobalt-bright" aria-hidden="true" />
          Link Copied
        </>
      ) : (
        <>
          <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
          Share Article
        </>
      )}
    </button>
  );
}
