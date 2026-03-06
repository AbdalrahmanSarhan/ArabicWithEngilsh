import type { Request, Response, NextFunction } from "express";
import { db } from "../db";
import { contentProtectionSettings, defaultContentProtectionSettings } from "@shared/schema";

const AI_BOT_PATTERNS = [
  "GPTBot",
  "ChatGPT-User",
  "OAI-SearchBot",
  "CCBot",
  "anthropic-ai",
  "Claude-Web",
  "ClaudeBot",
  "Google-Extended",
  "Bytespider",
  "PerplexityBot",
  "Applebot-Extended",
  "Diffbot",
  "ImagesiftBot",
  "Omgilibot",
  "YouBot",
  "Cohere-ai",
];

const SCRAPER_PATTERNS = [
  "HTTrack",
  "WebCopier",
  "wget",
  "curl",
  "Scrapy",
  "python-requests",
  "node-fetch",
  "axios",
  "Go-http-client",
  "Java/",
  "libwww-perl",
  "Mechanize",
  "Electron",
  "PhantomJS",
  "HeadlessChrome",
  "Puppeteer",
  "Playwright",
  "SiteDownloader",
  "WebReaper",
  "Offline Explorer",
  "PageArchiver",
  "SavePage",
];

const LEGITIMATE_BOTS = [
  "Googlebot",
  "Bingbot",
  "bingbot",
  "Slurp",
  "DuckDuckBot",
  "Baiduspider",
  "YandexBot",
  "facebookexternalhit",
  "Twitterbot",
  "LinkedInBot",
  "WhatsApp",
  "TelegramBot",
  "Discordbot",
];

interface CachedProtectionSettings {
  blockAIBots: boolean;
  blockScrapers: boolean;
  enableCSP: boolean;
  blockIframeEmbed: boolean;
  blockCrossOriginAccess: boolean;
}

let cachedSettings: CachedProtectionSettings | null = null;
let cacheTimestamp = 0;
const CACHE_TTL = 60_000;

export async function getProtectionSettings(): Promise<CachedProtectionSettings> {
  const now = Date.now();
  if (cachedSettings && now - cacheTimestamp < CACHE_TTL) {
    return cachedSettings;
  }
  try {
    const rows = await db.select().from(contentProtectionSettings).limit(1);
    const settings = rows.length > 0 ? rows[0].settings : defaultContentProtectionSettings;
    cachedSettings = {
      blockAIBots: (settings as any).blockAIBots ?? true,
      blockScrapers: (settings as any).blockScrapers ?? true,
      enableCSP: (settings as any).enableCSP ?? true,
      blockIframeEmbed: (settings as any).blockIframeEmbed ?? true,
      blockCrossOriginAccess: (settings as any).blockCrossOriginAccess ?? true,
    };
    cacheTimestamp = now;
    return cachedSettings;
  } catch {
    return { blockAIBots: true, blockScrapers: true, enableCSP: true, blockIframeEmbed: true, blockCrossOriginAccess: true };
  }
}

export function clearBotProtectionCache(): void {
  cachedSettings = null;
  cacheTimestamp = 0;
}

function isLegitimateBot(ua: string): boolean {
  return LEGITIMATE_BOTS.some((bot) => ua.includes(bot));
}

function isAIBot(ua: string): boolean {
  return AI_BOT_PATTERNS.some((bot) => ua.includes(bot));
}

function isScraper(ua: string): boolean {
  return SCRAPER_PATTERNS.some((bot) => ua.includes(bot));
}

export async function botProtectionMiddleware(req: Request, res: Response, next: NextFunction): Promise<void> {
  if (req.path.startsWith("/api/")) {
    next();
    return;
  }

  const ua = req.headers["user-agent"] || "";

  if (isLegitimateBot(ua)) {
    next();
    return;
  }

  const protectionSettings = await getProtectionSettings();

  if (!ua && protectionSettings.blockScrapers) {
    res.status(403).set("Content-Type", "text/plain; charset=utf-8").send("Access denied. This content is protected by copyright.\nالوصول مرفوض. هذا المحتوى محمي بحقوق الملكية الفكرية.");
    return;
  }

  if (protectionSettings.blockAIBots && isAIBot(ua)) {
    res.status(403).set("Content-Type", "text/plain; charset=utf-8").send("Access denied. This content is protected by copyright.\nالوصول مرفوض. هذا المحتوى محمي بحقوق الملكية الفكرية.");
    return;
  }

  if (protectionSettings.blockScrapers && isScraper(ua)) {
    res.status(403).set("Content-Type", "text/plain; charset=utf-8").send("Access denied. This content is protected by copyright.\nالوصول مرفوض. هذا المحتوى محمي بحقوق الملكية الفكرية.");
    return;
  }

  next();
}
