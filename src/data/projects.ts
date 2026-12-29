export interface CaseStudy {
  slug: string;
  index: string;
  title: string;
  category: "EdTech Product" | "Community Platform" | "Educational Agency" | "Academic Platform";
  tagline: string;
  summary: string;
  heroImage: string;
  heroImageAlt: string;
  accentColor: string;
  liveUrl?: string;
  liveUrlLabel?: string;
  context: string;
  clientType: string;
  servicesInvolved: { label: string; slug: string }[];
  challenge: string;
  objectives: string[];
  strategy: string;
  creativeDirection: string;
  uxDesignApproach: string;
  developmentApproach: string;
  keyFeatures: { title: string; detail: string }[];
  responsiveHighlights: { viewport: string; focus: string }[];
  technicalHighlights: string[];
  outcomeAndStatus: string;
  lessonsAndInsights: string[];
  relatedSlugs: string[];
}

export const PROJECTS: CaseStudy[] = [
  {
    slug: "smart-school-os",
    index: "01",
    title: "Smart School OS",
    category: "EdTech Product",
    tagline: "A unified digital operating system concept designed to modernize everyday school administration and academic coordination.",
    summary:
      "An educational technology platform concept structured around multi-role school workflows—bringing student records, attendance, academic schedules, and institutional communication into a calm, coherent interface.",
    heroImage: "/images/work-smart-school-os.jpg",
    heroImageAlt: "Smart School OS dark editorial dashboard interface presentation",
    accentColor: "#4F6BFF",
    context:
      "Schools frequently rely on fragmented spreadsheets, paper registers, and disconnected messaging channels to manage daily operations. Smart School OS was conceived as an integrated educational technology platform designed to unify academic administration, teacher tools, and institutional visibility under one disciplined interface.",
    clientType: "Educational Technology Product Concept",
    servicesInvolved: [
      { label: "UI/UX Design", slug: "ui-ux-design" },
      { label: "Website Development", slug: "website-development" },
      { label: "Brand Identity", slug: "brand-identity-graphic-design" },
      { label: "Digital Strategy", slug: "digital-strategy" },
    ],
    challenge:
      "School software often feels cluttered, visually dated, and intimidating for busy administrators and teachers. The challenge was to structure dense institutional workflows—student profiles, attendance tracking, timetables, and term reporting—into an approachable, role-aware product experience.",
    objectives: [
      "Establish a clear, modular platform architecture spanning administrators, educators, and families",
      "Reduce visual noise in data-heavy academic views through disciplined typography and layout hierarchy",
      "Design reusable UI patterns capable of scaling across desktop administration and quick mobile check-ins",
      "Present the product with the visual clarity expected of modern SaaS tools",
    ],
    strategy:
      "We approached Smart School OS from daily school rhythms rather than abstract feature lists—grouping core workflows around morning attendance, class schedules, student progress snapshots, and institutional notices so every role sees what matters immediately.",
    creativeDirection:
      "Architectural minimalism with high-contrast legibility. Crisp geometric typography, calm dark-slate and alabaster surface pairings, and restrained cobalt status indicators ensure dense tables and calendars remain scannable throughout a full school day.",
    uxDesignApproach:
      "Role-based navigation keeps the sidebar lean while contextual action bars surface common tasks—such as marking attendance or reviewing term milestones—without forcing users through nested modal dialogs.",
    developmentApproach:
      "Component-driven frontend architecture with tokenized spacing, semantic tables, responsive layout grids, and clear separation between presentation primitives and institutional data models.",
    keyFeatures: [
      {
        title: "Role-Aware Workspace",
        detail: "Tailored navigation and dashboards for school leadership, teachers, and administrative staff.",
      },
      {
        title: "Structured Academic Records",
        detail: "Clean student profiles organizing enrolment details, class placement, attendance history, and assessments.",
      },
      {
        title: "Timetable & Term Planning",
        detail: "Scannable weekly schedules and term calendars designed to reduce scheduling conflicts.",
      },
      {
        title: "Communication & Notices",
        detail: "Centralized announcement structure so important school updates are easy to publish and find.",
      },
    ],
    responsiveHighlights: [
      { viewport: "Desktop Administration", focus: "Multi-column overview combining attendance status, schedule grids, and quick filters." },
      { viewport: "Tablet Classroom View", focus: "Touch-friendly attendance lists and class rosters optimized for corridor and classroom use." },
      { viewport: "Mobile Companion", focus: "Prioritized daily schedule, urgent notices, and streamlined search for on-the-go staff." },
    ],
    technicalHighlights: [
      "Modular component architecture built for multi-role permissions",
      "Accessible keyboard navigation and high-contrast status indicators",
      "Scalable design tokens supporting both light and dark workspace modes",
      "Clean information hierarchy designed for low-bandwidth school environments",
    ],
    outcomeAndStatus:
      "Developed as a flagship EdTech product architecture and interface showcase demonstrating Ryzena's capability in product strategy, SaaS UX/UI systems, and scalable web engineering. (No fabricated adoption metrics are claimed.)",
    lessonsAndInsights: [
      "In school software, reducing friction on repetitive daily tasks like attendance matters far more than adding decorative charts.",
      "Designing clear empty states and simple onboarding checklists is essential for teams transitioning away from paper workflows.",
    ],
    relatedSlugs: ["phychembio-tutors", "agaye"],
  },
  {
    slug: "agaye",
    index: "02",
    title: "Agaye",
    category: "Community Platform",
    tagline: "A credible community blog and local information hub connecting residents with trusted updates and local businesses.",
    summary:
      "An editorial community platform built to help readers access reliable local information while providing local businesses with structured advertising and directory listing opportunities.",
    heroImage: "/images/work-agaye.jpg",
    heroImageAlt: "Agaye community news and local business directory platform mockup",
    accentColor: "#D8F768",
    context:
      "Local communities often struggle with fragmented social-media rumours and hard-to-verify announcements, while small neighbourhood businesses lack an affordable, organized place to be discovered online. Agaye was built to serve both needs in one trustworthy digital home.",
    clientType: "Community Media & Local Business Platform",
    servicesInvolved: [
      { label: "Website Design", slug: "website-design" },
      { label: "WordPress Development", slug: "wordpress-development" },
      { label: "Digital Strategy", slug: "digital-strategy" },
    ],
    challenge:
      "Balancing editorial credibility with local commercial visibility is delicate: if advertisements overwhelm articles, readers lose trust; if business listings are hidden, advertisers see no value. Agaye needed an editorial layout that elevates journalism while presenting local businesses cleanly.",
    objectives: [
      "Create a clear, trustworthy editorial reading experience across news, guides, and community stories",
      "Design structured business listing and advertising placements that feel native and non-intrusive",
      "Make content publishing fast and repeatable for community editors",
      "Optimize mobile reading speed for everyday local audiences",
    ],
    strategy:
      "We organized the platform into two mutually reinforcing pillars: disciplined editorial publishing (categorized stories, featured briefs, and local announcements) and a structured local business directory with clear placement tiers that complement rather than interrupt the reader.",
    creativeDirection:
      "Warm, modern editorial sensibility inspired by independent print magazines—generous margins, readable serif-and-sans pairings, clear category labels, and distinct visual framing that separates editorial reporting from sponsored listings.",
    uxDesignApproach:
      "Readers can scan top community updates at a glance, filter stories by topic, and browse local businesses by category without fighting pop-ups or cluttered sidebars.",
    developmentApproach:
      "Structured content architecture supporting editorial posts, category archives, business directory entries, and cleanly designated ad slots—engineered for fast mobile rendering and straightforward day-to-day publishing.",
    keyFeatures: [
      {
        title: "Editorial Publishing System",
        detail: "Categorized community news, guides, and feature stories with clean typography and reading hierarchy.",
      },
      {
        title: "Local Business Directory",
        detail: "Organized listings enabling local merchants and service providers to present contact details and offerings clearly.",
      },
      {
        title: "Native Advertising Placements",
        detail: "Clearly labelled promotional spaces designed to support local business visibility without eroding reader trust.",
      },
      {
        title: "Mobile-First Reading Flow",
        detail: "Lightweight layouts and clear navigation built for readers accessing community updates primarily on phones.",
      },
    ],
    responsiveHighlights: [
      { viewport: "Desktop Editorial", focus: "Magazine-inspired multi-column front page pairing lead stories with structured local directory highlights." },
      { viewport: "Mobile Reader", focus: "Single-column reading stream with thumb-friendly category navigation and clean card spacing." },
    ],
    technicalHighlights: [
      "Clear content taxonomy separating editorial stories from business listings",
      "SEO-friendly article structure, semantic headings, and clean archive URLs",
      "Fast-loading image treatments tuned for mobile data connections",
      "Straightforward publishing workflow for ongoing editorial updates",
    ],
    outcomeAndStatus:
      "Delivered as a cohesive community information and local business platform architecture uniting credible editorial presentation with structured commercial listing opportunities.",
    lessonsAndInsights: [
      "Visual separation between editorial content and business promotions strengthens trust in both.",
      "Designing for mobile readability first is critical for local community platforms.",
    ],
    relatedSlugs: ["vintage-man-house", "smart-school-os"],
  },
  {
    slug: "vintage-man-house",
    index: "03",
    title: "Vintage Man House",
    category: "Educational Agency",
    tagline: "Digital home for an educational services agency delivering chess, Scrabble, and inter-school intellectual competitions.",
    summary:
      "A clear, authoritative web presence for Vintage Man House—presenting school enrichment programmes in chess, Scrabble, and youth competitions for schools, parents, and partners.",
    heroImage: "/images/work-vintage-man-house.svg",
    heroImageAlt: "Vintage Man House chess and educational competitions website showcase",
    accentColor: "#E5A952",
    liveUrl: "https://vintagemanhouse.com.ng",
    liveUrlLabel: "vintagemanhouse.com.ng",
    context:
      "Vintage Man House is an educational services agency dedicated to nurturing analytical thinking and healthy intellectual competition among students through structured programmes including chess, Scrabble, and school competitions.",
    clientType: "Educational Services Agency",
    servicesInvolved: [
      { label: "Website Design", slug: "website-design" },
      { label: "Website Development", slug: "website-development" },
      { label: "Brand Identity", slug: "brand-identity-graphic-design" },
    ],
    challenge:
      "Educational enrichment agencies speak to multiple audiences at once—school administrators evaluating programme credibility, parents seeking constructive youth activities, and sponsors or partners interested in competitions. The website needed to communicate seriousness, warmth, and structured organization.",
    objectives: [
      "Clearly articulate Vintage Man House's core educational programmes (chess, Scrabble, and school competitions)",
      "Establish institutional credibility for school leaders and parents evaluating partnership",
      "Provide straightforward pathways for schools and participants to enquire or register interest",
      "Ensure reliable performance and clear readability across desktop and mobile devices",
    ],
    strategy:
      "We structured the site around clarity of mission and programme visibility: leading with what Vintage Man House does, highlighting the developmental value of mind sports in schools, and making programme enquiries immediately accessible.",
    creativeDirection:
      "Dignified, timeless educational aesthetic—balancing classic intellectual character (nodding subtly to chess and word-game heritage) with crisp modern layout discipline and generous spacing.",
    uxDesignApproach:
      "Clear programme sections, scannable descriptions for school decision-makers, and prominent enquiry paths reduce friction for headteachers, coordinators, and parents.",
    developmentApproach:
      "Clean, responsive web implementation structured for easy programme updates, clear metadata, and dependable cross-device usability.",
    keyFeatures: [
      {
        title: "Programme Showcase",
        detail: "Dedicated presentation of chess coaching, Scrabble initiatives, and inter-school competition formats.",
      },
      {
        title: "School & Parent Clarity",
        detail: "Messaging structured to answer practical questions from school administrators and families.",
      },
      {
        title: "Direct Enquiry & Registration Pathways",
        detail: "Clear calls to action guiding schools and prospective participants to get in touch.",
      },
      {
        title: "Responsive Editorial Presentation",
        detail: "Clean reading hierarchy across mobile phones, tablets, and desktop screens.",
      },
    ],
    responsiveHighlights: [
      { viewport: "Desktop", focus: "Balanced editorial framing showcasing programmes, institutional purpose, and direct contact pathways." },
      { viewport: "Mobile", focus: "Streamlined programme overview and tap-ready enquiry controls for busy parents and educators." },
    ],
    technicalHighlights: [
      "Semantic HTML structure with clear heading hierarchy for programme discoverability",
      "Lightweight responsive layout optimized for reliable loading",
      "Accessible navigation and high-contrast typography",
    ],
    outcomeAndStatus:
      "Live educational agency web presence at vintagemanhouse.com.ng, presenting the organization's chess, Scrabble, and school competition programmes with clarity and professionalism.",
    lessonsAndInsights: [
      "School administrators prioritize trustworthiness and clear programme structure over flashy visual gimmicks.",
      "Speaking clearly to both institutional decision-makers and parents requires disciplined section pacing.",
    ],
    relatedSlugs: ["phychembio-tutors", "agaye"],
  },
  {
    slug: "phychembio-tutors",
    index: "04",
    title: "Phychembio Tutors",
    category: "Academic Platform",
    tagline: "A UK-based educational agency platform connecting students with subject tutors and structured exam preparation.",
    summary:
      "An academic tutoring agency website designed for UK students and families to explore subjects—including Physics, Chemistry, and Biology—find qualified tutors, prepare for examinations, and apply online.",
    heroImage: "/images/work-phychembio.svg",
    heroImageAlt: "Phychembio Tutors UK educational tutoring website presentation",
    accentColor: "#5EB8FF",
    liveUrl: "https://phychembiotutors.com",
    liveUrlLabel: "phychembiotutors.com",
    context:
      "Phychembio Tutors is a UK-based educational agency helping students find tutors across subjects—with deep focus in core sciences (Physics, Chemistry, and Biology)—and prepare systematically for secondary and exam milestones.",
    clientType: "UK-Based Educational Tutoring Agency",
    servicesInvolved: [
      { label: "Website Design", slug: "website-design" },
      { label: "Website Development", slug: "website-development" },
      { label: "UI/UX Design", slug: "ui-ux-design" },
      { label: "Digital Strategy", slug: "digital-strategy" },
    ],
    challenge:
      "Parents and students looking for academic tutoring often feel anxious about exam timelines and tutor suitability. The website needed to feel calm, trustworthy, and immediately actionable—supporting both families seeking tutors and educators applying to join.",
    objectives: [
      "Present subject offerings and examination preparation pathways with academic clarity",
      "Create smooth, low-friction journeys for finding a tutor and submitting applications",
      "Communicate UK academic credibility and structured support for parents and students",
      "Deliver a responsive, accessible experience across phones, tablets, and desktops",
    ],
    strategy:
      "We designed the user journey around intent: visitors immediately see how tutoring works, which subjects and exam preparations are covered, and how to take the next step—whether requesting a tutor or submitting an application.",
    creativeDirection:
      "Clean, assured academic clarity—combining crisp alabaster and deep navy-slate tones, legible modern typography, and structured cards that make subject discovery effortless.",
    uxDesignApproach:
      "Clear subject organization, step-by-step explanation of how matching works, and streamlined application forms eliminate ambiguity for both parents and prospective tutors.",
    developmentApproach:
      "Responsive, conversion-oriented web implementation with accessible form controls, structured semantic pages, and clean SEO foundations tailored to academic subject queries.",
    keyFeatures: [
      {
        title: "Subject & Exam Discovery",
        detail: "Clear presentation of Physics, Chemistry, Biology, and broader academic tutoring support.",
      },
      {
        title: "Guided Application Flows",
        detail: "Structured intake pathways enabling students, families, and tutors to apply cleanly.",
      },
      {
        title: "Parent & Student Reassurance",
        detail: "Transparent explanation of the tutoring process and exam-preparation structure.",
      },
      {
        title: "Cross-Device Accessibility",
        detail: "Readable layouts and easy-to-complete forms on both mobile and desktop devices.",
      },
    ],
    responsiveHighlights: [
      { viewport: "Desktop", focus: "Clear academic overview pairing subject pathways with direct tutor request and application actions." },
      { viewport: "Mobile", focus: "Fast access to subject details and clean, step-friendly application inputs." },
    ],
    technicalHighlights: [
      "Structured page hierarchy aligned to subject and exam preparation queries",
      "Accessible form inputs with clear labels and validation states",
      "Responsive grid system tested across common UK mobile and desktop viewports",
    ],
    outcomeAndStatus:
      "Live UK educational agency website at phychembiotutors.com, enabling prospective students, families, and tutors to explore subjects, prepare for exams, and submit applications.",
    lessonsAndInsights: [
      "In academic services, clarity around how the first session or application works dramatically lowers hesitation.",
      "Separating student/parent pathways from tutor application pathways keeps navigation uncluttered.",
    ],
    relatedSlugs: ["smart-school-os", "vintage-man-house"],
  },
];

export function getProjectBySlug(slug: string): CaseStudy | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}
