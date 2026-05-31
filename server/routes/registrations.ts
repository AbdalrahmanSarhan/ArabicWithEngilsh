import type { Express } from "express";
import { db } from "../db";
import { registrations, centers, courses, type InsertRegistration } from "@shared/schema";
import { syncStudentProfileBackground } from "../services/studentProfileSync";
import { eq, desc } from "drizzle-orm";
import { validateRegistration, isValidUUID } from "../utils/validation";
import { sendWelcomeEmail } from "../utils/emailService";
import { autoAddToCrm } from "../utils/crmAutoAdd";
import { notifyAdmin } from "../utils/adminNotifications";
import { requireAdminAuth } from "./adminAuth";

// Authoritatively resolve the owning center from the chosen course (never trust
// client-supplied centerId for money decisions). Returns attribution + computed
// commission so the money model is enforced server-side.
async function resolveCenterAttribution(body: any): Promise<{
  centerId: string | null;
  centerName: string | null;
  commissionAmount: number;
  moneyModel: string | null;
}> {
  const none = { centerId: null, centerName: null, commissionAmount: 0, moneyModel: null };

  const courseRef = typeof body.courseType === "string" ? body.courseType.trim() : "";
  if (!courseRef) return none;

  let course: any = null;
  if (isValidUUID(courseRef)) {
    [course] = await db.select().from(courses).where(eq(courses.id, courseRef));
  }
  if (!course) {
    [course] = await db.select().from(courses).where(eq(courses.courseType, courseRef));
  }
  if (!course) {
    [course] = await db.select().from(courses).where(eq(courses.slug, courseRef));
  }
  if (!course || !course.centerId) return none;

  const [center] = await db.select().from(centers).where(eq(centers.id, course.centerId));
  if (!center) return none;

  let commissionAmount = 0;
  if (center.moneyModel === "commission") {
    const finalPrice = Math.max(Number(body.finalPrice) || 0, 0);
    const pct = Math.min(Math.max(Number(center.commissionPercent) || 0, 0), 100);
    commissionAmount = Math.round((finalPrice * pct) / 100);
  }

  return {
    centerId: center.id,
    centerName: center.nameAr,
    commissionAmount,
    moneyModel: center.moneyModel,
  };
}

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

      // Enforce center money model server-side (do not trust client centerId / amounts).
      const attribution = await resolveCenterAttribution(req.body);
      data.centerId = attribution.centerId;
      data.centerName = attribution.centerName;
      data.commissionAmount = attribution.commissionAmount;
      if (attribution.moneyModel === "marketing-only") {
        // Marketing-only centers collect payment themselves — the platform only
        // records the lead. Never mark such a registration as paid here.
        data.paymentStatus = "pending";
        data.commissionAmount = 0;
      }

      const [newRegistration] = await db.insert(registrations).values(data).returning();

      // Keep student dashboard XP/badges in sync if a profile exists.
      syncStudentProfileBackground(newRegistration.email);

      if (newRegistration.courseType) {
        sendWelcomeEmail(newRegistration.email, newRegistration.fullName).catch(err => {
          console.error("Failed to send welcome email:", err);
        });
      }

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

      notifyAdmin('registration', newRegistration);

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
