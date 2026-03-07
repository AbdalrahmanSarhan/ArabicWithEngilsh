import type { Express } from "express";
import { db } from "../db";
import { feedbackSurveys } from "@shared/schema";
import { desc, sql } from "drizzle-orm";
import { getResendClient } from "../utils/emailService";
import { requireAdminAuth, requirePermission } from "./adminAuth";
import { notifyAdmin } from "../utils/adminNotifications";

function generateCouponCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "FEEDBACK-";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

function buildRewardEmailHtml(name: string, couponCode: string): string {
  const brandHeader = `
  <div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 40px 30px; border-radius: 20px 20px 0 0; text-align: center; border: 3px solid #2c3e50; border-bottom: none;">
    <div style="background: #fdfbf7; display: inline-block; padding: 15px 30px; border-radius: 15px; border: 3px solid #2c3e50; box-shadow: 4px 4px 0 rgba(44, 62, 80, 0.3); margin-bottom: 15px;">
      <span style="font-size: 32px; font-weight: 800; color: #3498db;">عربي</span>
      <span style="font-size: 32px; font-weight: 800; color: #2c3e50;"> مع </span>
      <span style="font-size: 32px; font-weight: 800; color: #e74c3c;">English</span>
    </div>
    <p style="color: #ffffff; margin: 15px 0 0 0; font-size: 18px; opacity: 0.95;">🎁 هديتك الخاصة - شكراً لتقييمك!</p>
  </div>`;

  const brandFooter = `
  <div style="background: #2c3e50; padding: 25px; border-radius: 0 0 20px 20px; text-align: center; border: 3px solid #2c3e50;">
    <div style="margin-bottom: 15px;">
      <a href="https://www.facebook.com/arabicwithenglish" style="color: #ffffff; text-decoration: none; margin: 0 10px;">Facebook</a>
      <a href="https://www.instagram.com/arabicwithenglish" style="color: #ffffff; text-decoration: none; margin: 0 10px;">Instagram</a>
      <a href="https://www.youtube.com/@arabicwithenglish" style="color: #ffffff; text-decoration: none; margin: 0 10px;">YouTube</a>
    </div>
    <p style="color: #94a3b8; margin: 0; font-size: 14px;">عربي مع English - ArabicWithEnglish.com</p>
    <p style="color: #64748b; margin: 10px 0 0 0; font-size: 12px;">© 2026 جميع الحقوق محفوظة</p>
  </div>`;

  return `<div style="direction: rtl; text-align: right; font-family: 'Tajawal', 'Cairo', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #fdfbf7;">
  ${brandHeader}
  <div style="background: #ffffff; padding: 35px 30px; border: 3px solid #2c3e50; border-top: none; border-bottom: none;">
    <h2 style="color: #2c3e50; margin: 0 0 20px 0; font-size: 26px; font-weight: 700;">مرحباً ${name} 🎉</h2>
    <p style="color: #4a5568; line-height: 1.9; font-size: 17px; margin-bottom: 25px;">
      شكراً جزيلاً لمشاركتنا رأيك! تقييمك يساعدنا على تطوير المنصة وتحسين تجربتك. كهدية شكر، أعددنا لك <strong style="color: #f59e0b;">هديتين مميزتين</strong>! 🎁
    </p>

    <div style="background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); padding: 30px; border-radius: 15px; border: 3px solid #f59e0b; box-shadow: 4px 4px 0 rgba(245, 158, 11, 0.3); margin: 25px 0; text-align: center;">
      <p style="color: #92400e; font-size: 16px; margin: 0 0 10px 0; font-weight: 600;">🎟️ الهدية الأولى: كوبون خصم 40%</p>
      <div style="background: #ffffff; display: inline-block; padding: 15px 40px; border-radius: 12px; border: 3px dashed #f59e0b; margin: 10px 0;">
        <span style="font-size: 28px; font-weight: 800; color: #d97706; letter-spacing: 3px; font-family: monospace;">${couponCode}</span>
      </div>
      <p style="color: #78350f; margin: 15px 0 0 0; font-size: 14px;">استخدم هذا الكوبون عند التسجيل للحصول على خصم 40% على أي كورس!</p>
    </div>

    <div style="background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%); padding: 30px; border-radius: 15px; border: 3px solid #10b981; box-shadow: 4px 4px 0 rgba(16, 185, 129, 0.2); margin: 25px 0; text-align: center;">
      <p style="color: #065f46; font-size: 16px; margin: 0 0 10px 0; font-weight: 600;">💰 الهدية الثانية: قسيمة بقيمة 10$</p>
      <div style="background: #ffffff; display: inline-block; padding: 15px 40px; border-radius: 12px; border: 3px solid #10b981; margin: 10px 0;">
        <span style="font-size: 24px; font-weight: 800; color: #059669;">10 دولار أمريكي</span>
      </div>
      <p style="color: #047857; margin: 15px 0 0 0; font-size: 14px;">سيتم خصم 10$ تلقائياً من قيمة أي كورس تسجل فيه عند استخدام الكوبون أعلاه!</p>
    </div>

    <div style="background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%); padding: 20px; border-radius: 12px; border: 2px solid #cbd5e1; margin: 25px 0;">
      <p style="color: #475569; font-size: 15px; margin: 0; line-height: 1.8;">
        📌 <strong>ملاحظة:</strong> الكوبون يشمل خصم 40% + قسيمة 10$ معاً! استخدمه عند التسجيل في أي كورس من كورساتنا.
      </p>
    </div>

    <div style="text-align: center; margin: 30px 0;">
      <a href="https://arabicwithenglish.com/register" style="display: inline-block; background: linear-gradient(135deg, #3498db 0%, #2980b9 100%); color: white; padding: 16px 40px; border-radius: 12px; text-decoration: none; font-weight: 700; font-size: 18px; border: 3px solid #2c3e50; box-shadow: 4px 4px 0 rgba(44, 62, 80, 0.3);">🚀 سجّل الآن واستخدم هديتك</a>
    </div>

    <p style="color: #718096; text-align: center; margin: 25px 0 0 0; font-size: 15px;">شكراً لثقتك بنا! نتمنى لك رحلة تعلم ممتعة 🌟</p>
  </div>
  ${brandFooter}
</div>`;
}

