export async function sendWhatsAppNotification(
  phone: string,
  apiKey: string,
  message: string
): Promise<boolean> {
  try {
    const encodedMessage = encodeURIComponent(message);
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const encodedApiKey = encodeURIComponent(apiKey.trim());
    const url = `https://api.callmebot.com/whatsapp.php?phone=${cleanPhone}&text=${encodedMessage}&apikey=${encodedApiKey}`;

    const response = await fetch(url, {
      method: 'GET',
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      const text = await response.text();
      console.error('CallMeBot API error:', response.status, text);
      return false;
    }

    console.log(`WhatsApp notification sent successfully to ${cleanPhone}`);
    return true;
  } catch (error) {
    console.error('Failed to send WhatsApp notification:', error);
    return false;
  }
}

export function formatRegistrationMessage(data: {
  fullName: string;
  email: string;
  phone?: string | null;
  whatsapp?: string | null;
  level?: string | null;
  dream?: string | null;
  studyTime?: string | null;
  registrationPath?: string | null;
  createdAt?: Date | null;
}): string {
  const now = data.createdAt ? new Date(data.createdAt) : new Date();
  const dateStr = now.toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const levelMap: Record<string, string> = {
    beginner: 'مبتدئ',
    elementary: 'أساسي',
    intermediate: 'متوسط',
    advanced: 'متقدم',
  };

  const dreamMap: Record<string, string> = {
    career: 'التطور الوظيفي',
    study_abroad: 'الدراسة بالخارج',
    personal: 'التطوير الشخصي',
    travel: 'السفر والهجرة',
  };

  const timeMap: Record<string, string> = {
    morning: 'صباحاً (8-12)',
    afternoon: 'ظهراً (12-4)',
    evening: 'مساءً (4-8)',
    night: 'ليلاً (8-12)',
  };

  const pathMap: Record<string, string> = {
    now: 'سجل الآن',
    wait: 'في الانتظار',
  };

  const lines = [
    '📋 *تسجيل جديد!*',
    '',
    `👤 *الاسم:* ${data.fullName}`,
    `📧 *الإيميل:* ${data.email}`,
  ];

  if (data.phone) lines.push(`📱 *الهاتف:* ${data.phone}`);
  if (data.whatsapp) lines.push(`💬 *واتساب:* ${data.whatsapp}`);
  if (data.level) lines.push(`📊 *المستوى:* ${levelMap[data.level] || data.level}`);
  if (data.dream) lines.push(`🎯 *الهدف:* ${dreamMap[data.dream] || data.dream}`);
  if (data.studyTime) lines.push(`🕐 *وقت الدراسة:* ${timeMap[data.studyTime] || data.studyTime}`);
  if (data.registrationPath) lines.push(`📝 *نوع التسجيل:* ${pathMap[data.registrationPath] || data.registrationPath}`);
  lines.push(`📅 *التاريخ:* ${dateStr}`);

  return lines.join('\n');
}
