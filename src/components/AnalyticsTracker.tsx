"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const VISITOR_KEY = "ryzena_vid";
const SESSION_KEY = "ryzena_sid";
const SESSION_TS_KEY = "ryzena_sid_ts";
const SESSION_TTL_MS = 30 * 60 * 1000; // 30 minutes (GA standard)

function generateId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 12)}${Date.now().toString(36)}`;
}

function getOrCreateIds(): { visitorId: string; sessionId: string } {
  let visitorId = "";
  let sessionId = "";

  try {
    visitorId = localStorage.getItem(VISITOR_KEY) || "";
    if (!visitorId) {
      visitorId = generateId("v");
      localStorage.setItem(VISITOR_KEY, visitorId);
    }

    const now = Date.now();
    const lastTs = Number(sessionStorage.getItem(SESSION_TS_KEY) || "0");
    sessionId = sessionStorage.getItem(SESSION_KEY) || "";

    if (!sessionId || now - lastTs > SESSION_TTL_MS) {
      sessionId = generateId("s");
      sessionStorage.setItem(SESSION_KEY, sessionId);
    }
    sessionStorage.setItem(SESSION_TS_KEY, String(now));
  } catch {
    visitorId = visitorId || generateId("v");
    sessionId = sessionId || generateId("s");
  }

  return { visitorId, sessionId };
}

function sendEvent(payload: Record<string, unknown>, useBeacon = false) {
  const body = JSON.stringify(payload);
  const url = "/api/analytics/collect";

  if (useBeacon && typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
    try {
      const blob = new Blob([body], { type: "application/json" });
      navigator.sendBeacon(url, blob);
      return;
    } catch {
      // Fallback to fetch
    }
  }

  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {
    // Silent fail: analytics must never disrupt user experience
  });
}

function AnalyticsTrackerInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const pageStartRef = useRef<number>(Date.now());
  const maxScrollRef = useRef<number>(0);
  const lastTrackedPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname) return;
    if (
      pathname.startsWith("/admin") ||
      pathname.startsWith("/login") ||
      pathname.startsWith("/auth")
    ) {
      return;
    }

    const { visitorId, sessionId } = getOrCreateIds();
    const timezone =
      typeof Intl !== "undefined"
        ? Intl.DateTimeFormat().resolvedOptions().timeZone || null
        : null;

    // Track scroll depth
    maxScrollRef.current = 0;
    pageStartRef.current = Date.now();

    const onScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        maxScrollRef.current = 100;
        return;
      }
      const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / docHeight) * 100)));
      if (pct > maxScrollRef.current) {
        maxScrollRef.current = pct;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    const utm_source = searchParams?.get("utm_source") || null;
    const utm_medium = searchParams?.get("utm_medium") || null;
    const utm_campaign = searchParams?.get("utm_campaign") || null;

    const fullPath = pathname;
    if (lastTrackedPathRef.current !== fullPath) {
      lastTrackedPathRef.current = fullPath;

      sendEvent({
        event_type: "pageview",
        path: fullPath,
        page_title: typeof document !== "undefined" ? document.title : null,
        referrer: typeof document !== "undefined" ? document.referrer || null : null,
        utm_source,
        utm_medium,
        utm_campaign,
        session_id: sessionId,
        visitor_id: visitorId,
        screen_width: window.screen?.width || window.innerWidth,
        screen_height: window.screen?.height || window.innerHeight,
        language: navigator.language || null,
        timezone,
      });
    }

    // Track key CTA & contact clicks
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a, button") as HTMLElement | null;
      if (!anchor) return;

      const trackLabel = anchor.getAttribute("data-track");
      const href = anchor.getAttribute("href") || "";
      const isConversionLink =
        Boolean(trackLabel) ||
        href === "/contact" ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:");

      if (!isConversionLink) return;

      const eventName =
        trackLabel ||
        (href.startsWith("mailto:")
          ? "email_click"
          : href.startsWith("tel:")
          ? "phone_click"
          : "cta_contact_click");

      sendEvent(
        {
          event_type: "cta_click",
          event_name: eventName,
          path: fullPath,
          page_title: document.title,
          session_id: sessionId,
          visitor_id: visitorId,
          timezone,
          metadata: {
            href: href.slice(0, 200),
            text: (anchor.textContent || "").trim().slice(0, 80),
          },
        },
        true
      );
    };

    document.addEventListener("click", onClick);

    const flushEngagement = () => {
      const durationMs = Date.now() - pageStartRef.current;
      if (durationMs < 500) return;
      sendEvent(
        {
          event_type: "page_exit",
          path: fullPath,
          session_id: sessionId,
          visitor_id: visitorId,
          duration_ms: durationMs,
          scroll_percent: maxScrollRef.current,
          timezone,
        },
        true
      );
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        flushEngagement();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      flushEngagement();
    };
  }, [pathname, searchParams]);

  return null;
}

export function AnalyticsTracker() {
  return (
    <Suspense fallback={null}>
      <AnalyticsTrackerInner />
    </Suspense>
  );
}
