import type { Express, Request, Response, NextFunction } from "express";
import { db } from "../db";
import { adminUsers, defaultPermissions, type AdminPermissions, type AdminRole } from "@shared/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { notifyAdmin } from "../utils/adminNotifications";

declare module 'express-session' {
  interface SessionData {
    adminUserId?: string;
    adminRole?: string;
    adminPermissions?: AdminPermissions;
  }
}

export interface AuthenticatedRequest extends Request {
  adminUser?: {
    id: string;
    email: string;
    name: string;
    role: string;
    permissions: AdminPermissions;
  };
}

export function requireAdminAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.session?.adminUserId) {
    return res.status(401).json({ message: "غير مصرح - يجب تسجيل الدخول" });
  }
  next();
}

export function requirePermission(permission: keyof AdminPermissions) {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.session?.adminUserId) {
      return res.status(401).json({ message: "غير مصرح - يجب تسجيل الدخول" });
    }
    let permissions = req.session.adminPermissions;
    if (!permissions || !(permission in permissions)) {
      try {
        const [user] = await db.select().from(adminUsers).where(eq(adminUsers.id, req.session.adminUserId));
        if (user) {
          permissions = user.permissions || defaultPermissions[user.role as AdminRole] || defaultPermissions.viewer;
          req.session.adminPermissions = permissions;
        }
      } catch (e) {
        console.error("Error refreshing permissions:", e);
      }
    }
    if (!permissions || !permissions[permission]) {
      return res.status(403).json({ message: "لا تملك صلاحية الوصول لهذا القسم" });
    }
    next();
  };
}

