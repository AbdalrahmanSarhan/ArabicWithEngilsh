import { db } from "../db";
import { emailTemplates, courses, coupons, paymentSettings } from "@shared/schema";

export async function seedEmailTemplates() {
  const existing = await db.select().from(emailTemplates);
  if (existing.length > 0) {
    console.log(`Found ${existing.length} email template(s)`);
    return;
  }

  console.log("Seeding email templates...");
  
  const templates = [
    {
      name: "رسالة ترحيب - تقييم المستوى",
      subject: "مرحباً {{name}} - شكراً لتسجيلك في عربي مع إنجليزي",
      bodyHtml: `<div style="direction: rtl; text-align: right; font-family: Tajawal, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
    <h1 style="color: white; margin: 0; font-size: 28px;">ArabicWithEnglish</h1>
    <p style="color: #e0e7ff; margin-top: 8px;">عربي مع إنجليزي</p>
  </div>
  <div style="background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; border-top: none;">
    <h2 style="color: #1f2937; margin-top: 0;">مرحباً {{name}}،</h2>
    <p style="color: #4b5563; line-height: 1.8;">شكراً لتواصلك معنا! يسعدنا خدمتك ومساعدتك.</p>
    <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <h3 style="color: #1f2937; margin-top: 0;">📚 تقييم المستوى</h3>
      <p style="color: #4b5563; margin-bottom: 15px;">لحجز موعد للتحدث مع المدربة لتقييم مستواك:</p>
      <a href="{{assessmentLink}}" style="display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;">احجز موعدك الآن</a>
    </div>
    <div style="background: #ecfdf5; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <h3 style="color: #065f46; margin-top: 0;">💬 للاستفسارات الفورية</h3>
      <p style="color: #047857;">تواصل معنا عبر الواتساب:</p>
      <a href="https://wa.me/96277958770" style="color: #059669; font-weight: bold; font-size: 18px;">+962 779 58 770</a>
    </div>
  </div>
  <div style="background: #1f2937; padding: 20px; border-radius: 0 0 12px 12px; text-align: center;">
    <p style="color: #9ca3af; margin: 0;">ArabicWithEnglish - عربي مع إنجليزي</p>
  </div>
</div>`,
      bodyText: `مرحباً {{name}}،\n\nشكراً لتواصلك معنا!\n\n📚 تقييم المستوى: {{assessmentLink}}\n💬 واتساب: +962 779 58 770`,
      category: "welcome",
      variables: ["name", "email", "assessmentLink"],
      assessmentLink: "https://cal.com/arabic-with-english",
      isActive: true,
      isDefault: true,
    },
    {
      name: "تأكيد الدفع",
      subject: "تم استلام دفعتك بنجاح - {{name}}",
      bodyHtml: `<div style="direction: rtl; text-align: right; font-family: Tajawal, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
    <h1 style="color: white; margin: 0; font-size: 28px;">✓ تم استلام الدفع</h1>
  </div>
  <div style="background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; border-top: none;">
    <h2 style="color: #1f2937; margin-top: 0;">مرحباً {{name}}،</h2>
    <p style="color: #4b5563; line-height: 1.8;">نشكرك على ثقتك بنا! تم استلام دفعتك بنجاح.</p>
    <div style="background: #ecfdf5; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
      <p style="color: #065f46; font-size: 18px; margin: 0;">🎉 أهلاً بك في عائلة عربي مع إنجليزي!</p>
    </div>
    <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <h3 style="color: #1f2937; margin-top: 0;">📅 الخطوة التالية</h3>
      <a href="{{meetingLink}}" style="display: inline-block; background: #10b981; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;">احجز جلستك الأولى</a>
    </div>
  </div>
  <div style="background: #1f2937; padding: 20px; border-radius: 0 0 12px 12px; text-align: center;">
    <p style="color: #9ca3af; margin: 0;">ArabicWithEnglish - عربي مع إنجليزي</p>
  </div>
</div>`,
      bodyText: `مرحباً {{name}}،\n\nتم استلام دفعتك بنجاح!\n\n📅 احجز جلستك: {{meetingLink}}`,
      category: "payment",
      variables: ["name", "email", "meetingLink"],
      meetingLink: "https://cal.com/arabic-with-english",
      isActive: true,
      isDefault: false,
    },
    {
      name: "تذكير بموعد الجلسة",
      subject: "تذكير: موعد جلستك غداً - {{name}}",
      bodyHtml: `<div style="direction: rtl; text-align: right; font-family: Tajawal, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
    <h1 style="color: white; margin: 0; font-size: 28px;">⏰ تذكير بموعد الجلسة</h1>
  </div>
  <div style="background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; border-top: none;">
    <h2 style="color: #1f2937; margin-top: 0;">مرحباً {{name}}،</h2>
    <p style="color: #4b5563; line-height: 1.8;">نود تذكيرك بأن لديك جلسة تعليمية قادمة.</p>
    <div style="background: #fffbeb; padding: 20px; border-radius: 8px; margin: 20px 0; border-right: 4px solid #f59e0b;">
      <h3 style="color: #92400e; margin-top: 0;">📍 رابط الاجتماع</h3>
      <a href="{{meetingLink}}" style="display: inline-block; background: #f59e0b; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;">انضم للجلسة</a>
    </div>
  </div>
  <div style="background: #1f2937; padding: 20px; border-radius: 0 0 12px 12px; text-align: center;">
    <p style="color: #9ca3af; margin: 0;">ArabicWithEnglish - عربي مع إنجليزي</p>
  </div>
</div>`,
      bodyText: `مرحباً {{name}}،\n\nتذكير بموعد جلستك!\n\n📍 رابط الاجتماع: {{meetingLink}}`,
      category: "reminder",
      variables: ["name", "email", "meetingLink"],
      meetingLink: "https://cal.com/arabic-with-english",
      isActive: true,
      isDefault: false,
    },
  ];

  for (const template of templates) {
    await db.insert(emailTemplates).values(template);
  }
  console.log(`Created ${templates.length} email templates`);
}

