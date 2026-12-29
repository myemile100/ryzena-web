import type { Metadata, Viewport } from "next";
import React from "react";
import { Manrope, DM_Mono } from "next/font/google";
import { MaintenanceExperience } from "@/components/MaintenanceExperience";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  variable: "--font-dm-mono",
  weight: ["400", "500"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#08090d",
};

export const metadata: Metadata = {
  title: "Ryzena — We’re shaping what’s next",
  description:
    "Ryzena is getting a fresh perspective. We’re refining the details, rethinking the experience, and building something worth the wait.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function MaintenancePage() {
  return (
    <div className={`${manrope.variable} ${dmMono.variable}`}>
      <MaintenanceExperience />
    </div>
  );
}
