"use client";

import React, { useRef, useEffect } from "react";
import Link from "next/link";
import { trackEvent, type AnalyticsEventName } from "@/lib/analytics";

interface MagneticButtonProps {
  href?: string;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
  variant?: "primary" | "secondary" | "ghost" | "light";
  strength?: number;
  type?: "button" | "submit";
  disabled?: boolean;
  ariaLabel?: string;
  track?: { name: AnalyticsEventName; label: string };
  external?: boolean;
}

export function MagneticButton({
  href,
  onClick,
  children,
  className = "",
  variant = "primary",
  strength = 0.24,
  type = "button",
  disabled = false,
  ariaLabel,
  track,
  external = false,
}: MagneticButtonProps) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || disabled) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    if (prefersReduced || !isFinePointer) return;

    const handleMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const relX = e.clientX - (rect.left + rect.width / 2);
      const relY = e.clientY - (rect.top + rect.height / 2);
      el.style.transform = `translate3d(${(relX * strength).toFixed(2)}px, ${(relY * strength).toFixed(2)}px, 0)`;
    };

    const handleLeave = () => {
      el.style.transform = "translate3d(0, 0, 0)";
    };

    el.addEventListener("mousemove", handleMove);
    el.addEventListener("mouseleave", handleLeave);
    return () => {
      el.removeEventListener("mousemove", handleMove);
      el.removeEventListener("mouseleave", handleLeave);
    };
  }, [strength, disabled]);

  const baseStyles =
    "inline-flex items-center justify-center gap-2.5 rounded-full font-medium transition-all duration-300 ease-out will-change-transform select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian";

  const variants: Record<NonNullable<MagneticButtonProps["variant"]>, string> = {
    primary:
      "bg-alabaster text-obsidian hover:bg-cobalt hover:text-obsidian px-6 py-3.5 text-sm font-semibold tracking-tight shadow-[0_8px_30px_rgba(197,255,101,0.12)]",
    secondary:
      "border border-alabaster/20 bg-alabaster/[0.04] text-alabaster hover:border-cobalt/60 hover:bg-alabaster/[0.08] px-6 py-3.5 text-sm tracking-tight",
    ghost:
      "text-alabaster/80 hover:text-alabaster px-4 py-2 text-sm tracking-tight",
    light:
      "bg-obsidian text-alabaster hover:bg-cobalt hover:text-obsidian px-6 py-3.5 text-sm font-semibold tracking-tight",
  };

  const combined = `${baseStyles} ${variants[variant]} ${disabled ? "opacity-50 pointer-events-none" : ""} ${className}`;

  const handleClick = () => {
    if (track) {
      trackEvent(track.name, { label: track.label });
    }
    onClick?.();
  };

  if (href) {
    if (external) {
      return (
        <a
          ref={ref as React.RefObject<HTMLAnchorElement>}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleClick}
          aria-label={ariaLabel}
          className={combined}
        >
          {children}
        </a>
      );
    }
    return (
      <Link
        ref={ref as React.RefObject<HTMLAnchorElement>}
        href={href}
        onClick={handleClick}
        aria-label={ariaLabel}
        className={combined}
      >
        {children}
      </Link>
    );
  }

  return (
    <button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type={type}
      disabled={disabled}
      onClick={handleClick}
      aria-label={ariaLabel}
      className={combined}
    >
      {children}
    </button>
  );
}
