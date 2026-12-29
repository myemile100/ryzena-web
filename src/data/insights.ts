import type { BlogBlock } from "@/lib/blog/blocks";

export interface InsightArticle {
  slug: string;
  title: string;
  excerpt: string;
  category: "Branding" | "Website Design" | "WordPress" | "UX/UI" | "Creative Technology" | "Digital Strategy";
  tags: string[];
  publishedAt: string;
  readingTime: string;
  author: {
    name: string;
    role: string;
  };
  coverImage: string;
  coverAlt: string;
  sections: {
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }[];
  blocks?: BlogBlock[];
  relatedServiceSlug: string;
}

export const INSIGHTS: InsightArticle[] = [
  {
    slug: "why-clear-information-architecture-beats-visual-noise",
    title: "Why Clear Information Architecture Beats Visual Noise on Agency & Service Websites",
    excerpt:
      "Most underperforming websites do not suffer from a lack of colour or animation—they suffer from unclear hierarchy. Here is how structuring decisions before styling transforms enquiries.",
    category: "Website Design",
    tags: ["Information Architecture", "Conversion UX", "Web Design"],
    publishedAt: "2026-10-14",
    readingTime: "5 min read",
    author: {
      name: "Ryzena Editorial",
      role: "Design & Strategy",
    },
    coverImage: "/images/studio-craft.svg",
    coverAlt: "Minimalist studio workspace with clean typographic layout on screen",
    sections: [
      {
        heading: "The real reason visitors leave in ten seconds",
        paragraphs: [
          "When a prospective client lands on a service website, they are trying to answer three practical questions: What do you actually do? Have you solved problems like mine? What happens if I reach out?",
          "When pages bury those answers beneath vague slogans or overcrowded card grids, visitors leave—even if the colour palette looks fashionable.",
        ],
      },
      {
        heading: "Designing the reading path first",
        paragraphs: [
          "Before choosing typefaces or motion choreography, we map the exact sequence of proof and explanation each page needs. A strong service page explains the problem in plain language, shows relevant work, clarifies deliverables, and gives a calm, specific next step.",
        ],
        bullets: [
          "Lead with concrete positioning instead of abstract buzzwords.",
          "Group services into intuitive categories so visitors can self-select quickly.",
          "Pair every major claim with visual proof or transparent process detail.",
          "Make the enquiry path honest about what happens after someone clicks submit.",
        ],
      },
      {
        heading: "Restraint makes craft stand out",
        paragraphs: [
          "Deliberate negative space, sharp typography, and purposeful interaction work together when the structure underneath is sound. Clarity is not the enemy of creativity—it is what allows creative craft to convert.",
        ],
      },
    ],
    relatedServiceSlug: "website-design",
  },
  {
    slug: "building-fast-maintainable-wordpress-sites-without-plugin-bloat",
    title: "Building Fast, Maintainable WordPress Sites Without Plugin Bloat",
    excerpt:
      "WordPress does not have to feel slow or fragile. A practical look at custom content modelling, lean themes, and editorial workflows that teams can manage safely.",
    category: "WordPress",
    tags: ["WordPress", "Performance", "CMS Architecture"],
    publishedAt: "2026-09-28",
    readingTime: "6 min read",
    author: {
      name: "Ryzena Engineering",
      role: "Web Development",
    },
    coverImage: "/images/work-agaye.jpg",
    coverAlt: "Editorial web platform layout illustrating structured content publishing",
    sections: [
      {
        heading: "Where WordPress reputations go wrong",
        paragraphs: [
          "Many organizations grow frustrated with WordPress not because of the platform itself, but because their site was assembled from a heavy multipurpose theme and thirty overlapping plugins.",
          "That approach creates slow mobile load times, brittle updates, and an editing experience where changing one headline risks breaking the entire page layout.",
        ],
      },
      {
        heading: "Content modelling before theme styling",
        paragraphs: [
          "A disciplined WordPress build starts by modelling your actual content—articles, programmes, directory listings, or case studies—into clean custom post types and structured fields.",
        ],
        bullets: [
          "Use native block patterns and structured fields instead of heavy nested builders.",
          "Keep plugins focused strictly on essentials like SEO metadata, caching, and backups.",
          "Optimize image sizes and lazy loading at the template level.",
          "Lock layout guardrails so editors can publish freely without breaking visual consistency.",
        ],
      },
      {
        heading: "Long-term ownership matters",
        paragraphs: [
          "When a WordPress platform is engineered cleanly, it remains fast, secure, and genuinely enjoyable for non-technical teams to run year after year.",
        ],
      },
    ],
    relatedServiceSlug: "wordpress-development",
  },
  {
    slug: "engineering-purposeful-motion-canvas-gsap-and-reduced-motion",
    title: "Engineering Purposeful Motion: Canvas Physics, GSAP, and Respecting Reduced Motion",
    excerpt:
      "Interactive backgrounds and choreographed menus should elevate a brand without taxing mid-range devices or alienating motion-sensitive visitors. Here is our studio checklist.",
    category: "Creative Technology",
    tags: ["GSAP", "HTML5 Canvas", "Performance", "Accessibility"],
    publishedAt: "2026-11-05",
    readingTime: "5 min read",
    author: {
      name: "Ryzena Creative Tech",
      role: "Interactive Engineering",
    },
    coverImage: "/images/work-smart-school-os.jpg",
    coverAlt: "Dark architectural interface demonstrating refined digital craft",
    sections: [
      {
        heading: "Motion should clarify, never obstruct",
        paragraphs: [
          "Interactive canvas fields and choreographed transitions immediately signal technical care—but only when they reinforce readability and spatial orientation rather than competing with the content.",
        ],
      },
      {
        heading: "Our engineering guardrails for interactive web experiences",
        paragraphs: [
          "Every interactive system we ship at Ryzena follows strict runtime budgets so the experience feels effortless on both flagship laptops and mid-range mobile devices.",
        ],
        bullets: [
          "Scale particle counts dynamically based on viewport area and cap devicePixelRatio.",
          "Pause animation loops automatically when the canvas scrolls out of view or the tab is hidden.",
          "Animate GPU-friendly transforms and opacity rather than layout-triggering properties.",
          "Honour prefers-reduced-motion with calm, legible static compositions—never broken empty screens.",
        ],
      },
      {
        heading: "Accessible choreography",
        paragraphs: [
          "Full-screen navigation overlays should manage focus cleanly, close on Escape, and let keyboard users move effortlessly through links. Craft includes how a site feels without a mouse.",
        ],
      },
    ],
    relatedServiceSlug: "creative-technology",
  },
  {
    slug: "designing-digital-platforms-for-education-trust-and-clarity",
    title: "Designing Digital Platforms for Education: Balancing Authority, Warmth, and Action",
    excerpt:
      "From UK tutoring agencies to school competition organizers and EdTech tools, educational websites serve parents, teachers, and students at once. Here is how to design for all three.",
    category: "UX/UI",
    tags: ["Education", "UX Design", "Conversion Strategy"],
    publishedAt: "2026-11-22",
    readingTime: "4 min read",
    author: {
      name: "Ryzena Editorial",
      role: "Product & UX",
    },
    coverImage: "/images/work-phychembio.svg",
    coverAlt: "Educational platform interface mockup for tutoring and academic programmes",
    sections: [
      {
        heading: "Education is a high-trust decision",
        paragraphs: [
          "Whether a parent is choosing a science tutor before exams or a headteacher is inviting an enrichment agency into their school, trust is built through clarity and organization—not hype.",
        ],
      },
      {
        heading: "Separating distinct audience paths cleanly",
        paragraphs: [
          "Educational platforms often serve multiple groups simultaneously: parents, students, school coordinators, and educators applying to teach. Mixing their calls-to-action in one crowded block creates immediate friction.",
        ],
        bullets: [
          "State clearly who the programme or platform is for within the first screen.",
          "Explain the process step by step—what happens after someone applies or enquires.",
          "Keep application forms concise, accessible, and easy to complete on a phone.",
          "Maintain crisp typography and calm visual spacing that signals institutional rigour.",
        ],
      },
    ],
    relatedServiceSlug: "ui-ux-design",
  },
];

export function getInsightBySlug(slug: string): InsightArticle | undefined {
  return INSIGHTS.find((a) => a.slug === slug);
}
