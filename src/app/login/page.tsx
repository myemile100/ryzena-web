import type { Metadata } from "next";
import React, { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { RyzenaLogo } from "@/components/RyzenaLogo";
import { LoginForm } from "@/components/LoginForm";
import { getSupabaseEnv } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Admin Sign In",
  description: "Sign in to the Ryzena Studio backend dashboard.",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  const { isConfigured } = getSupabaseEnv();

  return (
    <section className="relative flex min-h-[100svh] flex-col justify-between bg-obsidian px-6 py-8 sm:px-10">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between">
        <Link href="/" aria-label="Ryzena Home" className="inline-flex items-center">
          <RyzenaLogo variant="dark" height={26} />
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-stone transition-colors hover:text-alabaster"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Site
        </Link>
      </div>

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-16">
        <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-cobalt">
          Studio Portal
        </p>
        <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.02] tracking-[-0.055em] text-alabaster sm:text-5xl">
          Sign in to <span className="text-[#747985]">Ryzena.</span>
        </h1>
        <p className="mt-4 mb-8 text-sm leading-relaxed text-stone">
          Protected access for Analytics, SEO &amp; GEO controls, and Blog Publishing.
        </p>

        <Suspense fallback={<div className="text-xs text-stone">Loading authentication...</div>}>
          <LoginForm isConfigured={isConfigured} />
        </Suspense>
      </div>

      <div className="mx-auto flex w-full max-w-7xl items-center justify-between border-t border-alabaster/[0.08] pt-5 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-muted">
        <span>Supabase Auth · Protected Session</span>
        <span>ryzena.online</span>
      </div>
    </section>
  );
}
