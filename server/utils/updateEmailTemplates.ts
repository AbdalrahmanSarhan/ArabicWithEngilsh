import { db } from "../db";
import { emailTemplates } from "@shared/schema";
import { eq } from "drizzle-orm";

const brandHeader = (title: string, bgColor: string) => `
  <div style="background: linear-gradient(135deg, ${bgColor}); padding: 28px 16px; border-radius: 16px 16px 0 0; text-align: center; border: 3px solid #2c3e50; border-bottom: none;">
    <div style="background: #fdfbf7; display: inline-block; padding: 10px 18px; border-radius: 12px; border: 2.5px solid #2c3e50; box-shadow: 3px 3px 0 rgba(44, 62, 80, 0.3); margin-bottom: 12px;">
      <span style="font-size: 22px; font-weight: 800; color: #3498db;">عربي</span>
      <span style="font-size: 22px; font-weight: 800; color: #2c3e50;"> مع </span>
      <span style="font-size: 22px; font-weight: 800; color: #e74c3c;">English</span>
    </div>
    <p style="color: #ffffff; margin: 12px 0 0 0; font-size: 16px; opacity: 0.95;">${title}</p>
  </div>`;

const brandFooter = `
  <div style="background: #2c3e50; padding: 20px 16px; border-radius: 0 0 16px 16px; text-align: center; border: 3px solid #2c3e50;">
    <div style="margin-bottom: 12px;">
      <a href="https://www.facebook.com/arabicwithenglish" style="color: #ffffff; text-decoration: none; margin: 0 8px; font-size: 13px;">Facebook</a>
      <a href="https://www.instagram.com/arabicwithenglish" style="color: #ffffff; text-decoration: none; margin: 0 8px; font-size: 13px;">Instagram</a>
      <a href="https://www.youtube.com/@arabicwithenglish" style="color: #ffffff; text-decoration: none; margin: 0 8px; font-size: 13px;">YouTube</a>
    </div>
    <p style="color: #94a3b8; margin: 0; font-size: 13px;">عربي مع English - ArabicWithEnglish.com</p>
    <p style="color: #64748b; margin: 8px 0 0 0; font-size: 11px;">© 2026 جميع الحقوق محفوظة</p>
  </div>`;

