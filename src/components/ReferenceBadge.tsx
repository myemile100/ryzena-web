"use client";

import React from "react";
import { useSearchParams } from "next/navigation";

export function ReferenceBadge() {
  const searchParams = useSearchParams();
  const ref = searchParams.get("ref");
  if (!ref) return null;

  return (
    <p className="mt-4 inline-block rounded-full border border-alabaster/15 bg-surface px-4 py-1.5 font-mono-tech text-xs text-alabaster/85">
      Reference ID: {ref}
    </p>
  );
}