export async function seedCourses() {
  const existing = await db.select().from(courses);
  if (existing.length > 0) {
    console.log(`Found ${existing.length} course(s)`);
    return;
  }

  console.log("Seeding courses...");
  
  const coursesData = [
    {
      nameAr: "التأسيس",
      nameEn: "التأسيس",
      descriptionAr: "بناء أساس قوي للمبتدئين تماماً",
      descriptionEn: "بناء أساس قوي للمبتدئين تماماً",
      courseType: "foundation",
      level: "all",
      individualPrice: "458",
      duoPrice: "389",
      groupPrice: "321",
      sessionsPerPackage: 15,
      sessionDurationMinutes: 40,
      isActive: true,
      isFeatured: false,
      allowedPlans: ["individual", "duo", "group"],
    },
    {
      nameAr: "مقابلة السفارة",
      nameEn: "مقابلة السفارة",
      descriptionAr: "تدريب عملي للمقابلة",
      descriptionEn: "تدريب عملي للمقابلة",
      courseType: "embassy",
      level: "all",
      individualPrice: "56",
      duoPrice: "48",
      groupPrice: "39",
      sessionsPerPackage: 1,
      sessionDurationMinutes: 50,
      isActive: true,
      isFeatured: false,
      allowedPlans: ["individual", "duo", "group"],
    },
    {
      nameAr: "المحادثة",
      nameEn: "المحادثة",
      descriptionAr: "كسر حاجز الخوف والخجل عند التحدث",
      descriptionEn: "كسر حاجز الخوف والخجل عند التحدث",
      courseType: "conversation",
      level: "all",
      individualPrice: "401",
      duoPrice: "341",
      groupPrice: "281",
      sessionsPerPackage: 12,
      sessionDurationMinutes: 40,
      isActive: true,
      isFeatured: false,
      allowedPlans: ["individual", "duo", "group"],
    },
    {
      nameAr: "الأطفال",
      nameEn: "الأطفال",
      descriptionAr: "لهجة أمريكية وطلاقة",
      descriptionEn: "لهجة أمريكية وطلاقة",
      courseType: "kids",
      level: "beginner",
      individualPrice: "382",
      duoPrice: "325",
      groupPrice: "267",
      sessionsPerPackage: 12,
      sessionDurationMinutes: 40,
      isActive: true,
      isFeatured: false,
      allowedPlans: ["individual", "duo", "group"],
    },
    {
      nameAr: "IELTS",
      nameEn: "IELTS",
      descriptionAr: "اجتياز قسم المحادثة بثقة",
      descriptionEn: "اجتياز قسم المحادثة بثقة",
      courseType: "ielts",
      level: "intermediate,advanced",
      individualPrice: "459",
      duoPrice: "390",
      groupPrice: "321",
      sessionsPerPackage: 15,
      sessionDurationMinutes: 40,
      isActive: true,
      isFeatured: false,
      allowedPlans: ["individual", "duo", "group"],
    },
  ];

  for (const course of coursesData) {
    await db.insert(courses).values(course as any);
  }
  console.log(`Created ${coursesData.length} courses`);
}

