import type { Express } from "express";
import { db } from "../db";
import { registrations, siteSettings, type InsertRegistration } from "@shared/schema";
import { eq, desc } from "drizzle-orm";
import { validateRegistration, isValidUUID } from "../utils/validation";
import { sendWelcomeEmail, sendAdminRegistrationNotification } from "../utils/emailService";
import { sendWhatsAppNotification, formatRegistrationMessage } from "../utils/whatsappNotification";
import { sendTelegramNotification, formatRegistrationMessageTelegram } from "../utils/telegramNotification";
import { autoAddToCrm } from "../utils/crmAutoAdd";
import { requireAdminAuth } from "./adminAuth";

export function registerRegistrationRoutes(app: Express): void {
  // Get all registrations (admin only)
  app.get("/api/registrations", requireAdminAuth, async (_req, res) => {
    try {
      const allRegistrations = await db.select().from(registrations).orderBy(desc(registrations.createdAt));
      res.json(allRegistrations);
    } catch (error) {
      console.error("Error fetching registrations:", error);
      res.status(500).json({ message: "Failed to fetch registrations" });
    }
  });

  // Get single registration (admin only)
  app.get("/api/registrations/:id", requireAdminAuth, async (req, res) => {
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
      
      sendWelcomeEmail(newRegistration.email, newRegistration.fullName).catch(err => {
        console.error("Failed to send welcome email:", err);
      });

      const utmSource = req.body.utmSource;
      const source = utmSource === "instagram" ? "social_media"
        : utmSource === "facebook" ? "social_media"
        : utmSource === "twitter" ? "social_media"
        : utmSource === "google" ? "ad"
        : utmSource === "whatsapp" ? "whatsapp"
        : utmSource === "referral" ? "referral"
        : utmSource === "ad" ? "ad"
        : "website";

      autoAddToCrm({
        name: newRegistration.fullName,
        email: newRegistration.email,
        phone: newRegistration.phone || null,
        whatsapp: newRegistration.whatsapp || null,
        source,
        notes: `تسجيل جديد من الموقع${utmSource ? ` (المصدر: ${utmSource})` : ""}`,
        tags: ["تسجيل من الموقع", ...(utmSource ? [`utm:${utmSource}`] : [])],
      }).catch(err => console.error("CRM auto-add failed:", err));

      (async () => {
        try {
          const rows = await db.select().from(siteSettings).limit(1);
          const settings = rows[0]?.settings;
          const ns = settings?.notificationSettings;
          if (!ns) return;

          if (ns.whatsappNotificationsEnabled && ns.whatsappNotificationNumber && ns.callmebotApiKey) {
            const message = formatRegistrationMessage(newRegistration);
            sendWhatsAppNotification(ns.whatsappNotificationNumber, ns.callmebotApiKey, message)
              .catch(err => console.error("WhatsApp notification failed:", err));
          }

          if (ns.telegramNotificationsEnabled && ns.telegramBotToken && ns.telegramChatId) {
            const telegramMessage = formatRegistrationMessageTelegram(newRegistration);
            sendTelegramNotification(ns.telegramBotToken, ns.telegramChatId, telegramMessage)
              .catch(err => console.error("Telegram notification failed:", err));
          }

          if (ns.emailNotificationsEnabled && ns.adminNotificationEmail) {
            sendAdminRegistrationNotification(ns.adminNotificationEmail, newRegistration)
              .catch(err => console.error("Admin email notification failed:", err));
          }
        } catch (err) {
          console.error("Failed to check notification settings:", err);
        }
      })();

      res.status(201).json(newRegistration);
    } catch (error) {
      console.error("Error creating registration:", error);
      res.status(500).json({ message: "Failed to create registration" });
    }
  });

  // Update registration
  app.put("/api/registrations/:id", requireAdminAuth, async (req, res) => {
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
  app.delete("/api/registrations/:id", requireAdminAuth, async (req, res) => {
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
