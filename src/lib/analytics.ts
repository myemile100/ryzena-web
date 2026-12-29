/**
 * Privacy-conscious analytics event dispatcher.
 * Supports Plausible, Umami, or Google Analytics if configured externally,
 * without hardcoding credentials or collecting unnecessary personal data.
 */
export type AnalyticsEventName =
  | "cta_click"
  | "enquiry_step_advance"
  | "enquiry_submitted"
  | "newsletter_subscribed"
  | "service_interest_click"
  | "case_study_open"
  | "external_project_visit"
  | "brief_download";

export function trackEvent(name: AnalyticsEventName, props?: Record<string, string | number | boolean>) {
  if (typeof window === "undefined") return;

  const w = window as unknown as {
    plausible?: (eventName: string, options?: { props?: Record<string, string | number | boolean> }) => void;
    umami?: { track: (eventName: string, data?: Record<string, string | number | boolean>) => void };
    gtag?: (command: string, eventName: string, params?: Record<string, string | number | boolean>) => void;
  };

  try {
    if (typeof w.plausible === "function") {
      w.plausible(name, props ? { props } : undefined);
    }
    if (w.umami && typeof w.umami.track === "function") {
      w.umami.track(name, props);
    }
    if (typeof w.gtag === "function") {
      w.gtag("event", name, props);
    }
  } catch {
    // Fail silently so analytics never affects UX
  }
}
