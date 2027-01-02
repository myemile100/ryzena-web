import nodemailer from "nodemailer";

export interface EnquiryEmailPayload {
  referenceId: string;
  fullName: string;
  email: string;
  company?: string | null;
  website?: string | null;
  projectType?: string | null;
  services: string[];
  budgetRange?: string | null;
  timeline?: string | null;
  description: string;
  targetAudience?: string | null;
  goals?: string | null;
  referralSource?: string | null;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildEmailContent(data: EnquiryEmailPayload) {
  const subject = `[Ryzena Brief ${data.referenceId}] ${data.projectType || "New Project"} — ${data.fullName}`;
  const servicesList = data.services.length > 0 ? data.services.join(", ") : "Not specified";

  const rows: Array<[string, string]> = [
    ["Reference ID", data.referenceId],
    ["Client Name", data.fullName],
    ["Client Email", data.email],
    ["Company / Brand", data.company || "—"],
    ["Existing Website", data.website || "—"],
    ["Project Type", data.projectType || "—"],
    ["Services Selected", servicesList],
    ["Budget Range", data.budgetRange || "—"],
    ["Timeline", data.timeline || "—"],
    ["Target Audience", data.targetAudience || "—"],
    ["Primary Goal", data.goals || "—"],
    ["How They Found Us", data.referralSource || "—"],
  ];

  const text = [
    `New Project Enquiry Received on ryzena.online`,
    `==============================================`,
    ...rows.map(([k, v]) => `${k}: ${v}`),
    ``,
    `Project Description:`,
    data.description,
    ``,
    `Reply directly to this email to respond to ${data.fullName} (${data.email}).`,
  ].join("\n");

  const htmlRows = rows
    .map(
      ([label, val]) => `
        <tr>
          <td style="padding:10px 14px;border-bottom:1px solid #222633;color:#8c909c;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;width:180px;">${escapeHtml(label)}</td>
          <td style="padding:10px 14px;border-bottom:1px solid #222633;color:#f4f3f0;font-size:14px;">${escapeHtml(val)}</td>
        </tr>`
    )
    .join("");

  const html = `
<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#08090d;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#f4f3f0;">
    <div style="max-width:640px;margin:0 auto;background:#0e1017;border:1px solid rgba(244,243,240,0.12);border-radius:16px;overflow:hidden;">
      <div style="padding:24px 28px;border-bottom:1px solid rgba(244,243,240,0.1);background:#0a0b10;">
        <p style="margin:0;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#c5ff65;">Ryzena · New Project Enquiry</p>
        <h1 style="margin:8px 0 0;font-size:22px;font-weight:700;color:#f4f3f0;">${escapeHtml(data.fullName)} — ${escapeHtml(data.projectType || "Project Brief")}</h1>
      </div>

      <table style="width:100%;border-collapse:collapse;">
        ${htmlRows}
      </table>

      <div style="padding:22px 28px;background:#0a0b10;border-top:1px solid rgba(244,243,240,0.1);">
        <p style="margin:0 0 8px;font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#c5ff65;">Project Description</p>
        <p style="margin:0;font-size:14px;line-height:1.7;color:#f4f3f0;white-space:pre-wrap;">${escapeHtml(data.description)}</p>
      </div>

      <div style="padding:16px 28px;font-size:12px;color:#8c909c;border-top:1px solid rgba(244,243,240,0.08);">
        Hit <strong>Reply</strong> to email ${escapeHtml(data.fullName)} directly at ${escapeHtml(data.email)}.
      </div>
    </div>
  </body>
</html>`;

  return { subject, text, html };
}

/**
 * Sends an automatic notification email to hello@ryzena.online (or ENQUIRY_NOTIFY_TO).
 * Supports:
 *  1. Resend API (if RESEND_API_KEY is configured)
 *  2. Stackmail / custom SMTP (if SMTP_USER & SMTP_PASS are configured; defaults to smtp.stackmail.com:465)
 * Fails gracefully (never blocks form submission if email env vars aren't configured yet).
 */
export async function sendEnquiryNotification(
  data: EnquiryEmailPayload
): Promise<{ sent: boolean; provider?: string; error?: string }> {
  const toAddress = process.env.ENQUIRY_NOTIFY_TO || "hello@ryzena.online";
  const { subject, text, html } = buildEmailContent(data);

  // 1. Optional Resend API path
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      const fromAddress = process.env.ENQUIRY_FROM_EMAIL || "Ryzena Forms <hello@ryzena.online>";
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [toAddress],
          reply_to: data.email,
          subject,
          html,
          text,
        }),
      });
      if (!res.ok) {
        const errBody = await res.text();
        console.error("[enquiry-email] Resend error:", res.status, errBody);
        return { sent: false, provider: "resend", error: `HTTP ${res.status}` };
      }
      return { sent: true, provider: "resend" };
    } catch (err) {
      console.error("[enquiry-email] Resend exception:", err);
      return { sent: false, provider: "resend", error: String(err) };
    }
  }

  // 2. Stackmail / Standard SMTP path (works directly with your existing hello@ryzena.online mailbox)
  const smtpHost = process.env.SMTP_HOST || "smtp.stackmail.com";
  const smtpPort = Number(process.env.SMTP_PORT || "465");
  const smtpUser = process.env.SMTP_USER || "hello@ryzena.online";
  const smtpPass = process.env.SMTP_PASS;

  if (!smtpPass) {
    console.warn("[enquiry-email] Skipped: neither RESEND_API_KEY nor SMTP_PASS is set.");
    return { sent: false, error: "not_configured" };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: `Ryzena Studio <${smtpUser}>`,
      to: toAddress,
      replyTo: `${data.fullName} <${data.email}>`,
      subject,
      text,
      html,
    });

    return { sent: true, provider: "smtp" };
  } catch (err) {
    console.error("[enquiry-email] SMTP error:", err);
    return { sent: false, provider: "smtp", error: String(err) };
  }
}