const templateDesigns: Record<string, { bodyHtml: string; bodyText: string }> = {
  welcome: {
    bodyHtml: `<div style="direction: rtl; text-align: right; font-family: 'Tajawal', 'Cairo', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #fdfbf7;">
  ${brandHeader('طريقك لإتقان اللغة الإنجليزية', '#3498db 0%, #2980b9 100%')}
  <div style="background: #ffffff; padding: 24px 16px; border: 3px solid #2c3e50; border-top: none; border-bottom: none;">
    <h2 style="color: #2c3e50; margin: 0 0 16px 0; font-size: 22px; font-weight: 700;">مرحباً {{name}} 👋</h2>
    <p style="color: #4a5568; line-height: 1.8; font-size: 15px; margin-bottom: 20px;">
      شكراً لتسجيلك معنا! نحن سعداء جداً بانضمامك لعائلة <strong style="color: #3498db;">عربي مع English</strong>. رحلتك نحو إتقان اللغة الإنجليزية تبدأ الآن!
    </p>
    <div style="background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%); padding: 18px; border-radius: 12px; border: 3px solid #3498db; box-shadow: 4px 4px 0 rgba(52, 152, 219, 0.2); margin: 18px 0;">
      <h3 style="color: #2c3e50; margin: 0 0 12px 0; font-size: 17px;">📚 الخطوة التالية: تقييم المستوى</h3>
      <p style="color: #4a5568; margin: 0 0 20px 0; line-height: 1.8;">لحجز موعد مع المدربة لتقييم مستواك وتحديد الدورة المناسبة لك:</p>
      <a href="{{assessmentLink}}" style="display: inline-block; background: linear-gradient(135deg, #3498db 0%, #2980b9 100%); color: white; padding: 12px 24px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 16px; border: 2px solid #2c3e50; box-shadow: 3px 3px 0 rgba(44, 62, 80, 0.3);">🗓️ احجز موعدك الآن</a>
    </div>
    <div style="background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%); padding: 18px; border-radius: 12px; border: 3px solid #10b981; box-shadow: 4px 4px 0 rgba(16, 185, 129, 0.2); margin: 18px 0;">
      <h3 style="color: #065f46; margin: 0 0 12px 0; font-size: 16px;">💬 للاستفسارات الفورية</h3>
      <p style="color: #047857; margin: 0 0 15px 0;">تواصل معنا مباشرة عبر الواتساب:</p>
      <a href="https://wa.me/96277958770" style="display: inline-block; background: #25D366; color: white; padding: 10px 20px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px; border: 2px solid #128C7E;">📱 +962 779 58 770</a>
    </div>
    <p style="color: #718096; text-align: center; margin: 20px 0 0 0; font-size: 14px;">نحن هنا لدعمك في كل خطوة! 🌟</p>
  </div>
  ${brandFooter}
</div>`,
    bodyText: `مرحباً {{name}}،

شكراً لتسجيلك معنا! نحن سعداء جداً بانضمامك لعائلة عربي مع English.

📚 الخطوة التالية: تقييم المستوى
لحجز موعد مع المدربة لتقييم مستواك:
{{assessmentLink}}

💬 للاستفسارات الفورية
تواصل معنا عبر الواتساب: +962 779 58 770
https://wa.me/96277958770

نحن هنا لدعمك في كل خطوة! 🌟

عربي مع English - ArabicWithEnglish.com`
  },
  payment: {
    bodyHtml: `<div style="direction: rtl; text-align: right; font-family: 'Tajawal', 'Cairo', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #fdfbf7;">
  ${brandHeader('✓ تم استلام الدفع بنجاح', '#10b981 0%, #059669 100%')}
  <div style="background: #ffffff; padding: 24px 16px; border: 3px solid #2c3e50; border-top: none; border-bottom: none;">
    <h2 style="color: #2c3e50; margin: 0 0 16px 0; font-size: 22px; font-weight: 700;">مرحباً {{name}} 🎉</h2>
    <p style="color: #4a5568; line-height: 1.8; font-size: 15px; margin-bottom: 20px;">
      نشكرك على ثقتك بنا! تم استلام دفعتك بنجاح وأنت الآن عضو رسمي في عائلة <strong style="color: #3498db;">عربي مع English</strong>!
    </p>
    <div style="background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%); padding: 18px; border-radius: 12px; border: 3px solid #10b981; box-shadow: 4px 4px 0 rgba(16, 185, 129, 0.2); margin: 18px 0; text-align: center;">
      <p style="color: #065f46; font-size: 22px; margin: 0; font-weight: 700;">🎊 أهلاً بك في العائلة!</p>
    </div>
    <div style="background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%); padding: 18px; border-radius: 12px; border: 3px solid #3498db; box-shadow: 4px 4px 0 rgba(52, 152, 219, 0.2); margin: 18px 0;">
      <h3 style="color: #2c3e50; margin: 0 0 12px 0; font-size: 17px;">📅 الخطوة التالية</h3>
      <p style="color: #4a5568; margin: 0 0 20px 0; line-height: 1.8;">احجز موعد جلستك الأولى الآن:</p>
      <a href="{{meetingLink}}" style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 12px 24px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 16px; border: 2px solid #2c3e50; box-shadow: 3px 3px 0 rgba(44, 62, 80, 0.3);">🗓️ احجز جلستك الأولى</a>
    </div>
    <p style="color: #718096; text-align: center; margin: 20px 0 0 0; font-size: 14px;">للاستفسارات: <a href="https://wa.me/96277958770" style="color: #3498db; text-decoration: none; font-weight: 600;">واتساب</a></p>
  </div>
  ${brandFooter}
</div>`,
    bodyText: `مرحباً {{name}}،

🎉 نشكرك على ثقتك بنا! تم استلام دفعتك بنجاح.

أهلاً بك في عائلة عربي مع English!

📅 الخطوة التالية: احجز جلستك الأولى
{{meetingLink}}

للاستفسارات: واتساب +962 779 58 770

عربي مع English - ArabicWithEnglish.com`
  },
  reminder: {
    bodyHtml: `<div style="direction: rtl; text-align: right; font-family: 'Tajawal', 'Cairo', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #fdfbf7;">
  ${brandHeader('⏰ تذكير بموعد الجلسة', '#f59e0b 0%, #d97706 100%')}
  <div style="background: #ffffff; padding: 24px 16px; border: 3px solid #2c3e50; border-top: none; border-bottom: none;">
    <h2 style="color: #2c3e50; margin: 0 0 16px 0; font-size: 22px; font-weight: 700;">مرحباً {{name}} ⏰</h2>
    <p style="color: #4a5568; line-height: 1.8; font-size: 15px; margin-bottom: 20px;">
      نود تذكيرك بأن لديك جلسة تعليمية قادمة. نرجو الحضور في الموعد المحدد للاستفادة القصوى من الجلسة.
    </p>
    <div style="background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%); padding: 18px; border-radius: 12px; border: 3px solid #f59e0b; box-shadow: 4px 4px 0 rgba(245, 158, 11, 0.2); margin: 18px 0; border-right: 6px solid #f59e0b;">
      <h3 style="color: #92400e; margin: 0 0 12px 0; font-size: 17px;">📍 رابط الاجتماع</h3>
      <p style="color: #78350f; margin: 0 0 20px 0; line-height: 1.8;">انضم للجلسة في الموعد المحدد:</p>
      <a href="{{meetingLink}}" style="display: inline-block; background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 12px 24px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 16px; border: 2px solid #2c3e50; box-shadow: 3px 3px 0 rgba(44, 62, 80, 0.3);">🎥 انضم للجلسة الآن</a>
    </div>
    <p style="color: #718096; margin: 25px 0 0 0; font-size: 15px; line-height: 1.8;">💡 في حال عدم تمكنك من الحضور، يرجى إبلاغنا مسبقاً عبر <a href="https://wa.me/96277958770" style="color: #3498db; text-decoration: none; font-weight: 600;">الواتساب</a>.</p>
  </div>
  ${brandFooter}
</div>`,
    bodyText: `مرحباً {{name}}،

⏰ تذكير بموعد الجلسة

لديك جلسة تعليمية قادمة. نرجو الحضور في الموعد المحدد.

📍 رابط الاجتماع:
{{meetingLink}}

في حال عدم تمكنك من الحضور، يرجى إبلاغنا مسبقاً عبر الواتساب: +962 779 58 770

عربي مع English - ArabicWithEnglish.com`
  },
  assessment: {
    bodyHtml: `<div style="direction: rtl; text-align: right; font-family: 'Tajawal', 'Cairo', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #fdfbf7;">
  ${brandHeader('📊 تقييم المستوى', '#8b5cf6 0%, #7c3aed 100%')}
  <div style="background: #ffffff; padding: 24px 16px; border: 3px solid #2c3e50; border-top: none; border-bottom: none;">
    <h2 style="color: #2c3e50; margin: 0 0 16px 0; font-size: 22px; font-weight: 700;">مرحباً {{name}} 📊</h2>
    <p style="color: #4a5568; line-height: 1.8; font-size: 15px; margin-bottom: 20px;">
      ندعوك لإجراء اختبار تقييم المستوى لتحديد الدورة المناسبة لك في <strong style="color: #3498db;">عربي مع English</strong>.
    </p>
    <div style="background: linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%); padding: 18px; border-radius: 12px; border: 3px solid #8b5cf6; box-shadow: 4px 4px 0 rgba(139, 92, 246, 0.2); margin: 18px 0;">
      <h3 style="color: #5b21b6; margin: 0 0 12px 0; font-size: 17px;">🎯 لماذا تقييم المستوى؟</h3>
      <ul style="color: #4a5568; line-height: 2; margin: 0; padding-right: 20px;">
        <li>تحديد نقاط القوة والضعف</li>
        <li>اختيار الدورة المناسبة لمستواك</li>
        <li>وضع خطة تعليمية مخصصة</li>
      </ul>
    </div>
    <div style="text-align: center; margin: 20px 0;">
      <a href="{{assessmentLink}}" style="display: inline-block; background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); color: white; padding: 14px 28px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px; border: 3px solid #2c3e50; box-shadow: 4px 4px 0 rgba(44, 62, 80, 0.3);">📝 ابدأ تقييم المستوى</a>
    </div>
    <p style="color: #718096; text-align: center; margin: 25px 0 0 0; font-size: 15px;">للاستفسارات: <a href="https://wa.me/96277958770" style="color: #3498db; text-decoration: none; font-weight: 600;">واتساب +962 779 58 770</a></p>
  </div>
  ${brandFooter}
</div>`,
    bodyText: `مرحباً {{name}}،

📊 ندعوك لإجراء اختبار تقييم المستوى لتحديد الدورة المناسبة لك.

🎯 لماذا تقييم المستوى؟
- تحديد نقاط القوة والضعف
- اختيار الدورة المناسبة لمستواك
- وضع خطة تعليمية مخصصة

📝 ابدأ تقييم المستوى:
{{assessmentLink}}

للاستفسارات: واتساب +962 779 58 770

عربي مع English - ArabicWithEnglish.com`
  },
  general: {
    bodyHtml: `<div style="direction: rtl; text-align: right; font-family: 'Tajawal', 'Cairo', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #fdfbf7;">
  ${brandHeader('🎓 دوراتنا المميزة', '#3498db 0%, #2980b9 100%')}
  <div style="background: #ffffff; padding: 24px 16px; border: 3px solid #2c3e50; border-top: none; border-bottom: none;">
    <h2 style="color: #2c3e50; margin: 0 0 16px 0; font-size: 22px; font-weight: 700;">مرحباً {{name}} 🎓</h2>
    <p style="color: #4a5568; line-height: 1.8; font-size: 15px; margin-bottom: 20px;">
      يسعدنا أن نقدم لك مجموعة متميزة من الدورات المصممة خصيصاً لمساعدتك على إتقان اللغة الإنجليزية.
    </p>
    <div style="background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%); padding: 18px; border-radius: 12px; border: 3px solid #3498db; box-shadow: 4px 4px 0 rgba(52, 152, 219, 0.2); margin: 18px 0;">
      <h3 style="color: #2c3e50; margin: 0 0 16px 0; font-size: 17px;">📚 دوراتنا المتاحة:</h3>
      <div style="margin-bottom: 15px; padding: 12px; background: white; border-radius: 10px; border-right: 4px solid #3498db;">
        <strong style="color: #2c3e50;">🎯 التحضير لمقابلات العمل</strong>
        <p style="color: #64748b; margin: 5px 0 0 0; font-size: 14px;">أتقن اللغة الإنجليزية في بيئة العمل</p>
      </div>
      <div style="margin-bottom: 15px; padding: 12px; background: white; border-radius: 10px; border-right: 4px solid #10b981;">
        <strong style="color: #2c3e50;">📝 اللغة الإنجليزية للأعمال</strong>
        <p style="color: #64748b; margin: 5px 0 0 0; font-size: 14px;">تواصل باحترافية</p>
      </div>
      <div style="margin-bottom: 15px; padding: 12px; background: white; border-radius: 10px; border-right: 4px solid #f59e0b;">
        <strong style="color: #2c3e50;">🗣️ المحادثة اليومية</strong>
        <p style="color: #64748b; margin: 5px 0 0 0; font-size: 14px;">تحدث بثقة وطلاقة</p>
      </div>
      <div style="padding: 12px; background: white; border-radius: 10px; border-right: 4px solid #8b5cf6;">
        <strong style="color: #2c3e50;">📖 القواعد والأساسيات</strong>
        <p style="color: #64748b; margin: 5px 0 0 0; font-size: 14px;">أسس قوية للغة صحيحة</p>
      </div>
    </div>
    <div style="text-align: center; margin: 20px 0;">
      <a href="https://arabicwithenglish.com" style="display: inline-block; background: linear-gradient(135deg, #3498db 0%, #2980b9 100%); color: white; padding: 14px 28px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px; border: 3px solid #2c3e50; box-shadow: 4px 4px 0 rgba(44, 62, 80, 0.3);">🌐 تصفح الدورات الآن</a>
    </div>
    <p style="color: #718096; text-align: center; margin: 25px 0 0 0; font-size: 15px;">للاستفسارات: <a href="https://wa.me/96277958770" style="color: #3498db; text-decoration: none; font-weight: 600;">واتساب +962 779 58 770</a></p>
  </div>
  ${brandFooter}
</div>`,
    bodyText: `مرحباً {{name}}،

🎓 يسعدنا أن نقدم لك دوراتنا المميزة:

📚 دوراتنا المتاحة:
🎯 التحضير لمقابلات العمل - أتقن اللغة الإنجليزية في بيئة العمل
📝 اللغة الإنجليزية للأعمال - تواصل باحترافية
🗣️ المحادثة اليومية - تحدث بثقة وطلاقة
📖 القواعد والأساسيات - أسس قوية للغة صحيحة

🌐 تصفح الدورات: https://arabicwithenglish.com

للاستفسارات: واتساب +962 779 58 770

عربي مع English - ArabicWithEnglish.com`
  },
  discount: {
    bodyHtml: `<div style="direction: rtl; text-align: right; font-family: 'Tajawal', 'Cairo', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #fdfbf7;">
  ${brandHeader('🎁 خصم خاص لك!', '#e74c3c 0%, #c0392b 100%')}
  <div style="background: #ffffff; padding: 24px 16px; border: 3px solid #2c3e50; border-top: none; border-bottom: none;">
    <h2 style="color: #2c3e50; margin: 0 0 16px 0; font-size: 22px; font-weight: 700;">مرحباً {{name}} 🎁</h2>
    <p style="color: #4a5568; line-height: 1.8; font-size: 15px; margin-bottom: 20px;">
      لدينا عرض خاص جداً لك! استمتع بخصم حصري على دوراتنا المميزة.
    </p>
    <div style="background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%); padding: 20px; border-radius: 12px; border: 3px solid #e74c3c; box-shadow: 4px 4px 0 rgba(231, 76, 60, 0.2); margin: 18px 0; text-align: center;">
      <p style="color: #991b1b; font-size: 15px; margin: 0 0 10px 0;">خصم حصري</p>
      <p style="color: #e74c3c; font-size: 36px; font-weight: 800; margin: 0;">{{discount}}%</p>
      <p style="color: #991b1b; font-size: 14px; margin: 10px 0 0 0;">ينتهي في: {{expiryDate}}</p>
    </div>
    <div style="text-align: center; margin: 20px 0;">
      <a href="https://arabicwithenglish.com" style="display: inline-block; background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%); color: white; padding: 14px 28px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px; border: 3px solid #2c3e50; box-shadow: 4px 4px 0 rgba(44, 62, 80, 0.3);">🛒 احصل على الخصم الآن</a>
    </div>
    <p style="color: #718096; text-align: center; margin: 25px 0 0 0; font-size: 15px;">للاستفسارات: <a href="https://wa.me/96277958770" style="color: #3498db; text-decoration: none; font-weight: 600;">واتساب +962 779 58 770</a></p>
  </div>
  ${brandFooter}
</div>`,
    bodyText: `مرحباً {{name}}،

🎁 خصم خاص لك!

لدينا عرض خاص جداً لك! استمتع بخصم {{discount}}% على دوراتنا المميزة.

⏰ ينتهي في: {{expiryDate}}

🛒 احصل على الخصم الآن: https://arabicwithenglish.com

للاستفسارات: واتساب +962 779 58 770

عربي مع English - ArabicWithEnglish.com`
  },
  register: {
    bodyHtml: `<div style="direction: rtl; text-align: right; font-family: 'Tajawal', 'Cairo', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #fdfbf7;">
  ${brandHeader('📚 سجّل الآن!', '#3498db 0%, #2980b9 100%')}
  <div style="background: #ffffff; padding: 24px 16px; border: 3px solid #2c3e50; border-top: none; border-bottom: none;">
    <h2 style="color: #2c3e50; margin: 0 0 16px 0; font-size: 22px; font-weight: 700;">مرحباً {{name}} 📚</h2>
    <p style="color: #4a5568; line-height: 1.8; font-size: 15px; margin-bottom: 20px;">
      لا تفوّت فرصة الانضمام لدوراتنا المميزة! سجّل الآن وابدأ رحلتك نحو إتقان اللغة الإنجليزية.
    </p>
    <div style="background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%); padding: 18px; border-radius: 12px; border: 3px solid #3498db; box-shadow: 4px 4px 0 rgba(52, 152, 219, 0.2); margin: 18px 0;">
      <h3 style="color: #1e40af; margin: 0 0 12px 0; font-size: 17px;">✨ لماذا تختارنا؟</h3>
      <ul style="color: #4a5568; line-height: 2.2; margin: 0; padding-right: 20px;">
        <li>مدربون محترفون ومعتمدون</li>
        <li>منهج عملي وتفاعلي</li>
        <li>مجموعات صغيرة لتعلم أفضل</li>
        <li>شهادة معتمدة عند الإتمام</li>
      </ul>
    </div>
    <div style="text-align: center; margin: 20px 0;">
      <a href="https://arabicwithenglish.com" style="display: inline-block; background: linear-gradient(135deg, #3498db 0%, #2980b9 100%); color: white; padding: 14px 28px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px; border: 3px solid #2c3e50; box-shadow: 4px 4px 0 rgba(44, 62, 80, 0.3);">📝 سجّل الآن</a>
    </div>
    <p style="color: #718096; text-align: center; margin: 25px 0 0 0; font-size: 15px;">للاستفسارات: <a href="https://wa.me/96277958770" style="color: #3498db; text-decoration: none; font-weight: 600;">واتساب +962 779 58 770</a></p>
  </div>
  ${brandFooter}
</div>`,
    bodyText: `مرحباً {{name}}،

📚 سجّل الآن في دوراتنا المميزة!

لا تفوّت فرصة الانضمام لدوراتنا المميزة!

✨ لماذا تختارنا؟
- مدربون محترفون ومعتمدون
- منهج عملي وتفاعلي
- مجموعات صغيرة لتعلم أفضل
- شهادة معتمدة عند الإتمام

📝 سجّل الآن: https://arabicwithenglish.com

للاستفسارات: واتساب +962 779 58 770

عربي مع English - ArabicWithEnglish.com`
  },
  coupon: {
    bodyHtml: `<div style="direction: rtl; text-align: right; font-family: 'Tajawal', 'Cairo', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #fdfbf7;">
  ${brandHeader('🎉 كوبون هدية لك!', '#10b981 0%, #059669 100%')}
  <div style="background: #ffffff; padding: 24px 16px; border: 3px solid #2c3e50; border-top: none; border-bottom: none;">
    <h2 style="color: #2c3e50; margin: 0 0 16px 0; font-size: 22px; font-weight: 700;">مرحباً {{name}} 🎉</h2>
    <p style="color: #4a5568; line-height: 1.8; font-size: 15px; margin-bottom: 20px;">
      لديك كوبون خصم خاص! استخدمه الآن واحصل على خصم مميز على أي دورة.
    </p>
    <div style="background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%); padding: 20px; border-radius: 12px; border: 3px dashed #10b981; margin: 18px 0; text-align: center;">
      <p style="color: #065f46; font-size: 16px; margin: 0 0 15px 0;">كوبون الخصم الخاص بك:</p>
      <div style="background: white; display: inline-block; padding: 15px 40px; border-radius: 10px; border: 3px solid #10b981;">
        <p style="color: #10b981; font-size: 32px; font-weight: 800; margin: 0; letter-spacing: 3px;">{{couponCode}}</p>
      </div>
      <p style="color: #065f46; font-size: 17px; font-weight: 700; margin: 12px 0 5px 0;">خصم {{discount}}%</p>
      <p style="color: #047857; font-size: 14px; margin: 0;">صالح حتى: {{expiryDate}}</p>
    </div>
    <div style="text-align: center; margin: 20px 0;">
      <a href="https://arabicwithenglish.com" style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 14px 28px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px; border: 3px solid #2c3e50; box-shadow: 4px 4px 0 rgba(44, 62, 80, 0.3);">🎁 استخدم الكوبون الآن</a>
    </div>
    <p style="color: #718096; text-align: center; margin: 25px 0 0 0; font-size: 15px;">للاستفسارات: <a href="https://wa.me/96277958770" style="color: #3498db; text-decoration: none; font-weight: 600;">واتساب +962 779 58 770</a></p>
  </div>
  ${brandFooter}
</div>`,
    bodyText: `مرحباً {{name}}،

🎉 كوبون هدية لك!

كوبون الخصم الخاص بك: {{couponCode}}
خصم: {{discount}}%
صالح حتى: {{expiryDate}}

🎁 استخدم الكوبون الآن: https://arabicwithenglish.com

للاستفسارات: واتساب +962 779 58 770

عربي مع English - ArabicWithEnglish.com`
  },
  urgency: {
    bodyHtml: `<div style="direction: rtl; text-align: right; font-family: 'Tajawal', 'Cairo', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #fdfbf7;">
  ${brandHeader('⚡ مقاعد محدودة متبقية!', '#f59e0b 0%, #d97706 100%')}
  <div style="background: #ffffff; padding: 24px 16px; border: 3px solid #2c3e50; border-top: none; border-bottom: none;">
    <h2 style="color: #2c3e50; margin: 0 0 16px 0; font-size: 22px; font-weight: 700;">مرحباً {{name}} ⚡</h2>
    <p style="color: #4a5568; line-height: 1.8; font-size: 15px; margin-bottom: 20px;">
      تنبيه مهم! الأماكن تنفد بسرعة في دورة <strong style="color: #d97706;">{{courseName}}</strong>. لا تفوّت فرصتك!
    </p>
    <div style="background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%); padding: 20px; border-radius: 12px; border: 3px solid #f59e0b; box-shadow: 4px 4px 0 rgba(245, 158, 11, 0.2); margin: 18px 0; text-align: center;">
      <p style="color: #92400e; font-size: 15px; margin: 0 0 10px 0;">المقاعد المتبقية:</p>
      <p style="color: #f59e0b; font-size: 64px; font-weight: 800; margin: 0;">{{seatsLeft}}</p>
      <p style="color: #92400e; font-size: 16px; margin: 10px 0 0 0;">مقاعد فقط!</p>
    </div>
    <div style="text-align: center; margin: 20px 0;">
      <a href="https://arabicwithenglish.com" style="display: inline-block; background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 14px 28px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px; border: 3px solid #2c3e50; box-shadow: 4px 4px 0 rgba(44, 62, 80, 0.3);">🚀 احجز مقعدك الآن</a>
    </div>
    <p style="color: #718096; text-align: center; margin: 25px 0 0 0; font-size: 15px;">للاستفسارات: <a href="https://wa.me/96277958770" style="color: #3498db; text-decoration: none; font-weight: 600;">واتساب +962 779 58 770</a></p>
  </div>
  ${brandFooter}
</div>`,
    bodyText: `مرحباً {{name}}،

⚡ تنبيه مهم! مقاعد محدودة متبقية!

الأماكن تنفد بسرعة في دورة {{courseName}}.

المقاعد المتبقية: {{seatsLeft}} مقاعد فقط!

🚀 احجز مقعدك الآن: https://arabicwithenglish.com

للاستفسارات: واتساب +962 779 58 770

عربي مع English - ArabicWithEnglish.com`
  },
  offer: {
    bodyHtml: `<div style="direction: rtl; text-align: right; font-family: 'Tajawal', 'Cairo', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #fdfbf7;">
  ${brandHeader('⏰ عرض لفترة محدودة!', '#8b5cf6 0%, #7c3aed 100%')}
  <div style="background: #ffffff; padding: 24px 16px; border: 3px solid #2c3e50; border-top: none; border-bottom: none;">
    <h2 style="color: #2c3e50; margin: 0 0 16px 0; font-size: 22px; font-weight: 700;">مرحباً {{name}} ⏰</h2>
    <p style="color: #4a5568; line-height: 1.8; font-size: 15px; margin-bottom: 20px;">
      عرض حصري لفترة محدودة! لا تفوّت هذه الفرصة الذهبية.
    </p>
    <div style="background: linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%); padding: 18px; border-radius: 12px; border: 3px solid #8b5cf6; box-shadow: 4px 4px 0 rgba(139, 92, 246, 0.2); margin: 18px 0;">
      <h3 style="color: #5b21b6; margin: 0 0 12px 0; font-size: 17px; text-align: center;">🌟 تفاصيل العرض</h3>
      <p style="color: #4a5568; line-height: 1.8; text-align: center; font-size: 16px; margin: 0;">{{offerDetails}}</p>
    </div>
    <div style="background: #fef3c7; padding: 15px; border-radius: 10px; border: 2px solid #f59e0b; margin: 20px 0; text-align: center;">
      <p style="color: #92400e; margin: 0; font-size: 16px;">⏰ العرض ينتهي في: <strong>{{expiryDate}}</strong></p>
    </div>
    <div style="text-align: center; margin: 20px 0;">
      <a href="https://arabicwithenglish.com" style="display: inline-block; background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); color: white; padding: 14px 28px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px; border: 3px solid #2c3e50; box-shadow: 4px 4px 0 rgba(44, 62, 80, 0.3);">🎯 احصل على العرض</a>
    </div>
    <p style="color: #718096; text-align: center; margin: 25px 0 0 0; font-size: 15px;">للاستفسارات: <a href="https://wa.me/96277958770" style="color: #3498db; text-decoration: none; font-weight: 600;">واتساب +962 779 58 770</a></p>
  </div>
  ${brandFooter}
</div>`,
    bodyText: `مرحباً {{name}}،

⏰ عرض لفترة محدودة!

🌟 تفاصيل العرض:
{{offerDetails}}

⏰ العرض ينتهي في: {{expiryDate}}

🎯 احصل على العرض: https://arabicwithenglish.com

للاستفسارات: واتساب +962 779 58 770

عربي مع English - ArabicWithEnglish.com`
  },
  content_creator: {
    bodyHtml: `<div style="direction: rtl; text-align: right; font-family: 'Tajawal', 'Cairo', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #fdfbf7;">
  ${brandHeader('🤝 دعوة للتعاون - صناع المحتوى', '#3498db 0%, #2980b9 100%')}
  <div style="background: #ffffff; padding: 24px 16px; border: 3px solid #2c3e50; border-top: none; border-bottom: none;">
    <h2 style="color: #2c3e50; margin: 0 0 16px 0; font-size: 22px; font-weight: 700;">مرحباً {{name}} 🤝</h2>
    <p style="color: #4a5568; line-height: 1.8; font-size: 15px; margin-bottom: 20px;">
      نحن في <strong style="color: #3498db;">عربي مع English</strong> نبحث عن صناع محتوى متميزين مثلك! نؤمن أن محتواك يمكن أن يساعد آلاف المتعلمين العرب في رحلتهم لإتقان الإنجليزية.
    </p>
    <div style="background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%); padding: 18px; border-radius: 12px; border: 3px solid #3498db; box-shadow: 4px 4px 0 rgba(52, 152, 219, 0.2); margin: 18px 0;">
      <h3 style="color: #1e40af; margin: 0 0 12px 0; font-size: 17px;">🌟 ليش تنضم لمنصتنا؟</h3>
      <ul style="color: #4a5568; line-height: 2.2; margin: 0; padding-right: 20px; font-size: 15px;">
        <li><strong>دخل إضافي:</strong> نسبة 60-70% من مبيعات دوراتك</li>
        <li><strong>جمهور جاهز:</strong> آلاف الطلاب المهتمين بتعلم الإنجليزية</li>
        <li><strong>دعم كامل:</strong> فريق إنتاج ومونتاج وتصميم تحت تصرفك</li>
        <li><strong>تسويق مجاني:</strong> نسوّق دوراتك عبر جميع قنواتنا</li>
        <li><strong>أدوات احترافية:</strong> استوديو تسجيل وأدوات تصميم متقدمة</li>
      </ul>
    </div>
    <div style="background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%); padding: 18px; border-radius: 12px; border: 3px solid #10b981; box-shadow: 4px 4px 0 rgba(16, 185, 129, 0.2); margin: 18px 0;">
      <h3 style="color: #065f46; margin: 0 0 12px 0; font-size: 17px;">📋 نماذج التعاون المتاحة</h3>
      <div style="margin-bottom: 12px; padding: 12px; background: white; border-radius: 10px; border-right: 4px solid #3498db;">
        <strong style="color: #2c3e50;">📹 صانع محتوى مستقل</strong>
        <p style="color: #64748b; margin: 5px 0 0 0; font-size: 14px;">أنشئ دورتك وانشرها على المنصة - نسبة 60-70% لك</p>
      </div>
      <div style="margin-bottom: 12px; padding: 12px; background: white; border-radius: 10px; border-right: 4px solid #10b981;">
        <strong style="color: #2c3e50;">🎤 سفير المنصة</strong>
        <p style="color: #64748b; margin: 5px 0 0 0; font-size: 14px;">عمولة 15-25% + كوبون خصم حصري لجمهورك</p>
      </div>
      <div style="padding: 12px; background: white; border-radius: 10px; border-right: 4px solid #f59e0b;">
        <strong style="color: #2c3e50;">👨‍🏫 مدرب بدوام</strong>
        <p style="color: #64748b; margin: 5px 0 0 0; font-size: 14px;">راتب ثابت + حوافز على الأداء + مرونة في العمل</p>
      </div>
    </div>
    <div style="text-align: center; margin: 20px 0;">
      <a href="{{applicationLink}}" style="display: inline-block; background: linear-gradient(135deg, #3498db 0%, #2980b9 100%); color: white; padding: 14px 28px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px; border: 3px solid #2c3e50; box-shadow: 4px 4px 0 rgba(44, 62, 80, 0.3);">📝 قدّم طلبك الآن</a>
    </div>
    <p style="color: #718096; text-align: center; margin: 25px 0 0 0; font-size: 15px;">للاستفسارات: <a href="https://wa.me/96277958770" style="color: #3498db; text-decoration: none; font-weight: 600;">واتساب +962 779 58 770</a></p>
  </div>
  ${brandFooter}
</div>`,
    bodyText: `مرحباً {{name}}،

🤝 دعوة للتعاون - صناع المحتوى

نحن في عربي مع English نبحث عن صناع محتوى متميزين مثلك!

🌟 ليش تنضم لمنصتنا؟
- دخل إضافي: نسبة 60-70% من مبيعات دوراتك
- جمهور جاهز: آلاف الطلاب المهتمين بتعلم الإنجليزية
- دعم كامل: فريق إنتاج ومونتاج وتصميم
- تسويق مجاني: نسوّق دوراتك عبر جميع قنواتنا
- أدوات احترافية: استوديو تسجيل وأدوات تصميم

📋 نماذج التعاون:
📹 صانع محتوى مستقل - نسبة 60-70% لك
🎤 سفير المنصة - عمولة 15-25%
👨‍🏫 مدرب بدوام - راتب ثابت + حوافز

📝 قدّم طلبك الآن: {{applicationLink}}

للاستفسارات: واتساب +962 779 58 770

عربي مع English - ArabicWithEnglish.com`
  },
  institution: {
    bodyHtml: `<div style="direction: rtl; text-align: right; font-family: 'Tajawal', 'Cairo', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #fdfbf7;">
  ${brandHeader('🏢 شراكة مؤسسية - تدريب الموظفين', '#3498db 0%, #1e3a5f 100%')}
  <div style="background: #ffffff; padding: 24px 16px; border: 3px solid #2c3e50; border-top: none; border-bottom: none;">
    <h2 style="color: #2c3e50; margin: 0 0 16px 0; font-size: 22px; font-weight: 700;">{{institutionName}} - عرض شراكة 🏢</h2>
    <p style="color: #4a5568; line-height: 1.9; font-size: 17px; margin-bottom: 15px;">
      السلام عليكم ورحمة الله وبركاته
    </p>
    <p style="color: #4a5568; line-height: 1.8; font-size: 15px; margin-bottom: 20px;">
      أتقدم إليكم بعرض شراكة من <strong style="color: #3498db;">عربي مع English</strong>، المنصة العربية المتخصصة في تعليم اللغة الإنجليزية. نقدم حلولاً تدريبية مخصصة للمؤسسات والشركات تساعد على رفع كفاءة الموظفين بأسعار تنافسية.
    </p>
    <div style="background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%); padding: 18px; border-radius: 12px; border: 3px solid #3498db; box-shadow: 4px 4px 0 rgba(52, 152, 219, 0.2); margin: 18px 0;">
      <h3 style="color: #1e40af; margin: 0 0 12px 0; font-size: 17px;">✨ مميزات الباقة المؤسسية</h3>
      <ul style="color: #4a5568; line-height: 2.2; margin: 0; padding-right: 20px; font-size: 15px;">
        <li>محتوى مخصص حسب مجال عملكم (أعمال، طب، هندسة، سياحة)</li>
        <li>لوحة تحكم إدارية لمتابعة تقدم الموظفين مع تقارير شهرية</li>
        <li>مرونة في الجدول الزمني - تعلم في أي وقت يناسب الموظف</li>
        <li>شهادات إتمام معتمدة لكل موظف عند إنهاء الدورة</li>
        <li>دعم فني مخصص لمؤسستكم على مدار الساعة</li>
      </ul>
    </div>
    <div style="background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%); padding: 18px; border-radius: 12px; border: 3px solid #64748b; margin: 18px 0;">
      <h3 style="color: #2c3e50; margin: 0 0 12px 0; font-size: 17px;">💰 باقات الأسعار</h3>
      <div style="margin-bottom: 12px; padding: 15px; background: white; border-radius: 10px; border-right: 4px solid #3498db;">
        <strong style="color: #2c3e50;">الباقة الأساسية (10-50 موظف)</strong>
        <p style="color: #3498db; margin: 5px 0 0 0; font-size: 15px; font-weight: 700;">15$/موظف شهرياً</p>
      </div>
      <div style="margin-bottom: 12px; padding: 15px; background: white; border-radius: 10px; border-right: 4px solid #10b981;">
        <strong style="color: #2c3e50;">الباقة المتقدمة (50-200 موظف)</strong>
        <p style="color: #10b981; margin: 5px 0 0 0; font-size: 15px; font-weight: 700;">10$/موظف شهرياً</p>
      </div>
      <div style="padding: 15px; background: white; border-radius: 10px; border-right: 4px solid #f59e0b;">
        <strong style="color: #2c3e50;">الباقة المؤسسية (200+ موظف)</strong>
        <p style="color: #f59e0b; margin: 5px 0 0 0; font-size: 15px; font-weight: 700;">سعر مخصص - تواصل معنا</p>
      </div>
    </div>
    <div style="background: #fef3c7; padding: 15px; border-radius: 10px; border: 2px solid #f59e0b; margin: 20px 0; text-align: center;">
      <p style="color: #92400e; margin: 0; font-size: 16px;">🎁 <strong>عرض تجريبي مجاني لـ 10 موظفين لمدة شهر كامل!</strong></p>
    </div>
    <div style="text-align: center; margin: 20px 0;">
      <a href="{{meetingLink}}" style="display: inline-block; background: linear-gradient(135deg, #3498db 0%, #2980b9 100%); color: white; padding: 14px 28px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px; border: 3px solid #2c3e50; box-shadow: 4px 4px 0 rgba(44, 62, 80, 0.3);">📅 احجز اجتماع تعريفي</a>
    </div>
    <p style="color: #718096; text-align: center; margin: 25px 0 0 0; font-size: 15px;">للتواصل المباشر: <a href="https://wa.me/96277958770" style="color: #3498db; text-decoration: none; font-weight: 600;">واتساب +962 779 58 770</a></p>
  </div>
  ${brandFooter}
</div>`,
    bodyText: `{{institutionName}} - عرض شراكة مؤسسية

السلام عليكم ورحمة الله وبركاته،

أتقدم إليكم بعرض شراكة من عربي مع English، المنصة العربية المتخصصة في تعليم اللغة الإنجليزية.

✨ مميزات الباقة المؤسسية:
- محتوى مخصص حسب مجال عملكم
- لوحة تحكم إدارية لمتابعة تقدم الموظفين
- مرونة في الجدول الزمني
- شهادات إتمام معتمدة
- دعم فني مخصص على مدار الساعة

💰 باقات الأسعار:
- الأساسية (10-50 موظف): 15$/موظف شهرياً
- المتقدمة (50-200 موظف): 10$/موظف شهرياً
- المؤسسية (200+): سعر مخصص

🎁 عرض تجريبي مجاني لـ 10 موظفين لمدة شهر كامل!

📅 احجز اجتماع تعريفي: {{meetingLink}}

للتواصل: واتساب +962 779 58 770

عربي مع English - ArabicWithEnglish.com`
  },
  university: {
    bodyHtml: `<div style="direction: rtl; text-align: right; font-family: 'Tajawal', 'Cairo', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #fdfbf7;">
  ${brandHeader('🎓 شراكة أكاديمية - الجامعات والمعاهد', '#3498db 0%, #1e3a5f 100%')}
  <div style="background: #ffffff; padding: 24px 16px; border: 3px solid #2c3e50; border-top: none; border-bottom: none;">
    <h2 style="color: #2c3e50; margin: 0 0 16px 0; font-size: 22px; font-weight: 700;">{{universityName}} - شراكة أكاديمية 🎓</h2>
    <p style="color: #4a5568; line-height: 1.9; font-size: 17px; margin-bottom: 15px;">
      السلام عليكم ورحمة الله وبركاته
    </p>
    <p style="color: #4a5568; line-height: 1.9; font-size: 17px; margin-bottom: 15px;">
      تحية طيبة وبعد، يسعدنا في <strong style="color: #3498db;">عربي مع English</strong> أن نتقدم لكم بمقترح شراكة أكاديمية تهدف إلى تعزيز مهارات اللغة الإنجليزية لطلابكم الكرام.
    </p>
    <p style="color: #4a5568; line-height: 1.8; font-size: 15px; margin-bottom: 20px;">
      منصتنا مصممة خصيصاً للمتعلم العربي، وتقدم محتوى تعليمي تفاعلي يراعي التحديات اللغوية الخاصة بالناطقين بالعربية.
    </p>
    <div style="background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%); padding: 18px; border-radius: 12px; border: 3px solid #3498db; box-shadow: 4px 4px 0 rgba(52, 152, 219, 0.2); margin: 18px 0;">
      <h3 style="color: #1e40af; margin: 0 0 12px 0; font-size: 17px;">🏫 ما نقدمه للجامعة</h3>
      <ul style="color: #4a5568; line-height: 2.2; margin: 0; padding-right: 20px; font-size: 15px;">
        <li>اشتراكات مخفضة بنسبة 50-70% للطلاب المسجلين</li>
        <li>دورات مخصصة تتوافق مع المناهج الجامعية</li>
        <li>تحضير لاختبارات IELTS وTOEFL بمنهجية متخصصة</li>
        <li>لوحة تحكم لمركز اللغات لمتابعة تقدم الطلاب</li>
        <li>تقارير أكاديمية دورية لرئيس القسم أو العميد</li>
        <li>شهادات معتمدة يمكن إضافتها للسجل الأكاديمي</li>
      </ul>
    </div>
    <div style="background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%); padding: 18px; border-radius: 12px; border: 3px solid #10b981; box-shadow: 4px 4px 0 rgba(16, 185, 129, 0.2); margin: 18px 0;">
      <h3 style="color: #065f46; margin: 0 0 12px 0; font-size: 17px;">📊 نماذج الشراكة</h3>
      <div style="margin-bottom: 12px; padding: 15px; background: white; border-radius: 10px; border-right: 4px solid #3498db;">
        <strong style="color: #2c3e50;">اشتراك جامعي جماعي</strong>
        <p style="color: #64748b; margin: 5px 0 0 0; font-size: 14px;">تسجيل الطلاب بشكل جماعي بسعر مخفض مع لوحة تحكم للجامعة</p>
      </div>
      <div style="margin-bottom: 12px; padding: 15px; background: white; border-radius: 10px; border-right: 4px solid #10b981;">
        <strong style="color: #2c3e50;">اعتماد أكاديمي متبادل</strong>
        <p style="color: #64748b; margin: 5px 0 0 0; font-size: 14px;">اعتماد دوراتنا كساعات إضافية أو متطلبات لغة إنجليزية</p>
      </div>
      <div style="padding: 15px; background: white; border-radius: 10px; border-right: 4px solid #8b5cf6;">
        <strong style="color: #2c3e50;">تقاسم الإيرادات</strong>
        <p style="color: #64748b; margin: 5px 0 0 0; font-size: 14px;">الجامعة تسوّق ونحن نقدم المحتوى - تقاسم 60/40</p>
      </div>
    </div>
    <div style="background: #fef3c7; padding: 15px; border-radius: 10px; border: 2px solid #f59e0b; margin: 20px 0; text-align: center;">
      <p style="color: #92400e; margin: 0; font-size: 16px;">🎁 <strong>تجربة مجانية لـ 50 طالب لمدة شهر كامل!</strong></p>
    </div>
    <div style="text-align: center; margin: 20px 0;">
      <a href="{{meetingLink}}" style="display: inline-block; background: linear-gradient(135deg, #3498db 0%, #2980b9 100%); color: white; padding: 14px 28px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px; border: 3px solid #2c3e50; box-shadow: 4px 4px 0 rgba(44, 62, 80, 0.3);">📅 نرحب باجتماع تعريفي</a>
    </div>
    <p style="color: #718096; text-align: center; margin: 25px 0 0 0; font-size: 15px;">للتواصل: <a href="https://wa.me/96277958770" style="color: #3498db; text-decoration: none; font-weight: 600;">واتساب +962 779 58 770</a></p>
  </div>
  ${brandFooter}
</div>`,
    bodyText: `{{universityName}} - مقترح شراكة أكاديمية

السلام عليكم ورحمة الله وبركاته،

يسعدنا في عربي مع English أن نتقدم لكم بمقترح شراكة أكاديمية لتعزيز مهارات اللغة الإنجليزية لطلابكم.

🏫 ما نقدمه للجامعة:
- اشتراكات مخفضة بنسبة 50-70% للطلاب
- دورات مخصصة تتوافق مع المناهج الجامعية
- تحضير لاختبارات IELTS وTOEFL
- لوحة تحكم لمركز اللغات
- تقارير أكاديمية دورية
- شهادات معتمدة للسجل الأكاديمي

📊 نماذج الشراكة:
- اشتراك جامعي جماعي بسعر مخفض
- اعتماد أكاديمي متبادل
- تقاسم الإيرادات 60/40

🎁 تجربة مجانية لـ 50 طالب لمدة شهر كامل!

📅 نرحب باجتماع تعريفي: {{meetingLink}}

للتواصل: واتساب +962 779 58 770

عربي مع English - ArabicWithEnglish.com`
  },
  graduation: {
    bodyHtml: `<div style="direction: rtl; text-align: right; font-family: 'Tajawal', 'Cairo', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #fdfbf7;">
  ${brandHeader('🎓 مبروك التخرج!', '#10b981 0%, #059669 100%')}
  <div style="background: #ffffff; padding: 24px 16px; border: 3px solid #2c3e50; border-top: none; border-bottom: none;">
    <h2 style="color: #2c3e50; margin: 0 0 16px 0; font-size: 22px; font-weight: 700;">مبروك {{name}}! 🎓</h2>
    <p style="color: #4a5568; line-height: 1.8; font-size: 15px; margin-bottom: 20px;">
      تهانينا! لقد أتممت دورة <strong style="color: #10b981;">{{courseName}}</strong> بنجاح. نحن فخورون بإنجازك!
    </p>
    <div style="background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%); padding: 20px; border-radius: 12px; border: 3px solid #10b981; box-shadow: 4px 4px 0 rgba(16, 185, 129, 0.2); margin: 18px 0; text-align: center;">
      <p style="color: #065f46; font-size: 48px; margin: 0 0 15px 0;">🏆</p>
      <p style="color: #065f46; font-size: 22px; font-weight: 700; margin: 0;">شهادة إتمام الدورة</p>
      <p style="color: #047857; font-size: 16px; margin: 10px 0 0 0;">{{courseName}}</p>
    </div>
    <div style="text-align: center; margin: 20px 0;">
      <a href="{{certificateLink}}" style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 14px 28px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px; border: 3px solid #2c3e50; box-shadow: 4px 4px 0 rgba(44, 62, 80, 0.3);">📜 تحميل الشهادة</a>
    </div>
    <div style="background: #f8fafc; padding: 20px; border-radius: 10px; margin: 18px 0; text-align: center;">
      <p style="color: #64748b; margin: 0 0 10px 0; font-size: 15px;">استمر في رحلة التعلم! اكتشف دوراتنا الأخرى:</p>
      <a href="https://arabicwithenglish.com" style="color: #3498db; text-decoration: none; font-weight: 600;">تصفح الدورات</a>
    </div>
    <p style="color: #718096; text-align: center; margin: 25px 0 0 0; font-size: 15px;">للاستفسارات: <a href="https://wa.me/96277958770" style="color: #3498db; text-decoration: none; font-weight: 600;">واتساب +962 779 58 770</a></p>
  </div>
  ${brandFooter}
</div>`,
    bodyText: `مبروك {{name}}! 🎓

تهانينا! لقد أتممت دورة {{courseName}} بنجاح.

🏆 شهادة إتمام الدورة جاهزة!

📜 تحميل الشهادة: {{certificateLink}}

استمر في رحلة التعلم! تصفح دوراتنا الأخرى: https://arabicwithenglish.com

للاستفسارات: واتساب +962 779 58 770

عربي مع English - ArabicWithEnglish.com`
  },
  employees: {
    bodyHtml: `<div style="direction: rtl; text-align: right; font-family: 'Tajawal', 'Cairo', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #fdfbf7;">
  ${brandHeader('حساب العمل الرسمي - Google Workspace', '#3498db 0%, #2980b9 100%')}
  <div style="background: #ffffff; padding: 24px 16px; border: 3px solid #2c3e50; border-top: none; border-bottom: none;">
    <h2 style="color: #2c3e50; margin: 0 0 16px 0; font-size: 22px; font-weight: 700;">مرحباً {{name}} 👋</h2>
    <p style="color: #4a5568; line-height: 1.8; font-size: 15px; margin-bottom: 20px;">
      أتمنى أن تكوني بخير.<br/>
      تم إنشاء إيميل عمل رسمي لك على الشركة ضمن نظام <strong style="color: #3498db;">Google Workspace</strong>:
    </p>

    <div style="background: linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%); padding: 20px; border-radius: 12px; border: 3px solid #3498db; box-shadow: 4px 4px 0 rgba(52, 152, 219, 0.25); margin: 18px 0; text-align: center;">
      <p style="color: #64748b; margin: 0 0 8px 0; font-size: 14px; font-weight: 600;">📧 البريد الإلكتروني</p>
      <p style="color: #2c3e50; margin: 0 0 16px 0; font-size: 20px; font-weight: 700; direction: ltr;">{{workEmail}}</p>
      <p style="color: #64748b; margin: 0 0 8px 0; font-size: 14px; font-weight: 600;">🔑 كلمة المرور المؤقتة</p>
      <p style="color: #2c3e50; margin: 0; font-size: 20px; font-weight: 700; direction: ltr; background: #ffffff; display: inline-block; padding: 6px 18px; border-radius: 8px; border: 2px solid #2c3e50;">{{tempPassword}}</p>
    </div>

    <p style="color: #4a5568; line-height: 1.8; font-size: 15px; margin: 20px 0;">
      هذا الحساب هو حساب العمل الخاص بك، ويختلف عن حساب Gmail المجاني لأنه يوفر مجموعة من الأدوات التي تساعدنا في تنظيم العمل والتعاون داخل الفريق بشكل أكثر احترافية.
    </p>

    <div style="background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%); padding: 20px; border-radius: 12px; border: 3px solid #10b981; box-shadow: 4px 4px 0 rgba(16, 185, 129, 0.2); margin: 18px 0;">
      <h3 style="color: #065f46; margin: 0 0 16px 0; font-size: 18px; font-weight: 700; text-align: center;">✨ أهم المميزات</h3>

      <div style="margin-bottom: 14px; padding: 12px; background: #ffffff; border-radius: 8px; border: 2px solid #e2e8f0;">
        <p style="color: #2c3e50; margin: 0 0 4px 0; font-size: 15px; font-weight: 700;">💾 مساحة تخزين 2 تيرابايت</p>
        <p style="color: #4a5568; margin: 0; font-size: 14px; line-height: 1.7;">يوفر الحساب مساحة تخزين سحابية تصل إلى 2 تيرابايت لحفظ الملفات والمستندات ومشاركتها مع الفريق.</p>
      </div>

      <div style="margin-bottom: 14px; padding: 12px; background: #ffffff; border-radius: 8px; border: 2px solid #e2e8f0;">
        <p style="color: #2c3e50; margin: 0 0 4px 0; font-size: 15px; font-weight: 700;">📧 بريد إلكتروني آمن بنطاق الشركة</p>
        <p style="color: #4a5568; margin: 0; font-size: 14px; line-height: 1.7;">عنوان بريد إلكتروني آمن لمؤسستك في نطاق خاص، بالإضافة إلى تنسيقات مخصّصة وميزة دمج البريد.</p>
      </div>

      <div style="margin-bottom: 14px; padding: 12px; background: #ffffff; border-radius: 8px; border: 2px solid #e2e8f0;">
        <p style="color: #2c3e50; margin: 0 0 4px 0; font-size: 15px; font-weight: 700;">🤖 Gemini - المساعد المستنِد إلى الذكاء الاصطناعي</p>
        <p style="color: #4a5568; margin: 0; font-size: 14px; line-height: 1.7;">Gemini، المساعد المستنِد إلى الذكاء الاصطناعي في Gmail ومستندات Google وMeet والمزيد.</p>
      </div>

      <div style="margin-bottom: 14px; padding: 12px; background: #ffffff; border-radius: 8px; border: 2px solid #e2e8f0;">
        <p style="color: #2c3e50; margin: 0 0 4px 0; font-size: 15px; font-weight: 700;">📓 NotebookLM مع وصول موسَّع</p>
        <p style="color: #4a5568; margin: 0; font-size: 14px; line-height: 1.7;">NotebookLM مع وصول موسَّع إلى الميزات لتحليل الملفات والمستندات وتلخيص المعلومات.</p>
      </div>

      <div style="margin-bottom: 14px; padding: 12px; background: #ffffff; border-radius: 8px; border: 2px solid #e2e8f0;">
        <p style="color: #2c3e50; margin: 0 0 4px 0; font-size: 15px; font-weight: 700;">💬 تطبيق Gemini مع وصول موسَّع</p>
        <p style="color: #4a5568; margin: 0; font-size: 14px; line-height: 1.7;">التحدّث مع الذكاء الاصطناعي في تطبيق Gemini مع وصول موسَّع إلى النماذج والميزات.</p>
      </div>

      <div style="margin-bottom: 14px; padding: 12px; background: #ffffff; border-radius: 8px; border: 2px solid #e2e8f0;">
        <p style="color: #2c3e50; margin: 0 0 4px 0; font-size: 15px; font-weight: 700;">📹 اجتماعات فيديو متقدمة</p>
        <p style="color: #4a5568; margin: 0; font-size: 14px; line-height: 1.7;">اجتماعات فيديو تضمّ 150 مشاركاً مع ميزتَي التسجيل وإلغاء الضوضاء.</p>
      </div>

      <div style="margin-bottom: 14px; padding: 12px; background: #ffffff; border-radius: 8px; border: 2px solid #e2e8f0;">
        <p style="color: #2c3e50; margin: 0 0 4px 0; font-size: 15px; font-weight: 700;">📅 صفحات حجز المواعيد</p>
        <p style="color: #4a5568; margin: 0; font-size: 14px; line-height: 1.7;">باستخدام Google Calendar يمكن إنشاء صفحات حجز مواعيد ومعرفة مواعيد الاجتماعات واستلام الدعوات.</p>
      </div>

      <div style="margin-bottom: 14px; padding: 12px; background: #ffffff; border-radius: 8px; border: 2px solid #e2e8f0;">
        <p style="color: #2c3e50; margin: 0 0 4px 0; font-size: 15px; font-weight: 700;">✍️ التوقيع الإلكتروني</p>
        <p style="color: #4a5568; margin: 0; font-size: 14px; line-height: 1.7;">التوقيع الإلكتروني مع مستندات Google وملفات PDF.</p>
      </div>

      <div style="padding: 12px; background: #ffffff; border-radius: 8px; border: 2px solid #e2e8f0;">
        <p style="color: #2c3e50; margin: 0 0 4px 0; font-size: 15px; font-weight: 700;">🔄 أداة نقل البيانات</p>
        <p style="color: #4a5568; margin: 0; font-size: 14px; line-height: 1.7;">أداة Google Workspace Migrate لنقل البيانات بسهولة.</p>
      </div>
    </div>

    <div style="background: linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%); padding: 20px; border-radius: 12px; border: 3px solid #f59e0b; box-shadow: 4px 4px 0 rgba(245, 158, 11, 0.2); margin: 18px 0;">
      <h3 style="color: #92400e; margin: 0 0 16px 0; font-size: 18px; font-weight: 700; text-align: center;">🔐 طريقة تسجيل الدخول (المفضلة)</h3>
      <div style="padding: 0 8px;">
        <p style="color: #4a5568; margin: 0 0 10px 0; font-size: 15px; line-height: 1.8;"><strong style="color: #92400e; background: #ffffff; padding: 2px 10px; border-radius: 50%; border: 2px solid #f59e0b; margin-left: 8px;">1</strong> افتحي متصفح Google Chrome.</p>
        <p style="color: #4a5568; margin: 0 0 10px 0; font-size: 15px; line-height: 1.8;"><strong style="color: #92400e; background: #ffffff; padding: 2px 10px; border-radius: 50%; border: 2px solid #f59e0b; margin-left: 8px;">2</strong> من أعلى اليمين اضغطي على صورة الحساب في المتصفح.</p>
        <p style="color: #4a5568; margin: 0 0 10px 0; font-size: 15px; line-height: 1.8;"><strong style="color: #92400e; background: #ffffff; padding: 2px 10px; border-radius: 50%; border: 2px solid #f59e0b; margin-left: 8px;">3</strong> اختاري <strong>إضافة حساب (Add)</strong> أو <strong>إضافة بروفايل جديد (Add Profile)</strong>.</p>
        <p style="color: #4a5568; margin: 0 0 10px 0; font-size: 15px; line-height: 1.8;"><strong style="color: #92400e; background: #ffffff; padding: 2px 10px; border-radius: 50%; border: 2px solid #f59e0b; margin-left: 8px;">4</strong> أنشئي بروفايل جديد باسم العمل مثلاً <strong>Arwithen Work</strong>.</p>
        <p style="color: #4a5568; margin: 0 0 10px 0; font-size: 15px; line-height: 1.8;"><strong style="color: #92400e; background: #ffffff; padding: 2px 10px; border-radius: 50%; border: 2px solid #f59e0b; margin-left: 8px;">5</strong> بعد فتح البروفايل الجديد ادخلي على الرابط: <a href="https://mail.google.com" style="color: #3498db; text-decoration: none; font-weight: 600; direction: ltr;">mail.google.com</a></p>
        <p style="color: #4a5568; margin: 0 0 10px 0; font-size: 15px; line-height: 1.8;"><strong style="color: #92400e; background: #ffffff; padding: 2px 10px; border-radius: 50%; border: 2px solid #f59e0b; margin-left: 8px;">6</strong> أدخلي الإيميل: <strong style="direction: ltr; color: #2c3e50;">{{workEmail}}</strong></p>
        <p style="color: #4a5568; margin: 0 0 10px 0; font-size: 15px; line-height: 1.8;"><strong style="color: #92400e; background: #ffffff; padding: 2px 10px; border-radius: 50%; border: 2px solid #f59e0b; margin-left: 8px;">7</strong> أدخلي كلمة المرور المؤقتة الموجودة بالأعلى.</p>
        <p style="color: #4a5568; margin: 0 0 10px 0; font-size: 15px; line-height: 1.8;"><strong style="color: #92400e; background: #ffffff; padding: 2px 10px; border-radius: 50%; border: 2px solid #f59e0b; margin-left: 8px;">8</strong> بعد تسجيل الدخول سيطلب منك النظام تغيير كلمة المرور إلى كلمة مرور خاصة بك.</p>
      </div>
      <p style="color: #78350f; margin: 14px 8px 0 8px; font-size: 13px; line-height: 1.7; font-style: italic;">إنشاء بروفايل Chrome خاص بالعمل يساعد على إبقاء حساب العمل منفصلاً عن الحسابات الشخصية ويجعل الوصول إلى الإيميل وملفات العمل أسهل.</p>
    </div>

    <div style="background: linear-gradient(135deg, #fef2f2 0%, #fecaca 100%); padding: 14px 18px; border-radius: 10px; border: 2px solid #e74c3c; margin: 18px 0;">
      <p style="color: #991b1b; margin: 0; font-size: 14px; line-height: 1.8; font-weight: 600;">⚠️ يرجى استخدام هذا الإيميل في جميع الأمور المتعلقة بالعمل مثل التواصل، الاجتماعات، والملفات الخاصة بالمشروع.</p>
    </div>

    <p style="color: #4a5568; line-height: 1.8; font-size: 15px; margin: 20px 0;">
      هذه بعض أهم المميزات، ويوجد العديد من الأدوات والخصائص الإضافية التي يوفرها Google Workspace لتنظيم العمل والتعاون بين الفريق. يمكنك الاطلاع على المزيد من المميزات من خلال الرابط التالي:
    </p>
    <div style="text-align: center; margin: 18px 0;">
      <a href="https://workspace.google.com/features/" style="display: inline-block; background: linear-gradient(135deg, #3498db 0%, #2980b9 100%); color: white; padding: 12px 24px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px; border: 2px solid #2c3e50; box-shadow: 3px 3px 0 rgba(44, 62, 80, 0.3);">🔗 استكشف مميزات Google Workspace</a>
    </div>

    <p style="color: #4a5568; line-height: 1.8; font-size: 15px; margin: 20px 0;">
      وفي حال احتجتِ أي مساعدة في تسجيل الدخول أو استخدام الأدوات المرتبطة بالحساب، أخبريني مباشرة.
    </p>
    <p style="color: #2c3e50; font-size: 15px; font-weight: 600; margin: 20px 0 0 0;">مع الشكر،<br/>Abdalrahman Sarhan</p>
  </div>
  ${brandFooter}
</div>`,
    bodyText: `مرحباً {{name}}،

أتمنى أن تكوني بخير.

تم إنشاء إيميل عمل رسمي لك على الشركة ضمن نظام Google Workspace:

📧 البريد الإلكتروني: {{workEmail}}
🔑 كلمة المرور المؤقتة: {{tempPassword}}

هذا الحساب هو حساب العمل الخاص بك، ويختلف عن حساب Gmail المجاني لأنه يوفر مجموعة من الأدوات التي تساعدنا في تنظيم العمل والتعاون داخل الفريق بشكل أكثر احترافية.

✨ أهم المميزات:

💾 مساحة تخزين 2 تيرابايت
يوفر الحساب مساحة تخزين سحابية تصل إلى 2 تيرابايت لحفظ الملفات والمستندات ومشاركتها مع الفريق.

📧 بريد إلكتروني آمن بنطاق الشركة
عنوان بريد إلكتروني آمن لمؤسستك في نطاق خاص، بالإضافة إلى تنسيقات مخصّصة وميزة دمج البريد.

🤖 Gemini - المساعد المستنِد إلى الذكاء الاصطناعي
Gemini، المساعد المستنِد إلى الذكاء الاصطناعي في Gmail ومستندات Google وMeet والمزيد.

📓 NotebookLM مع وصول موسَّع
NotebookLM مع وصول موسَّع إلى الميزات لتحليل الملفات والمستندات وتلخيص المعلومات.

💬 تطبيق Gemini مع وصول موسَّع
التحدّث مع الذكاء الاصطناعي في تطبيق Gemini مع وصول موسَّع إلى النماذج والميزات.

📹 اجتماعات فيديو متقدمة
اجتماعات فيديو تضمّ 150 مشاركاً مع ميزتَي التسجيل وإلغاء الضوضاء.

📅 صفحات حجز المواعيد
باستخدام Google Calendar يمكن إنشاء صفحات حجز مواعيد ومعرفة مواعيد الاجتماعات واستلام الدعوات.

✍️ التوقيع الإلكتروني
التوقيع الإلكتروني مع مستندات Google وملفات PDF.

🔄 أداة نقل البيانات
أداة Google Workspace Migrate لنقل البيانات بسهولة.

🔐 طريقة تسجيل الدخول (المفضلة):
1. افتحي متصفح Google Chrome.
2. من أعلى اليمين اضغطي على صورة الحساب في المتصفح.
3. اختاري إضافة حساب (Add) أو إضافة بروفايل جديد (Add Profile).
4. أنشئي بروفايل جديد باسم العمل مثلاً Arwithen Work.
5. بعد فتح البروفايل الجديد ادخلي على الرابط: https://mail.google.com
6. أدخلي الإيميل: {{workEmail}}
7. أدخلي كلمة المرور المؤقتة الموجودة بالأعلى.
8. بعد تسجيل الدخول سيطلب منك النظام تغيير كلمة المرور إلى كلمة مرور خاصة بك.

إنشاء بروفايل Chrome خاص بالعمل يساعد على إبقاء حساب العمل منفصلاً عن الحسابات الشخصية ويجعل الوصول إلى الإيميل وملفات العمل أسهل.

⚠️ يرجى استخدام هذا الإيميل في جميع الأمور المتعلقة بالعمل مثل التواصل، الاجتماعات، والملفات الخاصة بالمشروع.

المزيد من المميزات: https://workspace.google.com/features/

وفي حال احتجتِ أي مساعدة، أخبريني مباشرة.

مع الشكر،
Abdalrahman Sarhan

عربي مع English - ArabicWithEnglish.com`
  }
};

