import type { Express } from "express";
import { db } from "../db";
import { payments, registrations, centers, type InsertPayment } from "@shared/schema";
import { eq, desc } from "drizzle-orm";
import { validatePayment, isValidUUID } from "../utils/validation";
import { requireAdminAuth } from "./adminAuth";
import { notifyAdmin } from "../utils/adminNotifications";

export function registerPaymentRoutes(app: Express): void {
  // Get all payments
  app.get("/api/payments", async (_req, res) => {
    try {
      const allPayments = await db.select().from(payments).orderBy(desc(payments.createdAt));
      res.json(allPayments);
    } catch (error) {
      console.error("Error fetching payments:", error);
      res.status(500).json({ message: "Failed to fetch payments" });
    }
  });

  // Get payments by registration
  app.get("/api/payments/registration/:registrationId", async (req, res) => {
    try {
      const registrationPayments = await db
        .select()
        .from(payments)
        .where(eq(payments.registrationId, req.params.registrationId))
        .orderBy(desc(payments.createdAt));
      res.json(registrationPayments);
    } catch (error) {
      console.error("Error fetching payments:", error);
      res.status(500).json({ message: "Failed to fetch payments" });
    }
  });

  // Get single payment
  app.get("/api/payments/:id", async (req, res) => {
    try {
      const [payment] = await db.select().from(payments).where(eq(payments.id, req.params.id));
      if (!payment) {
        return res.status(404).json({ message: "Payment not found" });
      }
      res.json(payment);
    } catch (error) {
      console.error("Error fetching payment:", error);
      res.status(500).json({ message: "Failed to fetch payment" });
    }
  });

  // Create new payment
  app.post("/api/payments", async (req, res) => {
    try {
      const validation = validatePayment(req.body);
      if (!validation.isValid) {
        return res.status(400).json({ message: validation.errors.join(', '), errors: validation.errors });
      }
      const data = validation.sanitizedData as InsertPayment;

      // Money-model enforcement: marketing-only centers collect payment themselves.
      // The platform must never create a payment record for a registration owned by
      // a marketing-only center (lead-only flow). Center is derived authoritatively
      // from the registration, never trusted from the payment payload.
      if (data.registrationId) {
        const [reg] = await db
          .select({ centerId: registrations.centerId })
          .from(registrations)
          .where(eq(registrations.id, data.registrationId));
        if (reg?.centerId) {
          const [center] = await db
            .select({ moneyModel: centers.moneyModel })
            .from(centers)
            .where(eq(centers.id, reg.centerId));
          if (center?.moneyModel === "marketing-only") {
            return res.status(403).json({
              message: "هذا المركز يعتمد على التسويق فقط، ويتم الدفع مباشرةً لدى المركز. لا يمكن إنشاء عملية دفع عبر المنصّة.",
            });
          }
        }
      }

      const [newPayment] = await db.insert(payments).values(data).returning();

      notifyAdmin('payment', newPayment);

      res.status(201).json(newPayment);
    } catch (error) {
      console.error("Error creating payment:", error);
      res.status(500).json({ message: "Failed to create payment" });
    }
  });

  // Update payment status
  app.put("/api/payments/:id", requireAdminAuth, async (req, res) => {
    try {
      if (!isValidUUID(req.params.id)) {
        return res.status(400).json({ message: "معرف الدفعة غير صالح" });
      }
      const [updated] = await db
        .update(payments)
        .set({ ...req.body, updatedAt: new Date() })
        .where(eq(payments.id, req.params.id))
        .returning();
      if (!updated) {
        return res.status(404).json({ message: "Payment not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating payment:", error);
      res.status(500).json({ message: "Failed to update payment" });
    }
  });
}
