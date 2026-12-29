"use client";

import React from "react";

interface StackPartner {
  name: string;
  logo: React.ReactNode;
}

const PARTNERS: StackPartner[] = [
  {
    name: "Hostinger",
    logo: (
      <svg viewBox="0 0 28 28" className="h-4 w-4 shrink-0" fill="currentColor" aria-hidden="true">
        <path d="M5 3h5.2v8.2h7.6V3H23v22h-5.2v-8.8h-7.6V25H5V3z" />
      </svg>
    ),
  },
  {
    name: "Webflow",
    logo: (
      <svg viewBox="0 0 32 24" className="h-4 w-5 shrink-0" fill="currentColor" aria-hidden="true">
        <path d="M24.2 3.5c-2.8 0-4.8 1.6-5.7 4.2l-2.3 7.1-1.6-7.1C14 5 12.1 3.5 9.5 3.5c-1.8 0-3.2.8-4.2 2.2l4.4 14.8h5.1l2.7-8.4 1.9 8.4h5.1L30 3.5h-5.8z" />
      </svg>
    ),
  },
  {
    name: "Google",
    logo: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="currentColor" aria-hidden="true">
        <path d="M12.24 10.285V14.4h6.806c-.275 1.765-2.056 5.174-6.806 5.174-4.095 0-7.439-3.389-7.439-7.574s3.345-7.574 7.439-7.574c2.33 0 3.891.989 4.785 1.849l3.254-3.138C18.189 1.186 15.479 0 12.24 0c-6.635 0-12 5.365-12 12s5.365 12 12 12c6.926 0 11.52-4.869 11.52-11.726 0-.788-.085-1.39-.189-1.989H12.24z" />
      </svg>
    ),
  },
  {
    name: "Adobe",
    logo: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="currentColor" aria-hidden="true">
        <path d="M14.86 3H23v19L14.86 3zM9.14 3H1v19L9.14 3zM12 10.02 16.95 22h-3.43l-1.45-3.85H8.53L12 10.02z" />
      </svg>
    ),
  },
  {
    name: "DigitalOcean",
    logo: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="currentColor" aria-hidden="true">
        <path d="M12.04 0C5.408-.02.005 5.37 0 12h4.64c0-4.06 3.31-7.35 7.4-7.35 4.06 0 7.36 3.29 7.36 7.35s-3.3 7.35-7.36 7.35V24c6.63 0 12-5.37 12-12S18.67.02 12.04 0zm0 19.35v-3.6h-3.6v3.6h3.6zm-3.6 0H5.68v2.76h2.76v-2.76zm-2.76-2.76H3.52v2.16h2.16v-2.16z" />
      </svg>
    ),
  },
  {
    name: "Next.js",
    logo: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="currentColor" aria-hidden="true">
        <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12c2.59 0 4.988-.82 6.95-2.214L9.28 8.356v8.09H7.68V6.5h1.95l9.38 13.06A11.95 11.95 0 0 0 24 12c0-6.627-5.373-12-12-12zm4.32 14.12-1.6-2.25V6.5h1.6v7.62z" />
      </svg>
    ),
  },
  {
    name: "WordPress",
    logo: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="currentColor" aria-hidden="true">
        <path d="M12 2C6.486 2 2 6.486 2 12s4.486 10 10 10 10-4.486 10-10S17.514 2 12 2zm-8.5 10c0-1.29.29-2.51.8-3.61l4.42 12.1C5.64 19.01 3.5 15.76 3.5 12zm8.5 8.5c-.83 0-1.64-.12-2.4-.35l2.55-7.41 2.61 7.16c-.85.39-1.78.6-2.76.6zm1.16-12.48c.51-.03.97-.08.97-.08.46-.05.4-.72-.05-.7 0 0-1.38.11-2.27.11-.84 0-2.24-.11-2.24-.11-.46-.03-.51.67-.05.7 0 0 .43.05.89.08l1.33 3.64-1.87 5.6-3.11-9.24c.51-.03.97-.08.97-.08.46-.05.4-.72-.05-.7 0 0-1.38.11-2.27.11-.16 0-.35 0-.55-.01C6.59 4.94 9.11 3.5 12 3.5c2.21 0 4.22.85 5.73 2.24-.04 0-.07-.01-.11-.01-.84 0-1.43.73-1.43 1.51 0 .7.41 1.3.84 2 .32.57.7 1.3.7 2.35 0 .73-.28 1.58-.65 2.76l-.85 2.84-3.07-9.17zm4.57 10.65 2.41-6.97c.45-1.13.6-2.03.6-2.83 0-.29-.02-.56-.05-.81.46.84.71 1.81.71 2.94 0 3.31-1.89 6.18-4.67 7.67z" />
      </svg>
    ),
  },
  {
    name: "Figma",
    logo: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="currentColor" aria-hidden="true">
        <path d="M8.5 2a3.5 3.5 0 0 0 0 7H12V2H8.5zm0 7a3.5 3.5 0 0 0 0 7H12V9H8.5zm0 7a3.5 3.5 0 1 0 3.5 3.5V16H8.5zM12 2v7h3.5a3.5 3.5 0 1 0 0-7H12zm3.5 7a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z" />
      </svg>
    ),
  },
  {
    name: "Vercel",
    logo: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="currentColor" aria-hidden="true">
        <path d="M12 2 23 21H1L12 2z" />
      </svg>
    ),
  },
  {
    name: "Cloudflare",
    logo: (
      <svg viewBox="0 0 28 20" className="h-4 w-5 shrink-0" fill="currentColor" aria-hidden="true">
        <path d="M21.4 14.5H7.2a3.7 3.7 0 0 1-.4-7.38A5.7 5.7 0 0 1 17.9 6.3a4.3 4.3 0 0 1 3.5 8.2z" />
      </svg>
    ),
  },
];

function MarqueeTrack({ ariaHidden = false }: { ariaHidden?: boolean }) {
  return (
    <div aria-hidden={ariaHidden} className="flex shrink-0 items-center gap-12 pr-12 sm:gap-16 sm:pr-16">
      {PARTNERS.map((item) => (
        <div
          key={item.name}
          className="group/logo inline-flex items-center gap-2.5 text-alabaster/40 transition-colors duration-300 hover:text-alabaster"
        >
          <span className="transition-colors duration-300 group-hover/logo:text-cobalt">
            {item.logo}
          </span>
          <span className="font-display text-sm font-medium tracking-tight sm:text-base">
            {item.name}
          </span>
        </div>
      ))}
    </div>
  );
}

export function PartnerMarquee() {
  return (
    <section
      aria-label="Technology partners and platforms we build with"
      className="relative overflow-hidden border-b border-alabaster/[0.08] bg-obsidian py-8 sm:py-10"
    >
      <div className="marquee-mask relative flex w-full overflow-hidden select-none">
        <div className="marquee-track flex w-max">
          <MarqueeTrack />
          <MarqueeTrack ariaHidden />
        </div>
      </div>
    </section>
  );
}
