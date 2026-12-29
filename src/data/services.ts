export interface ServiceItem {
  slug: string;
  index: string;
  category: "Brand & Identity" | "Design & Experience" | "Engineering & Platforms" | "Strategy & Growth";
  title: string;
  shortTitle: string;
  tagline: string;
  summary: string;
  overview: string;
  whoItIsFor: string[];
  problemsSolved: string[];
  benefits: string[];
  deliverables: string[];
  process: { step: string; title: string; detail: string }[];
  toolsAndCapabilities: string[];
  scopeExamples: { label: string; description: string }[];
  engagementOptions: { name: string; fit: string; structure: string }[];
  relatedCaseStudies: string[];
  relatedServices: string[];
  faqs: { q: string; a: string }[];
}

export const SERVICES: ServiceItem[] = [
  {
    slug: "brand-identity-graphic-design",
    index: "01",
    category: "Brand & Identity",
    title: "Brand Identity & Graphic Design",
    shortTitle: "Brand Identity",
    tagline: "A memorable logo, colour palette, and look that makes people trust your business instantly.",
    summary:
      "Everything you need to look professional everywhere—from your logo and colours to social graphics and pitch decks.",
    overview:
      "A strong brand is never just a mark—it is a coherent visual system that earns trust before a single word is read. We craft identities rooted in positioning, editorial typography, colour discipline, and real-world usability across web, social, print, and product interfaces.",
    whoItIsFor: [
      "New ventures preparing for a credible market launch",
      "Growing organizations that have outgrown an early, ad-hoc visual identity",
      "Educational institutions, agencies, and service brands seeking clearer positioning",
    ],
    problemsSolved: [
      "Inconsistent visuals across website, proposals, and social channels",
      "Looking indistinguishable from competitors using generic templates",
      "Lack of clear rules for internal teams or future collaborators",
    ],
    benefits: [
      "Cohesive visual language across every digital and physical touchpoint",
      "Faster content production through reusable brand templates and guidelines",
      "Immediate perception of rigour, clarity, and professionalism",
    ],
    deliverables: [
      "Brand discovery & visual direction boards",
      "Primary logo, secondary lockups, and responsive icon marks",
      "Typography hierarchy & colour system specifications",
      "Comprehensive digital brand guidelines document",
      "Core graphic design collateral (stationery, social templates, pitch decks)",
    ],
    process: [
      { step: "01", title: "Positioning & Audit", detail: "Clarify audience, voice, competitive context, and visual goals." },
      { step: "02", title: "Creative Direction", detail: "Explore distinct visual territories before committing to a single direction." },
      { step: "03", title: "Identity System Design", detail: "Develop the mark, type system, palette, and real-world applications." },
      { step: "04", title: "Guidelines & Handover", detail: "Package master vector assets, web formats, and usage documentation." },
    ],
    toolsAndCapabilities: ["Visual Systems", "Typography Direction", "Brand Guidelines", "Editorial Collateral", "Digital Asset Kits"],
    scopeExamples: [
      { label: "Identity Foundation", description: "Logo system, typography, colour palette, and concise brand sheet for early-stage launches." },
      { label: "Full Brand System", description: "Complete visual identity, guidelines manual, and digital + print graphic collateral." },
    ],
    engagementOptions: [
      { name: "Fixed-Scope Sprint", fit: "Clear brand launch or refresh", structure: "Milestone-based delivery with structured review checkpoints." },
      { name: "Brand + Web Bundle", fit: "Launching identity and website together", structure: "Unified creative direction from visual identity straight into web design." },
    ],
    relatedCaseStudies: ["vintage-man-house", "smart-school-os"],
    relatedServices: ["website-design", "ui-ux-design", "digital-strategy"],
    faqs: [
      {
        q: "Do we receive full ownership of our final brand files?",
        a: "Yes. Upon final project completion and settlement, we deliver master vector files (SVG, PDF, EPS) and web-ready PNG assets along with your brand guidelines.",
      },
      {
        q: "Can you refresh our existing identity without starting from scratch?",
        a: "Yes. Many engagements involve modernizing typography, colour discipline, and digital consistency while preserving recognizable equity in your current brand.",
      },
    ],
  },
  {
    slug: "website-design",
    index: "02",
    category: "Design & Experience",
    title: "Website Design",
    shortTitle: "Website Design",
    tagline: "Clean, welcoming websites designed so visitors immediately understand what you offer and reach out.",
    summary:
      "Custom website layouts built around your customers—clear on phones, laptops, and tablets, with obvious next steps to contact you.",
    overview:
      "We design websites from first principles rather than squeezing your business into pre-made layouts. Every page is architected to communicate value quickly, guide visitors through proof and services, and turn attention into qualified enquiries.",
    whoItIsFor: [
      "Service businesses, agencies, and consultancies needing higher-quality leads",
      "Educational organizations and platforms requiring clear programme navigation",
      "Founders and product teams launching a flagship web presence",
    ],
    problemsSolved: [
      "Visitors leaving without understanding what you offer or why it matters",
      "Cluttered layouts that break down on mobile devices",
      "Generic designs that fail to reflect the real quality of your work",
    ],
    benefits: [
      "Clear hierarchy that guides visitors naturally toward enquiry or action",
      "Responsive compositions thoughtfully adapted for desktop, tablet, and mobile",
      "Reusable component systems that keep future pages consistent",
    ],
    deliverables: [
      "Sitemap & user-journey architecture",
      "Low-fidelity structural wireframes for key pages",
      "High-fidelity responsive UI designs (desktop & mobile)",
      "Interactive prototype & motion direction notes",
      "Component library & design specifications for development",
    ],
    process: [
      { step: "01", title: "Information Architecture", detail: "Map pages, priorities, and conversion paths before styling." },
      { step: "02", title: "Wireframing & Copy Flow", detail: "Validate page structure and messaging clarity early." },
      { step: "03", title: "Visual Art Direction", detail: "Craft the bespoke interface, typography, imagery, and interaction states." },
      { step: "04", title: "Responsive Refinement", detail: "Adapt every breakpoint and prepare clean handoff specifications." },
    ],
    toolsAndCapabilities: ["Information Architecture", "Responsive UI Design", "Design Systems", "Conversion UX", "Art Direction"],
    scopeExamples: [
      { label: "Flagship Marketing Site", description: "Multi-page agency or company site with services, case studies, and onboarding." },
      { label: "Editorial & Content Platform", description: "Publication or community layout designed for readability and discovery." },
    ],
    engagementOptions: [
      { name: "Design + Build", fit: "Most clients", structure: "Seamless design and engineering under one roof with zero handoff friction." },
      { name: "Design-Only Handoff", fit: "Teams with in-house engineers", structure: "Production-ready Figma system, tokens, and interaction specs." },
    ],
    relatedCaseStudies: ["phychembio-tutors", "agaye", "vintage-man-house"],
    relatedServices: ["website-development", "ui-ux-design", "website-redesign"],
    faqs: [
      {
        q: "Do you help structure our website copy as well as the layout?",
        a: "Yes. We work closely on page hierarchy, headlines, and messaging flow so copy and layout reinforce each other rather than fighting for space.",
      },
      {
        q: "Will the design work properly on phones and tablets?",
        a: "Every layout is designed responsively from the outset—adapting navigation, typography scale, spacing, and touch targets for mobile screens.",
      },
    ],
  },
  {
    slug: "website-development",
    index: "03",
    category: "Engineering & Platforms",
    title: "Website Development",
    shortTitle: "Web Development",
    tagline: "We handle all the coding, forms, and setup so your website is fast, reliable, and stress-free.",
    summary:
      "Complete website and web app building from scratch—fast loading, Google-friendly, mobile-ready, and easy to grow over time.",
    overview:
      "Design only matters when it survives the browser. We build production websites with clean code, responsive layouts, structured SEO foundations, accessible interactions, and smooth performance across desktop and mobile devices.",
    whoItIsFor: [
      "Organizations seeking a fast, custom-engineered marketing or service website",
      "Teams launching web applications, portals, or interactive brand experiences",
      "Designers or studios needing a meticulous frontend engineering partner",
    ],
    problemsSolved: [
      "Slow, bloated sites hurt by unnecessary plugins and fragile templates",
      "Broken layouts, console errors, and poor Core Web Vitals",
      "Websites that are difficult to update, extend, or rank in search",
    ],
    benefits: [
      "Clean, scalable codebase built with modern web standards",
      "Strong technical SEO, semantic markup, and accessibility baked in",
      "Purposeful GSAP and canvas interactions tuned for smooth frame rates",
    ],
    deliverables: [
      "Production frontend & backend/API integration",
      "Responsive cross-browser implementation",
      "Technical SEO setup (metadata, sitemap, robots, structured data)",
      "Accessible forms with validation and working submission handling",
      "Deployment, QA verification, and handover documentation",
    ],
    process: [
      { step: "01", title: "Technical Architecture", detail: "Choose the right stack, routing, and content model without overengineering." },
      { step: "02", title: "Core Build", detail: "Implement reusable components, layouts, and content schemas." },
      { step: "03", title: "Motion & Integrations", detail: "Add purposeful interactions, forms, analytics hooks, and APIs." },
      { step: "04", title: "QA & Launch", detail: "Test across viewports, check accessibility, verify SEO, and deploy." },
    ],
    toolsAndCapabilities: ["Next.js & React", "TypeScript", "HTML5 / CSS3 / Tailwind", "GSAP & Canvas", "Technical SEO", "API Integrations"],
    scopeExamples: [
      { label: "Custom Studio / Company Site", description: "High-performance Next.js site with case studies, insights, and enquiry API." },
      { label: "Interactive Web Platform", description: "Custom data-driven portal with filtering, dashboards, or application workflows." },
    ],
    engagementOptions: [
      { name: "End-to-End Build", fit: "Complete project delivery", structure: "Fixed-milestone engineering from architecture through launch QA." },
      { name: "Ongoing Engineering Support", fit: "Post-launch iteration", structure: "Scheduled updates, new landing pages, and performance maintenance." },
    ],
    relatedCaseStudies: ["smart-school-os", "phychembio-tutors", "agaye"],
    relatedServices: ["wordpress-development", "creative-technology", "website-design"],
    faqs: [
      {
        q: "How do you decide between a custom codebase and WordPress?",
        a: "We recommend the platform that fits your team's editing needs, performance goals, and budget—never forcing a heavier stack than your project requires.",
      },
      {
        q: "Is technical SEO included in development?",
        a: "Yes. Semantic headings, clean URLs, unique page metadata, Open Graph tags, XML sitemaps, and accessible markup are standard in our builds.",
      },
    ],
  },
  {
    slug: "wordpress-development",
    index: "04",
    category: "Engineering & Platforms",
    title: "WordPress Development",
    shortTitle: "WordPress",
    tagline: "Fast, clean WordPress websites that you and your team can update easily—without breaking the layout.",
    summary:
      "Custom WordPress sites built without heavy plugins or confusing dashboards, so posting articles or updating pages takes minutes.",
    overview:
      "WordPress powers a huge portion of the web, yet many WordPress sites feel slow and fragile because they rely on stacked multipurpose themes and dozens of conflicting plugins. Ryzena builds disciplined, clean WordPress platforms tailored to editorial teams, agencies, schools, and community publications.",
    whoItIsFor: [
      "Community blogs, news platforms, and content-heavy organizations",
      "Educational agencies and service businesses needing self-managed pages and listings",
      "Teams migrating away from sluggish, hard-to-edit WordPress setups",
    ],
    problemsSolved: [
      "Slow page loads caused by heavy themes and plugin sprawl",
      "Editors afraid to update content in case they break the layout",
      "Messy content structures for directories, programmes, or articles",
    ],
    benefits: [
      "Intuitive admin editing tailored to your actual content types",
      "Lean plugin footprint for better security and easier maintenance",
      "Strong editorial SEO structure for blogs, guides, and listings",
    ],
    deliverables: [
      "Custom WordPress theme or structured block-based build",
      "Custom post types & taxonomies (articles, listings, programmes, case studies)",
      "Performance, caching, and image optimization setup",
      "Security hardening and backup recommendations",
      "Editor handover walkthrough for your team",
    ],
    process: [
      { step: "01", title: "Content Modelling", detail: "Define post types, categories, directories, and editor roles." },
      { step: "02", title: "Theme & Block Engineering", detail: "Build clean, reusable templates that protect visual consistency." },
      { step: "03", title: "Optimization & Hardening", detail: "Configure SEO metadata, caching, form security, and asset compression." },
      { step: "04", title: "Training & Launch", detail: "Deploy cleanly and walk your team through day-to-day publishing." },
    ],
    toolsAndCapabilities: ["Custom WordPress Themes", "Block Editor Systems", "Custom Post Types", "Editorial SEO", "Speed & Security Hardening"],
    scopeExamples: [
      { label: "Editorial & Directory Platform", description: "Structured publishing site with categories, author flows, and local business listings." },
      { label: "Service & Programme Site", description: "Easy-to-update agency website with application forms and programme pages." },
    ],
    engagementOptions: [
      { name: "New WordPress Build", fit: "Fresh site or full rebuild", structure: "Design, custom WordPress engineering, and launch training." },
      { name: "Care & Maintenance", fit: "Existing WordPress owners", structure: "Core/plugin updates, backups, and ongoing page additions." },
    ],
    relatedCaseStudies: ["agaye", "vintage-man-house", "phychembio-tutors"],
    relatedServices: ["website-development", "website-redesign", "digital-strategy"],
    faqs: [
      {
        q: "Will our non-technical team be able to publish articles and update pages?",
        a: "Yes. We structure the WordPress dashboard around your exact content fields so publishing new articles, programmes, or listings is straightforward and safe.",
      },
      {
        q: "Can you improve or rebuild an existing slow WordPress website?",
        a: "Yes. We audit plugin bloat, layout bottlenecks, and hosting configuration, then either streamline or cleanly rebuild the theme while preserving your URLs and content.",
      },
    ],
  },
  {
    slug: "ui-ux-design",
    index: "05",
    category: "Design & Experience",
    title: "UI/UX Design",
    shortTitle: "UI/UX Design",
    tagline: "Simple, intuitive apps and dashboards that anyone can use on their first try.",
    summary:
      "We turn complicated software ideas, school portals, and business tools into clean screens that feel effortless to navigate.",
    overview:
      "Software fails when users have to fight the interface to complete simple tasks. We design clear, structured product experiences—from multi-role dashboards to onboarding and application flows—grounded in usability, accessibility, and visual restraint.",
    whoItIsFor: [
      "EdTech and SaaS founders designing a v1 product or refining an existing platform",
      "Organizations digitizing manual workflows like applications, scheduling, or portals",
      "Engineering teams seeking a cohesive UI component system",
    ],
    problemsSolved: [
      "Confusing dashboards and high friction in onboarding or application flows",
      "Visual inconsistency across screens as a product grows",
      "Accessibility gaps and poor usability on smaller screens",
    ],
    benefits: [
      "Reduced user confusion and faster task completion",
      "Scalable component systems that speed up frontend development",
      "Clear visual hierarchy that elevates product credibility",
    ],
    deliverables: [
      "User journey mapping & task-flow diagrams",
      "Interactive wireframes and clickable prototypes",
      "High-fidelity product UI screens & states (empty, loading, error)",
      "Tokenized UI component library & accessibility notes",
    ],
    process: [
      { step: "01", title: "Workflow Discovery", detail: "Map user roles, core tasks, and friction points." },
      { step: "02", title: "Structure & Prototyping", detail: "Test navigation and flow logic with clickable wireframes." },
      { step: "03", title: "Interface System", detail: "Craft high-clarity visual components and responsive states." },
      { step: "04", title: "Engineering Alignment", detail: "Document edge cases, spacing, and interaction behaviour." },
    ],
    toolsAndCapabilities: ["Product UX", "Design Systems", "Interactive Prototyping", "Dashboard Architecture", "WCAG Accessibility"],
    scopeExamples: [
      { label: "Product Interface Design", description: "End-to-end UX and UI system for a multi-role web platform like an EdTech OS." },
      { label: "Onboarding & Flow Redesign", description: "Streamlining tutor search, application, or registration journeys." },
    ],
    engagementOptions: [
      { name: "Product Design Sprint", fit: "Validating a new product or feature", structure: "Focused discovery, flows, and clickable UI prototype." },
      { name: "Full Product System", fit: "Production SaaS or portal", structure: "Complete screen set, component library, and dev collaboration." },
    ],
    relatedCaseStudies: ["smart-school-os", "phychembio-tutors"],
    relatedServices: ["website-design", "creative-technology", "website-development"],
    faqs: [
      {
        q: "Do you design states like empty screens, validation errors, and mobile views?",
        a: "Yes. Real products live in edge cases—we design loading, empty, error, and responsive states so engineers aren't left guessing.",
      },
    ],
  },
  {
    slug: "website-redesign",
    index: "06",
    category: "Strategy & Growth",
    title: "Website Redesign",
    shortTitle: "Website Redesign",
    tagline: "Give your old, slow, or outdated website a fresh modern look that wins new customers.",
    summary:
      "We refresh your design, speed up loading times, fix mobile issues, and keep your existing Google rankings safe during the switch.",
    overview:
      "When your business evolves faster than your website, your digital presence quietly costs you trust. Our redesign process starts by auditing what works, diagnosing where visitors drop off, and rebuilding the visual, structural, and technical foundation without losing hard-earned SEO equity.",
    whoItIsFor: [
      "Established organizations whose website feels dated or cramped on mobile",
      "Agencies and schools whose services have expanded beyond their old site structure",
      "Teams suffering from slow performance or low enquiry clarity",
    ],
    problemsSolved: [
      "Outdated visual design undermining client confidence",
      "Broken mobile ergonomics and cluttered navigation",
      "Unclear calls-to-action and high-friction enquiry forms",
    ],
    benefits: [
      "Elevated brand perception aligned with where your business is headed",
      "Cleaner information architecture and clearer conversion paths",
      "Improved speed, accessibility, and structured SEO continuity",
    ],
    deliverables: [
      "UX, content, and technical SEO audit of your existing site",
      "URL redirect map to protect search rankings",
      "Redesigned visual system and responsive page layouts",
      "Clean rebuilt site with QA and launch checklist",
    ],
    process: [
      { step: "01", title: "Diagnostic Audit", detail: "Identify usability bottlenecks, content gaps, and technical debt." },
      { step: "02", title: "Restructure & Reposition", detail: "Reorganize navigation, messaging, and conversion journeys." },
      { step: "03", title: "Redesign & Rebuild", detail: "Execute the new visual language on a clean, fast foundation." },
      { step: "04", title: "Safe Migration", detail: "Verify redirects, metadata, forms, and live performance at launch." },
    ],
    toolsAndCapabilities: ["UX Audits", "SEO Migration", "Visual Modernization", "Conversion Architecture", "Performance Optimization"],
    scopeExamples: [
      { label: "Visual & UX Modernization", description: "Refreshing design language, mobile responsiveness, and enquiry flows." },
      { label: "Full Structural Rebuild", description: "Re-architecting sitemap, platform, and brand presentation end to end." },
    ],
    engagementOptions: [
      { name: "Audit + Redesign", fit: "Complete website overhaul", structure: "Diagnostic phase followed by full redesign and launch." },
    ],
    relatedCaseStudies: ["vintage-man-house", "phychembio-tutors", "agaye"],
    relatedServices: ["website-design", "wordpress-development", "digital-strategy"],
    faqs: [
      {
        q: "Will a redesign hurt our existing Google search rankings?",
        a: "We map existing URLs, preserve strong content, implement proper redirects where slugs change, and strengthen technical SEO metadata to protect continuity.",
      },
    ],
  },
  {
    slug: "creative-technology",
    index: "07",
    category: "Engineering & Platforms",
    title: "Interactive Websites & Motion",
    shortTitle: "Interactive Web",
    tagline: "Eye-catching animations and interactive moments that make visitors remember your brand.",
    summary:
      "Smooth scroll stories, subtle motion, and interactive visuals that bring your website to life while still loading fast on mobile.",
    overview:
      "When a brand needs to feel unmistakably alive, subtle interactive craft creates lasting memory. We engineer custom motion languages, Canvas physics fields, and responsive micro-interactions—always tuned for legibility, reduced-motion accessibility, and smooth mobile performance.",
    whoItIsFor: [
      "Ambitious brands wanting a distinctive flagship digital presence",
      "Product launches and interactive storytelling campaigns",
      "Studios and founders seeking technical craft beyond standard templates",
    ],
    problemsSolved: [
      "Static, forgettable web experiences that blend into the crowd",
      "Heavy animation scripts that stutter on mobile or block accessibility",
      "Disconnect between motion concepts and real browser performance",
    ],
    benefits: [
      "Memorable, tactile interaction that reinforces technical credibility",
      "Disciplined frame-rate budgeting and automatic reduced-motion support",
      "Motion that guides attention rather than distracting from content",
    ],
    deliverables: [
      "Interactive hero & canvas systems",
      "GSAP scroll and navigation choreography",
      "Accessible micro-interactions and magnetic UI controls",
      "Performance & reduced-motion fallback engineering",
    ],
    process: [
      { step: "01", title: "Interaction Concept", detail: "Define where motion adds clarity, tactility, or brand signature." },
      { step: "02", title: "Prototype & Physics", detail: "Tune easing, damping, and responsiveness directly in the browser." },
      { step: "03", title: "Optimization", detail: "Profile frame rates, DPR scaling, and mobile/reduced-motion fallbacks." },
    ],
    toolsAndCapabilities: ["HTML5 Canvas", "GSAP & ScrollTrigger", "Interactive Physics", "Micro-Interactions", "Performance Profiling"],
    scopeExamples: [
      { label: "Signature Interactive Hero", description: "Custom canvas particle or generative field integrated into a brand homepage." },
      { label: "Full Motion Language", description: "Cohesive navigation choreography, scroll reveals, and tactile UI states across a site." },
    ],
    engagementOptions: [
      { name: "Integrated into Site Build", fit: "Flagship websites", structure: "Designed and engineered seamlessly alongside your core website." },
      { name: "Specialist Interactive Module", fit: "Existing sites or campaigns", structure: "Focused interactive component engineered for clean integration." },
    ],
    relatedCaseStudies: ["smart-school-os"],
    relatedServices: ["website-development", "website-design", "ui-ux-design"],
    faqs: [
      {
        q: "Do interactive animations slow down the website on phones?",
        a: "We scale particle density, pause off-screen loops, avoid layout-thrashing properties, and respect prefers-reduced-motion so mobile devices remain smooth and responsive.",
      },
    ],
  },
  {
    slug: "digital-strategy",
    index: "08",
    category: "Strategy & Growth",
    title: "Digital Strategy",
    shortTitle: "Digital Strategy",
    tagline: "Not sure what to build first? We help you plan the right website or product before spending a penny.",
    summary:
      "A clear, jargon-free roadmap covering what pages you need, how to attract customers, and the simplest tech to get you launched.",
    overview:
      "Great execution cannot rescue an unclear plan. We help organizations define what their digital presence needs to accomplish, how services should be structured, how visitors move from discovery to enquiry, and which technical investments make sense right now.",
    whoItIsFor: [
      "Founders planning a new digital product or agency website",
      "Organizations unsure how to structure multiple programmes, audiences, or offerings",
      "Teams seeking a realistic roadmap before committing to full development",
    ],
    problemsSolved: [
      "Building pages without a clear audience or conversion goal",
      "Scope creep and misaligned priorities during web projects",
      "Disconnected branding, content, and technical choices",
    ],
    benefits: [
      "Focused scope that prioritizes high-impact pages and features",
      "Clear messaging hierarchy tailored to real buyer questions",
      "Actionable technical and SEO foundation from day one",
    ],
    deliverables: [
      "Audience & positioning brief",
      "Information architecture & conversion map",
      "Technical stack & CMS recommendation",
      "Phased implementation roadmap",
    ],
    process: [
      { step: "01", title: "Discovery Workshop", detail: "Align on business objectives, audiences, and constraints." },
      { step: "02", title: "Architecture & Mapping", detail: "Structure pages, content models, and lead-capture pathways." },
      { step: "03", title: "Actionable Blueprint", detail: "Deliver a clear plan ready for immediate design and engineering." },
    ],
    toolsAndCapabilities: ["Digital Positioning", "Conversion Strategy", "Content Architecture", "Technical Roadmapping", "SEO Foundations"],
    scopeExamples: [
      { label: "Pre-Build Discovery Blueprint", description: "Standalone strategy sprint before committing to full design and build." },
    ],
    engagementOptions: [
      { name: "Standalone Discovery", fit: "Clarifying complex scope first", structure: "Focused strategy engagement with a complete written blueprint." },
      { name: "Phase 1 of Full Project", fit: "End-to-end studio engagements", structure: "Built directly into the kickoff of every Ryzena website or product build." },
    ],
    relatedCaseStudies: ["smart-school-os", "agaye", "phychembio-tutors"],
    relatedServices: ["website-design", "website-redesign", "brand-identity-graphic-design"],
    faqs: [
      {
        q: "Can we start with strategy before committing to a full website build?",
        a: "Yes. A focused discovery and architecture phase gives you clarity on scope, priorities, and deliverables before larger production begins.",
      },
    ],
  },
];

export function getServiceBySlug(slug: string): ServiceItem | undefined {
  return SERVICES.find((s) => s.slug === slug);
}
