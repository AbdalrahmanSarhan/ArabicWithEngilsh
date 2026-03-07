import type { Express } from "express";
import { autoAddToCrm } from "../utils/crmAutoAdd";
import { notifyAdmin } from "../utils/adminNotifications";

export function registerContactRoutes(app: Express): void {
  app.post("/api/contact", async (req, res) => {
    try {
      const { name, email, message, utmSource } = req.body;
      
      if (!name || !email || !message) {
        return res.status(400).json({ message: "الاسم والبريد والرسالة مطلوبة" });
      }

      const source = utmSource === "instagram" || utmSource === "facebook" || utmSource === "twitter"
        ? "social_media"
        : utmSource === "google" || utmSource === "ad" ? "ad"
        : utmSource === "whatsapp" ? "whatsapp"
        : utmSource === "referral" ? "referral"
        : "website";

      autoAddToCrm({
        name,
        email,
        source,
        notes: `رسالة تواصل: ${message}${utmSource ? ` (المصدر: ${utmSource})` : ""}`,
        tags: ["نموذج اتصال", ...(utmSource ? [`utm:${utmSource}`] : [])],
      }).catch(err => console.error("CRM auto-add failed:", err));

      notifyAdmin('contact', { name, email, message });
      
      res.json({ success: true, message: "تم إرسال رسالتك بنجاح" });
    } catch (error) {
      console.error("Error processing contact form:", error);
      res.status(500).json({ message: "حدث خطأ أثناء إرسال الرسالة" });
    }
  });
}
