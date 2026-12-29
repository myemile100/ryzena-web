import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv, isAuthorizedAdmin } from "./env";

const PROTECTED_PREFIXES = ["/admin", "/api/admin"];

interface CachedRedirect {
  source_path: string;
  destination_url: string;
  status_code: number;
}

let redirectCache: { expiresAt: number; map: Map<string, CachedRedirect> } | null = null;

async function lookupActiveRedirect(
  url: string,
  key: string,
  pathname: string
): Promise<CachedRedirect | null> {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, "") : "/";
  const now = Date.now();

  if (!redirectCache || redirectCache.expiresAt < now) {
    try {
      const res = await fetch(
        `${url}/rest/v1/seo_redirects?select=source_path,destination_url,status_code&is_active=eq.true`,
        {
          headers: { apikey: key, Authorization: `Bearer ${key}` },
          cache: "no-store",
        }
      );
      if (res.ok) {
        const list = (await res.json()) as CachedRedirect[];
        const map = new Map<string, CachedRedirect>();
        for (const item of list) {
          map.set(item.source_path, item);
        }
        redirectCache = { expiresAt: now + 60_000, map };
      }
    } catch {
      return null;
    }
  }

  return redirectCache?.map.get(normalized) || null;
}

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export async function updateSession(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const { url, key, isConfigured } = getSupabaseEnv();

  // If Supabase credentials are not yet configured in .env.local,
  // keep public pages working and guide /admin requests to /login?setup=required.
  if (!isConfigured) {
    if (isProtectedPath(pathname)) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json(
          { error: "Supabase Auth is not configured yet." },
          { status: 503 }
        );
      }
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      loginUrl.searchParams.set("setup", "required");
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
        if (headers) {
          Object.entries(headers).forEach(([headerKey, headerVal]) => {
            if (typeof headerVal === "string") {
              supabaseResponse.headers.set(headerKey, headerVal);
            }
          });
        }
      },
    },
  });

  // Always verify session cryptographically with getClaims() (never trust getSession() on server)
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims as Record<string, unknown> | undefined;

  if (isProtectedPath(pathname)) {
    if (!claims) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    if (!isAuthorizedAdmin(claims)) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      loginUrl.searchParams.set("error", "unauthorized");
      return NextResponse.redirect(loginUrl);
    }
  }

  // Redirect already signed-in admins away from /login straight to /admin
  if (pathname === "/login" && claims && isAuthorizedAdmin(claims)) {
    const adminUrl = request.nextUrl.clone();
    adminUrl.pathname = "/admin";
    adminUrl.search = "";
    return NextResponse.redirect(adminUrl);
  }

  // Apply active database-managed SEO redirects for public GET routes
  if (
    request.method === "GET" &&
    !isProtectedPath(pathname) &&
    !pathname.startsWith("/api/") &&
    !pathname.startsWith("/auth/") &&
    pathname !== "/login"
  ) {
    const match = await lookupActiveRedirect(url, key, pathname);
    if (match) {
      const target = match.destination_url.startsWith("http")
        ? match.destination_url
        : new URL(match.destination_url, request.url);
      return NextResponse.redirect(target, match.status_code || 301);
    }
  }

  return supabaseResponse;
}
