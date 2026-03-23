import type { Express } from "express";
import { db } from "../db";
import { paymentSettings, type InsertPaymentSetting } from "@shared/schema";
import { eq, asc } from "drizzle-orm";
import { requireAdminAuth } from "./adminAuth";

export function registerPaymentSettingsRoutes(app: Express): void {
  // Get all payment settings (public - only active for registration page)
  app.get("/api/payment-settings", async (_req, res) => {
    try {
      const settings = await db.select().from(paymentSettings).orderBy(asc(paymentSettings.sortOrder));
      // Return only public info for non-admin
      const publicSettings = settings.map(s => ({
        id: s.id,
        methodId: s.methodId,
        nameAr: s.nameAr,
        nameEn: s.nameEn,
        description: s.description,
        icon: s.icon,
        isActive: s.isActive,
        instructions: s.instructions,
        processingTime: s.processingTime,
        fees: s.fees,
        minAmount: s.minAmount,
        maxAmount: s.maxAmount,
        // Include payment details for manual methods
        accountName: s.accountName,
        accountNumber: s.accountNumber,
        bankName: s.bankName,
        cliqAlias: s.cliqAlias,
        walletNumber: s.walletNumber,
      }));
      res.json(publicSettings);
    } catch (error) {
      console.error("Error fetching payment settings:", error);
      res.status(500).json({ message: "Failed to fetch payment settings" });
    }
  });

  // Get all payment settings for admin (includes sensitive data)
  app.get("/api/admin/payment-settings", requireAdminAuth, async (_req, res) => {
    try {
      const settings = await db.select().from(paymentSettings).orderBy(asc(paymentSettings.sortOrder));
      res.json(settings);
    } catch (error) {
      console.error("Error fetching payment settings:", error);
      res.status(500).json({ message: "Failed to fetch payment settings" });
    }
  });

  // Create payment setting
  app.post("/api/admin/payment-settings", requireAdminAuth, async (req, res) => {
    try {
      const data: InsertPaymentSetting = req.body;
      const [newSetting] = await db.insert(paymentSettings).values(data).returning();
      res.status(201).json(newSetting);
    } catch (error) {
      console.error("Error creating payment setting:", error);
      res.status(500).json({ message: "Failed to create payment setting" });
    }
  });

  // Update payment setting
  app.put("/api/admin/payment-settings/:id", requireAdminAuth, async (req, res) => {
    try {
      const { id, createdAt, updatedAt, ...updateData } = req.body;
      const [updated] = await db
        .update(paymentSettings)
        .set({ ...updateData, updatedAt: new Date() })
        .where(eq(paymentSettings.id, req.params.id))
        .returning();
      if (!updated) {
        return res.status(404).json({ message: "Payment setting not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating payment setting:", error);
      res.status(500).json({ message: "Failed to update payment setting" });
    }
  });

  // Delete payment setting
  app.delete("/api/admin/payment-settings/:id", requireAdminAuth, async (req, res) => {
    try {
      const [deleted] = await db.delete(paymentSettings).where(eq(paymentSettings.id, req.params.id)).returning();
      if (!deleted) {
        return res.status(404).json({ message: "Payment setting not found" });
      }
      res.json({ message: "Payment setting deleted successfully" });
    } catch (error) {
      console.error("Error deleting payment setting:", error);
      res.status(500).json({ message: "Failed to delete payment setting" });
    }
  });

  // Seed default payment methods
  app.post("/api/admin/payment-settings/seed", requireAdminAuth, async (_req, res) => {
    try {
      const existing = await db.select().from(paymentSettings);
      if (existing.length > 0) {
        return res.json({ message: "Payment settings already exist", count: existing.length });
      }

      const defaultMethods: InsertPaymentSetting[] = [
        {
          methodId: 'cliq',
          nameAr: 'كليك CliQ',
          nameEn: 'CliQ',
          description: 'التحويل عبر كليك - الأسرع والأسهل',
          icon: 'Smartphone',
          isActive: true,
          sortOrder: 1,
          cliqAlias: 'ARABIENGLISH',
          accountName: 'عربي مع إنجليزي',
          instructions: 'قم بالتحويل إلى الاسم المستعار كليك ثم ارفع صورة الإيصال',
          processingTime: '1-24 ساعة',
          fees: 'مجاني',
        },
        {
          methodId: 'wallet',
          nameAr: 'المحفظة الإلكترونية',
          nameEn: 'E-Wallet',
          description: 'Orange Money, Zain Cash, أمنية باي',
          icon: 'Wallet',
          isActive: true,
          sortOrder: 2,
          walletNumber: '0799999999',
          instructions: 'قم بالتحويل إلى رقم المحفظة ثم ارفع صورة الإيصال',
          processingTime: '1-24 ساعة',
          fees: 'مجاني',
        },
        {
          methodId: 'card',
          nameAr: 'بطاقة ائتمان',
          nameEn: 'Credit Card',
          description: 'Visa, Mastercard - دفع آمن عبر Stripe',
          icon: 'CreditCard',
          isActive: false,
          sortOrder: 3,
          apiMode: 'sandbox',
          instructions: 'ستتم معالجة الدفع بشكل آمن عبر Stripe',
          processingTime: 'فوري',
          fees: '2.9% + $0.30',
        },
        {
          methodId: 'paypal',
          nameAr: 'باي بال',
          nameEn: 'PayPal',
          description: 'الدفع عبر حساب PayPal',
          icon: 'Globe',
          isActive: true,
          sortOrder: 4,
          apiMode: 'sandbox',
          instructions: 'سيتم توجيهك إلى PayPal لإتمام الدفع',
          processingTime: 'فوري',
          fees: '3.49% + رسوم ثابتة',
        },
        {
          methodId: 'bank',
          nameAr: 'تحويل بنكي',
          nameEn: 'Bank Transfer',
          description: 'تحويل مباشر للحساب البنكي',
          icon: 'Building2',
          isActive: true,
          sortOrder: 5,
          accountName: 'عربي مع إنجليزي للتدريب',
          accountNumber: '0012345678901234',
          bankName: 'البنك العربي',
          iban: 'JO94ARAB0000000012345678901234',
          instructions: 'قم بالتحويل للحساب البنكي ثم ارفع صورة الإيصال',
          processingTime: '1-3 أيام عمل',
          fees: 'حسب البنك',
        },
      ];

      await db.insert(paymentSettings).values(defaultMethods);
      res.status(201).json({ message: "Default payment methods created", count: defaultMethods.length });
    } catch (error) {
      console.error("Error seeding payment settings:", error);
      res.status(500).json({ message: "Failed to seed payment settings" });
    }
  });
}
