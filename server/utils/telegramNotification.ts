export async function sendTelegramNotification(
  botToken: string,
  chatId: string,
  message: string
): Promise<boolean> {
  try {
    const url = `https://api.telegram.org/bot${botToken.trim()}/sendMessage`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId.trim(),
        text: message,
        parse_mode: 'HTML',
      }),
      signal: AbortSignal.timeout(15000),
    });

    const data = await response.json();

    if (!data.ok) {
      console.error('Telegram API error:', data.description || JSON.stringify(data));
      return false;
    }

    console.log(`Telegram notification sent successfully to chat ${chatId}`);
    return true;
  } catch (error) {
    console.error('Failed to send Telegram notification:', error);
    return false;
  }
}

export function formatRegistrationMessageTelegram(data: {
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
    '📋 <b>تسجيل جديد!</b>',
    '',
    `👤 <b>الاسم:</b> ${escapeHtml(data.fullName)}`,
    `📧 <b>الإيميل:</b> ${escapeHtml(data.email)}`,
  ];

  if (data.phone) lines.push(`📱 <b>الهاتف:</b> ${escapeHtml(data.phone)}`);
  if (data.whatsapp) lines.push(`💬 <b>واتساب:</b> ${escapeHtml(data.whatsapp)}`);
  if (data.level) lines.push(`📊 <b>المستوى:</b> ${levelMap[data.level] || data.level}`);
  if (data.dream) lines.push(`🎯 <b>الهدف:</b> ${dreamMap[data.dream] || data.dream}`);
  if (data.studyTime) lines.push(`🕐 <b>وقت الدراسة:</b> ${timeMap[data.studyTime] || data.studyTime}`);
  if (data.registrationPath) lines.push(`📝 <b>نوع التسجيل:</b> ${pathMap[data.registrationPath] || data.registrationPath}`);
  lines.push(`📅 <b>التاريخ:</b> ${dateStr}`);

  return lines.join('\n');
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
