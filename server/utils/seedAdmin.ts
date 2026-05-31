import { db } from "../db";
import { adminUsers, defaultPermissions } from "@shared/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

export async function seedDefaultAdmin() {
  try {
    const existingAdmins = await db.select().from(adminUsers);
    
    if (existingAdmins.length === 0) {
      console.log("No admin users found. Creating default admin...");
      
      const passwordHash = await bcrypt.hash("admin@123", 12);
      
      await db.insert(adminUsers).values({
        email: "admin@arwithen.com",
        passwordHash,
        name: "المسؤول الرئيسي",
        role: "super_admin",
        permissions: defaultPermissions.super_admin,
        isActive: true,
      });
      
      console.log("Default admin created: admin@arwithen.com / admin@123");
    } else {
      console.log(`Found ${existingAdmins.length} admin user(s)`);
      
      for (const admin of existingAdmins) {
        const currentPermissions = admin.permissions as any || {};
        const newPerms: Record<string, boolean> = {};
        
        const autoAddPerms = ['services', 'previews', 'discounts', 'ebooks', 'designSystem', 'messaging', 'centers'];
        for (const perm of autoAddPerms) {
          if (currentPermissions[perm] === undefined) {
            newPerms[perm] = admin.role === 'super_admin' || admin.role === 'admin';
          }
        }
        
        if (Object.keys(newPerms).length > 0) {
          const updatedPermissions = { ...currentPermissions, ...newPerms } as any;
          await db.update(adminUsers)
            .set({ permissions: updatedPermissions })
            .where(eq(adminUsers.id, admin.id));
          console.log(`Updated permissions for admin: ${admin.email} (added ${Object.keys(newPerms).join(', ')})`);
        }
      }
    }
  } catch (error) {
    console.error("Error seeding admin:", error);
  }
}
