import type { Express } from "express";
import { db } from "../db";
import { exchangeRates, type InsertExchangeRate } from "@shared/schema";
import { eq, asc } from "drizzle-orm";
import { requireAdminAuth, requirePermission } from "./adminAuth";

export function registerExchangeRateRoutes(app: Express): void {
  app.get("/api/exchange-rates", async (_req, res) => {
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

  app.get("/api/admin/exchange-rates", requireAdminAuth as any, requirePermission('settings') as any, async (_req, res) => {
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
  });

  app.post("/api/admin/exchange-rates", requireAdminAuth as any, requirePermission('settings') as any, async (req, res) => {
    try {
      const body = req.body;
      const data: InsertExchangeRate = {
        currencyCode: body.currencyCode?.toUpperCase(),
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
  });

  app.put("/api/admin/exchange-rates/:id", requireAdminAuth as any, requirePermission('settings') as any, async (req, res) => {
    try {
      const body = req.body;
      const updateData: Record<string, any> = { updatedAt: new Date() };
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
  });

  app.delete("/api/admin/exchange-rates/:id", requireAdminAuth as any, requirePermission('settings') as any, async (req, res) => {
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
  });
}
