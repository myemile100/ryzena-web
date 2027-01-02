"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";
import { SERVICES } from "@/data/services";
import { trackEvent } from "@/lib/analytics";

const PROJECT_TYPES = [
  "Business Website",
  "Online Store (E-commerce)",
  "School / Education Platform",
  "Website Redesign",
  "Logo & Brand Identity",
  "Custom Web App / Portal",
  "Landing Page / Campaign Site",
  "Not Sure Yet — Help Me Decide",
];

const ENQUIRY_SERVICE_OPTIONS = [
  { id: "business-website", label: "Business Website" },
  { id: "online-store", label: "Online Store (E-commerce)" },
  { id: "logo-branding", label: "Logo & Branding" },
  { id: "website-redesign", label: "Website Redesign" },
  { id: "landing-page", label: "Landing Page" },
  { id: "school-booking-portal", label: "School / Booking Portal" },
  { id: "custom-web-app", label: "Web App / Custom Features" },
  { id: "wordpress-website", label: "WordPress Website" },
  { id: "seo-speed", label: "SEO & Speed Setup" },
  { id: "not-sure", label: "Not Sure Yet" },
];

const SERVICE_SLUG_MAP: Record<string, string> = {
  "brand-identity-graphic-design": "Logo & Branding",
  "website-design": "Business Website",
  "website-development": "Web App / Custom Features",
  "wordpress-development": "WordPress Website",
  "ui-ux-design": "Business Website",
  "website-redesign": "Website Redesign",
  "creative-web-technology": "Web App / Custom Features",
  "digital-strategy": "SEO & Speed Setup",
};

const BUDGET_RANGES = [
  "To be discussed after scope review",
  "Starter / Focused Sprint",
  "Standard Multi-Page Website",
  "Comprehensive Brand + Platform Build",
  "Enterprise / Custom Application",
];

const TIMELINES = [
  "As soon as possible",
  "Within 4–6 weeks",
  "Within 2–3 months",
  "Flexible / Exploring options",
];

const REFERRAL_SOURCES = [
  "Search Engine (Google / Bing)",
  "Saw a Ryzena Case Study",
  "Client Referral",
  "Social Media",
  "Direct / Other",
];

