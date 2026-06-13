import { db } from '../db';
import { emailTemplates, emailLogs, emailSettings, emailSenders, emailCategorySenders, registrations } from '@shared/schema';
import { eq, isNull, and, lt, sql } from 'drizzle-orm';
import { Resend } from 'resend';
import nodemailer from 'nodemailer';
import crypto from 'crypto';

const ENCRYPTION_ALGORITHM = 'aes-256-cbc';

function getSmtpEncryptionSource(): string {
  const key = process.env.SMTP_ENCRYPTION_KEY || process.env.SESSION_SECRET;
  if (!key) {
    throw new Error('SMTP_ENCRYPTION_KEY or SESSION_SECRET environment variable is required for SMTP password encryption');
  }
  return key;
}

function getEncryptionKey(): Buffer {
  return crypto.createHash('sha256').update(getSmtpEncryptionSource()).digest();
}

export function encryptSmtpPassword(plaintext: string): string {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ENCRYPTION_ALGORITHM, getEncryptionKey(), iv);
  let encrypted = cipher.update(plaintext, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return iv.toString('hex') + ':' + encrypted;
}

export function decryptSmtpPassword(ciphertext: string): string {
  try {
    const parts = ciphertext.split(':');
    if (parts.length !== 2) {
      console.warn('SMTP password appears to be stored in legacy plaintext format');
      return ciphertext;
    }
    const iv = Buffer.from(parts[0], 'hex');
    const decipher = crypto.createDecipheriv(ENCRYPTION_ALGORITHM, getEncryptionKey(), iv);
    let decrypted = decipher.update(parts[1], 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (error) {
    console.error('SMTP password decryption failed - check SMTP_ENCRYPTION_KEY or SESSION_SECRET configuration:', error);
    throw new Error('Failed to decrypt SMTP password. Verify encryption key configuration.');
  }
}

export type FullSender = {
  id: string;
  name: string;
  email: string;
  provider: string | null;
  smtpHost: string | null;
  smtpPort: number | null;
  smtpUser: string | null;
  smtpPass: string | null;
};

export async function getResendClient() {
  // Try direct API key first (from secrets)
  const directApiKey = process.env.RESEND_API_KEY;
  if (directApiKey) {
    console.log('Using direct RESEND_API_KEY from secrets');
    return {
      client: new Resend(directApiKey),
      fromEmail: 'noreply@arabicwithenglish.com'
    };
  }

  // Fallback to Replit connector
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  console.log('getResendClient: hostname =', hostname);
  console.log('getResendClient: token type =', process.env.REPL_IDENTITY ? 'REPL_IDENTITY' : process.env.WEB_REPL_RENEWAL ? 'WEB_REPL_RENEWAL' : 'NONE');

  if (!xReplitToken) {
    throw new Error('RESEND_API_KEY not found in secrets and X_REPLIT_TOKEN not available');
  }

  if (!hostname) {
    throw new Error('RESEND_API_KEY not found in secrets and REPLIT_CONNECTORS_HOSTNAME not available');
  }

  const response = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=resend',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  );
  
  const data = await response.json();
  console.log('getResendClient: response status =', response.status);
  
  const connectionSettings = data.items?.[0];

  if (!connectionSettings || (!connectionSettings.settings?.api_key)) {
    console.error('Resend connection error:', JSON.stringify(data));
    throw new Error('Resend not connected or API key missing');
  }
  
  console.log('getResendClient: from_email =', connectionSettings.settings.from_email);
  
  return {
    client: new Resend(connectionSettings.settings.api_key),
    fromEmail: connectionSettings.settings.from_email
  };
}

export async function sendViaSmtp(
  sender: FullSender,
  to: string,
  subject: string,
  html: string,
  text?: string,
  replyTo?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const transport = nodemailer.createTransport({
      host: sender.smtpHost || 'smtp.gmail.com',
      port: sender.smtpPort || 587,
      secure: false,
      auth: {
        user: sender.smtpUser || sender.email,
        pass: sender.smtpPass || '',
      },
    });

    await transport.sendMail({
      from: `${sender.name} <${sender.email}>`,
      to,
      subject,
      html,
      text: text || undefined,
      replyTo: replyTo || undefined,
    });

    return { success: true };
  } catch (error: any) {
    console.error('SMTP send error:', error.message);
    return { success: false, error: error.message };
  }
}

export async function sendEmailWithSender(
  sender: FullSender | null,
  to: string,
  subject: string,
  html: string,
  text?: string,
  replyTo?: string
): Promise<{ success: boolean; error?: string }> {
  if (sender && sender.provider === 'smtp') {
    return sendViaSmtp(sender, to, subject, html, text, replyTo);
  }

  try {
    const { client, fromEmail } = await getResendClient();
    const senderEmail = sender?.email || fromEmail;
    const senderName = sender?.name || 'عربي مع إنجليزي';

    const result = await client.emails.send({
      from: `${senderName} <${senderEmail}>`,
      to,
      subject,
      html,
      text: text || undefined,
      replyTo: replyTo || undefined,
    });

    if (result.error) {
      return { success: false, error: result.error.message };
    }
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function testSmtpConnection(
  host: string,
  port: number,
  user: string,
  pass: string
): Promise<{ success: boolean; message: string }> {
  try {
    const transport = nodemailer.createTransport({
      host,
      port,
      secure: false,
      auth: { user, pass },
    });

    await transport.verify();
    return { success: true, message: 'تم الاتصال بنجاح ✓' };
  } catch (error: any) {
    return { success: false, message: `فشل الاتصال: ${error.message}` };
  }
}

export function replaceVariables(text: string, data: Record<string, string>): string {
  let result = text;
  for (const [key, value] of Object.entries(data)) {
    result = result.replace(new RegExp(`{{${key}}}`, 'g'), value || '');
  }
  return result;
}

function toFullSender(sender: typeof emailSenders.$inferSelect): FullSender {
  return {
    id: sender.id,
    name: sender.name,
    email: sender.email,
    provider: sender.provider || 'resend',
    smtpHost: sender.smtpHost,
    smtpPort: sender.smtpPort,
    smtpUser: sender.smtpUser,
    smtpPass: sender.smtpPass ? decryptSmtpPassword(sender.smtpPass) : null,
  };
}

export async function getSenderForCategory(category: string): Promise<FullSender | null> {
  try {
    const [mapping] = await db.select().from(emailCategorySenders).where(eq(emailCategorySenders.category, category));
    if (mapping?.senderId) {
      const [sender] = await db.select().from(emailSenders).where(
        and(eq(emailSenders.id, mapping.senderId), eq(emailSenders.isActive, true))
      );
      if (sender) return toFullSender(sender);
    }
    const [defaultSender] = await db.select().from(emailSenders).where(
      and(eq(emailSenders.isDefault, true), eq(emailSenders.isActive, true))
    );
    if (defaultSender) return toFullSender(defaultSender);
    return null;
  } catch (error) {
    console.error('Error getting sender for category:', error);
    return null;
  }
}

export async function getSenderById(senderId: string): Promise<FullSender | null> {
  try {
    const [sender] = await db.select().from(emailSenders).where(
      and(eq(emailSenders.id, senderId), eq(emailSenders.isActive, true))
    );
    if (sender) return toFullSender(sender);
    return null;
  } catch (error) {
    console.error('Error getting sender by id:', error);
    return null;
  }
}

export async function sendAdminRegistrationNotification(
  adminEmail: string,
  registrationData: {
    fullName: string;
    email: string;
    phone?: string | null;
    whatsapp?: string | null;
    level?: string | null;
    dream?: string | null;
    studyTime?: string | null;
    registrationPath?: string | null;
    createdAt?: Date | null;
  }
): Promise<boolean> {
  try {
    const { client, fromEmail } = await getResendClient();

    const levelMap: Record<string, string> = {
      beginner: 'مبتدئ', elementary: 'أساسي', intermediate: 'متوسط', advanced: 'متقدم',
    };
    const dreamMap: Record<string, string> = {
      career: 'التطور الوظيفي', study_abroad: 'الدراسة بالخارج',
      personal: 'التطوير الشخصي', travel: 'السفر والهجرة',
    };
    const timeMap: Record<string, string> = {
      morning: 'صباحاً', afternoon: 'ظهراً', evening: 'مساءً', night: 'ليلاً',
    };
    const pathMap: Record<string, string> = {
      now: 'سجل الآن', wait: 'في الانتظار',
    };

    const d = registrationData;
    const now = d.createdAt ? new Date(d.createdAt) : new Date();

    const rows = [
      { label: 'الاسم', value: d.fullName },
      { label: 'الإيميل', value: d.email },
      d.phone ? { label: 'الهاتف', value: d.phone } : null,
      d.whatsapp ? { label: 'واتساب', value: d.whatsapp } : null,
      d.level ? { label: 'المستوى', value: levelMap[d.level] || d.level } : null,
      d.dream ? { label: 'الهدف', value: dreamMap[d.dream] || d.dream } : null,
      d.studyTime ? { label: 'وقت الدراسة', value: timeMap[d.studyTime] || d.studyTime } : null,
      d.registrationPath ? { label: 'نوع التسجيل', value: pathMap[d.registrationPath] || d.registrationPath } : null,
      { label: 'التاريخ', value: now.toLocaleString('ar-EG', { dateStyle: 'long', timeStyle: 'short' }) },
    ].filter(Boolean) as { label: string; value: string }[];

    const tableRows = rows.map(r =>
      `<tr><td style="padding:8px 12px;font-weight:bold;border:1px solid #e5e7eb;background:#f9fafb;text-align:right;">${r.label}</td><td style="padding:8px 12px;border:1px solid #e5e7eb;text-align:right;">${r.value}</td></tr>`
    ).join('');

    const html = `
      <div dir="rtl" style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
        <h2 style="color:#1e40af;border-bottom:2px solid #1e40af;padding-bottom:8px;">📋 تسجيل جديد!</h2>
        <table style="width:100%;border-collapse:collapse;margin-top:16px;">${tableRows}</table>
        <p style="margin-top:16px;color:#6b7280;font-size:12px;">هذا إشعار تلقائي من نظام التسجيل</p>
      </div>
    `;

    const textContent = rows.map(r => `${r.label}: ${r.value}`).join('\n');

    const result = await client.emails.send({
      from: `إشعار تسجيل <${fromEmail}>`,
      to: adminEmail,
      subject: `📋 تسجيل جديد: ${d.fullName}`,
      html,
      text: textContent,
    });

    console.log(`Admin notification email sent to ${adminEmail}: ${result.error ? 'failed' : 'success'}`);
    return !result.error;
  } catch (error) {
    console.error('Error sending admin notification email:', error);
    return false;
  }
}

export async function sendWelcomeEmail(recipientEmail: string, recipientName: string): Promise<boolean> {
  try {
    const [welcomeTemplate] = await db.select().from(emailTemplates)
      .where(eq(emailTemplates.category, 'welcome'));
    
    if (!welcomeTemplate || !welcomeTemplate.isActive) {
      console.log('No active welcome template found');
      return false;
    }

    const [settings] = await db.select().from(emailSettings);
    
    const variables: Record<string, string> = {
      name: recipientName,
      email: recipientEmail,
      meetingLink: welcomeTemplate.meetingLink || '',
      assessmentLink: welcomeTemplate.assessmentLink || '',
    };

    const subject = replaceVariables(welcomeTemplate.subject, variables);
    const bodyHtml = replaceVariables(welcomeTemplate.bodyHtml || '', variables);
    const bodyText = replaceVariables(welcomeTemplate.bodyText || '', variables);

    const categorySender = await getSenderForCategory('welcome');
    const replyTo = settings?.replyTo || categorySender?.email || undefined;

    console.log('Sending welcome email with:', { sender: categorySender?.email, to: recipientEmail, subject });
    
    const result = await sendEmailWithSender(
      categorySender,
      recipientEmail,
      subject,
      bodyHtml,
      bodyText,
      replyTo,
    );

    await db.insert(emailLogs).values({
      templateId: welcomeTemplate.id,
      recipientEmail,
      recipientName,
      subject,
      status: result.success ? 'sent' : 'failed',
      errorMessage: result.error || null,
      sentAt: new Date(),
    });

    console.log(`Welcome email sent to ${recipientEmail}: ${result.success ? 'success' : 'failed - ' + result.error}`);
    return result.success;
  } catch (error) {
    console.error('Error sending welcome email:', error);
    return false;
  }
}

export async function sendIncompleteRegistrationReminder(
  recipientEmail: string,
  recipientName: string,
  registrationId: string
): Promise<boolean> {
  try {
    const [settings] = await db.select().from(emailSettings);
    const categorySender = await getSenderForCategory('reminder');
    const replyTo = settings?.replyTo || categorySender?.email || undefined;

    const firstName = recipientName.split(' ')[0];

    const subject = `${firstName}، لم تكمل تسجيلك بعد — مقعدك بانتظارك!`;

    const html = `
<div dir="rtl" style="font-family:'Tajawal','Cairo',Arial,sans-serif;max-width:600px;margin:0 auto;padding:0;background-color:#fdfbf7;">
  <div style="background:linear-gradient(135deg,#3498db 0%,#2980b9 100%);padding:28px 16px;border-radius:16px 16px 0 0;text-align:center;border:3px solid #2c3e50;border-bottom:none;">
    <div style="background:#fdfbf7;display:inline-block;padding:10px 18px;border-radius:12px;border:2.5px solid #2c3e50;box-shadow:3px 3px 0 rgba(44,62,80,0.3);margin-bottom:12px;">
      <span style="font-size:22px;font-weight:800;color:#3498db;">عربي</span>
      <span style="font-size:22px;font-weight:800;color:#2c3e50;"> مع </span>
      <span style="font-size:22px;font-weight:800;color:#e74c3c;">English</span>
    </div>
    <p style="color:#ffffff;margin:12px 0 0;font-size:16px;opacity:0.95;">أكمل تسجيلك وابدأ رحلتك</p>
  </div>

  <div style="background:#ffffff;padding:24px 16px;border:3px solid #2c3e50;border-top:none;border-bottom:none;">
    <h2 style="color:#2c3e50;margin:0 0 16px;font-size:22px;font-weight:700;">مرحباً ${firstName} 👋</h2>
    <p style="color:#4a5568;line-height:1.8;font-size:15px;margin-bottom:20px;">
      لاحظنا أنك سجّلت معنا لكن لم تكمل باقي الخطوات. مقعدك لا يزال محجوزاً ونحن بانتظارك!
    </p>

    <div style="margin:20px 0;">
      <div style="display:flex;align-items:flex-start;gap:12px;margin-bottom:12px;">
        <div style="background:#d1fae5;border:2px solid #10b981;border-radius:50%;width:32px;height:32px;min-width:32px;text-align:center;line-height:28px;font-weight:800;color:#065f46;font-size:14px;">&#10003;</div>
        <div>
          <p style="margin:0;font-weight:700;color:#065f46;font-size:14px;">الخطوة 1: تسجيل البيانات</p>
          <p style="margin:2px 0 0;color:#6b7280;font-size:13px;">تم بنجاح &#9989;</p>
        </div>
      </div>

      <div style="display:flex;align-items:flex-start;gap:12px;margin-bottom:12px;">
        <div style="background:linear-gradient(135deg,#3498db,#2980b9);border:2px solid #2980b9;border-radius:50%;width:32px;height:32px;min-width:32px;text-align:center;line-height:28px;font-weight:800;color:#fff;font-size:14px;">2</div>
        <div>
          <p style="margin:0;font-weight:700;color:#2c3e50;font-size:14px;">الخطوة 2: اختيار الدورة والمستوى</p>
          <p style="margin:2px 0 0;color:#e74c3c;font-size:13px;font-weight:600;">بانتظارك &#8592;</p>
        </div>
      </div>

      <div style="display:flex;align-items:flex-start;gap:12px;">
        <div style="background:#e5e7eb;border:2px solid #d1d5db;border-radius:50%;width:32px;height:32px;min-width:32px;text-align:center;line-height:28px;font-weight:800;color:#9ca3af;font-size:14px;">3</div>
        <div>
          <p style="margin:0;font-weight:700;color:#9ca3af;font-size:14px;">الخطوة 3: تأكيد الدفع وبدء التعلم</p>
        </div>
      </div>
    </div>

    <div style="text-align:center;margin:24px 0 16px;">
      <a href="https://arabicwithenglish.com/register?step=2&email=${encodeURIComponent(recipientEmail)}" style="display:inline-block;background:linear-gradient(135deg,#3498db 0%,#2980b9 100%);color:white;padding:14px 32px;border-radius:10px;text-decoration:none;font-weight:700;font-size:16px;border:2px solid #2c3e50;box-shadow:3px 3px 0 rgba(44,62,80,0.3);">أكمل تسجيلك الآن</a>
    </div>

    <div style="background:linear-gradient(135deg,#fef3c7 0%,#fde68a 100%);padding:14px;border-radius:10px;border:2px solid #f59e0b;margin:16px 0;text-align:center;">
      <p style="margin:0;color:#92400e;font-size:14px;font-weight:600;">&#9200; العرض الحالي محدود — لا تفوّت الخصم!</p>
    </div>

    <div style="background:linear-gradient(135deg,#ecfdf5 0%,#d1fae5 100%);padding:16px;border-radius:12px;border:3px solid #10b981;margin:16px 0;">
      <h3 style="color:#065f46;margin:0 0 10px;font-size:15px;">&#128172; تحتاج مساعدة؟</h3>
      <p style="color:#047857;margin:0 0 12px;font-size:14px;">تواصل معنا مباشرة وسنساعدك في اختيار الدورة المناسبة:</p>
      <a href="https://wa.me/962776812429?text=${encodeURIComponent('مرحباً، سجّلت لكن أحتاج مساعدة لإكمال التسجيل')}" style="display:inline-block;background:#25D366;color:white;padding:10px 20px;border-radius:10px;text-decoration:none;font-weight:700;font-size:14px;border:2px solid #128C7E;">&#128241; تواصل عبر واتساب</a>
    </div>
  </div>

  <div style="background:#2c3e50;padding:20px 16px;border-radius:0 0 16px 16px;text-align:center;border:3px solid #2c3e50;">
    <p style="color:#94a3b8;margin:0;font-size:13px;">عربي مع English - ArabicWithEnglish.com</p>
    <p style="color:#64748b;margin:8px 0 0;font-size:11px;">&copy; 2026 جميع الحقوق محفوظة</p>
  </div>
</div>`;

    const bodyText = `مرحباً ${firstName}،

لاحظنا أنك سجّلت معنا لكن لم تكمل باقي الخطوات. مقعدك لا يزال محجوزاً!

الخطوة 1: تسجيل البيانات — تم بنجاح
الخطوة 2: اختيار الدورة والمستوى — بانتظارك
الخطوة 3: تأكيد الدفع وبدء التعلم

أكمل تسجيلك الآن:
https://arabicwithenglish.com/register?step=2&email=${encodeURIComponent(recipientEmail)}

تحتاج مساعدة؟ تواصل معنا عبر واتساب:
https://wa.me/962776812429

عربي مع English - ArabicWithEnglish.com`;

    const result = await sendEmailWithSender(
      categorySender,
      recipientEmail,
      subject,
      html,
      bodyText,
      replyTo,
    );

    await db.insert(emailLogs).values({
      templateName: 'تذكير إكمال التسجيل',
      recipientEmail,
      recipientName,
      subject,
      status: result.success ? 'sent' : 'failed',
      errorMessage: result.error || null,
      sentAt: new Date(),
    });

    if (result.success) {
      await db.update(registrations)
        .set({ reminderSentAt: new Date() })
        .where(eq(registrations.id, registrationId));
    }

    console.log(`Incomplete registration reminder sent to ${recipientEmail}: ${result.success ? 'success' : 'failed'}`);
    return result.success;
  } catch (error) {
    console.error('Error sending incomplete registration reminder:', error);
    return false;
  }
}

// Send confirmation emails when a trainer booking becomes "confirmed".
// Always notifies the student; also notifies the trainer when a contact email
// exists. Best-effort: every failure is caught and logged so it can never roll
// back a captured payment or block the confirm response.
export async function sendBookingConfirmationEmails(params: {
  studentName: string;
  studentEmail: string;
  trainerName?: string | null;
  trainerEmail?: string | null;
  offeringTitle?: string | null;
  category?: string | null;
  slotDate: string;
  slotStartTime: string;
  slotEndTime?: string | null;
  amountUsd?: number | null;
  deliveryMode?: string | null;
}): Promise<void> {
  try {
    const sender = await getSenderForCategory('booking');
    const [settings] = await db.select().from(emailSettings);
    const replyTo = settings?.replyTo || sender?.email || undefined;

    // User-controlled values (studentName, offering titles, etc.) are interpolated
    // into trusted email HTML — escape them to prevent HTML/content injection.
    const esc = (s: unknown): string =>
      String(s ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    const studentName = esc(params.studentName);
    const trainerName = params.trainerName || 'مدربك';
    const trainerNameEsc = esc(trainerName);
    const session = esc(params.offeringTitle || params.category || 'جلسة تدريبية');
    const time = esc(
      params.slotEndTime ? `${params.slotStartTime} - ${params.slotEndTime}` : params.slotStartTime,
    );
    const slotDate = esc(params.slotDate);
    const modeMap: Record<string, string> = {
      online: 'عبر الإنترنت',
      offline: 'حضوري',
      in_person: 'حضوري',
      hybrid: 'هجين',
    };
    const mode = params.deliveryMode ? esc(modeMap[params.deliveryMode] || params.deliveryMode) : '';
    const amountLine =
      typeof params.amountUsd === 'number' && params.amountUsd > 0
        ? `<tr><td style="padding:8px 12px;font-weight:bold;border:1px solid #e5e7eb;background:#f9fafb;text-align:right;">المبلغ</td><td style="padding:8px 12px;border:1px solid #e5e7eb;text-align:right;">$${esc(params.amountUsd)}</td></tr>`
        : '';

    const detailRows = (forTrainer: boolean) => `
      ${forTrainer ? `<tr><td style="padding:8px 12px;font-weight:bold;border:1px solid #e5e7eb;background:#f9fafb;text-align:right;">الطالب</td><td style="padding:8px 12px;border:1px solid #e5e7eb;text-align:right;">${studentName}</td></tr>` : `<tr><td style="padding:8px 12px;font-weight:bold;border:1px solid #e5e7eb;background:#f9fafb;text-align:right;">المدرب</td><td style="padding:8px 12px;border:1px solid #e5e7eb;text-align:right;">${trainerNameEsc}</td></tr>`}
      <tr><td style="padding:8px 12px;font-weight:bold;border:1px solid #e5e7eb;background:#f9fafb;text-align:right;">الجلسة</td><td style="padding:8px 12px;border:1px solid #e5e7eb;text-align:right;">${session}</td></tr>
      <tr><td style="padding:8px 12px;font-weight:bold;border:1px solid #e5e7eb;background:#f9fafb;text-align:right;">التاريخ</td><td style="padding:8px 12px;border:1px solid #e5e7eb;text-align:right;">${slotDate}</td></tr>
      <tr><td style="padding:8px 12px;font-weight:bold;border:1px solid #e5e7eb;background:#f9fafb;text-align:right;">الوقت</td><td style="padding:8px 12px;border:1px solid #e5e7eb;text-align:right;">${time}</td></tr>
      ${mode ? `<tr><td style="padding:8px 12px;font-weight:bold;border:1px solid #e5e7eb;background:#f9fafb;text-align:right;">نوع الجلسة</td><td style="padding:8px 12px;border:1px solid #e5e7eb;text-align:right;">${mode}</td></tr>` : ''}
      ${forTrainer ? '' : amountLine}
    `;

    const wrap = (title: string, intro: string, rows: string) => `
      <div dir="rtl" style="font-family:'Tajawal','Cairo',Arial,sans-serif;max-width:600px;margin:0 auto;">
        <h2 style="color:#10b981;border-bottom:2px solid #10b981;padding-bottom:8px;">✅ ${title}</h2>
        <p style="color:#4a5568;line-height:1.8;font-size:15px;">${intro}</p>
        <table style="width:100%;border-collapse:collapse;margin-top:12px;">${rows}</table>
        <p style="margin-top:16px;color:#6b7280;font-size:12px;">عربي مع English - ArabicWithEnglish.com</p>
      </div>
    `;

    // Student email
    const studentSubject = `تم تأكيد حجز جلستك مع ${trainerName} ✅`;
    const studentHtml = wrap(
      'تم تأكيد حجزك!',
      `مرحباً ${studentName}، تم تأكيد حجز جلستك بنجاح. إليك التفاصيل:`,
      detailRows(false),
    );
    const studentRes = await sendEmailWithSender(
      sender,
      params.studentEmail,
      studentSubject,
      studentHtml,
      undefined,
      replyTo,
    );
    await db.insert(emailLogs).values({
      templateName: 'تأكيد حجز جلسة (طالب)',
      recipientEmail: params.studentEmail,
      recipientName: params.studentName,
      subject: studentSubject,
      status: studentRes.success ? 'sent' : 'failed',
      errorMessage: studentRes.error || null,
      sentAt: new Date(),
    });
    console.log(
      `Booking confirmation (student) to ${params.studentEmail}: ${studentRes.success ? 'success' : 'failed - ' + studentRes.error}`,
    );

    // Trainer email (only if we have a contact address)
    if (params.trainerEmail) {
      const trainerSubject = `حجز جديد مؤكد من ${params.studentName} 📅`;
      const trainerHtml = wrap(
        'لديك حجز جديد مؤكد',
        `مرحباً ${trainerNameEsc}، تم تأكيد حجز جلسة جديدة. إليك التفاصيل:`,
        detailRows(true),
      );
      const trainerRes = await sendEmailWithSender(
        sender,
        params.trainerEmail,
        trainerSubject,
        trainerHtml,
        undefined,
        replyTo,
      );
      await db.insert(emailLogs).values({
        templateName: 'تأكيد حجز جلسة (مدرب)',
        recipientEmail: params.trainerEmail,
        recipientName: trainerName,
        subject: trainerSubject,
        status: trainerRes.success ? 'sent' : 'failed',
        errorMessage: trainerRes.error || null,
        sentAt: new Date(),
      });
      console.log(
        `Booking confirmation (trainer) to ${params.trainerEmail}: ${trainerRes.success ? 'success' : 'failed - ' + trainerRes.error}`,
      );
    }
  } catch (error) {
    console.error('Error sending booking confirmation emails:', error);
  }
}

export async function processIncompleteRegistrations(): Promise<number> {
  try {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

    const incompleteRegs = await db.select().from(registrations).where(
      and(
        isNull(registrations.courseType),
        isNull(registrations.reminderSentAt),
        lt(registrations.createdAt, oneHourAgo),
        eq(registrations.status, 'pending')
      )
    );

    const completedEmails = new Set<string>();
    if (incompleteRegs.length > 0) {
      const allRegsWithCourse = await db.select({
        email: registrations.email
      }).from(registrations).where(
        sql`${registrations.courseType} IS NOT NULL`
      );
      for (const r of allRegsWithCourse) {
        completedEmails.add(r.email.toLowerCase());
      }
    }

    const alreadyRemindedEmails = new Set<string>();
    if (incompleteRegs.length > 0) {
      const remindedRegs = await db.select({
        email: registrations.email
      }).from(registrations).where(
        sql`${registrations.reminderSentAt} IS NOT NULL`
      );
      for (const r of remindedRegs) {
        alreadyRemindedEmails.add(r.email.toLowerCase());
      }
    }

    let sentCount = 0;
    for (const reg of incompleteRegs) {
      if (!reg.email) continue;
      const emailLower = reg.email.toLowerCase();
      if (completedEmails.has(emailLower)) {
        await db.update(registrations)
          .set({ reminderSentAt: new Date() })
          .where(eq(registrations.id, reg.id));
        continue;
      }
      if (alreadyRemindedEmails.has(emailLower)) {
        await db.update(registrations)
          .set({ reminderSentAt: new Date() })
          .where(eq(registrations.id, reg.id));
        continue;
      }

      const success = await sendIncompleteRegistrationReminder(
        reg.email,
        reg.fullName,
        reg.id
      );
      if (success) {
        sentCount++;
        alreadyRemindedEmails.add(emailLower);
      }
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    if (sentCount > 0) {
      console.log(`Sent ${sentCount} incomplete registration reminders`);
    }
    return sentCount;
  } catch (error) {
    console.error('Error processing incomplete registrations:', error);
    return 0;
  }
}
