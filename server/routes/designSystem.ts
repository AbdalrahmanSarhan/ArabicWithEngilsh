import type { Express } from "express";
import { db } from "../db";
import { designSystemSettings, type DesignSystemContent } from "@shared/schema";
import { requirePermission, type AuthenticatedRequest } from "./adminAuth";
import { eq } from "drizzle-orm";

const defaultDesignSystemContent: DesignSystemContent = {
  brandNameAr: "عربي مع إنجليزي",
  brandNameEn: "Arabic with English",
  tagline: "Complete visual identity guide for marketing and design teams",
  taglineAr: "دليل الهوية البصرية الكامل لفرق التسويق والتصميم",
  version: "1.0",
  logoLightUrl: "/ازرق.svg",
  logoDarkUrl: "/ابيض.svg",
  logoGuidelines: [
    "Minimum clear space: 50% of logo height on all sides",
    "Minimum size: 32px height for digital, 10mm for print",
    "Never stretch, rotate, or add effects to the logo",
    "Use blue logo (#3498db) on white/light backgrounds only",
    "Use white logo (#ffffff) on dark/colored backgrounds only"
  ],
  colors: [
    {
      name: "Primary Blue",
      nameAr: "الأزرق الأساسي",
      shades: { "50": "#ebf5fb", "100": "#d6eaf8", "200": "#aed6f1", "300": "#85c1e9", "400": "#5dade2", "500": "#3498db", "600": "#2e86c1", "700": "#2874a6", "800": "#21618c", "900": "#1b4f72" }
    },
    {
      name: "Secondary Purple",
      nameAr: "البنفسجي الثانوي",
      shades: { "50": "#f4ecf7", "100": "#e8daef", "200": "#d2b4de", "300": "#bb8fce", "400": "#a569bd", "500": "#8e44ad", "600": "#7d3c98", "700": "#6c3483", "800": "#5b2c6f", "900": "#4a235a" }
    },
    {
      name: "Accent Red",
      nameAr: "الأحمر المميز",
      shades: { "50": "#fdedec", "100": "#fadbd8", "200": "#f5b7b1", "300": "#f1948a", "400": "#ec7063", "500": "#e74c3c", "600": "#cb4335", "700": "#b03a2e", "800": "#943126", "900": "#78281f" }
    },
    {
      name: "Success Green",
      nameAr: "الأخضر (نجاح)",
      shades: { "50": "#eafaf1", "100": "#d5f5e3", "200": "#abebc6", "300": "#82e0aa", "400": "#58d68d", "500": "#27ae60", "600": "#229954", "700": "#1e8449", "800": "#196f3d", "900": "#145a32" }
    },
    {
      name: "Warning Yellow",
      nameAr: "الأصفر (تحذير)",
      shades: { "50": "#fef9e7", "100": "#fcf3cf", "200": "#f9e79f", "300": "#f7dc6f", "400": "#f4d03f", "500": "#f1c40f", "600": "#d4ac0d", "700": "#b7950b", "800": "#9a7d0a", "900": "#7d6608" }
    },
    {
      name: "Gold",
      nameAr: "الذهبي",
      shades: { "50": "#fef5e7", "100": "#fdebd0", "200": "#fad7a0", "300": "#f8c471", "400": "#f5b041", "500": "#f39c12", "600": "#d68910", "700": "#b9770e", "800": "#9c640c", "900": "#7e5109" }
    },
    {
      name: "Neutrals",
      nameAr: "الألوان المحايدة",
      shades: { "50": "#f8fafc", "100": "#f1f5f9", "200": "#e2e8f0", "300": "#cbd5e1", "400": "#94a3b8", "500": "#64748b", "600": "#475569", "700": "#334155", "800": "#1e293b", "900": "#0f172a" }
    }
  ],
  darkModeColors: {
    background: { label: "Background", labelAr: "الخلفية", value: "#0f172a" },
    surface: { label: "Surface / Cards", labelAr: "الأسطح / البطاقات", value: "#1e293b" },
    elevated: { label: "Elevated Surface", labelAr: "السطح المرتفع", value: "#334155" },
    border: { label: "Borders", labelAr: "الحدود", value: "rgba(255,255,255,0.1)" },
    textPrimary: { label: "Primary Text", labelAr: "النص الأساسي", value: "#f1f5f9" },
    textSecondary: { label: "Secondary Text", labelAr: "النص الثانوي", value: "#94a3b8" },
    textMuted: { label: "Muted Text", labelAr: "النص الخافت", value: "#64748b" },
    brandBlue: { label: "Brand Blue (Dark)", labelAr: "الأزرق الداكن", value: "#2968ed" }
  },
  fonts: [
    { name: "Cairo", nameAr: "القاهرة", family: "'Cairo', sans-serif", weights: ["300", "400", "500", "600", "700", "800", "900"], usage: "Arabic Headings", usageAr: "العناوين العربية", sample: "عربي مع إنجليزي — تعلم الإنجليزية", sampleAr: "عربي مع إنجليزي — تعلم الإنجليزية" },
    { name: "Tajawal", nameAr: "تجول", family: "'Tajawal', sans-serif", weights: ["300", "400", "500", "700", "800", "900"], usage: "Arabic Body Text", usageAr: "النص العربي", sample: "منصة تعليمية متكاملة مصممة لمساعدة الناطقين بالعربية", sampleAr: "منصة تعليمية متكاملة مصممة لمساعدة الناطقين بالعربية" },
    { name: "Inter", nameAr: "إنتر", family: "'Inter', sans-serif", weights: ["300", "400", "500", "600", "700"], usage: "English Text", usageAr: "النص الإنجليزي", sample: "Learn English with Confidence", sampleAr: "Learn English with Confidence" }
  ],
  borderRadii: {
    small: { value: "12px", label: "Inputs / Small", labelAr: "الحقول / صغير" },
    buttons: { value: "14px", label: "Buttons", labelAr: "الأزرار" },
    borders: { value: "16px", label: "Borders", labelAr: "الحدود" },
    cards: { value: "20px", label: "Cards", labelAr: "البطاقات" },
    full: { value: "9999px", label: "Pills / Badges", labelAr: "الشارات" }
  },
  shadows: {
    sm: { label: "Sketch SM", labelAr: "ظل خفيف", value: "0 1px 2px rgba(0,0,0,0.06), 0 2px 6px rgba(0,0,0,0.04)" },
    default: { label: "Sketch Default", labelAr: "ظل عادي", value: "0 1px 3px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.06)" },
    lg: { label: "Sketch LG", labelAr: "ظل كبير", value: "0 4px 12px rgba(0,0,0,0.08), 0 12px 32px rgba(0,0,0,0.06)" },
    xl: { label: "Sketch XL", labelAr: "ظل كبير جداً", value: "0 8px 24px rgba(0,0,0,0.1), 0 20px 48px rgba(0,0,0,0.08)" },
    primary: { label: "Primary Glow", labelAr: "توهج أزرق", value: "0 4px 14px rgba(52,152,219,0.25)" },
    success: { label: "Success Glow", labelAr: "توهج أخضر", value: "0 4px 14px rgba(39,174,96,0.25)" }
  },
  breakpoints: {
    xs: { value: "400px", label: "Small phones" },
    sm: { value: "640px", label: "Large phones" },
    md: { value: "768px", label: "Tablets" },
    lg: { value: "1024px", label: "Small laptops" },
    xl: { value: "1280px", label: "Desktops" },
    "2xl": { value: "1536px", label: "Large screens" }
  }
};

