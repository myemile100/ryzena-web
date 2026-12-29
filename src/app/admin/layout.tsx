import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LogOut, ArrowUpRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv, isAuthorizedAdmin } from "@/lib/supabase/env";
import { RyzenaLogo } from "@/components/RyzenaLogo";
import { AdminNav } from "@/components/admin/AdminNav";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isConfigured } = getSupabaseEnv();
  if (!isConfigured) {
    redirect("/login?setup=required");
  }

  // Defense-in-depth: always verify JWT claims server-side inside the protected layout too
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims as Record<string, unknown> | undefined;

  if (!claims) {
    redirect("/login?next=/admin");
  }

  if (!isAuthorizedAdmin(claims)) {
    redirect("/login?error=unauthorized");
  }

  const userEmail = typeof claims.email === "string" ? claims.email : "Admin";

  return (
    <div className="min-h-screen bg-obsidian text-alabaster">
      <header className="border-b border-alabaster/[0.08] bg-obsidian/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 sm:px-10">
          <div className="flex items-center gap-6">
            <Link href="/admin" aria-label="Ryzena Admin Home" className="inline-flex items-center gap-3">
              <RyzenaLogo variant="dark" height={24} />
              <span className="rounded-full border border-cobalt/35 bg-cobalt/10 px-2.5 py-0.5 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-cobalt">
                Admin
              </span>
            </Link>
            <AdminNav />
          </div>

          <div className="flex items-center gap-5">
            <span className="hidden font-mono-tech text-[11px] text-stone sm:inline">
              {userEmail}
            </span>
            <Link
              href="/"
              className="inline-flex items-center gap-1 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-stone transition-colors hover:text-alabaster"
            >
              Live Site
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <form action="/auth/signout" method="post">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full border border-alabaster/15 px-3.5 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-alabaster transition-colors hover:border-cobalt hover:text-cobalt"
              >
                <LogOut className="h-3 w-3" aria-hidden="true" />
                Sign Out
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-12 sm:px-10">{children}</main>
    </div>
  );
}
