import type { Express } from "express";
import { db } from "../db";
import { trainerApplications } from "@shared/schema";
import { desc, eq } from "drizzle-orm";
import { requirePermission } from "./adminAuth";
import { autoAddToCrm } from "../utils/crmAutoAdd";
import { notifyAdmin } from "../utils/adminNotifications";

export function registerTrainerApplicationRoutes(app: Express): void {
  app.post("/api/trainer-apply", async (req, res) => {
    try {
      const {
        fullName, email, phone, whatsapp, gender, country, city, nationality,
        yearsExperience, currentJob, teachingMethod, certifications, bio,
        specializations, targetAudience, teachingLevels,
        hasStudents, currentStudentsCount, canBringStudents,
        availableHours, preferredSchedule, preferredContact,
        heardAboutUs, linkedIn, portfolio, motivation
      } = req.body;

      if (!fullName || !email || !phone || !country) {
        return res.status(400).json({ message: "يرجى ملء جميع الحقول المطلوبة" });
      }
      if (!yearsExperience || !teachingMethod) {
        return res.status(400).json({ message: "يرجى ملء بيانات الخبرة التدريسية" });
      }
      if (!specializations || specializations.length === 0) {
        return res.status(400).json({ message: "يرجى اختيار تخصص واحد على الأقل" });
      }
      if (!hasStudents || !availableHours || !preferredContact) {
        return res.status(400).json({ message: "يرجى ملء بيانات التوفر" });
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ message: "يرجى إدخال بريد إلكتروني صحيح" });
      }

      const existingApplications = await db.select().from(trainerApplications)
        .where(eq(trainerApplications.email, email));
      
      const pendingOrApproved = existingApplications.filter(
        a => a.status === "pending" || a.status === "approved"
      );
      
      if (pendingOrApproved.length > 0) {
        return res.status(400).json({ 
          message: "يوجد طلب مسجل بهذا البريد الإلكتروني بالفعل. إذا كنت بحاجة لتحديث طلبك، يرجى التواصل معنا." 
        });
      }

      const [application] = await db.insert(trainerApplications).values({
        fullName, email, phone, whatsapp, gender, country, city, nationality,
        yearsExperience, currentJob, teachingMethod,
        certifications: certifications || [],
        bio,
        specializations,
        targetAudience: targetAudience || [],
        teachingLevels: teachingLevels || [],
        hasStudents, currentStudentsCount, canBringStudents,
        availableHours,
        preferredSchedule: preferredSchedule || [],
        preferredContact,
        heardAboutUs, linkedIn, portfolio, motivation,
        status: "pending",
      }).returning();

      const utmSource = req.body.utmSource;
      const source = utmSource === "instagram" || utmSource === "facebook" || utmSource === "twitter"
        ? "social_media"
        : utmSource === "google" || utmSource === "ad" ? "ad"
        : utmSource === "whatsapp" ? "whatsapp"
        : utmSource === "referral" ? "referral"
        : "website";

      autoAddToCrm({
        name: fullName,
        email,
        phone,
        whatsapp: whatsapp || null,
        source,
        notes: `طلب تسجيل مدرب - ${country}${utmSource ? ` (المصدر: ${utmSource})` : ""}`,
        tags: ["مدرب محتمل", ...(utmSource ? [`utm:${utmSource}`] : [])],
      }).catch(err => console.error("CRM auto-add failed:", err));

      notifyAdmin('trainer_application', { fullName, email, phone, country, yearsExperience, teachingMethod, specializations });

      return res.json({ success: true, id: application.id, name: fullName });
    } catch (error) {
      console.error("Error submitting trainer application:", error);
      return res.status(500).json({ message: "حدث خطأ أثناء إرسال الطلب" });
    }
  });

  app.get("/api/admin/trainer-applications", requirePermission("trainers"), async (req, res) => {
    try {
      const { status, search } = req.query;
      let query = db.select().from(trainerApplications);

      if (status && status !== "all") {
        query = query.where(eq(trainerApplications.status, status as string)) as any;
      }

      const results = await query.orderBy(desc(trainerApplications.createdAt));

      let filtered = results;
      if (search && (search as string).trim()) {
        const s = (search as string).trim().toLowerCase();
        filtered = results.filter(r =>
          r.fullName.toLowerCase().includes(s) ||
          r.email.toLowerCase().includes(s) ||
          r.phone.includes(s) ||
          r.country.toLowerCase().includes(s)
        );
      }

      return res.json(filtered);
    } catch (error) {
      console.error("Error fetching trainer applications:", error);
      return res.status(500).json({ message: "Failed to fetch applications" });
    }
  });

  app.get("/api/admin/trainer-applications/:id", requirePermission("trainers"), async (req, res) => {
    try {
      const [application] = await db.select().from(trainerApplications)
        .where(eq(trainerApplications.id, req.params.id as string));

      if (!application) {
        return res.status(404).json({ message: "Application not found" });
      }

      return res.json(application);
    } catch (error) {
      console.error("Error fetching trainer application:", error);
      return res.status(500).json({ message: "Failed to fetch application" });
    }
  });

  app.put("/api/admin/trainer-applications/:id", requirePermission("trainers"), async (req, res) => {
    try {
      const { status, adminNotes, centerId } = req.body;

      const updateData: Record<string, any> = { updatedAt: new Date() };
      if (status) updateData.status = status;
      if (adminNotes !== undefined) updateData.adminNotes = adminNotes;
      if (centerId !== undefined) updateData.centerId = centerId || null;

      const [updated] = await db.update(trainerApplications)
        .set(updateData)
        .where(eq(trainerApplications.id, req.params.id as string))
        .returning();

      if (!updated) {
        return res.status(404).json({ message: "Application not found" });
      }

      return res.json(updated);
    } catch (error) {
      console.error("Error updating trainer application:", error);
      return res.status(500).json({ message: "Failed to update application" });
    }
  });

  app.delete("/api/admin/trainer-applications/:id", requirePermission("trainers"), async (req, res) => {
    try {
      const [deleted] = await db.delete(trainerApplications)
        .where(eq(trainerApplications.id, req.params.id as string))
        .returning();

      if (!deleted) {
        return res.status(404).json({ message: "Application not found" });
      }

      return res.json({ success: true });
    } catch (error) {
      console.error("Error deleting trainer application:", error);
      return res.status(500).json({ message: "Failed to delete application" });
    }
  });

  app.get("/api/admin/trainer-applications/stats/summary", requirePermission("trainers"), async (_req, res) => {
    try {
      const all = await db.select().from(trainerApplications);
      const stats = {
        total: all.length,
        pending: all.filter(a => a.status === "pending").length,
        approved: all.filter(a => a.status === "approved").length,
        rejected: all.filter(a => a.status === "rejected").length,
      };
      return res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      return res.status(500).json({ message: "Failed to fetch stats" });
    }
  });
}
