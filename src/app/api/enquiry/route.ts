import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { extractClientIp } from "@/lib/analytics/parse";
import { sendEnquiryNotification } from "@/lib/email/notify";

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  // Honeypot anti-spam trap
  if (typeof body.website_hp === "string" && body.website_hp.trim().length > 0) {
    return NextResponse.json({ ok: true, referenceId: "RYZ-OK" }, { status: 200 });
  }

  const fullName = String(body.fullName || "").trim();
  const email = String(body.email || "").trim();
  const description = String(body.description || "").trim();

  if (fullName.length < 2) {
    return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  if (description.length < 10) {
    return NextResponse.json(
      { error: "Please share a brief description of your project (at least 10 characters)." },
      { status: 400 }
    );
  }

  const { isConfigured } = getSupabaseEnv();
  if (!isConfigured) {
    return NextResponse.json(
      { error: "Enquiry storage is not configured yet. Please email hello@ryzena.online." },
      { status: 503 }
    );
  }

  const ip = extractClientIp(request.headers);
  const services = Array.isArray(body.services)
    ? body.services.map((s) => String(s).trim()).filter(Boolean)
    : [];

  const supabase = await createClient();
  const { error } = await supabase.from("contact_enquiries").insert({
    full_name: fullName.slice(0, 160),
    email: email.slice(0, 160),
    company: String(body.company || "").trim().slice(0, 160) || null,
    website: String(body.website || "").trim().slice(0, 256) || null,
    project_type: String(body.projectType || "").trim().slice(0, 120) || null,
    services,
    budget_range: String(body.budgetRange || "").trim().slice(0, 120) || null,
    timeline: String(body.timeline || "").trim().slice(0, 120) || null,
    description: description.slice(0, 4000),
    target_audience: String(body.targetAudience || "").trim().slice(0, 500) || null,
    goals: String(body.goals || "").trim().slice(0, 1000) || null,
    referral_source: String(body.referralSource || "").trim().slice(0, 120) || null,
    ip_address: ip,
  });

  if (error) {
    return NextResponse.json(
      { error: "Could not save your enquiry right now. Please email hello@ryzena.online." },
      { status: 500 }
    );
  }

  const referenceId = `RYZ-${Date.now().toString(36).toUpperCase().slice(-6)}`;

  // Fire automatic email notification to hello@ryzena.online (non-blocking if unconfigured)
  await sendEnquiryNotification({
    referenceId,
    fullName: fullName.slice(0, 160),
    email: email.slice(0, 160),
    company: String(body.company || "").trim().slice(0, 160) || null,
    website: String(body.website || "").trim().slice(0, 256) || null,
    projectType: String(body.projectType || "").trim().slice(0, 120) || null,
    services,
    budgetRange: String(body.budgetRange || "").trim().slice(0, 120) || null,
    timeline: String(body.timeline || "").trim().slice(0, 120) || null,
    description: description.slice(0, 4000),
    targetAudience: String(body.targetAudience || "").trim().slice(0, 500) || null,
    goals: String(body.goals || "").trim().slice(0, 1000) || null,
    referralSource: String(body.referralSource || "").trim().slice(0, 120) || null,
  });

  return NextResponse.json({ ok: true, referenceId }, { status: 201 });
}