export function ProjectEnquiryForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    company: "",
    website: "",
    projectType: "Business Website",
    services: [] as string[],
    description: "",
    targetAudience: "",
    goals: "",
    budgetRange: BUDGET_RANGES[0],
    timeline: TIMELINES[1],
    additionalRequirements: "",
    referralSource: REFERRAL_SOURCES[0],
    website_hp: "",
  });

  // Pre-select service or project context from URL query params
  useEffect(() => {
    const serviceParam = searchParams.get("service");
    const projectParam = searchParams.get("project");
    if (serviceParam) {
      const mappedLabel =
        SERVICE_SLUG_MAP[serviceParam] ||
        SERVICES.find((s) => s.slug === serviceParam)?.shortTitle;
      if (mappedLabel) {
        setForm((prev) =>
          prev.services.includes(mappedLabel)
            ? prev
            : { ...prev, services: [...prev.services, mappedLabel] }
        );
      }
    }
    if (projectParam) {
      setForm((prev) => ({
        ...prev,
        additionalRequirements: prev.additionalRequirements
          ? prev.additionalRequirements
          : `Inspired by Ryzena case study: ${projectParam}`,
      }));
    }
  }, [searchParams]);

  const toggleService = (title: string) => {
    setForm((prev) => ({
      ...prev,
      services: prev.services.includes(title)
        ? prev.services.filter((s) => s !== title)
        : [...prev.services, title],
    }));
    setFieldErrors((prev) => ({ ...prev, services: "" }));
  };

  const validateStep = (targetStep: 1 | 2 | 3): boolean => {
    const errors: Record<string, string> = {};

    if (targetStep === 1) {
      if (form.fullName.trim().length < 2) errors.fullName = "Please enter your full name.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        errors.email = "Please enter a valid email address.";
      }
    }

    if (targetStep === 2) {
      if (!form.projectType) errors.projectType = "Please choose a project type.";
      if (form.services.length === 0) errors.services = "Select at least one service.";
      if (form.description.trim().length < 15) {
        errors.description = "Please share at least a sentence or two about your project (15+ characters).";
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    if (!validateStep(step)) return;
    const next = (step + 1) as 1 | 2 | 3;
    setStep(next);
    trackEvent("enquiry_step_advance", { step: next });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(1) || !validateStep(2)) {
      setStep(validateStep(1) ? 2 : 1);
      return;
    }

    setSubmitting(true);
    setServerError("");

    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) {
        setServerError(data.error || "Please check your details and try again.");
        setSubmitting(false);
        return;
      }

      trackEvent("enquiry_submitted", {
        projectType: form.projectType,
        servicesCount: form.services.length,
      });

      router.push(`/contact/thank-you?ref=${encodeURIComponent(data.referenceId || "")}`);
    } catch {
      setServerError("Network error while sending your brief. Please try again or email us directly.");
      setSubmitting(false);
    }
  };

  const inputBase =
    "mt-2 w-full border-b border-alabaster/15 bg-transparent px-0 py-3 text-sm text-alabaster placeholder:text-muted focus:border-cobalt focus:outline-none transition-colors";
  const textareaBase =
    "mt-2.5 w-full resize-none rounded-xl border border-alabaster/15 bg-alabaster/[0.03] px-4 py-3.5 text-sm leading-relaxed text-alabaster placeholder:text-muted focus:border-cobalt focus:bg-alabaster/[0.05] focus:outline-none transition-colors";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="Project enquiry form"
      className="border-t border-alabaster/[0.12] pt-8"
    >
      {/* Honeypot anti-spam field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website_hp">Leave this field empty</label>
        <input
          id="website_hp"
          name="website_hp"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.website_hp}
          onChange={(e) => setForm({ ...form, website_hp: e.target.value })}
        />
      </div>

      {/* Multi-Step Progress Header */}
      <div className="mb-8 border-b border-alabaster/10 pb-6">
        <div className="flex items-center justify-between text-xs font-mono-tech uppercase tracking-[0.16em]">
          <span className="text-cobalt-bright">Step 0{step} of 03</span>
          <span className="text-stone">
            {step === 1 && "About You"}
            {step === 2 && "Scope & Services"}
            {step === 3 && "Goals & Timeline"}
          </span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2" aria-hidden="true">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-colors ${
                idx <= step ? "bg-cobalt" : "bg-alabaster/12"
              }`}
            />
          ))}
        </div>
      </div>

      {/* STEP 1: Contact Details */}
      {step === 1 && (
        <div className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="fullName" className="block text-sm font-medium text-alabaster">
                Full Name <span className="text-cobalt-bright">*</span>
              </label>
              <input
                id="fullName"
                type="text"
                required
                autoComplete="name"
                value={form.fullName}
                onChange={(e) => {
                  setForm({ ...form, fullName: e.target.value });
                  setFieldErrors((prev) => ({ ...prev, fullName: "" }));
                }}
                placeholder="Jane Doe"
                aria-invalid={Boolean(fieldErrors.fullName)}
                className={inputBase}
              />
              {fieldErrors.fullName && (
                <p className="mt-1.5 text-xs text-rose-400" role="alert">
                  {fieldErrors.fullName}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-alabaster">
                Email Address <span className="text-cobalt-bright">*</span>
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={form.email}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                  setFieldErrors((prev) => ({ ...prev, email: "" }));
                }}
                placeholder="jane@organization.com"
                aria-invalid={Boolean(fieldErrors.email)}
                className={inputBase}
              />
              {fieldErrors.email && (
                <p className="mt-1.5 text-xs text-rose-400" role="alert">
                  {fieldErrors.email}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="company" className="block text-sm font-medium text-alabaster">
                Company, School, or Brand
              </label>
              <input
                id="company"
                type="text"
                autoComplete="organization"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                placeholder="Organization name"
                className={inputBase}
              />
            </div>

            <div>
              <label htmlFor="website" className="block text-sm font-medium text-alabaster">
                Current Website (if any)
              </label>
              <input
                id="website"
                type="url"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                placeholder="https://example.com"
                className={inputBase}
              />
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: Project Scope & Services */}
      {step === 2 && (
        <div className="space-y-6">
          <div>
            <label htmlFor="projectType" className="block text-sm font-medium text-alabaster">
              Project Type <span className="text-cobalt-bright">*</span>
            </label>
            <select
              id="projectType"
              value={form.projectType}
              onChange={(e) => setForm({ ...form, projectType: e.target.value })}
              className={inputBase}
            >
              {PROJECT_TYPES.map((type) => (
                <option key={type} value={type} className="bg-obsidian text-alabaster">
                  {type}
                </option>
              ))}
            </select>
          </div>

          <fieldset>
            <legend className="text-sm font-medium text-alabaster">
              What do you need help with? <span className="text-cobalt-bright">*</span>
            </legend>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {ENQUIRY_SERVICE_OPTIONS.map((option) => {
                const selected = form.services.includes(option.label);
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleService(option.label)}
                    className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-cobalt/50 ${
                      selected
                        ? "border-cobalt/70 bg-cobalt/15 text-cobalt shadow-[0_0_20px_rgba(197,255,101,0.12)]"
                        : "border-alabaster/15 bg-alabaster/[0.02] text-alabaster/75 hover:border-alabaster/35 hover:text-alabaster"
                    }`}
                  >
                    {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    {option.label}
                  </button>
                );
              })}
            </div>
            {fieldErrors.services && (
              <p className="mt-2 text-xs text-rose-400" role="alert">
                {fieldErrors.services}
              </p>
            )}
          </fieldset>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-alabaster">
              Project Description <span className="text-cobalt-bright">*</span>
            </label>
            <textarea
              id="description"
              rows={4}
              required
              value={form.description}
              onChange={(e) => {
                setForm({ ...form, description: e.target.value });
                setFieldErrors((prev) => ({ ...prev, description: "" }));
              }}
              placeholder="Tell us what you are building, what needs to change, or the core problem you want to solve..."
              aria-invalid={Boolean(fieldErrors.description)}
              className={textareaBase}
            />
            {fieldErrors.description && (
              <p className="mt-1.5 text-xs text-rose-400" role="alert">
                {fieldErrors.description}
              </p>
            )}
          </div>
        </div>
      )}

      {/* STEP 3: Goals, Budget & Timeline */}
      {step === 3 && (
        <div className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="targetAudience" className="block text-sm font-medium text-alabaster">
                Target Audience
              </label>
              <input
                id="targetAudience"
                type="text"
                value={form.targetAudience}
                onChange={(e) => setForm({ ...form, targetAudience: e.target.value })}
                placeholder="e.g. UK parents, schools, local businesses..."
                className={inputBase}
              />
            </div>

            <div>
              <label htmlFor="goals" className="block text-sm font-medium text-alabaster">
                Primary Project Goal
              </label>
              <input
                id="goals"
                type="text"
                value={form.goals}
                onChange={(e) => setForm({ ...form, goals: e.target.value })}
                placeholder="e.g. Increase enquiries, launch new brand..."
                className={inputBase}
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="budgetRange" className="block text-sm font-medium text-alabaster">
                Scope / Budget Guidance
              </label>
              <select
                id="budgetRange"
                value={form.budgetRange}
                onChange={(e) => setForm({ ...form, budgetRange: e.target.value })}
                className={inputBase}
              >
                {BUDGET_RANGES.map((b) => (
                  <option key={b} value={b} className="bg-obsidian text-alabaster">
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="timeline" className="block text-sm font-medium text-alabaster">
                Target Timeline
              </label>
              <select
                id="timeline"
                value={form.timeline}
                onChange={(e) => setForm({ ...form, timeline: e.target.value })}
                className={inputBase}
              >
                {TIMELINES.map((t) => (
                  <option key={t} value={t} className="bg-obsidian text-alabaster">
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="referralSource" className="block text-sm font-medium text-alabaster">
                How did you hear about Ryzena?
              </label>
              <select
                id="referralSource"
                value={form.referralSource}
                onChange={(e) => setForm({ ...form, referralSource: e.target.value })}
                className={inputBase}
              >
                {REFERRAL_SOURCES.map((r) => (
                  <option key={r} value={r} className="bg-obsidian text-alabaster">
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="additionalRequirements" className="block text-sm font-medium text-alabaster">
                Additional Notes or Links
              </label>
              <input
                id="additionalRequirements"
                type="text"
                value={form.additionalRequirements}
                onChange={(e) => setForm({ ...form, additionalRequirements: e.target.value })}
                placeholder="References, CMS needs, deadlines..."
                className={inputBase}
              />
            </div>
          </div>
        </div>
      )}

      {serverError && (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
        >
          {serverError}
        </div>
      )}

      {/* Navigation Footer */}
      <div className="mt-8 flex items-center justify-between gap-4 border-t border-alabaster/10 pt-6">
        {step > 1 ? (
          <button
            type="button"
            onClick={() => setStep((step - 1) as 1 | 2 | 3)}
            className="inline-flex items-center gap-2 rounded-full border border-alabaster/20 px-5 py-2.5 text-sm text-alabaster hover:border-alabaster/50 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>
        ) : (
          <span className="text-xs text-stone">Takes ~2 minutes</span>
        )}

        {step < 3 ? (
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-2 rounded-full bg-alabaster px-6 py-3 text-sm font-semibold text-obsidian transition-colors hover:bg-cobalt hover:text-obsidian"
          >
            Continue
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-full bg-cobalt px-7 py-3 text-sm font-semibold text-obsidian transition-colors hover:bg-alabaster disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Sending Brief...
              </>
            ) : (
              <>
                Submit Project Enquiry
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        )}
      </div>
    </form>
  );
}
