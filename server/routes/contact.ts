import type { Express } from "express";

export function registerContactRoutes(app: Express): void {
  app.post("/api/contact", async (req, res) => {
    try {
      const { name, email, message } = req.body;
      
      if (!name || !email || !message) {
        return res.status(400).json({ message: "الاسم والبريد والرسالة مطلوبة" });
      }

      console.log(`Contact form submission from: ${name} (${email})`);
      
      res.json({ success: true, message: "تم إرسال رسالتك بنجاح" });
    } catch (error) {
      console.error("Error processing contact form:", error);
      res.status(500).json({ message: "حدث خطأ أثناء إرسال الرسالة" });
    }
  });
}