export function registerDesignSystemRoutes(app: Express): void {
  app.get("/api/design-system", async (_req, res) => {
    try {
      const rows = await db.select().from(designSystemSettings).limit(1);
      if (rows.length === 0) {
        return res.json(defaultDesignSystemContent);
      }
      return res.json(rows[0].content);
    } catch (error) {
      console.error("Error fetching design system:", error);
      return res.json(defaultDesignSystemContent);
    }
  });

  app.get("/api/admin/design-system", requirePermission("designSystem"), async (_req, res) => {
    try {
      const rows = await db.select().from(designSystemSettings).limit(1);
      if (rows.length === 0) {
        return res.json({ content: defaultDesignSystemContent, id: null });
      }
      return res.json({ content: rows[0].content, id: rows[0].id, updatedAt: rows[0].updatedAt, updatedBy: rows[0].updatedBy });
    } catch (error) {
      console.error("Error fetching design system:", error);
      return res.status(500).json({ message: "خطأ في جلب بيانات الهوية البصرية" });
    }
  });

  app.put("/api/admin/design-system", requirePermission("designSystem"), async (req: AuthenticatedRequest, res) => {
    try {
      const { content } = req.body;
      if (!content) {
        return res.status(400).json({ message: "المحتوى مطلوب" });
      }

      const existing = await db.select().from(designSystemSettings).limit(1);
      const adminName = req.session?.adminRole || "admin";

      if (existing.length === 0) {
        const [inserted] = await db.insert(designSystemSettings).values({
          content,
          updatedBy: adminName,
        }).returning();
        return res.json({ message: "تم الحفظ بنجاح", data: inserted });
      }

      const [updated] = await db.update(designSystemSettings)
        .set({ content, updatedBy: adminName, updatedAt: new Date() })
        .where(eq(designSystemSettings.id, existing[0].id))
        .returning();

      return res.json({ message: "تم التحديث بنجاح", data: updated });
    } catch (error) {
      console.error("Error updating design system:", error);
      return res.status(500).json({ message: "خطأ في حفظ بيانات الهوية البصرية" });
    }
  });
}
