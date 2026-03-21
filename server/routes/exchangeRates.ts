import type { Express, Request, Response, RequestHandler } from "express";
import { db } from "../db";
import { exchangeRates, type InsertExchangeRate } from "@shared/schema";
import { eq, asc } from "drizzle-orm";
import { requireAdminAuth, requirePermission } from "./adminAuth";

interface ExchangeRateUpdate {
  currencyCode?: string;
  currencyNameAr?: string;
  currencyNameEn?: string;
  symbol?: string;
  rateToUsd?: number;
  flag?: string | null;
  dialCode?: string | null;
  isActive?: boolean;
  sortOrder?: number;
  updatedAt?: Date;
}

const countryToCurrency: Record<string, string> = {
  // Arab countries
  JO: 'JOD', SA: 'SAR', AE: 'AED', KW: 'KWD', BH: 'BHD', QA: 'QAR', OM: 'OMR',
  EG: 'EGP', IQ: 'IQD', LB: 'LBP', SY: 'SYP', YE: 'YER', MA: 'MAD', DZ: 'DZD',
  TN: 'TND', SD: 'SDG', LY: 'LYD', PS: 'ILS', IL: 'ILS',
  MR: 'MRU', SO: 'SOS', DJ: 'DJF', KM: 'KMF',
  // Europe
  GB: 'GBP', FR: 'EUR', DE: 'EUR', IT: 'EUR', ES: 'EUR', NL: 'EUR', BE: 'EUR',
  AT: 'EUR', PT: 'EUR', IE: 'EUR', FI: 'EUR', GR: 'EUR', LU: 'EUR', MT: 'EUR',
  CY: 'EUR', SK: 'EUR', SI: 'EUR', EE: 'EUR', LV: 'EUR', LT: 'EUR', HR: 'EUR',
  SE: 'SEK', NO: 'NOK', DK: 'DKK', PL: 'PLN', CZ: 'CZK', HU: 'HUF',
  RO: 'RON', BG: 'BGN', CH: 'CHF',
  // Turkey
  TR: 'TRY',
  // Americas
  US: 'USD', CA: 'CAD', MX: 'MXN', BR: 'BRL', AR: 'ARS', CL: 'CLP', CO: 'COP',
  // Asia Pacific
  IN: 'INR', PK: 'PKR', BD: 'BDT', MY: 'MYR', ID: 'IDR', SG: 'SGD',
  TH: 'THB', PH: 'PHP', VN: 'VND', JP: 'JPY', KR: 'KRW', CN: 'CNY',
  HK: 'HKD', TW: 'TWD', AU: 'AUD', NZ: 'NZD',
  // Africa (non-Arab)
  NG: 'NGN', ZA: 'ZAR', KE: 'KES', GH: 'GHS', ET: 'ETB', TZ: 'TZS',
  // Central Asia
  RU: 'RUB', UA: 'UAH', KZ: 'KZT', UZ: 'UZS', GE: 'GEL', AZ: 'AZN',
};

let geoCache: Record<string, { country: string; currency: string; timestamp: number }> = {};
const GEO_CACHE_TTL = 24 * 60 * 60 * 1000;

function cleanGeoCache() {
  const now = Date.now();
  const entries = Object.entries(geoCache);
  if (entries.length > 5000) {
    geoCache = Object.fromEntries(
      entries.filter(([, v]) => now - v.timestamp < GEO_CACHE_TTL).slice(-2000)
    );
  }
}

