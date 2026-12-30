import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans, DM_Mono } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AnalyticsTracker } from "@/components/AnalyticsTracker";
import { SITE_CONFIG } from "@/data/site";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700"],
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
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: "Ryzena — Independent Digital Studio | Branding, Web Design & Development",
    template: "%s | Ryzena",
  },
  description: SITE_CONFIG.description,
  keywords: [
    "Ryzena",
    "digital studio",
    "brand identity",
    "graphic design",
    "website design",
    "web development",
    "WordPress development",
    "UI/UX design",
    "creative technology",
  ],
  authors: [{ name: "Ryzena" }],
  creator: "Ryzena",
  openGraph: {
    type: "website",
    locale: "en_GB",
    url: SITE_CONFIG.url,
    siteName: SITE_CONFIG.name,
    title: "Ryzena — Independent Digital Studio",
    description: SITE_CONFIG.description,
    images: [
      {
        url: "/images/work-smart-school-os.jpg",
        width: 1600,
        height: 900,
        alt: "Ryzena Independent Digital Studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ryzena — Independent Digital Studio",
    description: SITE_CONFIG.description,
    images: ["/images/work-smart-school-os.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.url,
    description: SITE_CONFIG.description,
    email: SITE_CONFIG.email,
    telephone: SITE_CONFIG.phone,
    serviceType: [
      "Brand Identity & Graphic Design",
      "Website Design",
      "Website Development",
      "WordPress Development",
      "UI/UX Design",
      "Digital Strategy",
      "Creative Technology",
    ],
  };

  return (
    <html lang="en" className={`${bricolage.variable} ${jakarta.variable} ${dmMono.variable}`}>
      <body className="min-h-screen bg-obsidian text-alabaster antialiased selection:bg-[#c5ff65]/30 selection:text-[#f4f3f0]">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <SiteHeader />
        <AnalyticsTracker />
        <main id="main-content" className="relative">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
