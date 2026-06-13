import { db } from '../db';
import { siteSettings } from '@shared/schema';
import { sendTelegramNotification } from './telegramNotification';
import { sendWhatsAppNotification } from './whatsappNotification';
import { sendAdminRegistrationNotification } from './emailService';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function safe(val: any): string {
  return escapeHtml(String(val ?? ''));
}

function nowDateStr(): string {
  return new Date().toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const levelMap: Record<string, string> = {
  beginner: 'مبتدئ', elementary: 'أساسي', intermediate: 'متوسط', advanced: 'متقدم',
};
const dreamMap: Record<string, string> = {
  career: 'التطور الوظيفي', study_abroad: 'الدراسة بالخارج',
  personal: 'التطوير الشخصي', travel: 'السفر والهجرة',
};
const timeMap: Record<string, string> = {
  morning: 'صباحاً (8-12)', afternoon: 'ظهراً (12-4)',
  evening: 'مساءً (4-8)', night: 'ليلاً (8-12)',
};
const goalMap: Record<string, string> = {
  career: 'التطور الوظيفي', abroad: 'الدراسة بالخارج',
  conversation: 'المحادثة', ielts: 'IELTS', kids: 'تعليم الأطفال',
};
const userTypeMap: Record<string, string> = {
  student: 'طالب', employee: 'موظف', parent: 'ولي أمر',
  school: 'مدرسة', traveler: 'مسافر',
};
const learningStyleMap: Record<string, string> = {
  individual: 'فردي', duo: 'ثنائي', group: 'جماعي',
};

type EventType =
  | 'registration'
  | 'contact'
  | 'discovery'
  | 'trainer_application'
  | 'trainer_booking'
  | 'payment'
  | 'feedback'
  | 'admin_login'
  | 'email_campaign';

function formatTelegramMessage(eventType: EventType, data: any): string {
  const date = nowDateStr();

  switch (eventType) {
    case 'registration': {
      const lines = ['📋 <b>تسجيل جديد!</b>', ''];
      lines.push(`👤 <b>الاسم:</b> ${escapeHtml(data.fullName || '')}`);
      lines.push(`📧 <b>الإيميل:</b> ${escapeHtml(data.email || '')}`);
      if (data.phone) lines.push(`📱 <b>الهاتف:</b> ${escapeHtml(data.phone)}`);
      if (data.whatsapp) lines.push(`💬 <b>واتساب:</b> ${escapeHtml(data.whatsapp)}`);
      if (data.level) lines.push(`📊 <b>المستوى:</b> ${levelMap[data.level] || safe(data.level)}`);
      if (data.dream) lines.push(`🎯 <b>الهدف:</b> ${dreamMap[data.dream] || safe(data.dream)}`);
      if (data.studyTime) lines.push(`🕐 <b>وقت الدراسة:</b> ${timeMap[data.studyTime] || safe(data.studyTime)}`);
      lines.push(`📅 <b>التاريخ:</b> ${date}`);
      return lines.join('\n');
    }

    case 'contact': {
      const lines = ['💬 <b>رسالة تواصل جديدة!</b>', ''];
      lines.push(`👤 <b>الاسم:</b> ${safe(data.name)}`);
      lines.push(`📧 <b>الإيميل:</b> ${safe(data.email)}`);
      lines.push(`📝 <b>الرسالة:</b> ${safe(data.message)}`);
      lines.push(`📅 <b>التاريخ:</b> ${date}`);
      return lines.join('\n');
    }

    case 'discovery': {
      const lines = ['🧭 <b>اكتشاف مسار جديد!</b>', ''];
      lines.push(`👤 <b>الاسم:</b> ${safe(data.name)}`);
      lines.push(`📧 <b>الإيميل:</b> ${safe(data.email)}`);
      if (data.phone) lines.push(`📱 <b>الهاتف:</b> ${safe(data.phone)}`);
      if (data.userType) lines.push(`🏷️ <b>النوع:</b> ${userTypeMap[data.userType] || safe(data.userType)}`);
      if (data.goal) lines.push(`🎯 <b>الهدف:</b> ${goalMap[data.goal] || safe(data.goal)}`);
      if (data.level) lines.push(`📊 <b>المستوى:</b> ${levelMap[data.level] || safe(data.level)}`);
      if (data.learningStyle) lines.push(`📚 <b>أسلوب التعلم:</b> ${learningStyleMap[data.learningStyle] || safe(data.learningStyle)}`);
      if (data.studyTime) lines.push(`🕐 <b>وقت الدراسة:</b> ${timeMap[data.studyTime] || safe(data.studyTime)}`);
      if (data.quizScore != null) lines.push(`📝 <b>نتيجة الاختبار:</b> ${safe(data.quizScore)}`);
      lines.push(`📅 <b>التاريخ:</b> ${date}`);
      return lines.join('\n');
    }

    case 'trainer_application': {
      const lines = ['👨‍🏫 <b>طلب تسجيل مدرب جديد!</b>', ''];
      lines.push(`👤 <b>الاسم:</b> ${safe(data.fullName)}`);
      lines.push(`📧 <b>الإيميل:</b> ${safe(data.email)}`);
      if (data.phone) lines.push(`📱 <b>الهاتف:</b> ${safe(data.phone)}`);
      if (data.country) lines.push(`🌍 <b>الدولة:</b> ${safe(data.country)}`);
      if (data.yearsExperience) lines.push(`⏳ <b>سنوات الخبرة:</b> ${safe(data.yearsExperience)}`);
      if (data.teachingMethod) lines.push(`📖 <b>طريقة التدريس:</b> ${safe(data.teachingMethod)}`);
      if (data.specializations?.length) lines.push(`🎓 <b>التخصصات:</b> ${data.specializations.map((s: string) => safe(s)).join('، ')}`);
      lines.push(`📅 <b>التاريخ:</b> ${date}`);
      return lines.join('\n');
    }

    case 'trainer_booking': {
      const lines = ['📅 <b>حجز جلسة جديد مع مدرب!</b>', ''];
      lines.push(`👤 <b>الطالب:</b> ${safe(data.studentName)}`);
      lines.push(`📧 <b>الإيميل:</b> ${safe(data.studentEmail)}`);
      if (data.studentPhone) lines.push(`📱 <b>الهاتف:</b> ${safe(data.studentPhone)}`);
      if (data.trainerName) lines.push(`👨‍🏫 <b>المدرب:</b> ${safe(data.trainerName)}`);
      if (data.slotDate) lines.push(`🗓️ <b>الموعد:</b> ${safe(data.slotDate)} ${safe(data.slotStartTime)}`);
      if (data.amountUsd != null) lines.push(`💰 <b>المبلغ:</b> ${safe(data.amountUsd)} USD`);
      if (data.commissionAmount != null) lines.push(`🏷️ <b>عمولة المنصة:</b> ${safe(data.commissionAmount)} USD`);
      lines.push(`📅 <b>التاريخ:</b> ${date}`);
      return lines.join('\n');
    }

    case 'payment': {
      const lines = ['💳 <b>إثبات دفع جديد!</b>', ''];
      if (data.payerName) lines.push(`👤 <b>الاسم:</b> ${safe(data.payerName)}`);
      if (data.amount) lines.push(`💰 <b>المبلغ:</b> ${safe(data.amount)} ${safe(data.currency || 'USD')}`);
      if (data.method) lines.push(`🏦 <b>طريقة الدفع:</b> ${safe(data.method)}`);
      if (data.status) lines.push(`📊 <b>الحالة:</b> ${safe(data.status)}`);
      lines.push(`📅 <b>التاريخ:</b> ${date}`);
      return lines.join('\n');
    }

    case 'feedback': {
      const lines = ['⭐ <b>تقييم جديد!</b>', ''];
      lines.push(`👤 <b>الاسم:</b> ${safe(data.studentName)}`);
      lines.push(`📧 <b>الإيميل:</b> ${safe(data.studentEmail)}`);
      if (data.overallRating) lines.push(`⭐ <b>التقييم العام:</b> ${safe(data.overallRating)}/5`);
      if (data.testimonial) lines.push(`💬 <b>الشهادة:</b> ${safe(data.testimonial)}`);
      if (data.wouldRecommend != null) lines.push(`👍 <b>يوصي بالمنصة:</b> ${data.wouldRecommend ? 'نعم' : 'لا'}`);
      lines.push(`📅 <b>التاريخ:</b> ${date}`);
      return lines.join('\n');
    }

    case 'admin_login': {
      const lines = ['🔐 <b>تسجيل دخول أدمن</b>', ''];
      lines.push(`👤 <b>الاسم:</b> ${safe(data.name)}`);
      lines.push(`📧 <b>الإيميل:</b> ${safe(data.email)}`);
      if (data.role) lines.push(`🔑 <b>الدور:</b> ${safe(data.role)}`);
      lines.push(`📅 <b>التاريخ:</b> ${date}`);
      return lines.join('\n');
    }

    case 'email_campaign': {
      const lines = ['📨 <b>تم إرسال حملة بريدية!</b>', ''];
      if (data.templateName) lines.push(`📝 <b>القالب:</b> ${safe(data.templateName)}`);
      lines.push(`✅ <b>تم الإرسال:</b> ${safe(data.sent || 0)}`);
      lines.push(`❌ <b>فشل:</b> ${safe(data.failed || 0)}`);
      lines.push(`📅 <b>التاريخ:</b> ${date}`);
      return lines.join('\n');
    }

    default:
      return `🔔 <b>حدث جديد:</b> ${safe(eventType)}\n📅 ${date}`;
  }
}

function formatWhatsAppMessage(eventType: EventType, data: any): string {
  return formatTelegramMessage(eventType, data)
    .replace(/<b>/g, '*')
    .replace(/<\/b>/g, '*');
}

export async function notifyAdmin(eventType: EventType, data: any): Promise<void> {
  try {
    const rows = await db.select().from(siteSettings).limit(1);
    const settings = rows[0]?.settings;
    const ns = settings?.notificationSettings;
    if (!ns) return;

    if (ns.telegramNotificationsEnabled && ns.telegramBotToken && ns.telegramChatId) {
      const message = formatTelegramMessage(eventType, data);
      sendTelegramNotification(ns.telegramBotToken, ns.telegramChatId, message)
        .catch(err => console.error(`Telegram notification failed (${eventType}):`, err));
    }

    if (ns.whatsappNotificationsEnabled && ns.whatsappNotificationNumber && ns.callmebotApiKey) {
      const message = formatWhatsAppMessage(eventType, data);
      sendWhatsAppNotification(ns.whatsappNotificationNumber, ns.callmebotApiKey, message)
        .catch(err => console.error(`WhatsApp notification failed (${eventType}):`, err));
    }

    if (ns.emailNotificationsEnabled && ns.adminNotificationEmail && eventType === 'registration') {
      sendAdminRegistrationNotification(ns.adminNotificationEmail, data)
        .catch(err => console.error(`Email notification failed (${eventType}):`, err));
    }
  } catch (err) {
    console.error(`Failed to send admin notification (${eventType}):`, err);
  }
}