export function registerExchangeRateRoutes(app: Express): void {
  app.get("/api/geo-currency", async (req: Request, res: Response) => {
    try {
      const forwarded = req.headers['x-forwarded-for'];
      const ip = typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : req.socket.remoteAddress || '';

      if (ip && geoCache[ip] && Date.now() - geoCache[ip].timestamp < GEO_CACHE_TTL) {
        return res.json(geoCache[ip]);
      }

      const geoRes = await fetch(`http://ip-api.com/json/${ip}?fields=status,countryCode`);
      const geoData = await geoRes.json();

      if (geoData.status === 'success' && geoData.countryCode) {
        const countryCode = geoData.countryCode.toUpperCase();
        const currency = countryToCurrency[countryCode] || 'USD';
        const result = { country: countryCode, currency, timestamp: Date.now() };
        geoCache[ip] = result;
        cleanGeoCache();
        res.json({ country: countryCode, currency });
      } else {
        res.json({ country: null, currency: null });
      }
    } catch (error) {
      console.error("Geo-currency detection error:", error);
      res.json({ country: null, currency: null });
    }
  });

  app.get("/api/exchange-rates", async (_req: Request, res: Response) => {
    try {
      const rates = await db
        .select()
        .from(exchangeRates)
        .where(eq(exchangeRates.isActive, true))
        .orderBy(asc(exchangeRates.sortOrder));
      res.json(rates);
    } catch (error) {
      console.error("Error fetching exchange rates:", error);
      res.status(500).json({ message: "Failed to fetch exchange rates" });
    }
  });

  app.get("/api/admin/exchange-rates",
    requireAdminAuth as RequestHandler,
    requirePermission('settings') as RequestHandler,
    async (_req: Request, res: Response) => {
      try {
        const rates = await db
          .select()
          .from(exchangeRates)
          .orderBy(asc(exchangeRates.sortOrder));
        res.json(rates);
      } catch (error) {
        console.error("Error fetching exchange rates:", error);
        res.status(500).json({ message: "Failed to fetch exchange rates" });
      }
    }
  );

  app.post("/api/admin/exchange-rates",
    requireAdminAuth as RequestHandler,
    requirePermission('settings') as RequestHandler,
    async (req: Request, res: Response) => {
      try {
        const body = req.body;
        if (!body.currencyCode || !body.currencyNameAr || !body.symbol) {
          return res.status(400).json({ message: "Currency code, Arabic name, and symbol are required" });
        }
        if (body.rateToUsd !== undefined && (typeof body.rateToUsd !== 'number' || body.rateToUsd <= 0)) {
          return res.status(400).json({ message: "Exchange rate must be a positive number" });
        }
        const data: InsertExchangeRate = {
          currencyCode: body.currencyCode.toUpperCase(),
          currencyNameAr: body.currencyNameAr,
          currencyNameEn: body.currencyNameEn,
          symbol: body.symbol,
          rateToUsd: body.rateToUsd || 1,
          flag: body.flag || null,
          dialCode: body.dialCode || null,
          isActive: body.isActive !== undefined ? body.isActive : true,
          sortOrder: body.sortOrder || 0,
        };
        const [created] = await db.insert(exchangeRates).values(data).returning();
        res.status(201).json(created);
      } catch (error) {
        console.error("Error creating exchange rate:", error);
        res.status(500).json({ message: "Failed to create exchange rate" });
      }
    }
  );

  app.put("/api/admin/exchange-rates/:id",
    requireAdminAuth as RequestHandler,
    requirePermission('settings') as RequestHandler,
    async (req: Request, res: Response) => {
      try {
        const body = req.body;
        if (body.rateToUsd !== undefined && (typeof body.rateToUsd !== 'number' || body.rateToUsd <= 0)) {
          return res.status(400).json({ message: "Exchange rate must be a positive number" });
        }
        const updateData: ExchangeRateUpdate = { updatedAt: new Date() };
        if (body.currencyCode !== undefined) updateData.currencyCode = body.currencyCode.toUpperCase();
        if (body.currencyNameAr !== undefined) updateData.currencyNameAr = body.currencyNameAr;
        if (body.currencyNameEn !== undefined) updateData.currencyNameEn = body.currencyNameEn;
        if (body.symbol !== undefined) updateData.symbol = body.symbol;
        if (body.rateToUsd !== undefined) updateData.rateToUsd = body.rateToUsd;
        if (body.flag !== undefined) updateData.flag = body.flag;
        if (body.dialCode !== undefined) updateData.dialCode = body.dialCode;
        if (body.isActive !== undefined) updateData.isActive = body.isActive;
        if (body.sortOrder !== undefined) updateData.sortOrder = body.sortOrder;

        const [updated] = await db
          .update(exchangeRates)
          .set(updateData)
          .where(eq(exchangeRates.id, req.params.id))
          .returning();
        if (!updated) {
          return res.status(404).json({ message: "Exchange rate not found" });
        }
        res.json(updated);
      } catch (error) {
        console.error("Error updating exchange rate:", error);
        res.status(500).json({ message: "Failed to update exchange rate" });
      }
    }
  );

  app.delete("/api/admin/exchange-rates/:id",
    requireAdminAuth as RequestHandler,
    requirePermission('settings') as RequestHandler,
    async (req: Request, res: Response) => {
      try {
        const [deleted] = await db
          .delete(exchangeRates)
          .where(eq(exchangeRates.id, req.params.id))
          .returning();
        if (!deleted) {
          return res.status(404).json({ message: "Exchange rate not found" });
        }
        res.json({ message: "Exchange rate deleted successfully" });
      } catch (error) {
        console.error("Error deleting exchange rate:", error);
        res.status(500).json({ message: "Failed to delete exchange rate" });
      }
    }
  );
}
