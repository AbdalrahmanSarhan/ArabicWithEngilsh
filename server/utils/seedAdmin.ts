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
      
      // Update existing admin users to add 'services' permission if missing
      for (const admin of existingAdmins) {
        const currentPermissions = admin.permissions as any || {};
        
        // Check if services permission is missing
        if (currentPermissions.services === undefined) {
          const updatedPermissions = {
            ...currentPermissions,
            services: admin.role === 'super_admin' || admin.role === 'admin',
          } as any;
          
          await db.update(adminUsers)
            .set({ permissions: updatedPermissions })
            .where(eq(adminUsers.id, admin.id));
          
          console.log(`Updated permissions for admin: ${admin.email} (added services)`);
        }
      }
    }
  } catch (error) {
    console.error("Error seeding admin:", error);
  }
}
