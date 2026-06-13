import type { Express } from "express";
import { db } from "../db";
import { courses, centers, type InsertCourse } from "@shared/schema";
import { eq, and, desc, asc } from "drizzle-orm";
import { validateCourse, isValidUUID, sanitizeString } from "../utils/validation";
import { requireAdminAuth } from "./adminAuth";

export function registerCourseRoutes(app: Express): void {
  app.get("/api/courses", requireAdminAuth, async (_req, res) => {
    try {
      const allCourses = await db.select().from(courses).where(eq(courses.approvalStatus, "approved")).orderBy(asc(courses.sortOrder), desc(courses.createdAt));
      res.json(allCourses);
    } catch (error) {
      console.error("Error fetching courses:", error);
      res.status(500).json({ message: "Failed to fetch courses" });
    }
  });

  app.get("/api/courses/active", async (_req, res) => {
    try {
      const activeCourses = await db.select().from(courses).where(and(eq(courses.isActive, true), eq(courses.approvalStatus, "approved"))).orderBy(asc(courses.sortOrder), desc(courses.createdAt));
      res.json(activeCourses);
    } catch (error) {
      console.error("Error fetching active courses:", error);
      res.status(500).json({ message: "Failed to fetch active courses" });
    }
  });

  app.get("/api/courses/slug/:slug", async (req, res) => {
    try {
      const [course] = await db.select().from(courses).where(eq(courses.slug, req.params.slug));
      if (!course || course.approvalStatus !== "approved" || !course.isActive) {
        return res.status(404).json({ message: "Course not found" });
      }
      res.json(course);
    } catch (error) {
      console.error("Error fetching course by slug:", error);
      res.status(500).json({ message: "Failed to fetch course" });
    }
  });

  app.get("/api/courses/:id", async (req, res) => {
    try {
      const [course] = await db.select().from(courses).where(eq(courses.id, req.params.id));
      if (!course || course.approvalStatus !== "approved" || !course.isActive) {
        return res.status(404).json({ message: "Course not found" });
      }
      res.json(course);
    } catch (error) {
      console.error("Error fetching course:", error);
      res.status(500).json({ message: "Failed to fetch course" });
    }
  });

  // ----- Admin moderation of center-submitted courses -----
  app.get("/api/admin/courses/pending", requireAdminAuth, async (_req, res) => {
    try {
      const pending = await db
        .select({ course: courses, centerNameAr: centers.nameAr, centerSlug: centers.slug })
        .from(courses)
        .leftJoin(centers, eq(courses.centerId, centers.id))
        .where(eq(courses.approvalStatus, "pending"))
        .orderBy(desc(courses.createdAt));
      res.json(pending.map((r) => ({ ...r.course, centerNameAr: r.centerNameAr, centerSlug: r.centerSlug })));
    } catch (error) {
      console.error("Error fetching pending courses:", error);
      res.status(500).json({ message: "Failed to fetch pending courses" });
    }
  });

  app.post("/api/courses/:id/review", requireAdminAuth, async (req, res) => {
    try {
      if (!isValidUUID(req.params.id)) {
        return res.status(400).json({ message: "معرف الدورة غير صالح" });
      }
      const action = String(req.body?.action || "").toLowerCase();
      if (action !== "approve" && action !== "reject") {
        return res.status(400).json({ message: "الإجراء غير صالح (approve/reject)" });
      }
      const notes = sanitizeString(req.body?.notes) || null;
      const [updated] = await db
        .update(courses)
        .set({
          approvalStatus: action === "approve" ? "approved" : "rejected",
          isActive: action === "approve",
          reviewNotes: action === "reject" ? notes : null,
          updatedAt: new Date(),
        })
        .where(eq(courses.id, req.params.id))
        .returning();
      if (!updated) {
        return res.status(404).json({ message: "Course not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error reviewing course:", error);
      res.status(500).json({ message: "Failed to review course" });
    }
  });

  app.post("/api/courses", requireAdminAuth, async (req, res) => {
    try {
      const validation = validateCourse(req.body);
      if (!validation.isValid) {
        return res.status(400).json({ message: validation.errors.join(', '), errors: validation.errors });
      }
      const data = validation.sanitizedData as InsertCourse;
      const [newCourse] = await db.insert(courses).values(data).returning();
      res.status(201).json(newCourse);
    } catch (error) {
      console.error("Error creating course:", error);
      res.status(500).json({ message: "Failed to create course" });
    }
  });

  app.put("/api/courses/:id", requireAdminAuth, async (req, res) => {
    try {
      if (!isValidUUID(req.params.id)) {
        return res.status(400).json({ message: "معرف الدورة غير صالح" });
      }
      const validation = validateCourse(req.body);
      if (!validation.isValid) {
        return res.status(400).json({ message: validation.errors.join(', '), errors: validation.errors });
      }
      const [updated] = await db
        .update(courses)
        .set({ ...validation.sanitizedData, updatedAt: new Date() })
        .where(eq(courses.id, req.params.id))
        .returning();
      if (!updated) {
        return res.status(404).json({ message: "Course not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating course:", error);
      res.status(500).json({ message: "Failed to update course" });
    }
  });

  app.put("/api/courses/:id/sort-order", requireAdminAuth, async (req, res) => {
    try {
      const { sortOrder } = req.body;
      if (typeof sortOrder !== 'number') {
        return res.status(400).json({ message: "Sort order must be a number" });
      }
      const [updated] = await db
        .update(courses)
        .set({ sortOrder, updatedAt: new Date() })
        .where(eq(courses.id, req.params.id))
        .returning();
      if (!updated) {
        return res.status(404).json({ message: "Course not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating sort order:", error);
      res.status(500).json({ message: "Failed to update sort order" });
    }
  });

  app.delete("/api/courses/:id", requireAdminAuth, async (req, res) => {
    try {
      const [deleted] = await db.delete(courses).where(eq(courses.id, req.params.id)).returning();
      if (!deleted) {
        return res.status(404).json({ message: "Course not found" });
      }
      res.json({ message: "Course deleted successfully" });
    } catch (error) {
      console.error("Error deleting course:", error);
      res.status(500).json({ message: "Failed to delete course" });
    }
  });
}
