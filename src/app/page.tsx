import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { HomeHero } from "@/components/HomeHero";
import { PartnerMarquee } from "@/components/PartnerMarquee";
import { ScrollThemeBand } from "@/components/ScrollThemeBand";
import { FluidDropSection } from "@/components/FluidDropSection";
import { InteractiveServicesStage } from "@/components/InteractiveServicesStage";
import { CinematicScrollChapter } from "@/components/CinematicScrollChapter";
import { Reveal } from "@/components/Reveal";
import { FAQAccordion } from "@/components/FAQAccordion";
import { ConversionBanner } from "@/components/ConversionBanner";
import { PROJECTS } from "@/data/projects";
import { SERVICES } from "@/data/services";
import { INSIGHTS } from "@/data/insights";
import { FAQS } from "@/data/faqs";

const PRINCIPLES = [
  {
    index: "01",
    title: "Plan before we build",
    detail: "We listen to your goals first and map out a clear, simple plan before design begins.",
  },
  {
    index: "02",
    title: "Made just for you",
    detail: "No cookie-cutter templates. Every layout and brand detail is shaped around your business.",
  },
  {
    index: "03",
    title: "Fast, safe & easy to update",
    detail: "We handle the complicated tech behind the scenes so your site loads quickly and works on every phone.",
  },
  {
    index: "04",
    title: "No confusing tech talk",
    detail: "Clear updates in plain English, honest timelines, and full walkthroughs when we hand over.",
  },
];

const PROCESS_STEPS = [
  { step: "01", title: "Chat & Plan", detail: "Tell us your idea and goals—we'll help shape it into a clear roadmap." },
  { step: "02", title: "Page Outline", detail: "We map out every page and button so visitors always know where to click." },
  { step: "03", title: "Visual Design", detail: "You preview how your site will look on phones and laptops before we build it." },
  { step: "04", title: "Building It", detail: "We handle all the coding, forms, and setup so everything runs smoothly." },
  { step: "05", title: "Testing", detail: "We check every link, button, and mobile screen to make sure nothing breaks." },
  { step: "06", title: "Launch & Support", detail: "We take your site live, show you how to use it, and stay around if you need help." },
];