export async function seedCoupons() {
  const existing = await db.select().from(coupons);
  if (existing.length > 0) {
    console.log(`Found ${existing.length} coupon(s)`);
    return;
  }

  console.log("Seeding coupons...");
  
  const couponsData = [
    {
      code: "WELCOME20",
      nameAr: "ترحيب",
      nameEn: "Welcome",
      discountType: "percentage",
      discountValue: "20",
      validFrom: new Date("2026-01-14"),
      validUntil: new Date("2026-06-30T23:59:59"),
      maxUsage: 500,
      currentUsage: 0,
      isActive: true,
      isAutoApply: false,
    },
    {
      code: "FRIEND15",
      nameAr: "خصم الأصدقاء",
      nameEn: "Friends Discount",
      discountType: "percentage",
      discountValue: "15",
      validFrom: new Date("2026-01-14"),
      validUntil: new Date("2026-12-31T23:59:59"),
      maxUsage: 200,
      currentUsage: 0,
      isActive: true,
      isAutoApply: false,
    },
    {
      code: "EARLY50",
      nameAr: "المبكرون",
      nameEn: "Early Bird",
      discountType: "percentage",
      discountValue: "50",
      validFrom: new Date("2026-01-14"),
      validUntil: new Date("2026-02-15T23:59:59"),
      maxUsage: 100,
      currentUsage: 0,
      isActive: true,
      isAutoApply: false,
    },
    {
      code: "START10",
      nameAr: "البداية",
      nameEn: "Start",
      discountType: "percentage",
      discountValue: "10",
      validFrom: new Date("2026-01-14"),
      validUntil: new Date("2026-12-31T23:59:59"),
      maxUsage: 1000,
      currentUsage: 0,
      isActive: true,
      isAutoApply: false,
    },
    {
      code: "PRELAUNCH40",
      nameAr: "خصم ما قبل الإطلاق",
      nameEn: "Pre-launch Discount",
      discountType: "percentage",
      discountValue: "40",
      validFrom: new Date("2026-01-14"),
      validUntil: new Date("2026-03-01T23:59:59"),
      maxUsage: 1000,
      currentUsage: 0,
      isActive: true,
      isAutoApply: true,
    },
  ];

  for (const coupon of couponsData) {
    await db.insert(coupons).values(coupon as any);
  }
  console.log(`Created ${couponsData.length} coupons`);
}

export async function seedPaymentSettings() {
  const existing = await db.select().from(paymentSettings);
  if (existing.length > 0) {
    console.log(`Found ${existing.length} payment setting(s)`);
    return;
  }

  console.log("Seeding payment settings...");
  
  const settingsData = [
    {
      methodId: "cliq",
      nameAr: "كليك CliQ",
      nameEn: "CliQ",
      description: "التحويل عبر كليك - الأسرع والأسهل",
      icon: "Smartphone",
      isActive: true,
      sortOrder: 1,
      accountName: "عربي مع إنجليزي",
      cliqAlias: "ARABIENGLISH",
      instructions: "قم بالتحويل إلى الاسم المستعار كليك ثم ارفع صورة الإيصال",
      processingTime: "1-24 ساعة",
      fees: "مجاني",
      minAmount: "0",
    },
    {
      methodId: "wallet",
      nameAr: "المحفظة الإلكترونية",
      nameEn: "E-Wallet",
      description: "Orange Money, Zain Cash, أمنية باي",
      icon: "Wallet",
      isActive: true,
      sortOrder: 2,
      walletNumber: "0799999999",
      instructions: "قم بالتحويل إلى رقم المحفظة ثم ارفع صورة الإيصال",
      processingTime: "1-24 ساعة",
      fees: "مجاني",
      minAmount: "0",
    },
    {
      methodId: "bank",
      nameAr: "تحويل بنكي",
      nameEn: "Bank Transfer",
      description: "تحويل مباشر للحساب البنكي",
      icon: "Building2",
      isActive: true,
      sortOrder: 5,
      accountName: "عربي مع إنجليزي للتدريب",
      accountNumber: "0012345678901234",
      bankName: "البنك العربي",
      iban: "JO94ARAB0000000012345678901234",
      instructions: "قم بالتحويل للحساب البنكي ثم ارفع صورة الإيصال",
      processingTime: "1-3 أيام عمل",
      fees: "حسب البنك",
      minAmount: "0",
    },
  ];

  for (const setting of settingsData) {
    await db.insert(paymentSettings).values(setting as any);
  }
  console.log(`Created ${settingsData.length} payment settings`);
}

export async function seedAllData() {
  await seedEmailTemplates();
  await seedCourses();
  await seedCoupons();
  await seedPaymentSettings();
}