export function registerAdminAuthRoutes(app: Express): void {
  app.post("/api/admin/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ message: "البريد الإلكتروني وكلمة المرور مطلوبان" });
      }

      const [user] = await db.select().from(adminUsers).where(eq(adminUsers.email, email.toLowerCase().trim()));
      
      if (!user) {
        return res.status(401).json({ message: "البريد الإلكتروني أو كلمة المرور غير صحيحة" });
      }

      if (!user.isActive) {
        return res.status(403).json({ message: "الحساب معطل - تواصل مع المسؤول" });
      }

      const isValidPassword = await bcrypt.compare(password, user.passwordHash);
      if (!isValidPassword) {
        return res.status(401).json({ message: "البريد الإلكتروني أو كلمة المرور غير صحيحة" });
      }

      const permissions = user.permissions || defaultPermissions[user.role as AdminRole] || defaultPermissions.viewer;

      req.session.adminUserId = user.id;
      req.session.adminRole = user.role;
      req.session.adminPermissions = permissions;

      // Ensure session is saved before responding
      req.session.save(async (err) => {
        if (err) {
          console.error("Session save error:", err);
          return res.status(500).json({ message: "حدث خطأ في إنشاء الجلسة" });
        }

        try {
          await db.update(adminUsers).set({ lastLoginAt: new Date() }).where(eq(adminUsers.id, user.id));
        } catch (updateErr) {
          console.error("Update last login error:", updateErr);
        }

        notifyAdmin('admin_login', { email: user.email, name: user.name, role: user.role });

        res.json({
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            permissions,
          },
        });
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "حدث خطأ أثناء تسجيل الدخول" });
    }
  });

  app.post("/api/admin/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "حدث خطأ أثناء تسجيل الخروج" });
      }
      res.json({ message: "تم تسجيل الخروج بنجاح" });
    });
  });

  app.get("/api/admin/auth/me", async (req, res) => {
    if (!req.session?.adminUserId) {
      return res.status(401).json({ message: "غير مسجل الدخول" });
    }

    try {
      const [user] = await db.select().from(adminUsers).where(eq(adminUsers.id, req.session.adminUserId));
      
      if (!user || !user.isActive) {
        req.session.destroy(() => {});
        return res.status(401).json({ message: "الجلسة منتهية" });
      }

      const permissions = user.permissions || defaultPermissions[user.role as AdminRole] || defaultPermissions.viewer;

      res.json({
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          permissions,
        },
      });
    } catch (error) {
      console.error("Auth check error:", error);
      res.status(500).json({ message: "حدث خطأ" });
    }
  });

  app.get("/api/admin/users", requirePermission('adminUsers'), async (_req, res) => {
    try {
      const users = await db.select({
        id: adminUsers.id,
        email: adminUsers.email,
        name: adminUsers.name,
        role: adminUsers.role,
        permissions: adminUsers.permissions,
        isActive: adminUsers.isActive,
        lastLoginAt: adminUsers.lastLoginAt,
        createdAt: adminUsers.createdAt,
      }).from(adminUsers);
      res.json(users);
    } catch (error) {
      console.error("Error fetching admin users:", error);
      res.status(500).json({ message: "فشل في جلب المستخدمين" });
    }
  });

  app.post("/api/admin/users", requirePermission('adminUsers'), async (req, res) => {
    try {
      const { email, password, name, role, permissions, isActive } = req.body;

      if (!email || !password || !name) {
        return res.status(400).json({ message: "البريد الإلكتروني واسم المستخدم وكلمة المرور مطلوبة" });
      }

      if (password.length < 6) {
        return res.status(400).json({ message: "كلمة المرور يجب أن تكون 6 أحرف على الأقل" });
      }

      const [existing] = await db.select().from(adminUsers).where(eq(adminUsers.email, email.toLowerCase().trim()));
      if (existing) {
        return res.status(400).json({ message: "البريد الإلكتروني مستخدم بالفعل" });
      }

      const passwordHash = await bcrypt.hash(password, 12);
      const validRole = ['super_admin', 'admin', 'moderator', 'viewer'].includes(role) ? role : 'viewer';

      const [newUser] = await db.insert(adminUsers).values({
        email: email.toLowerCase().trim(),
        passwordHash,
        name: name.trim(),
        role: validRole,
        permissions: permissions || defaultPermissions[validRole as AdminRole],
        isActive: isActive !== false,
      }).returning();

      res.status(201).json({
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
        permissions: newUser.permissions,
        isActive: newUser.isActive,
        createdAt: newUser.createdAt,
      });
    } catch (error) {
      console.error("Error creating admin user:", error);
      res.status(500).json({ message: "فشل في إنشاء المستخدم" });
    }
  });

  app.put("/api/admin/users/:id", requirePermission('adminUsers'), async (req, res) => {
    try {
      const { id } = req.params;
      const { email, password, name, role, permissions, isActive } = req.body;

      const updateData: any = { updatedAt: new Date() };

      if (email) updateData.email = email.toLowerCase().trim();
      if (name) updateData.name = name.trim();
      if (role && ['super_admin', 'admin', 'moderator', 'viewer'].includes(role)) {
        updateData.role = role;
      }
      if (permissions) updateData.permissions = permissions;
      if (typeof isActive === 'boolean') updateData.isActive = isActive;

      if (password && password.length >= 6) {
        updateData.passwordHash = await bcrypt.hash(password, 12);
      }

      const [updated] = await db.update(adminUsers).set(updateData).where(eq(adminUsers.id, id as string)).returning();

      if (!updated) {
        return res.status(404).json({ message: "المستخدم غير موجود" });
      }

      res.json({
        id: updated.id,
        email: updated.email,
        name: updated.name,
        role: updated.role,
        permissions: updated.permissions,
        isActive: updated.isActive,
        createdAt: updated.createdAt,
      });
    } catch (error) {
      console.error("Error updating admin user:", error);
      res.status(500).json({ message: "فشل في تحديث المستخدم" });
    }
  });

  app.delete("/api/admin/users/:id", requirePermission('adminUsers'), async (req, res) => {
    try {
      const { id } = req.params;

      if (req.session?.adminUserId === id) {
        return res.status(400).json({ message: "لا يمكنك حذف حسابك الخاص" });
      }

      const [deleted] = await db.delete(adminUsers).where(eq(adminUsers.id, id as string)).returning();

      if (!deleted) {
        return res.status(404).json({ message: "المستخدم غير موجود" });
      }

      res.json({ message: "تم حذف المستخدم بنجاح" });
    } catch (error) {
      console.error("Error deleting admin user:", error);
      res.status(500).json({ message: "فشل في حذف المستخدم" });
    }
  });
}
