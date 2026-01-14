import type { Express } from "express";
import { db } from "../db";
import { payments, type InsertPayment } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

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
      const data: InsertPayment = req.body;
      const [newPayment] = await db.insert(payments).values(data).returning();
      res.status(201).json(newPayment);
    } catch (error) {
      console.error("Error creating payment:", error);
      res.status(500).json({ message: "Failed to create payment" });
    }
  });

  // Update payment status
  app.put("/api/payments/:id", async (req, res) => {
    try {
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