function buildRewardEmailText(name: string, couponCode: string): string {
  return `مرحباً ${name} 🎉

شكراً جزيلاً لمشاركتنا رأيك! تقييمك يساعدنا على تطوير المنصة.

🎟️ الهدية الأولى: كوبون خصم 40%
الكود: ${couponCode}
استخدم هذا الكوبون عند التسجيل للحصول على خصم 40% على أي كورس!

💰 الهدية الثانية: قسيمة بقيمة 10$
سيتم خصم 10$ تلقائياً من قيمة أي كورس تسجل فيه عند استخدام الكوبون أعلاه!

📌 ملاحظة: الكوبون يشمل خصم 40% + قسيمة 10$ معاً!

سجّل الآن: https://arabicwithenglish.com/register

شكراً لثقتك بنا! 🌟

عربي مع English - ArabicWithEnglish.com`;
}

export function registerFeedbackRoutes(app: Express): void {
  app.post("/api/feedback", async (req, res) => {
    try {
      const {
        studentName, studentEmail, studentPhone,
        overallRating, teachingRating, contentRating,
        platformRating, supportRating, valueRating,
        favoriteFeature, improvements, testimonial, wouldRecommend
      } = req.body;

      if (!studentName || !studentEmail || !overallRating) {
        return res.status(400).json({ message: "الاسم والبريد والتقييم العام مطلوبين" });
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(studentEmail)) {
        return res.status(400).json({ message: "البريد الإلكتروني غير صالح" });
      }

      const validateRating = (v: any) => {
        const n = Number(v);
        return n >= 1 && n <= 5 ? n : 0;
      };

      const validOverall = validateRating(overallRating);
      if (validOverall === 0) {
        return res.status(400).json({ message: "التقييم العام يجب أن يكون بين 1 و 5" });
      }

      let couponCode = generateCouponCode();
      const existing = await db.select().from(feedbackSurveys).where(sql`coupon_code = ${couponCode}`);
      if (existing.length > 0) {
        couponCode = generateCouponCode();
      }

      const [feedback] = await db.insert(feedbackSurveys).values({
        studentName: studentName.trim(),
        studentEmail: studentEmail.trim().toLowerCase(),
        studentPhone: studentPhone || null,
        overallRating: validOverall,
        teachingRating: validateRating(teachingRating),
        contentRating: validateRating(contentRating),
        platformRating: validateRating(platformRating),
        supportRating: validateRating(supportRating),
        valueRating: validateRating(valueRating),
        favoriteFeature: favoriteFeature || null,
        improvements: improvements || null,
        testimonial: testimonial || null,
        wouldRecommend: wouldRecommend !== false,
        couponCode,
        couponSent: false,
      }).returning();

      notifyAdmin('feedback', { studentName, studentEmail, overallRating: validOverall, testimonial, wouldRecommend });

      let emailSent = false;
      try {
        const { client, fromEmail } = await getResendClient();
        const result = await client.emails.send({
          from: `عربي مع إنجليزي <${fromEmail}>`,
          to: studentEmail,
          subject: "🎁 هديتك الخاصة - شكراً لتقييمك! | عربي مع إنجليزي",
          html: buildRewardEmailHtml(studentName, couponCode),
          text: buildRewardEmailText(studentName, couponCode),
        });

        if (!result.error) {
          emailSent = true;
          await db.update(feedbackSurveys)
            .set({ couponSent: true })
            .where(sql`id = ${feedback.id}`);
        }
      } catch (emailError) {
        console.error("Error sending feedback reward email:", emailError);
      }

      res.json({
        success: true,
        couponCode,
        emailSent,
        message: emailSent
          ? "شكراً لتقييمك! تم إرسال هديتك على بريدك الإلكتروني"
          : "شكراً لتقييمك! هذا كوبون هديتك",
      });
    } catch (error) {
      console.error("Error submitting feedback:", error);
      res.status(500).json({ message: "حدث خطأ أثناء إرسال التقييم" });
    }
  });

  app.get("/api/admin/feedback", requireAdminAuth as any, async (_req, res) => {
    try {
      const feedbacks = await db.select().from(feedbackSurveys).orderBy(desc(feedbackSurveys.createdAt));
      res.json(feedbacks);
    } catch (error) {
      console.error("Error fetching feedback:", error);
      res.status(500).json({ message: "حدث خطأ أثناء جلب التقييمات" });
    }
  });

  app.get("/api/admin/feedback/stats", requireAdminAuth as any, async (_req, res) => {
    try {
      const feedbacks = await db.select().from(feedbackSurveys);
      const total = feedbacks.length;
      if (total === 0) {
        return res.json({ total: 0, avgOverall: 0, avgTeaching: 0, avgContent: 0, avgPlatform: 0, avgSupport: 0, avgValue: 0, recommendRate: 0 });
      }
      const avg = (arr: number[]) => {
        const valid = arr.filter(v => v > 0);
        return valid.length > 0 ? valid.reduce((a, b) => a + b, 0) / valid.length : 0;
      };
      res.json({
        total,
        avgOverall: Math.round(avg(feedbacks.map(f => f.overallRating)) * 10) / 10,
        avgTeaching: Math.round(avg(feedbacks.map(f => f.teachingRating)) * 10) / 10,
        avgContent: Math.round(avg(feedbacks.map(f => f.contentRating)) * 10) / 10,
        avgPlatform: Math.round(avg(feedbacks.map(f => f.platformRating)) * 10) / 10,
        avgSupport: Math.round(avg(feedbacks.map(f => f.supportRating)) * 10) / 10,
        avgValue: Math.round(avg(feedbacks.map(f => f.valueRating)) * 10) / 10,
        recommendRate: Math.round((feedbacks.filter(f => f.wouldRecommend).length / total) * 100),
      });
    } catch (error) {
      console.error("Error fetching feedback stats:", error);
      res.status(500).json({ message: "حدث خطأ" });
    }
  });
}
