export interface ParsedUserAgent {
  device_type: "desktop" | "mobile" | "tablet" | "bot";
  device_vendor: string | null;
  device_model: string | null;
  os_name: string;
  os_version: string | null;
  browser_name: string;
  browser_version: string | null;
  is_bot: boolean;
  is_ai_bot: boolean;
  bot_name: string | null;
}

export interface ParsedGeo {
  country: string | null;
  country_code: string | null;
  region: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
  timezone: string | null;
}

const AI_BOTS: Array<{ pattern: RegExp; name: string }> = [
  { pattern: /OAI-SearchBot/i, name: "OAI-SearchBot" },
  { pattern: /ChatGPT-User/i, name: "ChatGPT-User" },
  { pattern: /GPTBot/i, name: "GPTBot" },
  { pattern: /ClaudeBot/i, name: "ClaudeBot" },
  { pattern: /Claude-Web/i, name: "Claude-Web" },
  { pattern: /anthropic-ai/i, name: "Anthropic AI" },
  { pattern: /PerplexityBot/i, name: "PerplexityBot" },
  { pattern: /Perplexity-User/i, name: "Perplexity-User" },
  { pattern: /Google-Extended/i, name: "Google-Extended" },
  { pattern: /Applebot-Extended/i, name: "Applebot-Extended" },
  { pattern: /Bytespider/i, name: "Bytespider" },
  { pattern: /Meta-ExternalAgent/i, name: "Meta-ExternalAgent" },
  { pattern: /CCBot/i, name: "CommonCrawl" },
  { pattern: /cohere-ai/i, name: "Cohere AI" },
];

const GENERAL_BOTS: Array<{ pattern: RegExp; name: string }> = [
  { pattern: /Googlebot/i, name: "Googlebot" },
  { pattern: /Bingbot/i, name: "Bingbot" },
  { pattern: /DuckDuckBot/i, name: "DuckDuckBot" },
  { pattern: /YandexBot/i, name: "YandexBot" },
  { pattern: /Baiduspider/i, name: "Baiduspider" },
  { pattern: /AhrefsBot/i, name: "AhrefsBot" },
  { pattern: /SemrushBot/i, name: "SemrushBot" },
  { pattern: /facebookexternalhit/i, name: "Meta Crawler" },
  { pattern: /Twitterbot/i, name: "X/Twitter Bot" },
  { pattern: /LinkedInBot/i, name: "LinkedInBot" },
  { pattern: /WhatsApp/i, name: "WhatsApp Preview" },
  { pattern: /Lighthouse|Chrome-Lighthouse/i, name: "Lighthouse" },
  { pattern: /HeadlessChrome/i, name: "Headless Chrome" },
  { pattern: /bot|crawl|spider|slurp|curl|wget|python-requests/i, name: "Automated Bot" },
];

export function extractClientIp(headers: Headers): string | null {
  const candidates = [
    headers.get("x-vercel-forwarded-for"),
    headers.get("cf-connecting-ip"),
    headers.get("x-forwarded-for"),
    headers.get("x-real-ip"),
  ];

  for (const raw of candidates) {
    if (!raw) continue;
    const first = raw.split(",")[0]?.trim();
    if (!first) continue;
    return first.replace(/^::ffff:/i, "");
  }

  return null;
}

function resolveCountryName(code: string | null): string | null {
  if (!code) return null;
  const upper = code.trim().toUpperCase();
  if (upper === "LOCAL") return "Local Network";
  if (upper.length !== 2) return upper;
  try {
    const display = new Intl.DisplayNames(["en"], { type: "region" });
    return display.of(upper) || upper;
  } catch {
    return upper;
  }
}

