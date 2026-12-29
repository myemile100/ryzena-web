export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "";

  const isConfigured =
    Boolean(url && key) &&
    !url.includes("your-project-ref") &&
    !key.includes("your_key_here");

  return { url, key, isConfigured };
}

/**
 * Checks whether an authenticated user's verified JWT claims are authorized for /admin.
 * Follows Supabase security best practices:
 * - Only inspects server-controlled `app_metadata` (NEVER user-editable `user_metadata`).
 * - Optionally enforces an `ADMIN_ALLOWED_EMAILS` server-side allowlist if configured.
 */
export function isAuthorizedAdmin(claims: Record<string, unknown> | undefined | null): boolean {
  if (!claims) return false;

  const allowlistRaw = process.env.ADMIN_ALLOWED_EMAILS?.trim();
  if (!allowlistRaw) {
    // No allowlist set: any authenticated Supabase user is permitted
    return true;
  }

  const appMeta = claims.app_metadata as Record<string, unknown> | undefined;
  if (appMeta?.role === "admin") {
    return true;
  }

  const email = typeof claims.email === "string" ? claims.email.toLowerCase() : "";
  if (!email) return false;

  const allowed = allowlistRaw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  return allowed.includes(email);
}

/**
 * Prevents open-redirect vulnerabilities by allowing only safe relative internal paths.
 */
export function getSafeRedirectPath(rawNext: string | null | undefined, fallback = "/admin"): string {
  if (!rawNext || !rawNext.startsWith("/") || rawNext.startsWith("//")) {
    return fallback;
  }
  return rawNext;
}