export default function HomePage() {
  return (
    <>
      {/* 1. Interactive Magnetic Hero */}
      <HomeHero />

      {/* 2. Minimal Clipping Stack Marquee */}
      <PartnerMarquee />

      {/* 3. Studio Statement */}
      <section className="bg-obsidian py-28 sm:py-36">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <div className="grid gap-10 lg:grid-cols-12">
            <Reveal className="lg:col-span-4">
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-cobalt">
                01 / Studio
              </p>
            </Reveal>

            <Reveal delay={70} className="space-y-8 lg:col-span-8">
              <h2 className="font-display text-3xl font-medium leading-[1.15] tracking-[-0.04em] text-alabaster sm:text-5xl">
                Building online shouldn&apos;t feel overwhelming.{" "}
                <span className="text-[#747985]">
                  We take care of your branding, website, and tech—so you can focus on running your
                  business.
                </span>
              </h2>
              <p className="max-w-2xl text-base leading-[1.8] text-stone">
                Whether you run a school, a tutoring agency, a local business, or a brand-new idea,
                we explain everything in plain English and build something your customers love using.
              </p>
              <div className="flex flex-wrap items-center gap-8 pt-2">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.15em] text-alabaster transition-colors hover:text-cobalt"
                >
                  About Us
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href="/services"
                  className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.15em] text-stone transition-colors hover:text-alabaster"
                >
                  How We Help
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 4. Selected Work — Minimal Bone-White Scroll Chapter */}
      <ScrollThemeBand variant="warm-light" id="selected-work">
        <section className="py-28 sm:py-36">
          <div className="mx-auto max-w-7xl px-6 sm:px-10">
            <div className="flex flex-col justify-between gap-6 border-b border-obsidian/10 pb-10 sm:flex-row sm:items-end">
              <Reveal>
                <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#3c5a00]">
                  02 / Our Work
                </p>
                <h2 className="mt-4 font-display text-4xl font-semibold leading-[1.02] tracking-[-0.055em] text-obsidian sm:text-6xl">
                  Projects <span className="text-[#6c707c]">we&apos;ve built.</span>
                </h2>
              </Reveal>
              <Link
                href="/works"
                className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.15em] text-obsidian transition-colors hover:text-[#3c5a00]"
              >
                All Works ({PROJECTS.length})
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-16 grid gap-x-10 gap-y-20 md:grid-cols-2">
              {PROJECTS.map((project, idx) => (
                <Reveal key={project.slug} delay={idx * 50}>
                  <article className="group">
                    <Link
                      href={`/works/${project.slug}`}
                      className="block overflow-hidden rounded-xl bg-obsidian"
                    >
                      <div className="aspect-[16/10] w-full overflow-hidden">
                        <img
                          src={project.heroImage}
                          alt={project.heroImageAlt}
                          loading={idx < 2 ? "eager" : "lazy"}
                          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                        />
                      </div>
                    </Link>

                    <div className="mt-6 flex items-baseline justify-between gap-4">
                      <h3 className="font-display text-2xl font-semibold tracking-[-0.035em] text-obsidian">
                        <Link
                          href={`/works/${project.slug}`}
                          className="transition-colors hover:text-[#3c5a00]"
                        >
                          {project.title}
                        </Link>
                      </h3>
                      <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-obsidian/55">
                        {project.category}
                      </span>
                    </div>

                    <p className="mt-2.5 text-sm leading-relaxed text-obsidian/70">
                      {project.tagline}
                    </p>

                    <div className="mt-4 flex items-center gap-5">
                      <Link
                        href={`/works/${project.slug}`}
                        className="inline-flex items-center gap-1 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-obsidian transition-colors hover:text-[#3c5a00]"
                      >
                        Case Study
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-obsidian/50 hover:text-obsidian transition-colors"
                        >
                          {project.liveUrlLabel}
                        </a>
                      )}
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      </ScrollThemeBand>

      {/* 5. Services — Soft Frosted Light Glassmorphism Water-Drop Section */}
      <FluidDropSection id="services" tone="glass">
        <section className="py-28 sm:py-36">
          <div className="mx-auto max-w-7xl px-6 sm:px-10">
            <div className="flex flex-col justify-between gap-6 pb-14 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-[#3c5a00]">
                  03 / What We Do
                </p>
                <h2 className="mt-4 font-display text-4xl font-semibold leading-[1.02] tracking-[-0.055em] text-obsidian sm:text-5xl">
                  How we can <span className="text-obsidian/45">help you.</span>
                </h2>
              </div>
              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.15em] text-obsidian transition-colors hover:text-[#3c5a00]"
              >
                All Services
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <InteractiveServicesStage services={SERVICES} theme="lime" />
          </div>
        </section>
      </FluidDropSection>

      {/* 5.5. Pinned Cinematic Scroll Chapter (Aperture → Horizontal Filmstrip → Focus-Pull Manifesto) */}
      <CinematicScrollChapter />

      {/* 6. Principles & Process — Pure Hairline Typography */}
      <section className="border-t border-alabaster/[0.08] bg-obsidian py-28 sm:py-36">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          {/* Principles */}
          <div className="grid gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-4">
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-cobalt">
                04 / Why Ryzena
              </p>
              <h2 className="mt-4 font-display text-3xl font-semibold leading-[1.08] tracking-[-0.045em] text-alabaster sm:text-4xl">
                Friendly process. <span className="text-[#747985]">Zero headaches.</span>
              </h2>
            </Reveal>

            <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:col-span-8">
              {PRINCIPLES.map((item) => (
                <div key={item.index} className="border-t border-alabaster/[0.08] pt-5">
                  <span className="font-mono-tech text-[10px] text-cobalt">{item.index}</span>
                  <h3 className="mt-3 font-display text-lg font-semibold tracking-tight text-alabaster">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 6-Step Process Index */}
          <div className="mt-28 grid gap-12 border-t border-alabaster/[0.08] pt-24 lg:grid-cols-12">
            <Reveal className="lg:col-span-4">
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-cobalt">
                05 / How It Works
              </p>
              <h2 className="mt-4 font-display text-3xl font-semibold leading-[1.08] tracking-[-0.045em] text-alabaster sm:text-4xl">
                From your idea <span className="text-[#747985]">to launch day.</span>
              </h2>
            </Reveal>

            <div className="divide-y divide-alabaster/[0.08] border-y border-alabaster/[0.08] lg:col-span-8">
              {PROCESS_STEPS.map((s) => (
                <div key={s.step} className="grid gap-2 py-5 sm:grid-cols-12 sm:items-baseline">
                  <span className="font-mono-tech text-[11px] text-muted sm:col-span-2">
                    {s.step}
                  </span>
                  <h3 className="font-display text-lg font-medium text-alabaster sm:col-span-4">
                    {s.title}
                  </h3>
                  <p className="text-sm text-stone sm:col-span-6">{s.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. Insights — White Water-Drop Fluid Fill Editorial Section */}
      <FluidDropSection tone="white" id="insights">
        <section className="py-28 sm:py-36">
          <div className="mx-auto max-w-7xl px-6 sm:px-10">
            <div className="flex flex-col justify-between gap-6 border-b border-obsidian/10 pb-12 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#3c5a00]">
                  06 / Helpful Guides
                </p>
                <h2 className="mt-4 font-display text-3xl font-semibold tracking-[-0.045em] text-obsidian sm:text-4xl">
                  Plain-English guides <span className="text-[#6c707c]">&amp; tips.</span>
                </h2>
              </div>
              <Link
                href="/insights"
                className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.15em] text-obsidian transition-colors hover:text-[#3c5a00]"
              >
                All Articles
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-14 grid gap-10 md:grid-cols-3">
              {INSIGHTS.slice(0, 3).map((article) => (
                <article key={article.slug} className="group flex flex-col">
                  <Link
                    href={`/insights/${article.slug}`}
                    className="block aspect-[16/10] overflow-hidden rounded-lg bg-obsidian"
                  >
                    <img
                      src={article.coverImage}
                      alt={article.coverAlt}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </Link>
                  <div className="mt-5 flex items-center gap-2.5 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-obsidian/55">
                    <span className="font-medium text-[#3c5a00]">{article.category}</span>
                    <span>·</span>
                    <span>{article.readingTime}</span>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-semibold leading-snug tracking-tight text-obsidian transition-colors group-hover:text-[#3c5a00]">
                    <Link href={`/insights/${article.slug}`}>{article.title}</Link>
                  </h3>
                </article>
              ))}
            </div>
          </div>
        </section>
      </FluidDropSection>

      {/* 8. FAQ */}
      <section className="border-t border-alabaster/[0.08] bg-obsidian py-28 sm:py-36">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <div className="grid gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-4">
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-cobalt">
                07 / FAQ
              </p>
              <h2 className="mt-4 font-display text-3xl font-semibold tracking-[-0.045em] text-alabaster sm:text-4xl">
                Common <span className="text-[#747985]">questions.</span>
              </h2>
              <Link
                href="/faq"
                className="mt-6 inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.15em] text-stone transition-colors hover:text-cobalt"
              >
                All FAQs
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Reveal>

            <div className="lg:col-span-8">
              <FAQAccordion items={FAQS.slice(0, 6)} theme="dark" />
            </div>
          </div>
        </div>
      </section>

      {/* 9. Minimal Conversion Finale */}
      <ConversionBanner />
    </>
  );
}
