import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import { SERVICES, getServiceBySlug } from "@/data/services";
import { PROJECTS } from "@/data/projects";
import { MagneticButton } from "@/components/MagneticButton";
import { FAQAccordion } from "@/components/FAQAccordion";
import { ConversionBanner } from "@/components/ConversionBanner";

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) return {};

  return {
    title: service.title,
    description: service.summary,
    alternates: { canonical: `/services/${service.slug}` },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) notFound();

  const relatedProjects = PROJECTS.filter((p) => service.relatedCaseStudies.includes(p.slug));
  const relatedServices = SERVICES.filter((s) => service.relatedServices.includes(s.slug));

  return (
    <>
      {/* Service Hero */}
      <section className="relative bg-obsidian bg-architectural-grid pt-36 pb-20 sm:pt-44 sm:pb-24">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-[0.16em] text-stone transition-colors hover:text-alabaster"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            All Services
          </Link>

          <div className="mt-8 flex flex-wrap items-center gap-3 font-mono-tech text-xs uppercase tracking-[0.18em] text-cobalt-bright">
            <span>{service.index}</span>
            <span>/</span>
            <span>{service.category}</span>
          </div>

          <h1 className="mt-4 max-w-4xl font-display text-4xl font-bold leading-[1.05] tracking-tight text-alabaster sm:text-6xl">
            {service.title}
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-alabaster/80">
            {service.tagline}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <MagneticButton
              href={`/contact?service=${service.slug}`}
              variant="primary"
              track={{ name: "service_interest_click", label: service.slug }}
            >
              Enquire About {service.shortTitle}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </MagneticButton>
            <MagneticButton href="/works" variant="secondary">
              See Related Work
            </MagneticButton>
          </div>
        </div>
      </section>

      {/* Overview, Who It Is For & Problems Solved */}
      <section className="border-t border-alabaster/10 bg-ink py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono-tech text-xs uppercase tracking-[0.18em] text-cobalt-bright">
                Overview
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-alabaster">
                Built around real organizational goals.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-stone">
                {service.overview}
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
              <div className="rounded-2xl border border-alabaster/10 bg-surface/70 p-7">
                <h3 className="font-mono-tech text-xs uppercase tracking-[0.16em] text-cobalt-bright">
                  Who This Is For
                </h3>
                <ul className="mt-4 space-y-3 text-sm leading-relaxed text-alabaster/85">
                  {service.whoItIsFor.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-cobalt-bright" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-alabaster/10 bg-surface/70 p-7">
                <h3 className="font-mono-tech text-xs uppercase tracking-[0.16em] text-cobalt-bright">
                  Problems We Solve
                </h3>
                <ul className="mt-4 space-y-3 text-sm leading-relaxed text-alabaster/85">
                  {service.problemsSolved.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-cobalt-bright" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Deliverables & Benefits */}
      <section className="border-t border-alabaster/10 bg-obsidian py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="font-mono-tech text-xs uppercase tracking-[0.18em] text-cobalt-bright">
                What You Receive
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold text-alabaster">
                Concrete deliverables.
              </h2>
              <ul className="mt-6 space-y-3.5">
                {service.deliverables.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 rounded-xl border border-alabaster/10 bg-surface/60 px-5 py-4 text-sm text-alabaster/90"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-cobalt-bright" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-8 lg:col-span-6">
              <div>
                <p className="font-mono-tech text-xs uppercase tracking-[0.18em] text-cobalt-bright">
                  Key Benefits
                </p>
                <h2 className="mt-3 font-display text-3xl font-bold text-alabaster">
                  Why it pays off.
                </h2>
                <ul className="mt-6 space-y-3 text-sm leading-relaxed text-stone sm:text-base">
                  {service.benefits.map((b) => (
                    <li key={b} className="border-l-2 border-cobalt/50 pl-4 text-alabaster/85">
                      {b}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="font-mono-tech text-xs uppercase tracking-[0.18em] text-stone">
                  Tools &amp; Capabilities
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {service.toolsAndCapabilities.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-full border border-alabaster/15 bg-surface px-3.5 py-1.5 font-mono-tech text-xs text-alabaster/85"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Process & Engagement Options */}
      <section className="border-t border-alabaster/10 bg-ink py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <p className="font-mono-tech text-xs uppercase tracking-[0.18em] text-cobalt-bright">
            Workflow
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold text-alabaster">
            How we deliver {service.shortTitle}.
          </h2>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {service.process.map((stage) => (
              <div key={stage.step} className="rounded-2xl border border-alabaster/10 bg-surface/70 p-6">
                <span className="font-mono-tech text-xs text-cobalt-bright">{stage.step}</span>
                <h3 className="mt-3 font-display text-xl font-semibold text-alabaster">
                  {stage.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone">{stage.detail}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-2">
            {service.scopeExamples.map((ex) => (
              <div key={ex.label} className="rounded-2xl border border-alabaster/10 bg-obsidian/70 p-6">
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-cobalt-bright">
                  Scope Example
                </span>
                <h3 className="mt-2 font-display text-xl font-semibold text-alabaster">{ex.label}</h3>
                <p className="mt-2 text-sm text-stone">{ex.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Related Case Studies */}
      {relatedProjects.length > 0 && (
        <section className="bg-alabaster py-20 text-obsidian sm:py-24">
          <div className="mx-auto max-w-7xl px-6 sm:px-8">
            <p className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#3c5a00]">
              Related Work
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold text-obsidian">
              Projects featuring {service.shortTitle}.
            </h2>
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {relatedProjects.map((proj) => (
                <Link
                  key={proj.slug}
                  href={`/works/${proj.slug}`}
                  className="group overflow-hidden rounded-2xl border border-obsidian/12 bg-white transition-shadow hover:shadow-xl"
                >
                  <div className="aspect-[16/9] overflow-hidden bg-obsidian">
                    <img
                      src={proj.heroImage}
                      alt={proj.heroImageAlt}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6">
                    <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#3c5a00]">
                      {proj.category}
                    </span>
                    <h3 className="mt-2 font-display text-2xl font-bold text-obsidian group-hover:text-[#3c5a00] transition-colors">
                      {proj.title}
                    </h3>
                    <p className="mt-2 text-sm text-obsidian/70">{proj.tagline}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Service FAQs & Related Services */}
      <section className="border-t border-alabaster/10 bg-obsidian py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          {service.faqs.length > 0 && (
            <div className="mb-16 max-w-3xl">
              <p className="font-mono-tech text-xs uppercase tracking-[0.18em] text-cobalt-bright">
                Questions
              </p>
              <h2 className="mt-3 mb-8 font-display text-3xl font-bold text-alabaster">
                Frequently asked about {service.shortTitle}.
              </h2>
              <FAQAccordion
                items={service.faqs.map((f, i) => ({
                  id: `${service.slug}-faq-${i}`,
                  question: f.q,
                  answer: f.a,
                }))}
              />
            </div>
          )}

          {relatedServices.length > 0 && (
            <div>
              <p className="font-mono-tech text-xs uppercase tracking-[0.18em] text-stone">
                Complementary Services
              </p>
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                {relatedServices.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={`/services/${rel.slug}`}
                    className="group rounded-2xl border border-alabaster/10 bg-surface/60 p-5 transition-colors hover:border-cobalt-bright"
                  >
                    <span className="font-mono-tech text-xs text-cobalt-bright">{rel.index}</span>
                    <h3 className="mt-2 font-display text-lg font-semibold text-alabaster group-hover:text-cobalt-bright">
                      {rel.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-stone">{rel.tagline}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <ConversionBanner
        eyebrow={`Start a ${service.shortTitle} Project`}
        title={`Ready to scope your ${service.shortTitle.toLowerCase()} engagement?`}
        primaryHref={`/contact?service=${service.slug}`}
      />
    </>
  );
}