function safeDecode(value: string | null): string | null {
  if (!value) return null;
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function extractGeoFromHeaders(
  headers: Headers,
  ip: string | null,
  fallbackTimezone?: string | null
): ParsedGeo {
  const countryCode =
    headers.get("x-vercel-ip-country") ||
    headers.get("cf-ipcountry") ||
    headers.get("x-country-code") ||
    null;

  const region = safeDecode(
    headers.get("x-vercel-ip-country-region") ||
      headers.get("cf-region") ||
      null
  );

  const city = safeDecode(
    headers.get("x-vercel-ip-city") ||
      headers.get("cf-ipcity") ||
      null
  );

  const latRaw = headers.get("x-vercel-ip-latitude");
  const lngRaw = headers.get("x-vercel-ip-longitude");
  const latitude = latRaw && !Number.isNaN(Number(latRaw)) ? Number(latRaw) : null;
  const longitude = lngRaw && !Number.isNaN(Number(lngRaw)) ? Number(lngRaw) : null;

  const timezone =
    headers.get("x-vercel-ip-timezone") ||
    headers.get("cf-timezone") ||
    fallbackTimezone ||
    null;

  if (!countryCode && isPrivateOrLocalIp(ip)) {
    return {
      country: "Local Network",
      country_code: "LOCAL",
      region: "Local Dev",
      city: "Localhost",
      latitude: null,
      longitude: null,
      timezone,
    };
  }

  return {
    country: resolveCountryName(countryCode),
    country_code: countryCode ? countryCode.toUpperCase() : null,
    region,
    city,
    latitude,
    longitude,
    timezone,
  };
}

export function isPrivateOrLocalIp(ip: string | null): boolean {
  if (!ip) return true;
  return (
    ip === "127.0.0.1" ||
    ip === "::1" ||
    ip === "localhost" ||
    ip.startsWith("10.") ||
    ip.startsWith("192.168.") ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(ip)
  );
}

export function parseUserAgent(uaRaw: string | null): ParsedUserAgent {
  const ua = uaRaw || "";

  for (const bot of AI_BOTS) {
    if (bot.pattern.test(ua)) {
      return {
        device_type: "bot",
        device_vendor: "AI Crawler",
        device_model: bot.name,
        os_name: "Bot",
        os_version: null,
        browser_name: bot.name,
        browser_version: null,
        is_bot: true,
        is_ai_bot: true,
        bot_name: bot.name,
      };
    }
  }

  for (const bot of GENERAL_BOTS) {
    if (bot.pattern.test(ua)) {
      return {
        device_type: "bot",
        device_vendor: "Crawler",
        device_model: bot.name,
        os_name: "Bot",
        os_version: null,
        browser_name: bot.name,
        browser_version: null,
        is_bot: true,
        is_ai_bot: false,
        bot_name: bot.name,
      };
    }
  }

  // Device type & vendor/model
  let device_type: "desktop" | "mobile" | "tablet" = "desktop";
  let device_vendor: string | null = null;
  let device_model: string | null = null;

  if (/iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) {
    device_type = "tablet";
  } else if (/Mobile|iPhone|iPod|Android.*Mobile|Windows Phone/i.test(ua)) {
    device_type = "mobile";
  }

  if (/iPhone/i.test(ua)) {
    device_vendor = "Apple";
    device_model = "iPhone";
  } else if (/iPad/i.test(ua)) {
    device_vendor = "Apple";
    device_model = "iPad";
  } else if (/Macintosh|Mac OS X/i.test(ua)) {
    device_vendor = "Apple";
    device_model = "Mac";
  } else if (/Samsung|SM-[A-Z0-9]+/i.test(ua)) {
    device_vendor = "Samsung";
    const m = ua.match(/(SM-[A-Z0-9]+)/i);
    device_model = m ? m[1] : "Galaxy";
  } else if (/Pixel\s?[0-9a-zA-Z]+/i.test(ua)) {
    device_vendor = "Google";
    const m = ua.match(/(Pixel\s?[0-9a-zA-Z]+)/i);
    device_model = m ? m[1] : "Pixel";
  } else if (/Tecno|Infinix|itel/i.test(ua)) {
    const m = ua.match(/(Tecno|Infinix|itel)/i);
    device_vendor = m ? m[1] : "Transsion";
    device_model = "Android Device";
  } else if (/Xiaomi|Redmi|POCO/i.test(ua)) {
    device_vendor = "Xiaomi";
    device_model = /Redmi/i.test(ua) ? "Redmi" : /POCO/i.test(ua) ? "POCO" : "Xiaomi";
  } else if (/Huawei|HONOR/i.test(ua)) {
    device_vendor = "Huawei";
    device_model = "Huawei";
  } else if (/Windows/i.test(ua)) {
    device_vendor = "PC";
    device_model = "Windows";
  } else if (/Linux/i.test(ua)) {
    device_vendor = "PC";
    device_model = "Linux";
  }

  // OS
  let os_name = "Unknown";
  let os_version: string | null = null;

  if (/Windows NT 10\.0/i.test(ua)) {
    os_name = "Windows";
    os_version = "10/11";
  } else if (/Windows NT ([0-9.]+)/i.test(ua)) {
    os_name = "Windows";
    os_version = ua.match(/Windows NT ([0-9.]+)/i)?.[1] || null;
  } else if (/iPhone OS ([0-9_]+)|CPU OS ([0-9_]+)/i.test(ua)) {
    os_name = "iOS";
    const v = ua.match(/(?:iPhone OS|CPU OS) ([0-9_]+)/i)?.[1];
    os_version = v ? v.replace(/_/g, ".") : null;
  } else if (/Android ([0-9.]+)/i.test(ua)) {
    os_name = "Android";
    os_version = ua.match(/Android ([0-9.]+)/i)?.[1] || null;
  } else if (/Mac OS X ([0-9_]+)/i.test(ua)) {
    os_name = "macOS";
    const v = ua.match(/Mac OS X ([0-9_]+)/i)?.[1];
    os_version = v ? v.replace(/_/g, ".") : null;
  } else if (/CrOS/i.test(ua)) {
    os_name = "ChromeOS";
  } else if (/Linux/i.test(ua)) {
    os_name = "Linux";
  }

  // Browser
  let browser_name = "Unknown";
  let browser_version: string | null = null;

  if (/Edg\/([0-9.]+)/i.test(ua)) {
    browser_name = "Edge";
    browser_version = ua.match(/Edg\/([0-9.]+)/i)?.[1] || null;
  } else if (/OPR\/([0-9.]+)/i.test(ua)) {
    browser_name = "Opera";
    browser_version = ua.match(/OPR\/([0-9.]+)/i)?.[1] || null;
  } else if (/SamsungBrowser\/([0-9.]+)/i.test(ua)) {
    browser_name = "Samsung Internet";
    browser_version = ua.match(/SamsungBrowser\/([0-9.]+)/i)?.[1] || null;
  } else if (/Firefox\/([0-9.]+)/i.test(ua)) {
    browser_name = "Firefox";
    browser_version = ua.match(/Firefox\/([0-9.]+)/i)?.[1] || null;
  } else if (/CriOS\/([0-9.]+)/i.test(ua)) {
    browser_name = "Chrome";
    browser_version = ua.match(/CriOS\/([0-9.]+)/i)?.[1] || null;
  } else if (/Chrome\/([0-9.]+)/i.test(ua) && !/Chromium/i.test(ua)) {
    browser_name = "Chrome";
    browser_version = ua.match(/Chrome\/([0-9.]+)/i)?.[1] || null;
  } else if (/Version\/([0-9.]+).*Safari/i.test(ua)) {
    browser_name = "Safari";
    browser_version = ua.match(/Version\/([0-9.]+)/i)?.[1] || null;
  } else if (/Safari/i.test(ua)) {
    browser_name = "Safari";
  }

  return {
    device_type,
    device_vendor,
    device_model,
    os_name,
    os_version,
    browser_name,
    browser_version,
    is_bot: false,
    is_ai_bot: false,
    bot_name: null,
  };
}

export function extractReferrerHost(referrer: string | null | undefined, currentHost?: string | null): string | null {
  if (!referrer) return null;
  try {
    const url = new URL(referrer);
    const host = url.hostname.replace(/^www\./i, "").toLowerCase();
    if (!host) return null;
    if (
      host === "ryzena.online" ||
      host === "localhost" ||
      host === "127.0.0.1" ||
      (currentHost && host === currentHost.replace(/^www\./i, "").toLowerCase())
    ) {
      return null;
    }
    return host;
  } catch {
    return null;
  }
}