const newTemplatesData: Record<string, { name: string; subject: string; variables: string[] }> = {
  welcome: { name: "رسالة ترحيب - تقييم المستوى", subject: "مرحباً {{name}} - شكراً لتسجيلك في عربي مع إنجليزي", variables: ["name", "email", "assessmentLink"] },
  payment: { name: "تأكيد الدفع", subject: "تم استلام دفعتك بنجاح - {{name}}", variables: ["name", "email", "meetingLink"] },
  reminder: { name: "تذكير بموعد الجلسة", subject: "تذكير: موعد جلستك غداً - {{name}}", variables: ["name", "email", "meetingLink"] },
  assessment: { name: "دعوة لتقييم المستوى", subject: "دعوة لتقييم مستواك في اللغة الإنجليزية - {{name}}", variables: ["name", "email", "assessmentLink"] },
  general: { name: "إعلان عام عن الدورات", subject: "🎓 اكتشف دوراتنا المميزة في تعلم اللغة الإنجليزية", variables: ["name", "email"] },
  discount: { name: "خصم خاص لك", subject: "🎁 خصم خاص {{discount}}% - لفترة محدودة!", variables: ["name", "email", "discount", "expiryDate"] },
  register: { name: "سجّل الآن", subject: "📚 سجّل الآن في دوراتنا المميزة - {{name}}", variables: ["name", "email", "courseName"] },
  coupon: { name: "كوبون هدية لك", subject: "🎉 كوبون خصم خاص لك: {{couponCode}}", variables: ["name", "email", "couponCode", "discount", "expiryDate"] },
  urgency: { name: "مقاعد محدودة متبقية", subject: "⚡ تنبيه: {{seatsLeft}} مقاعد متبقية فقط!", variables: ["name", "email", "seatsLeft", "courseName"] },
  offer: { name: "عرض لفترة محدودة", subject: "⏰ عرض حصري ينتهي قريباً - {{name}}", variables: ["name", "email", "offerDetails", "expiryDate"] },
  graduation: { name: "تهنئة بالتخرج", subject: "🎓 مبروك {{name}}! أتممت الدورة بنجاح", variables: ["name", "email", "courseName", "certificateLink"] },
  content_creator: { name: "دعوة تعاون - صناع المحتوى", subject: "🤝 فرصة تعاون مع عربي مع إنجليزي - {{name}}", variables: ["name", "email", "applicationLink"] },
  institution: { name: "عرض شراكة مؤسسية - الشركات", subject: "🏢 عرض شراكة تدريبية - عربي مع إنجليزي", variables: ["name", "email", "institutionName", "meetingLink"] },
  university: { name: "شراكة أكاديمية - الجامعات والمعاهد", subject: "🎓 مقترح شراكة أكاديمية - عربي مع إنجليزي", variables: ["name", "email", "universityName", "meetingLink"] },
  employees: { name: "ترحيب Google Workspace - حساب عمل جديد", subject: "مرحباً {{name}}، تم إنشاء حساب العمل الرسمي لك", variables: ["name", "workEmail", "tempPassword"] },
};

export async function updateEmailTemplatesDesign() {
  console.log("Updating email templates with brand design...");
  
  for (const [category, design] of Object.entries(templateDesigns)) {
    try {
      const existing = await db.select().from(emailTemplates).where(eq(emailTemplates.category, category));
      
      if (existing.length > 0) {
        const templateInfo = newTemplatesData[category];
        await db
          .update(emailTemplates)
          .set({
            bodyHtml: design.bodyHtml,
            bodyText: design.bodyText,
            ...(templateInfo ? { variables: templateInfo.variables } : {}),
            updatedAt: new Date()
          })
          .where(eq(emailTemplates.category, category));
        console.log(`Updated ${category} template(s)`);
      } else {
        const templateInfo = newTemplatesData[category];
        if (templateInfo) {
          await db.insert(emailTemplates).values({
            name: templateInfo.name,
            subject: templateInfo.subject,
            bodyHtml: design.bodyHtml,
            bodyText: design.bodyText,
            category: category,
            variables: templateInfo.variables,
            isActive: true,
            isDefault: category === 'welcome',
          });
          console.log(`Created ${category} template`);
        }
      }
    } catch (error) {
      console.error(`Error updating ${category} template:`, error);
    }
  }
  
  console.log("Email templates design update complete");
}
