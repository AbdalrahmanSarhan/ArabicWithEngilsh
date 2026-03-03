import type { Express } from "express";
import { db } from "../db";
import { users } from "@shared/schema";
import { eq, desc } from "drizzle-orm";
import { requireAdminAuth } from "./adminAuth";

export function registerUserRoutes(app: Express): void {
  app.get("/api/users", async (_req, res) => {
    try {
      const allUsers = await db.select().from(users).orderBy(desc(users.createdAt));
      res.json(allUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.get("/api/users/:id", async (req, res) => {
    try {
      const [user] = await db.select().from(users).where(eq(users.id, req.params.id));
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.put("/api/users/:id", requireAdminAuth, async (req, res) => {
    try {
      const [updated] = await db
        .update(users)
        .set({ ...req.body, updatedAt: new Date() })
        .where(eq(users.id, req.params.id))
        .returning();
      if (!updated) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ message: "Failed to update user" });
    }
  });
}
