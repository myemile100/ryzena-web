"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ArrowUpRight } from "lucide-react";
import { SITE_CONFIG } from "@/data/site";
import { RyzenaLogo } from "./RyzenaLogo";

export function SiteHeader() {
  const pathname = usePathname();
  const isStandalone =
    pathname === "/maintenance" ||
    pathname === "/login" ||
    pathname === "/admin" ||
    pathname.startsWith("/admin/");
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMountedOverlay, setIsMountedOverlay] = useState(false);
  const [hoveredNote, setHoveredNote] = useState<string>(SITE_CONFIG.primaryNav[0].note);

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const curtainStageOneRef = useRef<HTMLDivElement | null>(null);
  const curtainStageTwoRef = useRef<HTMLDivElement | null>(null);
  const navLinksRef = useRef<(HTMLAnchorElement | null)[]>([]);
  const metaPanelRef = useRef<HTMLDivElement | null>(null);
  const isAnimatingRef = useRef(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Exact mirror-opposite of the two-stage curtain entrance animation
  const closeMenu = useCallback(() => {
    if (!menuOpen && !isMountedOverlay) return;
    if (isAnimatingRef.current) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const overlay = overlayRef.current;
    const stage1 = curtainStageOneRef.current;
    const stage2 = curtainStageTwoRef.current;
    const links = navLinksRef.current.filter(Boolean);
    const meta = metaPanelRef.current;

    setMenuOpen(false);
    document.body.style.overflow = "";

    if (!overlay || !stage1 || !stage2 || prefersReduced) {
      setIsMountedOverlay(false);
      triggerRef.current?.focus();
      return;
    }

    isAnimatingRef.current = true;
    gsap.killTweensOf([overlay, stage1, stage2, ...links, meta]);

    const exitTl = gsap.timeline({
      onComplete: () => {
        setIsMountedOverlay(false);
        isAnimatingRef.current = false;
        triggerRef.current?.focus();
      },
    });

    if (meta) {
      exitTl.to(meta, { y: 20, opacity: 0, duration: 0.24, ease: "power2.in" }, 0);
    }

    if (links.length > 0) {
      exitTl.to(
        links,
        {
          y: 36,
          opacity: 0,
          duration: 0.28,
          stagger: { each: 0.04, from: "end" },
          ease: "power3.in",
        },
        0.02
      );
    }

    exitTl
      .to(stage2, { yPercent: -100, duration: 0.42, ease: "power4.inOut" }, "-=0.1")
      .to(stage1, { yPercent: -100, duration: 0.38, ease: "power4.inOut" }, "-=0.22");
  }, [menuOpen, isMountedOverlay]);

  const openMenu = useCallback(() => {
    if (menuOpen || isAnimatingRef.current) return;
    setIsMountedOverlay(true);
    setMenuOpen(true);
    document.body.style.overflow = "hidden";
  }, [menuOpen]);

  // Two-stage curtain entrance choreography
  useEffect(() => {
    if (!isMountedOverlay || !menuOpen) return;

    const overlay = overlayRef.current;
    const stage1 = curtainStageOneRef.current;
    const stage2 = curtainStageTwoRef.current;
    const links = navLinksRef.current.filter(Boolean);
    const meta = metaPanelRef.current;

    if (!overlay || !stage1 || !stage2) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      gsap.set(overlay, { opacity: 1, scale: 1 });
      gsap.set([stage1, stage2], { yPercent: 0 });
      gsap.set(links, { y: 0, opacity: 1 });
      if (meta) gsap.set(meta, { y: 0, opacity: 1 });
      links[0]?.focus();
      return;
    }

    isAnimatingRef.current = true;
    const tl = gsap.timeline({
      onComplete: () => {
        isAnimatingRef.current = false;
        links[0]?.focus();
      },
    });

    gsap.set(overlay, { opacity: 1, scale: 1, clipPath: "inset(0% 0% 0% 0% round 0px)" });
    gsap.set([stage1, stage2], { yPercent: -100 });
    gsap.set(links, { x: 0, y: 36, opacity: 0 });
    if (meta) gsap.set(meta, { y: 20, opacity: 0 });

    tl.to(stage1, { yPercent: 0, duration: 0.38, ease: "power4.inOut" })
      .to(stage2, { yPercent: 0, duration: 0.44, ease: "power4.inOut" }, "-=0.24")
      .to(links, { y: 0, opacity: 1, duration: 0.48, stagger: 0.055, ease: "power3.out" }, "-=0.16")
      .to(meta, { y: 0, opacity: 1, duration: 0.42, ease: "power3.out" }, "-=0.32");

    return () => {
      tl.kill();
    };
  }, [isMountedOverlay, menuOpen]);

  useEffect(() => {
    if (isMountedOverlay) {
      setMenuOpen(false);
      setIsMountedOverlay(false);
      document.body.style.overflow = "";
      isAnimatingRef.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!isMountedOverlay) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu();
        return;
      }
      if (e.key === "Tab" && overlayRef.current) {
        const focusables = overlayRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMountedOverlay, closeMenu]);

  if (isStandalone) return null;

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
          isScrolled ? "px-4 py-3 sm:px-6" : "px-4 py-4 sm:px-8 sm:py-5"
        }`}
      >
        <div
          className={`mx-auto flex items-center justify-between rounded-full transition-all duration-500 ${
            menuOpen
              ? "max-w-7xl border border-transparent bg-transparent px-5 py-3 sm:px-7"
              : isScrolled
              ? "max-w-5xl px-5 py-2.5 sm:px-7 frosted-header-scrolled"
              : "max-w-7xl px-5 py-3 sm:px-7 frosted-header"
          }`}
        >
          <Link
            href="/"
            aria-label="Ryzena Home"
            className="inline-flex items-center transition-opacity hover:opacity-80"
          >
            <RyzenaLogo variant="dark" height={26} />
          </Link>

          <nav aria-label="Primary" className="hidden lg:flex items-center gap-8">
            {SITE_CONFIG.primaryNav.slice(0, 4).map((item) => {
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-[13px] transition-colors duration-200 ${
                    active ? "text-alabaster" : "text-stone hover:text-alabaster"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-5 sm:gap-7">
            <Link
              href="/contact"
              className="hidden sm:inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-alabaster transition-colors hover:text-cobalt"
            >
              Let&apos;s Talk
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            <button
              ref={triggerRef}
              type="button"
              onClick={() => (menuOpen ? closeMenu() : openMenu())}
              aria-expanded={menuOpen}
              aria-controls="ryzena-fullscreen-nav"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="group inline-flex items-center gap-2.5 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-alabaster/90 transition-colors hover:text-cobalt"
            >
              <span>{menuOpen ? "Close" : "Menu"}</span>
              <span className="relative flex h-4 w-5 flex-col items-center justify-center" aria-hidden="true">
                <span
                  className={`absolute h-[1.5px] w-5 bg-current transition-transform duration-300 ease-out ${
                    menuOpen ? "translate-y-0 rotate-45" : "-translate-y-[3.5px] rotate-0"
                  }`}
                />
                <span
                  className={`absolute h-[1.5px] w-5 bg-current transition-transform duration-300 ease-out ${
                    menuOpen ? "translate-y-0 -rotate-45" : "translate-y-[3.5px] rotate-0"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Minimal Full-Screen Navigation Overlay */}
      {isMountedOverlay && (
        <div
          id="ryzena-fullscreen-nav"
          ref={overlayRef}
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="fixed inset-0 z-40 h-[100dvh] overflow-hidden"
        >
          <div ref={curtainStageOneRef} aria-hidden="true" className="absolute inset-0 ryzena-aura-curtain" />

          <div
            ref={curtainStageTwoRef}
            className="relative flex h-full w-full flex-col justify-between overflow-y-auto overscroll-contain bg-obsidian px-5 pt-20 pb-6 sm:px-10 sm:pt-28 sm:pb-10"
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 ryzena-aura-grain" />

            <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 content-center items-center gap-6 sm:gap-10 lg:grid-cols-12 lg:gap-12">
              <nav aria-label="Full screen navigation" className="lg:col-span-7">
                <p className="mb-4 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-cobalt sm:mb-8 sm:text-[11px]">
                  Index
                </p>
                <ul className="space-y-1 sm:space-y-2.5">
                  {SITE_CONFIG.primaryNav.map((item, idx) => {
                    const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                    return (
                      <li key={item.href} className="overflow-hidden">
                        <Link
                          ref={(el) => {
                            navLinksRef.current[idx] = el;
                          }}
                          href={item.href}
                          onClick={() => closeMenu()}
                          onMouseEnter={() => setHoveredNote(item.note)}
                          onFocus={() => setHoveredNote(item.note)}
                          className={`nav-kinetic-link group py-0.5 sm:py-1 ${
                            active ? "text-cobalt" : "text-alabaster hover:text-cobalt"
                          }`}
                        >
                          <span className="mr-3.5 font-mono-tech text-[10px] text-stone group-hover:text-cobalt sm:mr-5 sm:text-[11px]">
                            {item.index}
                          </span>
                          <span className="font-display text-[2rem] leading-[1.12] font-semibold tracking-[-0.055em] sm:text-5xl lg:text-[4.5rem]">
                            {item.label}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <div
                ref={metaPanelRef}
                className="flex flex-col justify-between gap-5 border-t border-alabaster/[0.08] pt-5 sm:gap-8 sm:pt-7 lg:col-span-5 lg:gap-10 lg:border-t-0 lg:border-l lg:pl-12 lg:pt-0"
              >
                <div className="hidden lg:block">
                  <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-stone">
                    Overview
                  </p>
                  <p className="mt-3 text-xl sm:text-2xl font-medium tracking-tight text-alabaster/90">
                    {hoveredNote}
                  </p>
                </div>

                <div>
                  <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-stone sm:text-[11px]">
                    More
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1.5 text-sm sm:mt-4 sm:gap-x-6 sm:gap-y-2">
                    {SITE_CONFIG.secondaryNav.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => closeMenu()}
                        className="text-alabaster/75 transition-colors hover:text-cobalt"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="space-y-1 border-t border-alabaster/[0.08] pt-4 sm:space-y-1.5 sm:pt-6">
                  <p className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-stone sm:text-[11px]">
                    Direct
                  </p>
                  <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
                    <a
                      href={`mailto:${SITE_CONFIG.email}`}
                      className="text-sm text-alabaster transition-colors hover:text-cobalt sm:text-base"
                    >
                      {SITE_CONFIG.email}
                    </a>
                    <a
                      href={SITE_CONFIG.phoneHref}
                      className="text-xs text-stone transition-colors hover:text-alabaster sm:text-sm"
                    >
                      {SITE_CONFIG.phone}
                    </a>
                  </div>
                  <p className="hidden text-xs text-stone sm:block">{SITE_CONFIG.locationNote}</p>
                </div>
              </div>
            </div>

            <div className="relative z-10 mx-auto mt-5 flex w-full max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-alabaster/[0.08] pt-4 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-stone sm:mt-10 sm:pt-6">
              <span>Ryzena Studio</span>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 sm:gap-x-6">
                {SITE_CONFIG.legalNav.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => closeMenu()}
                    className="hover:text-alabaster transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
