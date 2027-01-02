export const SITE_CONFIG = {
  name: "Ryzena",
  tagline: "Websites, Branding & Digital Products",
  headline: "We turn your ideas into clear, trustworthy websites and digital products—without the tech headaches.",
  description:
    "Ryzena helps founders, schools, and growing businesses build professional brands, fast websites, WordPress sites, and custom web apps—explained in plain English from start to launch.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://ryzena.online",
  email: "hello@ryzena.online",
  supportEmail: "support@ryzena.online",
  phone: "08160924820",
  phoneHref: "tel:08160924820",
  whatsappUrl: "https://wa.me/2348160924820",
  locationNote: "Working remotely with clients worldwide",
  responseExpectation: "We read every message personally and reply within 1–2 business days.",
  primaryNav: [
    { label: "Home", href: "/", index: "01", note: "Overview & how we help" },
    { label: "Our Works", href: "/works", index: "02", note: "Real projects we've built" },
    { label: "About", href: "/about", index: "03", note: "Who we are & how we work" },
    { label: "Services", href: "/services", index: "04", note: "Branding, websites & apps" },
    { label: "Let's Talk", href: "/contact", index: "05", note: "Tell us about your idea" },
  ],
  secondaryNav: [
    { label: "Insights", href: "/insights" },
    { label: "FAQ", href: "/faq" },
    { label: "Accessibility", href: "/accessibility" },
    { label: "Sitemap", href: "/sitemap" },
  ],
  legalNav: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Cookie Policy", href: "/cookies" },
  ],
} as const;
