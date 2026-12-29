"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/analytics", label: "01 Analytics", exact: false },
  { href: "/admin/seo", label: "02 SEO & GEO", exact: false },
  { href: "/admin/blog", label: "03 Blog", exact: false },
];

export function AdminNav() {
  const pathname = usePathname() || "/admin";

  return (
    <nav aria-label="Admin sections" className="hidden items-center gap-1 md:flex">
      {NAV_ITEMS.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`rounded-full px-3.5 py-1.5 font-mono-tech text-[11px] uppercase tracking-[0.14em] transition-colors ${
              active
                ? "bg-alabaster/[0.08] text-cobalt"
                : "text-stone hover:text-alabaster"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
