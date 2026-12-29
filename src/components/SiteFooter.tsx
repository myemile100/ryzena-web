"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { SITE_CONFIG } from "@/data/site";
import { SERVICES } from "@/data/services";
import { trackEvent } from "@/lib/analytics";
import { RyzenaLogo } from "./RyzenaLogo";

const MONOLITH_LETTERS = ["r", "y", "z", "e", "n", "a", "."];

function clamp(v: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(t: number): number {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
}

export function SiteFooter() {
  const pathname = usePathname();
  const footerRef = useRef<HTMLElement | null>(null);
  const [reveal, setReveal] = useState(1);
  const [reducedMotion, setReducedMotion] = useState(false);

  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const isHiddenRoute =
    pathname === "/maintenance" ||
    pathname === "/login" ||
    pathname === "/admin" ||
    pathname.startsWith("/admin/");

  useEffect(() => {
    if (isHiddenRoute) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onMq);

    if (mq.matches) {
      setReveal(1);
      return () => mq.removeEventListener("change", onMq);
    }

    let rafId = 0;
    let current = 0;
    let target = 0;

    const measure = () => {
      const el = footerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when footer top enters bottom of viewport; 1 when footer bottom settles at viewport bottom
      const totalTravel = Math.max(1, Math.min(rect.height, vh * 0.92));
      const entered = vh - rect.top;
      target = clamp(entered / totalTravel, 0, 1);
    };

    const tick = () => {
      measure();
      current += (target - current) * 0.1;
      if (Math.abs(target - current) < 0.0005) current = target;
      setReveal(current);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      mq.removeEventListener("change", onMq);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isHiddenRoute, pathname]);

  if (isHiddenRoute) {
    return null;
  }

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("submitting");
    setMessage("");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), sourcePath: pathname }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Please enter a valid email address.");
        return;
      }
      setStatus("success");
      setMessage(data.message || "Subscribed to Ryzena Studio Notes.");
      setEmail("");
      trackEvent("newsletter_subscribed", { location: "footer" });
    } catch {
      setStatus("error");
      setMessage("Unable to subscribe right now. Please try again.");
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  };

  const smoothReveal = reducedMotion ? 1 : smoothstep(reveal);
  const contentTranslateY = (1 - smoothReveal) * -36;
  const contentScale = 0.965 + smoothReveal * 0.035;
  const contentOpacity = 0.25 + smoothReveal * 0.75;

  return (
    <footer
      ref={footerRef}
      className="relative overflow-hidden border-t border-alabaster/[0.08] bg-[#050609] text-alabaster"
    >
      {/* Rising Horizon Ambient Glow tied to scroll */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%]"
        style={{
          opacity: smoothReveal * 0.9,
          background:
            "radial-gradient(ellipse 70% 55% at 50% 105%, rgba(197, 255, 101, 0.14) 0%, rgba(197, 255, 101, 0.03) 42%, rgba(5, 6, 9, 0) 75%)",
        }}
      />

      {/* Animated Horizon Rule */}
      <div
        aria-hidden="true"
        className="pointer-events-none mx-auto h-px bg-gradient-to-r from-transparent via-cobalt/50 to-transparent"
        style={{
          width: `${Math.round(20 + smoothReveal * 80)}%`,
          opacity: smoothReveal,
        }}
      />

      {/* Depth-Parallax Unveil Container */}
      <div
        className="relative z-10 mx-auto max-w-7xl px-6 pt-20 pb-10 sm:px-10 lg:pt-28"
        style={{
          transform: `translate3d(0, ${contentTranslateY}px, 0) scale(${contentScale})`,
          opacity: contentOpacity,
          willChange: "transform, opacity",
        }}
      >
        <div className="grid gap-14 lg:grid-cols-12">
          {/* Left: Minimal brand + underline newsletter */}
          <div className="space-y-6 lg:col-span-5">
            <Link href="/" aria-label="Ryzena Home" className="inline-flex items-center">
              <RyzenaLogo variant="dark" height={26} />
            </Link>

            <p className="max-w-sm text-sm leading-relaxed text-stone">
              We help founders, schools, and growing businesses turn ideas into clear, trustworthy
              websites and digital products—without the tech headaches.
            </p>

            <div className="max-w-sm pt-2">
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-stone">
                Studio Notes
              </p>
              <form
                onSubmit={handleNewsletterSubmit}
                className="mt-3 flex items-center gap-3 border-b border-alabaster/20 pb-2 transition-colors focus-within:border-cobalt"
              >
                <label htmlFor="footer-newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="footer-newsletter-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@organization.com"
                  className="flex-1 bg-transparent text-sm text-alabaster placeholder:text-muted focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-alabaster transition-colors hover:text-cobalt disabled:opacity-50"
                >
                  {status === "submitting" ? "..." : "Join ↗"}
                </button>
              </form>
              {status === "success" && (
                <p className="mt-2.5 flex items-center gap-1.5 text-xs text-cobalt" role="status">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {message}
                </p>
              )}
              {status === "error" && (
                <p className="mt-2.5 text-xs text-rose-400" role="alert">
                  {message}
                </p>
              )}
            </div>
          </div>

          {/* Right: 3 Minimal Columns */}
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h2 className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-muted">
                Studio
              </h2>
              <ul className="mt-5 space-y-3 text-sm">
                {SITE_CONFIG.primaryNav.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-stone transition-colors hover:text-alabaster"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/insights"
                    className="text-stone transition-colors hover:text-alabaster"
                  >
                    Insights
                  </Link>
                </li>
                <li>
                  <Link href="/faq" className="text-stone transition-colors hover:text-alabaster">
                    FAQ
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-muted">
                Services
              </h2>
              <ul className="mt-5 space-y-3 text-sm">
                {SERVICES.slice(0, 6).map((service) => (
                  <li key={service.slug}>
                    <Link
                      href={`/services/${service.slug}`}
                      className="text-stone transition-colors hover:text-alabaster"
                    >
                      {service.shortTitle}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h2 className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-muted">
                Contact
              </h2>
              <div className="mt-5 space-y-3 text-sm">
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="block text-alabaster transition-colors hover:text-cobalt"
                >
                  {SITE_CONFIG.email}
                </a>
                <a
                  href={SITE_CONFIG.phoneHref}
                  className="block text-stone transition-colors hover:text-alabaster"
                >
                  {SITE_CONFIG.phone}
                </a>
                <a
                  href={SITE_CONFIG.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-stone transition-colors hover:text-cobalt"
                >
                  WhatsApp
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </a>
                <Link
                  href="/contact"
                  className="block pt-1 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-cobalt hover:underline"
                >
                  Start a Brief ↗
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Monumental Scroll-Driven Rising Monolith Wordmark */}
        <div
          aria-hidden="true"
          className="mt-16 select-none overflow-hidden border-t border-alabaster/[0.06] pt-6 sm:mt-20"
        >
          <div className="flex items-baseline justify-between font-display text-[clamp(4.4rem,18.5vw,16.5rem)] font-bold leading-[0.82] tracking-[-0.07em]">
            {MONOLITH_LETTERS.map((char, idx) => {
              // Staggered wave rise across the scroll range (0.25 -> 1.0)
              const start = 0.22 + idx * 0.065;
              const end = Math.min(1, start + 0.34);
              const letterProgress = reducedMotion
                ? 1
                : smoothstep(clamp((reveal - start) / (end - start)));
              const translateY = (1 - letterProgress) * 108;
              const isDot = char === ".";

              return (
                <span
                  key={`${char}-${idx}`}
                  className={`inline-block ${
                    isDot ? "text-cobalt" : "text-alabaster/[0.92]"
                  }`}
                  style={{
                    transform: `translate3d(0, ${translateY}%, 0)`,
                    opacity: 0.15 + letterProgress * 0.85,
                    willChange: "transform, opacity",
                  }}
                >
                  {char}
                </span>
              );
            })}
          </div>
        </div>

        {/* Bottom Minimal Legal Bar + Back to Top */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-alabaster/[0.08] pt-6 text-center font-mono-tech text-[10px] uppercase tracking-[0.12em] text-muted sm:flex-row sm:text-left">
          <p>© {new Date().getFullYear()} Ryzena Studio</p>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            {SITE_CONFIG.legalNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="transition-colors hover:text-alabaster"
              >
                {item.label}
              </Link>
            ))}
            <Link href="/accessibility" className="transition-colors hover:text-alabaster">
              Accessibility
            </Link>
            <Link href="/sitemap" className="transition-colors hover:text-alabaster">
              Sitemap
            </Link>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="inline-flex items-center gap-1.5 rounded-full border border-alabaster/15 px-3.5 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-alabaster transition-colors hover:border-cobalt hover:text-cobalt"
          >
            Top
            <ArrowUp className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
