import type { Express } from "express";
import { db } from "../db";
import { registrations, type InsertRegistration } from "@shared/schema";
import { eq, desc } from "drizzle-orm";
import { validateRegistration, isValidUUID } from "../utils/validation";
import { sendWelcomeEmail } from "../utils/emailService";

export function registerRegistrationRoutes(app: Express): void {
  // Get all registrations
  app.get("/api/registrations", async (_req, res) => {
    try {
      const allRegistrations = await db.select().from(registrations).orderBy(desc(registrations.createdAt));
      res.json(allRegistrations);
    } catch (error) {
      console.error("Error fetching registrations:", error);
      res.status(500).json({ message: "Failed to fetch registrations" });
    }
  });

  // Get single registration
  app.get("/api/registrations/:id", async (req, res) => {
    try {
      const [registration] = await db.select().from(registrations).where(eq(registrations.id, req.params.id));
      if (!registration) {
        return res.status(404).json({ message: "Registration not found" });
      }
      res.json(registration);
    } catch (error) {
      console.error("Error fetching registration:", error);
      res.status(500).json({ message: "Failed to fetch registration" });
    }
  });

  // Create new registration
  app.post("/api/registrations", async (req, res) => {
    try {
      const validation = validateRegistration(req.body);
      if (!validation.isValid) {
        return res.status(400).json({ message: validation.errors.join(', '), errors: validation.errors });
      }
      const data = validation.sanitizedData as InsertRegistration;
      const [newRegistration] = await db.insert(registrations).values(data).returning();
      
      // Send welcome email asynchronously (don't block registration response)
      sendWelcomeEmail(newRegistration.email, newRegistration.fullName).catch(err => {
        console.error("Failed to send welcome email:", err);
      });
      
      res.status(201).json(newRegistration);
    } catch (error) {
      console.error("Error creating registration:", error);
      res.status(500).json({ message: "Failed to create registration" });
    }
  });

  // Update registration
  app.put("/api/registrations/:id", async (req, res) => {
    try {
      if (!isValidUUID(req.params.id)) {
        return res.status(400).json({ message: "معرف التسجيل غير صالح" });
      }
      const [updated] = await db
        .update(registrations)
        .set({ ...req.body, updatedAt: new Date() })
        .where(eq(registrations.id, req.params.id))
        .returning();
      if (!updated) {
        return res.status(404).json({ message: "Registration not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating registration:", error);
      res.status(500).json({ message: "Failed to update registration" });
    }
  });

  // Delete registration
  app.delete("/api/registrations/:id", async (req, res) => {
    try {
      const [deleted] = await db.delete(registrations).where(eq(registrations.id, req.params.id)).returning();
      if (!deleted) {
        return res.status(404).json({ message: "Registration not found" });
      }
      res.json({ message: "Registration deleted successfully" });
    } catch (error) {
      console.error("Error deleting registration:", error);
      res.status(500).json({ message: "Failed to delete registration" });
    }
  });
}
