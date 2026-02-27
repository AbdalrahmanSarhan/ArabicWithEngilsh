import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const SYSTEM_PROMPT = `أنت مساعد ذكي لمنصة "عربي مع إنجليزي" التعليمية. دورك مساعدة مشرفي المنصة في:

1. **تحليل البيانات**: تحليل التسجيلات، المدفوعات، الزيارات، ومصادر الطلاب
2. **اقتراحات التسويق**: أفكار حملات، محتوى سوشيال ميديا، استراتيجيات نمو
3. **إدارة الطلاب**: صياغة ردود احترافية، متابعة العملاء المحتملين
4. **تقارير وملخصات**: تلخيص الأداء وتقديم توصيات عملية

قواعد مهمة:
- أجب دائماً بالعربية إلا إذا طُلب غير ذلك
- كن محدداً وعملياً في إجاباتك
- استخدم الأرقام والبيانات المقدمة لتدعم تحليلك
- اقترح خطوات عملية واضحة
- استخدم تنسيق Markdown (عناوين، قوائم، جداول) لتنظيم الردود
- أنت تمثل منصة تعليم الإنجليزية للعرب، فركز على هذا السياق

معلومات عن المنصة:
- منصة "عربي مع إنجليزي" لتعليم الإنجليزية للناطقين بالعربية
- تقدم كورسات: محادثة، IELTS، أساسيات، أعمال، أطفال
- الدروس حية عبر Zoom/Google Meet
- باقات: فردي، ثنائي، جماعي
- مراحل العميل في CRM: lead → contacted → interested → trial → student → inactive`;

export async function chatWithAI(
  userMessage: string,
  contextData: string = "",
  history: { role: "user" | "assistant"; content: string }[] = []
): Promise<string> {
  const systemMessage = contextData
    ? `${SYSTEM_PROMPT}\n\n--- بيانات المنصة الحالية ---\n${contextData}`
    : SYSTEM_PROMPT;

  const messages: OpenAI.ChatCompletionMessageParam[] = [
    { role: "system", content: systemMessage },
    ...history,
    { role: "user", content: userMessage },
  ];

  const response = await openai.chat.completions.create({
    model: "gpt-5-mini",
    messages,
    max_completion_tokens: 8192,
  });

  return response.choices[0]?.message?.content || "عذراً، لم أتمكن من معالجة طلبك.";
}

export async function streamChatWithAI(
  userMessage: string,
  contextData: string = "",
  history: { role: "user" | "assistant"; content: string }[] = []
) {
  const systemMessage = contextData
    ? `${SYSTEM_PROMPT}\n\n--- بيانات المنصة الحالية ---\n${contextData}`
    : SYSTEM_PROMPT;

  const messages: OpenAI.ChatCompletionMessageParam[] = [
    { role: "system", content: systemMessage },
    ...history,
    { role: "user", content: userMessage },
  ];

  return openai.chat.completions.create({
    model: "gpt-5-mini",
    messages,
    stream: true,
    max_completion_tokens: 8192,
  });
}
