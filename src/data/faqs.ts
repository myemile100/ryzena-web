export interface FAQItem {
  id: string;
  category: "Studio & Services" | "Process & Timelines" | "Pricing & Scope" | "Technology & Support";
  question: string;
  answer: string;
}

export const FAQS: FAQItem[] = [
  {
    id: "what-does-ryzena-do",
    category: "Studio & Services",
    question: "What does Ryzena do?",
    answer:
      "Ryzena is an independent digital studio specializing in brand identity and graphic design, bespoke website design, custom web development, WordPress engineering, UI/UX design, website redesigns, digital strategy, and interactive creative technology.",
  },
  {
    id: "types-of-businesses",
    category: "Studio & Services",
    question: "What types of businesses and organizations does the studio work with?",
    answer:
      "We partner with ambitious startups, educational agencies and EdTech ventures, community platforms, independent service businesses, and growing organizations that value thoughtful design, technical reliability, and clear conversion journeys.",
  },
  {
    id: "how-project-begins",
    category: "Process & Timelines",
    question: "How does a project begin?",
    answer:
      "Every engagement starts with our Project Enquiry form or an initial discovery conversation. We review your goals, audience, timeline, and current digital assets, then prepare a clear scope proposal outlining deliverables, milestones, and next steps before work begins.",
  },
  {
    id: "what-information-required",
    category: "Process & Timelines",
    question: "What information is helpful before starting?",
    answer:
      "A clear sense of your business goals, target audience, key services or programmes, any existing brand guidelines or website links, and your target timeline. If you do not have everything finalized yet, our discovery phase helps structure your content and priorities.",
  },
  {
    id: "typical-process",
    category: "Process & Timelines",
    question: "What is the typical project process?",
    answer:
      "We move through six structured stages: Discovery & Strategy, Information Architecture & Wireframing, Visual & UI Design, Development & Motion Engineering, Quality Assurance & Accessibility Testing, and Launch & Handover. You review and approve each stage before we advance.",
  },
  {
    id: "how-projects-priced",
    category: "Pricing & Scope",
    question: "How are projects priced?",
    answer:
      "Because every website, brand identity, or platform has different complexity and deliverables, we scope and quote each project transparently based on defined milestones rather than arbitrary packages. After reviewing your brief, we provide a clear written proposal with no hidden fees.",
  },
  {
    id: "how-long-projects-take",
    category: "Pricing & Scope",
    question: "How long do projects typically take?",
    answer:
      "Timelines depend on scope, content readiness, and feedback turnaround. Focused brand or landing-page sprints can move quickly, while full multi-page websites, custom WordPress platforms, or product UI systems typically span several weeks from discovery through QA and launch.",
  },
  {
    id: "work-remotely",
    category: "Studio & Services",
    question: "Does Ryzena work remotely with international clients?",
    answer:
      "Yes. Ryzena operates remotely and collaborates smoothly with clients across regions—including the UK, Africa, Europe, and North America—using clear asynchronous updates, shared preview links, and scheduled calls.",
  },
  {
    id: "ongoing-support",
    category: "Technology & Support",
    question: "Does the studio offer ongoing support after launch?",
    answer:
      "Yes. After launch we provide handover documentation and can continue supporting your site with performance checks, content or feature additions, WordPress maintenance, and technical improvements as your organization grows.",
  },
  {
    id: "revisions",
    category: "Process & Timelines",
    question: "Can clients request revisions during the project?",
    answer:
      "Absolutely. Structured feedback rounds are built into every major milestone—strategy, design, and staging—so we refine details collaboratively and keep the schedule predictable.",
  },
  {
    id: "redesign-existing",
    category: "Studio & Services",
    question: "Can Ryzena redesign an existing website?",
    answer:
      "Yes. We audit your existing site's UX, performance, content structure, and search equity, then redesign and rebuild it cleanly—including URL redirect mapping so you preserve existing search visibility.",
  },
  {
    id: "wordpress",
    category: "Technology & Support",
    question: "Does Ryzena work with WordPress?",
    answer:
      "Yes. We engineer clean, lightweight WordPress websites with custom content structures and intuitive editor workflows—avoiding the bloated themes and plugin sprawl that make typical WordPress sites slow.",
  },
  {
    id: "after-launch",
    category: "Technology & Support",
    question: "What happens after a project launches?",
    answer:
      "We verify live forms, metadata, redirects, mobile responsiveness, and performance in production, deliver your credentials and handover guide, and remain available for post-launch checks or ongoing collaboration.",
  },
];
