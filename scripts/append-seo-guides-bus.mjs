#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

const file = join(process.cwd(), 'server/data/seoArticles.json');
const existing = JSON.parse(readFileSync(file, 'utf8'));
const existingSlugs = new Set(existing.map(a => a.slug));
const D = (d) => `2026-${d}T09:00:00Z`;

const make = (o) => ({
  ...o,
  content_en: null,
  views: 0,
  status: 'published',
  is_featured: o.is_featured ?? false,
  level: o.level ?? 'intermediate',
});

const guides = [

// ============= BUSINESS (20) =============
make({
  title_ar: 'كتابة الإيميلات الاحترافية بالإنجليزية - دليل شامل',
  title_en: 'Writing Professional Business Emails in English',
  slug: 'business-english-emails-guide',
  excerpt_ar: 'تعلّم كتابة الإيميلات الاحترافية بالإنجليزية: التحية، الموضوع، الأسلوب، العبارات الجاهزة، والإغلاق المهذب لكل المواقف.',
  excerpt_en: 'Master professional business email writing in English.',
  category_slug: 'writing',
  tags: ['career-english','professional-writing'],
  reading_time_minutes: 7,
  is_featured: true,
  seo_title: 'كتابة الإيميلات الاحترافية بالإنجليزية - قوالب جاهزة',
  seo_description: 'دليل عملي لكتابة الإيميلات الرسمية بالإنجليزية في العمل: التحية، الموضوع، الأسلوب، عبارات جاهزة، وقوالب لكل المواقف.',
  seo_keywords: ['كتابة إيميل بالإنجليزية','business email','إيميل احترافي','professional email writing'],
  published_at: D('05-23'),
  content_ar: `# كتابة الإيميلات الاحترافية بالإنجليزية

الإيميل المهني = انطباعك الأول. سطر سيء يفقدك صفقة، وسطر جيد يفتح أبواباً.

## بنية الإيميل المثالي

:::rule
1. **Subject Line** (موضوع واضح ومحدد)
2. **Greeting** (تحية مناسبة)
3. **Opening** (سطر افتتاحي)
4. **Body** (الرسالة المختصرة)
5. **Call to Action** (الفعل المطلوب)
6. **Closing** (إغلاق مهذب)
7. **Signature** (توقيع كامل)
:::

## التحيات (حسب الرسمية)

:::table
| الموقف | التحية |
| --- | --- |
| رسمي جداً (لم تتقابلا) | Dear Mr. Smith / Dear Ms. Johnson |
| رسمي (لا تعرف الاسم) | Dear Sir or Madam / To Whom It May Concern |
| نصف رسمي (يعرف بعضكما) | Dear John |
| غير رسمي (زميل قريب) | Hi John / Hello John |
| متعدد المستلمين | Dear Team / Dear All |
:::

## السطور الافتتاحية الجاهزة

- "I hope this email finds you well."
- "Thank you for your email regarding…"
- "I'm writing to follow up on…"
- "I'm reaching out to inquire about…"
- "Further to our conversation last week…"

## عبارات قوية للجسم

### للطلب:
- "Could you please send me…?"
- "I would appreciate it if you could…"
- "I would be grateful if…"

### للتأكيد:
- "I'm writing to confirm…"
- "As discussed, I will…"
- "Just to confirm our agreement…"

### للاعتذار:
- "I apologize for the delay in responding."
- "I'm sorry for the inconvenience."
- "Please accept my apologies for…"

### للأخبار السيئة:
- "Unfortunately, we are unable to…"
- "I regret to inform you that…"
- "We must respectfully decline…"

## عبارات الإغلاق

:::table
| الموقف | الإغلاق |
| --- | --- |
| رسمي جداً | Yours sincerely / Yours faithfully |
| رسمي قياسي | Best regards / Kind regards |
| نصف رسمي | Regards / Best |
| ودي | Thanks / Cheers |
:::

## قالب جاهز: متابعة اقتراح

:::example
**Subject**: Following Up: Marketing Proposal — Q3 2026

Dear Ms. Johnson,

I hope this email finds you well. I'm following up on the marketing proposal I sent on May 15.

Have you had a chance to review it? I'd be happy to schedule a call this week to discuss any questions or adjustments.

Looking forward to hearing from you.

Best regards,
Ahmed Hassan
Marketing Manager | XYZ Company
:::

## أخطاء قاتلة

:::warning
- موضوع ضبابي ("Hello", "Question") → تجاهل
- لا تحية أو إغلاق
- استخدام Hey/yo في الرسمي
- إيميل بطول رواية → اكتب 5 أسطر
- إرسال بدون مراجعة إملائية
- نسيان المرفقات (عبارة "please find attached" مع لا مرفق!)
:::

## نصائح ذهبية

:::tip
- **Subject**: كن محدداً (أرفق رقم/تاريخ)
- **Body**: 5-7 أسطر بحد أقصى
- **CTA**: اطلب فعلاً واضحاً
- **اقرأ بصوت عالٍ** قبل الإرسال
- **Reply All** فقط إذا لزم
:::

## الخلاصة

الإيميل الاحترافي = موضوع واضح + تحية مناسبة + جسم مختصر + إغلاق مهذب. تدرّب على القوالب، وستكتب إيميلاتك في دقيقتين.
`,
}),

make({
  title_ar: 'عبارات اجتماعات العمل بالإنجليزية - دليل المهني',
  title_en: 'Business Meeting English Phrases - Professional Guide',
  slug: 'business-meeting-english-phrases',
  excerpt_ar: 'تعلّم العبارات الإنجليزية الأساسية لاجتماعات العمل: من الافتتاح إلى المناقشة، الموافقة، الاعتراض، والإغلاق بثقة.',
  excerpt_en: 'Essential English phrases for business meetings.',
  category_slug: 'conversation',
  tags: ['career-english'],
  reading_time_minutes: 7,
  seo_title: 'عبارات اجتماعات العمل بالإنجليزية - 100 جملة جاهزة',
  seo_description: 'دليل عبارات الاجتماعات بالإنجليزية: افتتاح، مناقشة، موافقة، اعتراض، تلخيص، وإغلاق احترافي.',
  seo_keywords: ['اجتماعات بالإنجليزية','business meeting','عبارات اجتماعات','meeting phrases'],
  published_at: D('05-24'),
  content_ar: `# عبارات اجتماعات العمل بالإنجليزية

الاجتماع المهني فرصة لإثبات حضورك. هذه العبارات تجعل مشاركتك أكثر تأثيراً وثقة.

## افتتاح الاجتماع (Chairperson)

:::example
- "Good morning, everyone. Thank you for coming."
- "Let's get started, shall we?"
- "The purpose of today's meeting is to…"
- "On the agenda, we have three items…"
:::

## التعريف بالحضور

- "Let's go around the table for quick introductions."
- "Could everyone introduce themselves briefly?"
- "I'd like to welcome our new team member, Sarah."

## الانتقال بين النقاط

:::table
| العبارة | الاستخدام |
| --- | --- |
| Let's move on to the next item. | الانتقال |
| Moving on… | الانتقال |
| The next point on the agenda is… | تقديم البند |
| Before we move on, any questions? | تحقق |
| Let's come back to this later. | تأجيل |
:::

## طرح الرأي

### بثقة:
- "In my opinion…"
- "I strongly believe that…"
- "From my perspective…"

### بحذر:
- "It seems to me that…"
- "I would suggest that…"
- "Perhaps we could consider…"

## الموافقة

- "I completely agree."
- "That's a great point."
- "I'm with you on this."
- "You make a valid argument."

## الاعتراض المهذب

:::warning
لا تستخدم: "You're wrong" أو "I disagree" مباشرة!
:::

:::example
- "I see your point, but…"
- "I'd like to offer a different perspective."
- "I'm not entirely convinced because…"
- "With all due respect, I think…"
- "That's an interesting view, however…"
:::

## طرح الأسئلة

- "Could you elaborate on that?"
- "What do you mean by…?"
- "How does that affect…?"
- "Can you give us a specific example?"

## التحقق من الفهم

- "Just to make sure I understood correctly…"
- "So what you're saying is…?"
- "Let me reiterate to confirm…"

## المقاطعة بأدب

- "Sorry to interrupt, but…"
- "If I may add something here…"
- "Can I just jump in for a second?"

## التلخيص

- "To summarize what we've discussed…"
- "The key takeaways are…"
- "Let me wrap this up…"

## اتخاذ قرار

- "Are we all in agreement?"
- "Shall we put this to a vote?"
- "Let's table this for next meeting."
- "Let's circle back to this later."

## تخصيص المهام (Action Items)

:::example
- "John, can you take the lead on…?"
- "Sarah will handle the report by Friday."
- "Who will be responsible for…?"
- "Let's set a deadline of…"
:::

## إغلاق الاجتماع

- "I think we've covered everything."
- "Let's adjourn for today."
- "Thanks everyone for your input."
- "I'll send out the meeting notes by EOD."

## مصطلحات مهمة

:::table
| Term | Meaning |
| --- | --- |
| Agenda | جدول الأعمال |
| Minutes | محضر الاجتماع |
| Action items | المهام |
| Deadline | الموعد النهائي |
| Stakeholder | صاحب مصلحة |
| Follow-up | متابعة |
| Brainstorm | عصف ذهني |
| Synergy | تكامل |
| ROI | عائد الاستثمار |
| KPI | مؤشر أداء |
:::

## نصائح للنجاح

:::tip
- **حضّر النقاط** قبل الاجتماع
- **شارك** مرتين على الأقل (لا تكن صامتاً)
- **خذ ملاحظات** بطريقة Cornell
- **لخّص** قبل الإغلاق
- **أرسل follow-up email** بعد الاجتماع
:::

## الخلاصة

الاجتماع المهني فرصتك للظهور. احفظ هذه العبارات، استخدمها بثقة، وستلاحظ كيف يتغير وزنك في فريق العمل.
`,
}),

make({
  title_ar: 'مهارات التفاوض بالإنجليزية - دليل رجل الأعمال',
  title_en: 'Business Negotiation in English - Executive Guide',
  slug: 'negotiation-english-business',
  excerpt_ar: 'تعلّم فن التفاوض بالإنجليزية: العبارات، الاستراتيجيات، التعامل مع الاعتراضات، والوصول إلى صفقات Win-Win.',
  excerpt_en: 'Master business negotiation in English with proven phrases and strategies.',
  category_slug: 'conversation',
  tags: ['career-english'],
  reading_time_minutes: 8,
  is_featured: true,
  seo_title: 'التفاوض بالإنجليزية - عبارات واستراتيجيات الصفقات الناجحة',
  seo_description: 'دليل التفاوض بالإنجليزية: عبارات قوية، استراتيجيات Win-Win، التعامل مع الاعتراضات، وإغلاق الصفقات.',
  seo_keywords: ['التفاوض بالإنجليزية','negotiation english','negotiation skills','إغلاق صفقات','تفاوض احترافي'],
  published_at: D('05-25'),
  content_ar: `# مهارات التفاوض بالإنجليزية

التفاوض ليس "حرباً"، بل **حوار للوصول لاتفاق يخدم الجميع**. كلماتك تحدد النتيجة.

## مراحل التفاوض الـ 5

:::rule
1. **Preparation** (التحضير)
2. **Opening** (الافتتاح)
3. **Bargaining** (المساومة)
4. **Closing** (الإغلاق)
5. **Implementation** (التنفيذ)
:::

## المرحلة 1: التحضير

:::tip
**اعرف:**
- BATNA (Best Alternative To a Negotiated Agreement) — بديلك الأفضل
- ZOPA (Zone of Possible Agreement) — منطقة الاتفاق الممكن
- Walk-away point — نقطة الانسحاب
- أهداف الطرف الآخر
:::

## المرحلة 2: الافتتاح

### بناء العلاقة (Small Talk):
- "How was your trip?"
- "Thank you for taking the time to meet."
- "I've been looking forward to this discussion."

### تحديد الإطار:
- "Let's start by reviewing the agenda."
- "I suggest we begin with the most important issues."
- "What are your main priorities today?"

## المرحلة 3: تقديم العرض

:::example
- "Our proposal is…"
- "We're prepared to offer…"
- "Our initial position is…"
- "We can do X if you can do Y."
:::

## المرحلة 4: المساومة

### عند الطلب:
- "What can you offer in return?"
- "Is there any flexibility on the price?"
- "Could you do better than that?"

### عند العرض:
- "We could consider that, but only if…"
- "Let me see what I can do."
- "I'd need to check with my team."

### للتأجيل:
- "Let me think about this overnight."
- "Can we revisit this point later?"

## التعامل مع الاعتراضات

### الـ "Too expensive":
:::example
- "I understand your concern. Let me explain the value…"
- "Compared to alternatives, our price reflects…"
- "What price did you have in mind?"
:::

### الـ "We need more time":
:::example
- "I appreciate that. Can we agree on a deadline?"
- "What would help speed up the decision?"
:::

### الـ "Your competitor offers cheaper":
:::example
- "Price is one factor. Let's compare value, quality, and service."
- "What specifically do they offer that we don't?"
:::

## عبارات قوية للضغط الإيجابي

:::table
| العبارة | الاستخدام |
| --- | --- |
| This is a great opportunity for both of us. | إيجابية |
| I want to find a solution that works for both. | تعاون |
| Let me be straightforward… | شفافية |
| I appreciate your perspective. | احترام |
| Help me understand your concern. | استفسار |
:::

## استراتيجيات التفاوض

### 1. Anchoring (التثبيت)
ضع رقمك أولاً، فيؤثر على المفاوضات كلها.

### 2. Mirroring (المرآة)
كرر آخر 1-3 كلمات قالها الطرف الآخر — يدفعه للتوسع.

### 3. Calibrated Questions (أسئلة موجهة)
- "How am I supposed to do that?"
- "What's the biggest challenge you face?"

### 4. Silence (الصمت)
بعد طرح عرضك، التزم الصمت — يدفع الطرف الآخر للتنازل.

## الإغلاق

### عبارات الإغلاق:
- "So we've agreed on the following…"
- "Let me summarize our agreement."
- "Are we ready to put this in writing?"
- "When can we sign the contract?"

### قبل التوقيع:
- "Just to confirm: [terms]"
- "Are there any final concerns?"

## الـ Win-Win Mindset

:::rule
**النية**: أن يخرج الطرفان رابحَين.
**النتيجة**: علاقة طويلة الأمد، صفقات مستقبلية.
:::

## أخطاء قاتلة

:::warning
- التهديد بالانسحاب بدون نية حقيقية
- إظهار الحاجة الشديدة للصفقة
- عدم التحضير
- المقاطعة المستمرة
- التركيز على المركز (Position) بدلاً من المصلحة (Interest)
- الإهانة الشخصية
- قبول العرض الأول مباشرة
:::

## مفردات أساسية

:::table
| Term | Meaning |
| --- | --- |
| Concession | تنازل |
| Compromise | حل وسط |
| Counteroffer | عرض مقابل |
| Deal-breaker | شرط حاسم |
| Bottom line | الحد الأدنى |
| Trade-off | مقايضة |
| Leverage | نفوذ |
| Stalemate | مأزق |
| Common ground | أرضية مشتركة |
| Settlement | تسوية |
:::

## كتب يجب قراءتها

- **"Never Split the Difference"** — Chris Voss
- **"Getting to Yes"** — Roger Fisher
- **"Influence"** — Robert Cialdini

## الخلاصة

التفاوض الناجح = تحضير قوي + استماع نشط + لغة دقيقة + صبر. تدرّب على هذه العبارات في كل تفاوض، وستلاحظ نتائج مذهلة.
`,
}),

make({
  title_ar: 'مفردات المبيعات بالإنجليزية - دليل البائع المحترف',
  title_en: 'Sales Vocabulary in English - Professional Seller Guide',
  slug: 'sales-english-vocabulary',
  excerpt_ar: 'تعلّم المفردات والعبارات الأساسية للمبيعات بالإنجليزية: من جذب العميل إلى إغلاق الصفقة بثقة.',
  excerpt_en: 'Essential English sales vocabulary and closing techniques.',
  category_slug: 'vocabulary',
  tags: ['career-english','vocabulary-building'],
  reading_time_minutes: 7,
  seo_title: 'مفردات المبيعات بالإنجليزية - دليل البائع الناجح',
  seo_description: 'دليل شامل لمفردات وعبارات المبيعات بالإنجليزية: قمع المبيعات، إدارة الاعتراضات، إغلاق الصفقات.',
  seo_keywords: ['مفردات المبيعات','sales english','مصطلحات مبيعات','sales vocabulary'],
  published_at: D('05-26'),
  content_ar: `# مفردات المبيعات بالإنجليزية

البائع الناجح يتقن لغة العميل. هذه المفردات تجعلك مهنياً ومقنعاً.

## مصطلحات أساسية

:::table
| Term | Meaning |
| --- | --- |
| Lead | عميل محتمل |
| Prospect | محتمل قوي |
| Pipeline | خط المبيعات |
| Funnel | قمع المبيعات |
| Quota | حصة مبيعات |
| Pitch | عرض المبيعات |
| Cold call | اتصال بارد |
| Warm lead | عميل دافئ |
| Conversion | تحويل |
| Closing | إغلاق صفقة |
| Upsell | بيع إضافي |
| Cross-sell | بيع مكمل |
| Churn | فقدان عملاء |
| Retention | الاحتفاظ |
| Referral | إحالة |
:::

## مراحل قمع المبيعات

:::rule
1. **Awareness** — وعي العميل بالمنتج
2. **Interest** — الاهتمام
3. **Consideration** — التفكير
4. **Intent** — النية للشراء
5. **Purchase** — الشراء
6. **Loyalty** — الولاء
:::

## عبارات الافتتاح (Opening)

- "Thank you for your interest in our product."
- "What brings you to us today?"
- "May I ask what you're looking for?"
- "Tell me more about your needs."

## اكتشاف الاحتياجات (Discovery)

:::example
**أسئلة مفتوحة:**
- "What challenges are you currently facing?"
- "How are you handling this issue today?"
- "What would success look like for you?"
- "What's your timeline for a decision?"
- "What's your budget range?"
:::

## عرض القيمة (Value Proposition)

- "Our solution helps companies like yours…"
- "What sets us apart is…"
- "You'll see results in just X weeks."
- "Our customers typically save 30%…"

## التعامل مع الاعتراضات

### "It's too expensive":
:::example
- "I understand. Let me show you the ROI."
- "Compared to the cost of not solving this problem…"
- "We have flexible payment options."
:::

### "I need to think about it":
:::example
- "Of course. What specific concerns can I address?"
- "What additional information would help?"
:::

### "Send me information":
:::example
- "I'd be happy to. What specifically interests you?"
- "Let me prepare a tailored proposal."
:::

## تقنيات الإغلاق (Closing)

### Assumptive Close:
"When would you like to start?"

### Alternative Close:
"Would you prefer the basic or premium plan?"

### Urgency Close:
"This offer expires Friday."

### Summary Close:
"To recap: you get X, Y, Z. Shall we proceed?"

### Direct Close:
"Are you ready to move forward?"

## بعد البيع (After-sale)

- "Thank you for your business."
- "I'll personally ensure a smooth onboarding."
- "Let's schedule a check-in next week."
- "Please reach out if you need anything."

## مصطلحات حديثة (B2B SaaS)

:::table
| Term | Meaning |
| --- | --- |
| MRR | إيراد شهري متكرر |
| ARR | إيراد سنوي متكرر |
| LTV | قيمة العميل الدائمة |
| CAC | تكلفة اكتساب العميل |
| CRM | إدارة علاقات العملاء |
| Demo | عرض توضيحي |
| Trial | تجربة مجانية |
| Onboarding | تأهيل |
| Churn rate | معدل فقدان العملاء |
| NPS | مؤشر صافي الترويج |
:::

## نصائح للبائع

:::tip
- **استمع 70%، تكلم 30%**
- **اطرح أسئلة مفتوحة**
- **ركّز على القيمة، ليس السعر**
- **اتبع كل lead خلال 24 ساعة**
- **استخدم اسم العميل** في المحادثة
:::

## أخطاء شائعة

:::warning
- الكلام عن الميزات بدلاً من الفوائد
- المقاطعة
- الكذب على العميل
- الضغط المفرط
- عدم متابعة العميل بعد البيع
:::

## الخلاصة

البيع الناجح = استماع + ثقة + لغة قوية + متابعة. احفظ هذه العبارات، طبّقها يومياً، وستتحول من بائع عادي إلى محترف.
`,
}),

make({
  title_ar: 'الإنجليزية لخدمة العملاء - دليل التميز في الخدمة',
  title_en: 'Customer Service English - Excellence Guide',
  slug: 'customer-service-english-guide',
  excerpt_ar: 'دليل شامل للإنجليزية في خدمة العملاء: عبارات احترافية للترحيب، المساعدة، حل الشكاوى، والتعامل مع العملاء الغاضبين.',
  excerpt_en: 'Master customer service English with professional phrases.',
  category_slug: 'conversation',
  tags: ['career-english'],
  reading_time_minutes: 7,
  seo_title: 'الإنجليزية لخدمة العملاء - عبارات احترافية لكل المواقف',
  seo_description: 'دليل عبارات خدمة العملاء بالإنجليزية: ترحيب، مساعدة، شكاوى، عملاء غاضبون، اعتذارات احترافية.',
  seo_keywords: ['خدمة العملاء بالإنجليزية','customer service english','عبارات خدمة عملاء','call center english'],
  published_at: D('05-27'),
  content_ar: `# الإنجليزية لخدمة العملاء

خدمة العملاء واجهة شركتك. كلماتك تحدد رضا العميل ومستقبل الصفقة.

## عبارات الترحيب

### للهاتف:
- "Good morning, [Company]. This is Ahmed speaking. How may I help you?"
- "Thank you for calling [Company]. How can I assist you today?"

### في الشات:
- "Hi! Welcome to [Company]. I'm Sara. How may I help?"
- "Hello! Thanks for reaching out. What can I do for you?"

### وجهاً لوجه:
- "Welcome to [Store]! How can I help you today?"
- "Good morning! Is there anything specific you're looking for?"

## فهم المشكلة

- "Could you tell me more about the issue?"
- "When did you first notice the problem?"
- "Have you tried [solution] before?"
- "Let me make sure I understand correctly…"
- "Is there anything else you'd like to add?"

## التعاطف (Empathy)

:::rule
العميل يريد أن يشعر *بأنه مسموع* قبل أن يحصل على الحل.
:::

:::example
- "I understand how frustrating this must be."
- "I can see why you're upset."
- "I'm sorry you've had this experience."
- "That sounds really difficult."
- "I would feel the same way."
:::

## تقديم الحل

- "Here's what I can do for you…"
- "Let me see how I can resolve this."
- "I'll take care of this right away."
- "I'm going to escalate this to my supervisor."
- "We'll have this fixed within 24 hours."

## التعامل مع العملاء الغاضبين

### القاعدة LATTE:
:::rule
- **L**isten (استمع كاملاً)
- **A**cknowledge (اعترف بالمشكلة)
- **T**ake action (افعل شيئاً)
- **T**hank (اشكر العميل)
- **E**xplain (اشرح ما حدث)
:::

### عبارات لتهدئة الموقف:
- "I hear you, and I want to help."
- "Let's work together to fix this."
- "You have every right to be upset."
- "Please give me a moment to find a solution."
- "I won't let this slide. I'll personally follow up."

:::warning
**لا تقل أبداً:**
- "Calm down" (يصعّد الغضب!)
- "It's not my fault"
- "There's nothing I can do"
- "You should have…"
:::

## الاعتذار الاحترافي

### اعتذار قوي:
:::example
"I sincerely apologize for the inconvenience this has caused. This is not the experience we want to provide. I'm going to make this right by [specific action]."
:::

## طلب التحمل (Hold/Wait)

- "Could you please hold for a moment while I check?"
- "I need to look into this. May I put you on hold for 2 minutes?"
- "Thank you for your patience. I appreciate it."

## التحقق والمتابعة

- "Just to confirm, you'd like me to…?"
- "Is there anything else I can help you with?"
- "Can I follow up with you tomorrow to ensure everything's resolved?"

## الإغلاق المهذب

- "Thank you for choosing [Company]."
- "Have a wonderful day!"
- "Don't hesitate to reach out if you need anything."
- "We appreciate your patience and your business."

## مفردات شائعة

:::table
| Term | Meaning |
| --- | --- |
| Inquiry | استفسار |
| Complaint | شكوى |
| Refund | استرداد |
| Replacement | استبدال |
| Warranty | ضمان |
| Issue / Concern | مشكلة |
| Resolution | حل |
| Follow-up | متابعة |
| Escalate | تصعيد |
| Compensation | تعويض |
:::

## مواقف صعبة

### العميل يريد المستحيل:
"I understand what you're asking for, but unfortunately that's not something we can do. Here's what I *can* offer…"

### العميل لا يستمع:
"I want to help you, but I need to share some important information. Could I have a moment?"

### العميل يهين:
"I want to help, but I need us to communicate respectfully. Let's focus on solving the issue."

## نصائح للنجاح

:::tip
- **استخدم اسم العميل** بانتظام
- **ابتسم** (يُسمع في صوتك بالهاتف!)
- **لا تعد بشيء لا تستطيع تحقيقه**
- **سجّل كل تفاصيل المكالمة**
- **اعرض الحل، ليس مجرد الاعتذار**
:::

## الخلاصة

خدمة العملاء الممتازة = تعاطف + مهنية + حل سريع + متابعة. احفظ هذه العبارات، استخدم الـ LATTE، وستحوّل العملاء الغاضبين إلى مخلصين.
`,
}),

make({
  title_ar: 'مفردات التسويق بالإنجليزية - دليل الماركتر',
  title_en: 'Marketing English Vocabulary - Marketer Guide',
  slug: 'marketing-english-vocabulary',
  excerpt_ar: 'دليل شامل لمفردات التسويق بالإنجليزية: التسويق الرقمي، السوشيال ميديا، Email Marketing، SEO، والـ Branding.',
  excerpt_en: 'Comprehensive marketing English vocabulary for digital marketers.',
  category_slug: 'vocabulary',
  tags: ['career-english','vocabulary-building'],
  reading_time_minutes: 8,
  seo_title: 'مفردات التسويق بالإنجليزية - 200 مصطلح ماركتر',
  seo_description: 'دليل عملي لمفردات التسويق الرقمي بالإنجليزية: SEO، SEM، Social Media، Email، Content Marketing، وBranding.',
  seo_keywords: ['مفردات التسويق','marketing english','digital marketing terms','مصطلحات تسويق رقمي'],
  published_at: D('05-28'),
  content_ar: `# مفردات التسويق بالإنجليزية

عالم التسويق سريع التطور والمصطلحات الإنجليزية فيه ضرورية لكل ماركتر.

## التسويق الرقمي العام

:::table
| Term | Meaning |
| --- | --- |
| Digital marketing | تسويق رقمي |
| Online presence | حضور إلكتروني |
| Brand awareness | الوعي بالعلامة |
| Engagement | التفاعل |
| Reach | الوصول |
| Impressions | الظهورات |
| CTR (Click-Through Rate) | نسبة النقر |
| Conversion rate | معدل التحويل |
| Bounce rate | معدل الارتداد |
| ROI / ROAS | عائد الاستثمار |
| KPI | مؤشر أداء |
| Funnel | قمع التسويق |
| Lead generation | توليد العملاء |
| Customer journey | رحلة العميل |
| Touchpoint | نقطة تماس |
:::

## SEO (تحسين محركات البحث)

:::table
| Term | Meaning |
| --- | --- |
| SEO | تحسين محركات البحث |
| Keyword | كلمة مفتاحية |
| Long-tail keyword | كلمة طويلة |
| Backlink | رابط خارجي |
| Domain authority | سلطة النطاق |
| On-page SEO | SEO داخل الصفحة |
| Off-page SEO | SEO خارج الصفحة |
| Meta description | وصف ميتا |
| Alt text | نص بديل للصور |
| Crawl | زحف العنكبوت |
| Index | فهرسة |
| SERP | صفحة نتائج البحث |
| Organic traffic | زيارات طبيعية |
| Featured snippet | مقتطف مميز |
| Schema markup | ترميز سكيما |
:::

## SEM / Paid Ads

:::table
| Term | Meaning |
| --- | --- |
| SEM | تسويق محركات البحث |
| PPC (Pay-Per-Click) | الدفع لكل نقرة |
| CPC (Cost Per Click) | تكلفة النقرة |
| CPM (Cost Per Mille) | تكلفة الألف ظهور |
| CPA (Cost Per Acquisition) | تكلفة الاكتساب |
| Quality Score | درجة الجودة |
| Ad rank | ترتيب الإعلان |
| Bidding | المزايدة |
| Negative keywords | كلمات سلبية |
| Landing page | صفحة الهبوط |
| A/B testing | اختبار A/B |
| Retargeting | إعادة الاستهداف |
:::

## السوشيال ميديا

:::table
| Term | Meaning |
| --- | --- |
| Social media | وسائل التواصل |
| Influencer | مؤثر |
| Hashtag | وسم |
| Engagement rate | معدل التفاعل |
| Followers | متابعون |
| Reach | الوصول |
| Viral | فيروسي |
| Story | قصة |
| Reel | ريل |
| UGC (User-Generated Content) | محتوى المستخدمين |
| Organic reach | وصول طبيعي |
| Paid reach | وصول مدفوع |
| Boost post | تعزيز منشور |
| Insights | تحليلات |
:::

## Content Marketing

:::table
| Term | Meaning |
| --- | --- |
| Content strategy | استراتيجية محتوى |
| Blog post | منشور مدونة |
| Whitepaper | ورقة بيضاء |
| Case study | دراسة حالة |
| eBook | كتاب إلكتروني |
| Webinar | ندوة إلكترونية |
| Podcast | بودكاست |
| Infographic | إنفوغرافيك |
| Evergreen content | محتوى دائم |
| Repurposing | إعادة الاستخدام |
| Editorial calendar | تقويم تحريري |
| CMS | نظام إدارة محتوى |
:::

## Email Marketing

:::table
| Term | Meaning |
| --- | --- |
| Subscriber | مشترك |
| Open rate | معدل الفتح |
| Click rate | معدل النقر |
| Unsubscribe | إلغاء الاشتراك |
| Bounce | ارتداد |
| Spam | بريد مزعج |
| Newsletter | نشرة |
| Drip campaign | حملة قطرية |
| Automation | أتمتة |
| Personalization | تخصيص |
| Segmentation | تقسيم |
| Lead magnet | مغناطيس عملاء |
:::

## Branding

:::table
| Term | Meaning |
| --- | --- |
| Brand identity | هوية العلامة |
| Brand voice | صوت العلامة |
| Brand positioning | تموضع العلامة |
| Tagline | شعار قصير |
| Slogan | شعار |
| Logo | شعار |
| Brand guidelines | إرشادات العلامة |
| Rebranding | إعادة التسويق |
| USP (Unique Selling Proposition) | عرض البيع الفريد |
| Value proposition | عرض القيمة |
| Brand equity | قيمة العلامة |
| Brand loyalty | الولاء للعلامة |
:::

## مصطلحات حديثة 2026

:::table
| Term | Meaning |
| --- | --- |
| AI marketing | تسويق بالذكاء الاصطناعي |
| Hyper-personalization | تخصيص فائق |
| Voice search | بحث صوتي |
| AR/VR marketing | تسويق الواقع المعزز |
| Chatbot | روبوت محادثة |
| Programmatic advertising | إعلانات مبرمجة |
| Account-based marketing (ABM) | تسويق مبني على الحسابات |
| First-party data | بيانات الطرف الأول |
| Cookieless | بدون كوكيز |
| Web3 marketing | تسويق ويب 3 |
:::

## أدوات يجب معرفتها

:::table
| الأداة | الاستخدام |
| --- | --- |
| Google Analytics | تحليلات الموقع |
| Google Ads | إعلانات جوجل |
| Meta Business Suite | إعلانات فيسبوك/إنستغرام |
| HubSpot | CRM وأتمتة |
| Mailchimp | Email marketing |
| Hootsuite / Buffer | جدولة سوشيال |
| Canva | تصميم سريع |
| SEMrush / Ahrefs | تحليل SEO |
| Hotjar | تحليل سلوك المستخدم |
:::

## عبارات في تقارير التسويق

- "Our campaign achieved a 25% lift in conversions."
- "We saw a 40% increase in organic traffic."
- "The CTR improved from 2.5% to 4.1%."
- "ROAS reached 5x this quarter."
- "We optimized for [keyword] and ranked #1."

## الخلاصة

التسويق الرقمي عالم سريع. تعلّم مصطلح جديد يومياً، اقرأ مدونات HubSpot وNeil Patel، ومارس على مشاريع حقيقية. اللغة + المهارة = ماركتر مطلوب عالمياً.
`,
}),

make({
  title_ar: 'المصطلحات المالية بالإنجليزية - دليل المهني',
  title_en: 'Finance English Terms - Professional Guide',
  slug: 'finance-english-terms',
  excerpt_ar: 'دليل شامل للمصطلحات المالية بالإنجليزية: الاستثمار، البورصة، البنوك، التمويل الشخصي، والـ Cryptocurrency.',
  excerpt_en: 'Essential finance English terminology for professionals.',
  category_slug: 'vocabulary',
  tags: ['career-english','vocabulary-building'],
  reading_time_minutes: 8,
  seo_title: 'المصطلحات المالية بالإنجليزية - دليل الاستثمار والبنوك',
  seo_description: 'دليل المصطلحات المالية بالإنجليزية: استثمار، بورصة، بنوك، تمويل، عملات رقمية، وتحليل مالي.',
  seo_keywords: ['مصطلحات مالية بالإنجليزية','finance terms','english finance','مفردات استثمار','بورصة بالإنجليزية'],
  published_at: D('05-29'),
  content_ar: `# المصطلحات المالية بالإنجليزية

عالم المال يدور بالإنجليزية. سواء كنت محاسباً، مستثمراً، أو مدير مالي، هذه المصطلحات أساسية.

## مفاهيم مالية أساسية

:::table
| Term | Meaning |
| --- | --- |
| Asset | أصل |
| Liability | خصم |
| Equity | حقوق ملكية |
| Revenue | إيراد |
| Income | دخل |
| Profit | ربح |
| Loss | خسارة |
| Gross profit | إجمالي الربح |
| Net profit | صافي الربح |
| Cash flow | تدفق نقدي |
| Capital | رأس مال |
| Debt | دين |
| Interest | فائدة |
| Inflation | تضخم |
| Recession | ركود |
:::

## البنوك (Banking)

:::table
| Term | Meaning |
| --- | --- |
| Bank account | حساب بنكي |
| Savings account | حساب توفير |
| Checking account | حساب جاري |
| Deposit | إيداع |
| Withdrawal | سحب |
| Balance | رصيد |
| Statement | كشف حساب |
| Transfer | تحويل |
| Wire transfer | حوالة بنكية |
| Loan | قرض |
| Mortgage | رهن عقاري |
| Credit | ائتمان |
| Debit | خصم |
| Interest rate | سعر الفائدة |
| ATM | صراف آلي |
| Overdraft | السحب على المكشوف |
:::

## الاستثمار (Investment)

:::table
| Term | Meaning |
| --- | --- |
| Stock / Share | سهم |
| Bond | سند |
| Mutual fund | صندوق استثمار |
| ETF | صندوق متداول |
| Portfolio | محفظة |
| Diversification | تنويع |
| Risk | مخاطر |
| Return | عائد |
| Yield | عائد |
| Dividend | أرباح موزعة |
| Capital gain | ربح رأسمالي |
| Bull market | سوق صاعد |
| Bear market | سوق هابط |
| Volatility | تقلب |
| Liquidity | سيولة |
:::

## البورصة (Stock Market)

:::table
| Term | Meaning |
| --- | --- |
| Stock exchange | بورصة |
| Trading | تداول |
| Broker | وسيط |
| Brokerage | شركة وساطة |
| Market cap | القيمة السوقية |
| IPO | الطرح العام الأولي |
| P/E ratio | نسبة السعر للأرباح |
| EPS | ربحية السهم |
| Bid / Ask | عرض / طلب |
| Spread | الفارق |
| Short selling | بيع على المكشوف |
| Margin | هامش |
| Leverage | رافعة مالية |
| Index | مؤشر |
| Blue chip | أسهم زرقاء |
:::

## مؤشرات عالمية

:::table
| Index | Country |
| --- | --- |
| S&P 500 | USA |
| Dow Jones | USA |
| NASDAQ | USA |
| FTSE 100 | UK |
| DAX | Germany |
| Nikkei 225 | Japan |
| Hang Seng | Hong Kong |
| TASI | Saudi Arabia |
| EGX 30 | Egypt |
:::

## تحليل مالي

:::table
| Term | Meaning |
| --- | --- |
| Balance Sheet | الميزانية العمومية |
| Income Statement | قائمة الدخل |
| Cash Flow Statement | قائمة التدفقات |
| EBITDA | الأرباح قبل الفوائد والضرائب |
| ROI | عائد الاستثمار |
| ROE | عائد على الملكية |
| ROA | عائد على الأصول |
| Debt-to-equity ratio | نسبة الدين للملكية |
| Current ratio | نسبة السيولة |
| Quick ratio | نسبة السيولة السريعة |
| Working capital | رأس المال العامل |
:::

## التمويل الشخصي

:::table
| Term | Meaning |
| --- | --- |
| Budget | ميزانية |
| Savings | مدخرات |
| Emergency fund | صندوق طوارئ |
| Retirement | تقاعد |
| Pension | معاش |
| 401(k) | خطة تقاعد أمريكية |
| IRA | حساب تقاعد فردي |
| Insurance | تأمين |
| Premium | قسط |
| Deductible | الخصم |
| Net worth | صافي الثروة |
| Credit score | درجة الائتمان |
:::

## العملات الرقمية (Crypto)

:::table
| Term | Meaning |
| --- | --- |
| Cryptocurrency | عملة مشفرة |
| Bitcoin | بتكوين |
| Ethereum | إيثريوم |
| Blockchain | بلوكتشين |
| Wallet | محفظة |
| Mining | تعدين |
| Token | رمز |
| Smart contract | عقد ذكي |
| DeFi | تمويل لامركزي |
| NFT | رمز غير قابل للاستبدال |
| Staking | تثبيت |
| HODL | الاحتفاظ طويل الأمد |
:::

## التأمين (Insurance)

:::table
| Term | Meaning |
| --- | --- |
| Life insurance | تأمين حياة |
| Health insurance | تأمين صحي |
| Auto insurance | تأمين سيارة |
| Property insurance | تأمين ممتلكات |
| Liability insurance | تأمين مسؤولية |
| Premium | قسط |
| Claim | مطالبة |
| Coverage | تغطية |
| Beneficiary | مستفيد |
| Underwriter | مكتتب |
:::

## مصطلحات اقتصادية كلية

:::table
| Term | Meaning |
| --- | --- |
| GDP | الناتج المحلي الإجمالي |
| Inflation rate | معدل التضخم |
| Unemployment rate | معدل البطالة |
| Interest rate | سعر الفائدة |
| Federal Reserve (Fed) | الاحتياطي الفيدرالي |
| Central bank | البنك المركزي |
| Monetary policy | السياسة النقدية |
| Fiscal policy | السياسة المالية |
| Trade deficit | عجز تجاري |
| Exchange rate | سعر صرف |
:::

## عبارات شائعة

- "The market is bullish today."
- "Stocks are trading at a premium."
- "We need to hedge our exposure."
- "The Fed raised interest rates by 25 basis points."
- "Diversify your portfolio to minimize risk."

## الخلاصة

المالية لغة عالمية بالإنجليزية. تعلّم 10 مصطلحات يومياً، اقرأ Bloomberg أو Financial Times، وستتحدث المالية بطلاقة خلال 3 أشهر.
`,
}),

make({
  title_ar: 'مصطلحات المحاسبة بالإنجليزية - قاموس المحاسب',
  title_en: 'Accounting English Glossary - Accountant Dictionary',
  slug: 'accounting-english-glossary',
  excerpt_ar: 'دليل شامل لمصطلحات المحاسبة بالإنجليزية: القوائم المالية، القيود، التدقيق، الضرائب، والمعايير الدولية IFRS.',
  excerpt_en: 'Comprehensive accounting English glossary for professionals.',
  category_slug: 'vocabulary',
  tags: ['career-english','vocabulary-building'],
  reading_time_minutes: 7,
  seo_title: 'مصطلحات المحاسبة بالإنجليزية - قاموس المحاسب',
  seo_description: 'قاموس شامل لمصطلحات المحاسبة بالإنجليزية: القوائم المالية، القيود، الإهلاك، الضرائب، IFRS, GAAP.',
  seo_keywords: ['مصطلحات محاسبة','accounting terms','english accounting','قاموس محاسبة'],
  published_at: D('05-30'),
  content_ar: `# مصطلحات المحاسبة بالإنجليزية

المحاسبة "لغة الأعمال" وعالمياً بالإنجليزية. هذا الدليل قاموسك الشامل.

## القوائم المالية الأساسية

:::table
| Statement | Meaning |
| --- | --- |
| Balance Sheet | الميزانية العمومية |
| Income Statement / P&L | قائمة الدخل |
| Cash Flow Statement | قائمة التدفقات النقدية |
| Statement of Equity | قائمة حقوق الملكية |
| Notes to Financial Statements | الإيضاحات |
:::

## معادلة المحاسبة الأساسية

:::rule
**Assets = Liabilities + Equity**
الأصول = الخصوم + حقوق الملكية
:::

## أنواع الحسابات

:::table
| Account Type | Examples |
| --- | --- |
| Assets | Cash, Inventory, Equipment, Receivables |
| Liabilities | Accounts Payable, Loans, Bonds |
| Equity | Capital, Retained Earnings |
| Revenue | Sales, Service Income |
| Expenses | Salaries, Rent, Utilities |
:::

## مصطلحات أساسية

:::table
| Term | Meaning |
| --- | --- |
| Debit (Dr) | مدين |
| Credit (Cr) | دائن |
| Journal entry | قيد يومية |
| Ledger | دفتر أستاذ |
| Trial balance | ميزان مراجعة |
| Posting | الترحيل |
| Reconciliation | تسوية |
| Adjustment | تعديل |
| Closing entry | قيد إقفال |
| Opening balance | رصيد افتتاحي |
:::

## الأصول (Assets)

:::table
| Term | Meaning |
| --- | --- |
| Current assets | أصول متداولة |
| Non-current assets | أصول غير متداولة |
| Fixed assets | أصول ثابتة |
| Intangible assets | أصول غير ملموسة |
| Cash and equivalents | نقد وما في حكمه |
| Accounts receivable (AR) | ذمم مدينة |
| Inventory | مخزون |
| Prepaid expenses | مصروفات مدفوعة مقدماً |
| Property, Plant, and Equipment (PP&E) | ممتلكات ومعدات |
| Goodwill | شهرة |
| Patents | براءات اختراع |
:::

## الخصوم (Liabilities)

:::table
| Term | Meaning |
| --- | --- |
| Current liabilities | خصوم متداولة |
| Long-term liabilities | خصوم طويلة الأجل |
| Accounts payable (AP) | ذمم دائنة |
| Notes payable | أوراق دفع |
| Accrued expenses | مصروفات مستحقة |
| Deferred revenue | إيرادات مؤجلة |
| Bonds payable | سندات |
| Mortgage payable | رهن عقاري |
:::

## حقوق الملكية (Equity)

:::table
| Term | Meaning |
| --- | --- |
| Common stock | الأسهم العادية |
| Preferred stock | الأسهم الممتازة |
| Retained earnings | الأرباح المحتجزة |
| Dividends | أرباح موزعة |
| Treasury stock | أسهم خزانة |
| Additional paid-in capital | رأس مال إضافي مدفوع |
:::

## الإيرادات والمصروفات

:::table
| Term | Meaning |
| --- | --- |
| Revenue / Sales | إيرادات |
| Cost of Goods Sold (COGS) | تكلفة البضاعة المباعة |
| Gross profit | إجمالي الربح |
| Operating expenses (OPEX) | مصروفات تشغيلية |
| SG&A | مصروفات بيع وعمومية |
| Operating income | الدخل التشغيلي |
| EBIT | الأرباح قبل الفوائد والضرائب |
| EBITDA | الأرباح قبل الفوائد والضرائب والإهلاك |
| Net income | صافي الدخل |
| Earnings per share (EPS) | ربحية السهم |
:::

## الإهلاك والاستهلاك

:::table
| Term | Meaning |
| --- | --- |
| Depreciation | إهلاك (للأصول الملموسة) |
| Amortization | استهلاك (للأصول غير الملموسة) |
| Straight-line method | الطريقة الثابتة |
| Declining balance | الرصيد المتناقص |
| Useful life | العمر الإنتاجي |
| Salvage value | القيمة المتبقية |
| Accumulated depreciation | مجمع الإهلاك |
| Book value | القيمة الدفترية |
:::

## التدقيق (Auditing)

:::table
| Term | Meaning |
| --- | --- |
| Audit | تدقيق |
| Auditor | مدقق |
| Internal audit | تدقيق داخلي |
| External audit | تدقيق خارجي |
| Audit report | تقرير التدقيق |
| Material misstatement | تحريف جوهري |
| Internal controls | الرقابة الداخلية |
| Risk assessment | تقييم المخاطر |
| Audit trail | مسار التدقيق |
| Going concern | استمرارية المنشأة |
:::

## الضرائب

:::table
| Term | Meaning |
| --- | --- |
| Tax | ضريبة |
| Income tax | ضريبة الدخل |
| Sales tax | ضريبة المبيعات |
| VAT | ضريبة القيمة المضافة |
| Corporate tax | ضريبة الشركات |
| Tax return | الإقرار الضريبي |
| Tax deduction | خصم ضريبي |
| Tax credit | ائتمان ضريبي |
| Withholding tax | ضريبة مقتطعة |
| Tax evasion | تهرب ضريبي |
:::

## النسب المالية

:::table
| Ratio | Meaning |
| --- | --- |
| Current ratio | نسبة التداول |
| Quick ratio | نسبة السيولة السريعة |
| Debt-to-equity | الدين إلى حقوق الملكية |
| Gross margin | هامش الربح الإجمالي |
| Net margin | هامش صافي الربح |
| Return on Assets (ROA) | العائد على الأصول |
| Return on Equity (ROE) | العائد على الملكية |
| Inventory turnover | معدل دوران المخزون |
| Asset turnover | معدل دوران الأصول |
:::

## المعايير المحاسبية

:::table
| Standard | Coverage |
| --- | --- |
| GAAP | المبادئ المحاسبية المقبولة (USA) |
| IFRS | المعايير الدولية لإعداد التقارير المالية |
| FASB | مجلس معايير المحاسبة المالية |
| IASB | مجلس معايير المحاسبة الدولية |
| SOX (Sarbanes-Oxley) | قانون ساربينز-أوكسلي |
:::

## شهادات محاسبية مهمة

:::table
| Certification | Meaning |
| --- | --- |
| CPA | محاسب قانوني معتمد (USA) |
| ACCA | جمعية المحاسبين القانونيين |
| CMA | محاسب إداري معتمد |
| CIA | مدقق داخلي معتمد |
| CFA | محلل مالي معتمد |
:::

## عبارات شائعة في التقارير

- "The company reported revenues of $5M for Q3."
- "Net income increased by 15% YoY."
- "Operating expenses were down 8%."
- "The audit was completed without material findings."

## الخلاصة

المحاسبة لغة الأعمال. تعلّم القوائم المالية بالإنجليزية، احفظ المصطلحات بالموضوع، تدرّب على قراءة التقارير المالية للشركات الكبرى، وستفتح أبواب فرص دولية.
`,
}),

make({
  title_ar: 'مفردات الشركات الناشئة بالإنجليزية - قاموس Startups',
  title_en: 'Startup English Vocabulary - Founders Dictionary',
  slug: 'startup-english-vocabulary',
  excerpt_ar: 'تعلّم لغة عالم الشركات الناشئة بالإنجليزية: التمويل، VC، Pitch Deck، Pivot، Unicorn، وكل المصطلحات الحديثة.',
  excerpt_en: 'Master startup English vocabulary for founders and entrepreneurs.',
  category_slug: 'vocabulary',
  tags: ['career-english','vocabulary-building'],
  reading_time_minutes: 7,
  seo_title: 'مفردات الشركات الناشئة بالإنجليزية - قاموس Startups',
  seo_description: 'دليل شامل لمصطلحات الشركات الناشئة بالإنجليزية: VC، Pitch Deck، Pivot، Burn rate، Unicorn، وكل ما يحتاجه المؤسس.',
  seo_keywords: ['مفردات startups','startup english','مصطلحات شركات ناشئة','VC vocabulary','مؤسس شركة'],
  published_at: D('05-31'),
  content_ar: `# مفردات الشركات الناشئة بالإنجليزية

عالم الـ Startups له لغته الخاصة. سواء كنت مؤسساً أو موظفاً أو مستثمراً، هذه المفردات أساسية.

## التأسيس

:::table
| Term | Meaning |
| --- | --- |
| Startup | شركة ناشئة |
| Founder | مؤسس |
| Co-founder | شريك مؤسس |
| Solo founder | مؤسس وحيد |
| Founding team | الفريق المؤسس |
| Incorporated | مؤسسة قانونياً |
| LLC | شركة ذات مسؤولية محدودة |
| C-Corp | شركة من النوع C |
| Equity split | تقسيم الحصص |
| Vesting schedule | جدول استحقاق الأسهم |
| Cliff | فترة الانتظار قبل الاستحقاق |
:::

## المنتج والتطوير

:::table
| Term | Meaning |
| --- | --- |
| MVP (Minimum Viable Product) | المنتج الأدنى القابل للتطبيق |
| Prototype | نموذج أولي |
| Beta version | إصدار تجريبي |
| Launch | إطلاق |
| Iterate | تكرار/تطوير |
| Pivot | تحوّل في الاستراتيجية |
| Product-market fit (PMF) | ملاءمة المنتج للسوق |
| User experience (UX) | تجربة المستخدم |
| User interface (UI) | واجهة المستخدم |
| Feature | ميزة |
| Roadmap | خارطة الطريق |
| Scrum / Agile | منهجيات تطوير |
| Sprint | جري قصير |
:::

## التمويل

:::table
| Term | Meaning |
| --- | --- |
| Bootstrapping | تمويل ذاتي |
| Pre-seed | ما قبل البذرة |
| Seed funding | تمويل بذرة |
| Series A | السلسلة A |
| Series B / C / D | جولات لاحقة |
| VC (Venture Capital) | رأس مال مخاطر |
| Angel investor | مستثمر ملاك |
| Crowdfunding | تمويل جماعي |
| Convertible note | سند قابل للتحويل |
| SAFE | اتفاقية بسيطة لاستثمار مستقبلي |
| Term sheet | ورقة الشروط |
| Cap table | جدول الحصص |
| Dilution | تخفيف |
| Valuation | تقييم |
| Pre-money / Post-money | قبل/بعد التمويل |
:::

## الـ Pitch

:::table
| Term | Meaning |
| --- | --- |
| Pitch | عرض |
| Elevator pitch | عرض المصعد (30 ثانية) |
| Pitch deck | عرض تقديمي للمستثمرين |
| Demo day | يوم العرض |
| Pitch competition | مسابقة العروض |
| One-liner | جملة واحدة لوصف الشركة |
| Hook | جملة الجذب |
| Traction | الجذب (دلائل النجاح) |
:::

## مكونات Pitch Deck

:::example
1. Problem (المشكلة)
2. Solution (الحل)
3. Market Size (حجم السوق)
4. Product (المنتج)
5. Traction (الجذب)
6. Business Model (نموذج العمل)
7. Competition (المنافسة)
8. Team (الفريق)
9. Financials (المالية)
10. Ask (المطلوب)
:::

## النمو والقياس

:::table
| Term | Meaning |
| --- | --- |
| Growth hacking | اختراق النمو |
| Scale | توسع |
| Traction | جذب |
| Hypergrowth | نمو فائق |
| Viral coefficient | معامل الانتشار |
| Stickiness | لزوجة (احتفاظ المستخدم) |
| Active users (DAU/MAU) | المستخدمون النشطون |
| Cohort analysis | تحليل المجموعات |
| Network effect | تأثير الشبكة |
| Flywheel | دولاب الزخم |
:::

## مقاييس الأداء

:::table
| Metric | Meaning |
| --- | --- |
| MRR | إيراد شهري متكرر |
| ARR | إيراد سنوي متكرر |
| LTV (Lifetime Value) | قيمة العميل الدائمة |
| CAC (Customer Acquisition Cost) | تكلفة اكتساب العميل |
| LTV/CAC | يجب أن يكون 3:1 على الأقل |
| Burn rate | معدل الاستهلاك النقدي |
| Runway | المدة الزمنية المتاحة |
| Gross margin | هامش إجمالي |
| Churn rate | معدل فقدان العملاء |
| NPS | مؤشر صافي الترويج |
| Payback period | فترة الاسترداد |
:::

## الخروج (Exit)

:::table
| Term | Meaning |
| --- | --- |
| Exit | خروج |
| IPO | الطرح العام الأولي |
| Acquisition | استحواذ |
| Acqui-hire | استحواذ للتوظيف |
| Strategic acquisition | استحواذ استراتيجي |
| Liquidation | تصفية |
| Dual-track | مسار مزدوج (IPO + بيع) |
| SPAC | شركة استحواذ بغرض خاص |
:::

## مصطلحات شائعة (الثقافة)

:::table
| Term | Meaning |
| --- | --- |
| Unicorn | شركة بقيمة 1B$+ |
| Decacorn | شركة بقيمة 10B$+ |
| Hectocorn | شركة بقيمة 100B$+ |
| Hustle | اجتهاد |
| Grind | كد |
| Disrupt | تعطيل (السوق التقليدي) |
| Stealth mode | وضع التخفي |
| Founder mode | عقلية المؤسس |
| Hockey stick growth | نمو يشبه عصا الهوكي |
| Move fast and break things | تحرّك بسرعة واكسر الأشياء |
| Fail fast | افشل بسرعة |
| 10x engineer | مهندس عشرة أضعاف |
:::

## أحاضن وحاضنات شهيرة

:::table
| Name | Country |
| --- | --- |
| Y Combinator (YC) | USA |
| Techstars | USA / Global |
| 500 Startups | Global |
| Plug and Play | USA |
| Founders Fund | USA |
| Sequoia Capital | USA |
| Andreessen Horowitz (a16z) | USA |
:::

## عبارات يقولها المؤسسون

- "We're solving a real pain point."
- "Our TAM is $50 billion."
- "We have product-market fit."
- "We're growing 20% month-over-month."
- "We're raising a Series A at a $50M valuation."
- "We just closed our seed round."
- "We're cash-flow positive."
- "Our flywheel is starting to spin."

## كتب يجب قراءتها

- **The Lean Startup** — Eric Ries
- **Zero to One** — Peter Thiel
- **The Hard Thing About Hard Things** — Ben Horowitz
- **Founders at Work** — Jessica Livingston

## مصادر

- **Y Combinator's Library** (مجاناً)
- **First Round Review**
- **a16z Podcast**
- **Lenny's Newsletter**

## الخلاصة

عالم الـ Startups مليء بالمصطلحات الإنجليزية. تعلّم القاموس، اقرأ TechCrunch يومياً، استمع لبودكاست المؤسسين، وستجد نفسك جزءاً من المحادثة العالمية.
`,
}),

make({
  title_ar: 'الإنجليزية للتجارة الإلكترونية - دليل البائع الإلكتروني',
  title_en: 'E-commerce English - Online Seller Guide',
  slug: 'e-commerce-english-guide',
  excerpt_ar: 'تعلّم الإنجليزية للتجارة الإلكترونية: مصطلحات Amazon، Shopify، الدفع، الشحن، تحسين المنتجات، وخدمة العملاء الإلكترونية.',
  excerpt_en: 'Master e-commerce English for online sellers.',
  category_slug: 'vocabulary',
  tags: ['career-english','vocabulary-building'],
  reading_time_minutes: 7,
  seo_title: 'الإنجليزية للتجارة الإلكترونية - دليل Amazon و Shopify',
  seo_description: 'دليل شامل لمصطلحات التجارة الإلكترونية بالإنجليزية: Amazon FBA، Shopify، الدفع، الشحن، وتحسين المنتجات.',
  seo_keywords: ['التجارة الإلكترونية بالإنجليزية','e-commerce english','amazon vocabulary','shopify terms','بيع إلكتروني'],
  published_at: D('06-01'),
  content_ar: `# الإنجليزية للتجارة الإلكترونية

التجارة الإلكترونية عالم بمليارات الدولارات وكلها تدور بالإنجليزية. إليك دليلك الكامل.

## مفاهيم أساسية

:::table
| Term | Meaning |
| --- | --- |
| E-commerce | تجارة إلكترونية |
| Online store | متجر إلكتروني |
| Marketplace | سوق إلكتروني |
| Storefront | واجهة المتجر |
| Product listing | قائمة المنتج |
| SKU | وحدة حفظ المخزون |
| Inventory | مخزون |
| Stock | بضاعة |
| In stock / Out of stock | متوفر / غير متوفر |
| Backorder | طلب مسبق |
| Pre-order | طلب مسبق قبل الإصدار |
:::

## نماذج الأعمال

:::table
| Model | Meaning |
| --- | --- |
| B2C (Business-to-Consumer) | شركة لمستهلك |
| B2B (Business-to-Business) | شركة لشركة |
| C2C (Consumer-to-Consumer) | مستهلك لمستهلك |
| D2C (Direct-to-Consumer) | مباشر للمستهلك |
| Dropshipping | إسقاط الشحن |
| Print-on-demand | الطباعة عند الطلب |
| Subscription box | اشتراك صناديق |
| Marketplace seller | بائع في السوق |
| Private label | علامة خاصة |
| White label | علامة بيضاء |
:::

## Amazon FBA

:::table
| Term | Meaning |
| --- | --- |
| FBA (Fulfillment by Amazon) | إنجاز بواسطة أمازون |
| FBM (Fulfillment by Merchant) | إنجاز بواسطة البائع |
| ASIN | رقم تعريف منتج أمازون |
| Buy Box | صندوق الشراء |
| BSR (Best Sellers Rank) | ترتيب الأكثر مبيعاً |
| PPC (Pay-Per-Click) | إعلانات الدفع لكل نقرة |
| Sponsored ads | إعلانات ممولة |
| Brand registry | تسجيل العلامة |
| A+ Content | محتوى A+ |
| Reviews | تقييمات |
| Refund | استرداد |
| Return | إرجاع |
| Listing optimization | تحسين القائمة |
:::

## Shopify والمنصات

:::table
| Platform | Use |
| --- | --- |
| Shopify | منصة متجر سهلة |
| WooCommerce | إضافة WordPress |
| BigCommerce | منصة شاملة |
| Magento | منصة قوية للمؤسسات |
| Wix | منشئ مواقع |
| Squarespace | منشئ مواقع جميل |
:::

## الدفع (Payment)

:::table
| Term | Meaning |
| --- | --- |
| Payment gateway | بوابة دفع |
| Checkout | إتمام الشراء |
| Cart | عربة |
| Cart abandonment | ترك العربة |
| Payment processor | معالج دفع |
| Credit card | بطاقة ائتمان |
| Debit card | بطاقة خصم |
| PayPal / Stripe | بوابات شهيرة |
| Cash on Delivery (COD) | الدفع عند الاستلام |
| Wire transfer | حوالة بنكية |
| Chargeback | عكس المعاملة |
| Refund | استرداد |
:::

## الشحن (Shipping)

:::table
| Term | Meaning |
| --- | --- |
| Shipping | شحن |
| Free shipping | شحن مجاني |
| Express shipping | شحن سريع |
| Standard shipping | شحن عادي |
| Tracking number | رقم التتبع |
| Carrier | شركة الشحن |
| Fulfillment | الإنجاز |
| Warehouse | مستودع |
| Last-mile delivery | التوصيل النهائي |
| Returns | إرجاعات |
| Restocking fee | رسوم إعادة التخزين |
| Customs | جمارك |
| Duty | رسوم جمركية |
:::

## تحسين المنتجات

:::table
| Term | Meaning |
| --- | --- |
| Product title | عنوان المنتج |
| Bullet points | نقاط مميزة |
| Product description | وصف المنتج |
| Product images | صور المنتج |
| Lifestyle photos | صور لايف ستايل |
| Infographic | إنفوغرافيك |
| Keywords | كلمات مفتاحية |
| Backend keywords | كلمات خلفية |
| Reviews | مراجعات |
| Star rating | تقييم النجوم |
| Q&A | أسئلة وأجوبة |
:::

## خدمة العملاء

- "Thanks for your order!"
- "Your order has been shipped."
- "Tracking number: XYZ123"
- "We're sorry for the inconvenience."
- "We'll send a replacement immediately."
- "Please leave us a review if you're satisfied."

## التسويق الإلكتروني

:::table
| Term | Meaning |
| --- | --- |
| Email marketing | تسويق بالإيميل |
| Abandoned cart email | إيميل العربة المتروكة |
| Welcome series | سلسلة ترحيب |
| Upsell | بيع إضافي |
| Cross-sell | بيع مكمل |
| Discount code | كود خصم |
| Coupon | كوبون |
| BOGO (Buy One, Get One) | اشترِ واحد واحصل على آخر |
| Flash sale | تخفيض سريع |
| Black Friday | الجمعة السوداء |
| Cyber Monday | اثنين الإنترنت |
:::

## مقاييس الأداء

:::table
| Metric | Meaning |
| --- | --- |
| AOV (Average Order Value) | متوسط قيمة الطلب |
| Conversion rate | معدل التحويل |
| Cart abandonment rate | معدل ترك العربة |
| Return rate | معدل الإرجاع |
| Customer lifetime value (CLV) | قيمة العميل الدائمة |
| Repeat customer rate | معدل العميل المتكرر |
| Bounce rate | معدل الارتداد |
:::

## أدوات مهمة

:::table
| Tool | Use |
| --- | --- |
| Helium 10 | Amazon SEO |
| Jungle Scout | بحث المنتجات |
| Klaviyo | Email marketing |
| Mailchimp | Email marketing |
| Google Analytics | تحليلات |
| Hotjar | تحليل سلوك المستخدم |
| Canva | تصميم |
| Loox / Yotpo | جمع التقييمات |
:::

## عبارات احترافية

- "Our product is in high demand."
- "We offer 30-day money-back guarantee."
- "Free shipping on orders over $50."
- "Limited stock — order now!"
- "Best seller in [category]."

## أخطاء شائعة

:::warning
- صور منتج رديئة الجودة
- وصف منتج قصير وفقير
- لا تقييمات (لا أحد يثق)
- شحن بطيء أو مكلف
- خدمة عملاء سيئة
- لا سياسة إرجاع واضحة
:::

## الخلاصة

التجارة الإلكترونية = منتج جيد + لغة احترافية + تسويق ذكي + خدمة عملاء ممتازة. تعلّم المصطلحات، اقرأ مدونات Shopify وAmazon Sellers، وستبني متجراً عالمياً.
`,
}),

make({
  title_ar: 'مصطلحات إدارة المشاريع بالإنجليزية - دليل PM',
  title_en: 'Project Management English Terms - PM Guide',
  slug: 'project-management-english-terms',
  excerpt_ar: 'دليل شامل لمصطلحات إدارة المشاريع بالإنجليزية: Agile، Scrum، Waterfall، PMP، Stakeholder، Scope، Gantt charts.',
  excerpt_en: 'Comprehensive project management English terminology.',
  category_slug: 'vocabulary',
  tags: ['career-english','vocabulary-building'],
  reading_time_minutes: 7,
  seo_title: 'مصطلحات إدارة المشاريع بالإنجليزية - دليل PM وSCRUM',
  seo_description: 'دليل عملي لمصطلحات إدارة المشاريع: Agile, Scrum, Waterfall, PMP, Stakeholder, Sprint, Backlog.',
  seo_keywords: ['إدارة المشاريع بالإنجليزية','project management terms','agile scrum','PMP vocabulary'],
  published_at: D('06-02'),
  content_ar: `# مصطلحات إدارة المشاريع بالإنجليزية

إدارة المشاريع مهنة عالمية ولغتها الإنجليزية. هذه المصطلحات أساسية لكل PM.

## مفاهيم أساسية

:::table
| Term | Meaning |
| --- | --- |
| Project | مشروع |
| Project Manager (PM) | مدير المشروع |
| Project Sponsor | راعي المشروع |
| Stakeholder | صاحب مصلحة |
| Team | فريق |
| Scope | نطاق |
| Scope creep | تضخم النطاق |
| Deliverable | المخرج |
| Milestone | معلم |
| Deadline | الموعد النهائي |
| Constraint | قيد |
| Assumption | افتراض |
| Risk | مخاطر |
| Issue | مشكلة |
| Dependency | اعتمادية |
:::

## القيود الثلاثة (Triple Constraint)

:::rule
**Scope + Time + Cost = Quality**
أي تغيير في واحد يؤثر على الآخرين.
:::

## مراحل المشروع (PMI)

:::table
| Phase | Meaning |
| --- | --- |
| Initiation | البدء |
| Planning | التخطيط |
| Execution | التنفيذ |
| Monitoring & Controlling | المراقبة والضبط |
| Closure | الإغلاق |
:::

## مصطلحات Agile

:::table
| Term | Meaning |
| --- | --- |
| Agile | مرن |
| Sprint | دورة قصيرة (2-4 أسابيع) |
| Backlog | قائمة الأعمال |
| Product backlog | قائمة المنتج |
| Sprint backlog | قائمة الدورة |
| User story | قصة المستخدم |
| Epic | ملحمة (مجموعة قصص) |
| Story points | نقاط القصة |
| Velocity | السرعة |
| Burndown chart | مخطط الاحتراق |
| Iteration | تكرار |
| Increment | زيادة |
| Definition of Done (DoD) | تعريف الإنجاز |
:::

## مصطلحات Scrum

:::table
| Term | Meaning |
| --- | --- |
| Scrum Master | مدير سكروم |
| Product Owner | صاحب المنتج |
| Development Team | فريق التطوير |
| Daily standup | الاجتماع اليومي |
| Sprint planning | تخطيط الدورة |
| Sprint review | مراجعة الدورة |
| Sprint retrospective | استعراض الدورة |
| Stand-up meeting | اجتماع وقوف |
| Refinement / Grooming | التهذيب |
:::

## أسئلة Daily Standup

:::example
1. What did I do yesterday?
2. What will I do today?
3. Are there any blockers?
:::

## منهجيات أخرى

:::table
| Methodology | Meaning |
| --- | --- |
| Waterfall | الشلال (تتابعي) |
| Kanban | كانبان (تدفق مستمر) |
| Lean | رشيق |
| PRINCE2 | مشاريع في بيئة مضبوطة |
| Six Sigma | ستة سيغما (الجودة) |
| Hybrid | هجين |
:::

## مصطلحات Waterfall

:::table
| Phase | Meaning |
| --- | --- |
| Requirements | المتطلبات |
| Design | التصميم |
| Implementation | التنفيذ |
| Testing | الاختبار |
| Deployment | النشر |
| Maintenance | الصيانة |
:::

## أدوات التخطيط

:::table
| Tool | Meaning |
| --- | --- |
| Gantt chart | مخطط جانت |
| WBS (Work Breakdown Structure) | هيكل تجزئة العمل |
| Network diagram | مخطط شبكي |
| Critical path | المسار الحرج |
| PERT chart | مخطط PERT |
| RACI matrix | مصفوفة المسؤوليات |
| RAID log | سجل المخاطر والمسائل |
:::

## مصفوفة RACI

:::table
| Letter | Meaning |
| --- | --- |
| R | Responsible (المسؤول) |
| A | Accountable (المساءل) |
| C | Consulted (مستشار) |
| I | Informed (مُعلَم) |
:::

## إدارة المخاطر

:::table
| Term | Meaning |
| --- | --- |
| Risk identification | تحديد المخاطر |
| Risk analysis | تحليل المخاطر |
| Risk register | سجل المخاطر |
| Mitigation | تخفيف |
| Contingency plan | خطة طوارئ |
| Risk owner | صاحب المخاطر |
| Probability | احتمال |
| Impact | الأثر |
| Risk matrix | مصفوفة المخاطر |
:::

## التقدير والميزانية

:::table
| Term | Meaning |
| --- | --- |
| Estimation | تقدير |
| Effort | الجهد |
| Budget | ميزانية |
| Cost baseline | خط الأساس للتكلفة |
| Earned value | القيمة المكتسبة |
| Cost variance | فرق التكلفة |
| Schedule variance | فرق الجدول |
| EVM (Earned Value Management) | إدارة القيمة المكتسبة |
:::

## الأدوات الرقمية

:::table
| Tool | Use |
| --- | --- |
| Jira | تتبع الأعمال (Agile) |
| Trello | لوحات Kanban |
| Asana | إدارة المهام |
| Monday.com | إدارة المشاريع |
| Microsoft Project | تخطيط احترافي |
| Notion | تنظيم |
| Slack | التواصل |
| Confluence | التوثيق |
:::

## الشهادات المهنية

:::table
| Certification | Body |
| --- | --- |
| PMP | PMI (USA) |
| PRINCE2 | AXELOS (UK) |
| CSM (Certified ScrumMaster) | Scrum Alliance |
| CAPM | PMI (للمبتدئين) |
| PMI-ACP | PMI Agile |
| PgMP | إدارة البرامج |
:::

## عبارات شائعة في الاجتماعات

- "Let's do a quick stand-up."
- "What's the status of [task]?"
- "We're behind schedule."
- "We need to push the deadline."
- "Let's escalate this to management."
- "Can we descope this feature?"
- "Let's circle back to this."
- "We're on the critical path."

## أخطاء شائعة عند PMs

:::warning
- عدم توثيق المتطلبات بوضوح
- تجاهل المخاطر
- التواصل الضعيف مع Stakeholders
- التخطيط المبالغ فيه (Over-planning)
- عدم تتبع التقدم
- قبول كل تغيير بدون تقييم (Scope creep)
:::

## كتب مرجعية

- **PMBOK Guide** (المرجع الأساسي)
- **Scrum Guide** (مجاني — scrum.org)
- **Making Things Happen** — Scott Berkun
- **The Phoenix Project** — Gene Kim

## الخلاصة

إدارة المشاريع مهنة العصر. تعلّم المصطلحات، احصل على شهادة PMP أو CSM، تدرّب بأدوات Jira وAsana، وستفتح فرصاً عالمية برواتب ممتازة.
`,
}),

make({
  title_ar: 'تقديم العروض التقديمية للأعمال بالإنجليزية',
  title_en: 'Business Presentation in English',
  slug: 'business-presentation-english',
  excerpt_ar: 'دليل تقديم العروض التقديمية الاحترافية للأعمال بالإنجليزية: التحضير، البنية، العبارات، تصميم الشرائح، والإجابة على أسئلة الإدارة.',
  excerpt_en: 'Master professional business presentations in English.',
  category_slug: 'conversation',
  tags: ['career-english','speaking-pronunciation'],
  reading_time_minutes: 7,
  seo_title: 'تقديم العروض التقديمية للأعمال بالإنجليزية - دليل المحترف',
  seo_description: 'دليل عملي لتقديم العروض التقديمية للأعمال بالإنجليزية: تحضير، بنية، عبارات قوية، تصميم شرائح، إجابة أسئلة.',
  seo_keywords: ['عرض تقديمي للأعمال','business presentation','تقديم عرض إنجليزي','presentation phrases'],
  published_at: D('06-03'),
  content_ar: `# تقديم العروض التقديمية للأعمال بالإنجليزية

العرض التقديمي لرؤساء العمل والعملاء فرصة مصيرية. نجاحه يفتح أبواباً، فشله يغلقها.

## بنية العرض المثالي

:::rule
1. **Opening** (10%): جذب الانتباه + تقديم
2. **Body** (75%): النقاط الرئيسية + الأدلة
3. **Closing** (10%): تلخيص + Call to Action
4. **Q&A** (5%): الأسئلة
:::

## الافتتاح القوي

### الترحيب:
- "Good morning everyone, thank you for joining us."
- "I really appreciate you being here today."

### التعريف بنفسك:
- "My name is [X], and I'm the [Title] at [Company]."

### الـ Hook (الجذب):
:::example
- **سؤال صادم**: "Did you know that 80% of businesses fail because of [X]?"
- **إحصائية**: "$10 billion is lost annually due to..."
- **قصة**: "Last year, our biggest client called us with a problem..."
- **اقتباس**: "As Steve Jobs once said..."
:::

### تقديم الأجندة:
:::example
"Today, I'll cover three main topics:
First, the current market situation.
Second, our proposed strategy.
And finally, expected results and next steps."
:::

## عبارات الانتقال

:::table
| العبارة | الاستخدام |
| --- | --- |
| Let me start by… | للبداية |
| Moving on to… | للانتقال |
| This brings us to… | للانتقال |
| Now, let's look at… | للنقطة التالية |
| Building on that… | للبناء |
| In contrast… | للمقارنة |
| As you can see… | للإشارة للشريحة |
:::

## عرض البيانات

### الإحصاءات:
- "Our revenue grew by 35% this year."
- "We acquired 10,000 new customers in Q3."
- "Customer satisfaction reached 92%."

### المخططات:
- "As shown in this chart…"
- "The graph clearly indicates…"
- "If we look at the data…"
- "The numbers speak for themselves."

### المقارنات:
- "Compared to last year…"
- "While X declined, Y increased."
- "This represents a 25% improvement."

## التأكيد والإقناع

:::table
| للإقناع | للتأكيد |
| --- | --- |
| The evidence is clear… | I want to emphasize… |
| Studies have shown… | Let me reiterate… |
| Our data proves… | This is critical because… |
| There is no doubt… | I cannot stress enough… |
:::

## الإغلاق القوي

### التلخيص:
"To summarize what we've discussed:
- First, we showed…
- Second, we demonstrated…
- And finally, we proposed…"

### Call to Action:
:::example
- "I'd like your approval to move forward with…"
- "We need a decision by [date] to start implementation."
- "Our recommendation is to invest $X in…"
- "Let's schedule a follow-up meeting next week."
:::

### الإغلاق المؤثر:
- "Thank you for your time and attention."
- "I'd be happy to answer any questions."
- "Together, we can achieve [goal]."

## التعامل مع الأسئلة

### إذا فهمت السؤال:
- "Great question. The answer is…"
- "I'm glad you asked. Let me explain…"

### إذا لم تفهم:
- "Could you please rephrase that?"
- "Just to clarify, are you asking about…?"

### إذا لا تعرف الإجابة:
:::warning
**لا تخترع!** قل بصدق:
:::
- "That's an excellent point. I don't have the exact data, but I'll get back to you by tomorrow."
- "Let me check with our team and follow up."

### إذا السؤال عدائي:
- "I understand your concern. Let me address that."
- "That's a valid point. Here's how we mitigate that risk…"

## تصميم الشرائح

:::tip
**قواعد الذهب:**
- **6×6**: 6 نقاط، 6 كلمات لكل نقطة
- **خط كبير**: 24pt على الأقل
- **صور > نص**
- **ألوان متناسقة** (2-3 ألوان)
- **شرائح بسيطة** (لا تعقّد)
:::

:::warning
**أكبر خطأ**: شرائح مليئة بالنصوص يقرؤها المقدّم!
:::

## أنواع العروض التجارية

### 1. Sales Pitch
هدف: إقناع العميل بالشراء.
بنية: المشكلة → الحل → الفوائد → الأسعار → الخطوة التالية.

### 2. Investor Pitch
هدف: جذب التمويل.
بنية: المشكلة → الحل → السوق → النموذج → الفريق → المالية → المطلوب.

### 3. Internal Update
هدف: تحديث الإدارة.
بنية: الوضع الحالي → التقدم → التحديات → الخطة → المطلوب.

### 4. Strategy Presentation
هدف: عرض استراتيجية جديدة.
بنية: تحليل الوضع → الفرصة → الاستراتيجية → التنفيذ → النتائج المتوقعة.

## نصائح للأداء

:::tip
- **اتصل بالعين** مع الجمهور (5 ثواني لكل شخص)
- **استخدم يديك** بحركات طبيعية
- **تحرّك** ولا تقف ثابتاً
- **تنفّس** بين الجمل
- **ابتسم!** (يخفف التوتر)
:::

## التغلب على التوتر

### قبل العرض:
- تنفّس عميقاً (4-7-8)
- تخيّل النجاح
- تدرّب 5 مرات على الأقل
- وصل قبل 30 دقيقة

### أثناء العرض:
- ابدأ ببطء
- ركّز على وجوه ودودة
- لا تخف من الصمت بين الجمل

## مفردات قوية

:::table
| بدلاً من | استخدم |
| --- | --- |
| good | excellent, exceptional |
| big | significant, substantial |
| many | numerous, a multitude of |
| show | demonstrate, illustrate |
| help | facilitate, enable |
| make | generate, produce |
:::

## أخطاء قاتلة

:::warning
- قراءة الشرائح كلمة بكلمة
- إعطاء معلومات كثيرة جداً
- تجاوز الوقت المحدد
- استخدام كلمات حشو (umm, like, you know)
- النظر للأرض/الشاشة طول الوقت
- عدم التحضير للأسئلة
- الإنهاء بـ "OK that's it"
:::

## الخلاصة

العرض التقديمي للأعمال = تحضير + بنية + لغة قوية + ثقة. اتبع هذا الدليل، تدرّب جيداً، وستترك انطباعاً مهنياً يفتح لك أبواباً جديدة.
`,
}),

make({
  title_ar: 'الإنجليزية في فعاليات Networking - بناء شبكة مهنية',
  title_en: 'Networking English at Events - Building Professional Network',
  slug: 'networking-english-events',
  excerpt_ar: 'دليل التواصل المهني (Networking) بالإنجليزية في المؤتمرات والفعاليات: العبارات، Small Talk، تبادل البطاقات، والمتابعة.',
  excerpt_en: 'Master networking English at professional events.',
  category_slug: 'conversation',
  tags: ['career-english','speaking-pronunciation'],
  reading_time_minutes: 7,
  seo_title: 'الإنجليزية في فعاليات Networking - بناء علاقات مهنية',
  seo_description: 'دليل عملي للتواصل المهني بالإنجليزية في المؤتمرات: عبارات، Small Talk، تبادل بطاقات، LinkedIn، ومتابعة.',
  seo_keywords: ['networking بالإنجليزية','فعاليات مهنية','small talk english','بناء شبكة مهنية','مؤتمرات إنجليزية'],
  published_at: D('06-04'),
  content_ar: `# الإنجليزية في فعاليات Networking

Networking ليس "جمع بطاقات"، بل **بناء علاقات حقيقية**. كلماتك الأولى تحدد مسار العلاقة.

## التحضير قبل الفعالية

:::tip
- **ابحث عن المتحدثين والحضور** على LinkedIn
- **جهّز elevator pitch** عن نفسك (30 ثانية)
- **حدد 3-5 أشخاص** تريد لقاءهم
- **احمل بطاقات عمل** كافية
- **حضّر 3 أسئلة** ذكية لطرحها
:::

## بدء المحادثة (Opening)

### عام:
- "Hi, I'm [Name]. Mind if I join you?"
- "I don't think we've met. I'm [Name]."
- "Hello! Are you enjoying the conference so far?"

### محدد:
- "I really enjoyed your talk earlier. Can I ask you a question?"
- "I'm interested in [topic]. Are you in that area?"
- "What brings you to this event?"

## الـ Elevator Pitch (30 ثانية)

:::example
**القالب:**
"Hi, I'm [Name], [Title] at [Company].
We help [target audience] [solve problem] by [solution].
For example, [brief story or stat].
What about you?"

**مثال حقيقي:**
"Hi, I'm Ahmed, Marketing Manager at TechCo.
We help SaaS startups grow their organic traffic by 200% in 6 months through SEO content.
Last quarter, we helped a startup reach #1 on Google for their main keyword.
What about you? What do you do?"
:::

## Small Talk الفعّال

### مواضيع آمنة:
:::table
| موضوع | مثال |
| --- | --- |
| الفعالية | "What sessions did you enjoy?" |
| الشركة | "What does your company do?" |
| الدور | "How long have you been in this field?" |
| السفر | "Did you travel far to get here?" |
| الطعام | "Have you tried the food here?" |
:::

### مواضيع لتجنبها:
:::warning
- السياسة
- الدين
- الراتب
- المرض
- المنافسين
:::

## أسئلة قوية للتعرف

:::example
- "What's the most exciting project you're working on?"
- "What trends are you seeing in your industry?"
- "What brought you to [field]?"
- "What's your biggest challenge right now?"
- "Who would you recommend I talk to here?"
:::

## الاستماع النشط

:::rule
70% استماع، 30% تكلّم.
الناس تحب من يستمع لهم.
:::

عبارات إظهار الاهتمام:
- "That's fascinating, tell me more."
- "How did you get into that?"
- "What was that like?"
- "Really? I hadn't heard about that."

## تبادل بطاقات العمل

### للعرض:
- "Here's my card."
- "Let me give you my contact info."
- "May I have your card?"

### للمتابعة:
- "I'd love to continue this conversation. Can we exchange cards?"
- "Do you mind if I add you on LinkedIn?"

## إيجاد الفرص للتعاون

- "It sounds like there might be some synergy between us."
- "I think we could explore a partnership."
- "Would you be open to a follow-up call next week?"
- "I'd love to introduce you to someone you should meet."

## إنهاء المحادثة بأدب

:::tip
لا تتمسك بشخص لساعات. **15-20 دقيقة كحد أقصى**.
:::

### عبارات الخروج:
:::example
- "It was great meeting you. I should mingle a bit more."
- "I don't want to monopolize your time."
- "Let's stay in touch. I'll send you a LinkedIn request."
- "I see someone I need to say hi to. Lovely chatting!"
- "Let me grab a drink, but let's catch up after."
:::

## بعد الفعالية (Follow-up)

### خلال 24-48 ساعة:

#### LinkedIn Request:
:::example
"Hi [Name],
It was great meeting you at [Event] yesterday. I really enjoyed our chat about [topic]. Let's stay connected.
Best,
[Your Name]"
:::

#### Email المتابعة:
:::example
**Subject**: Great meeting you at [Event]

Hi [Name],

It was a pleasure meeting you at [Event] last [day]. I enjoyed our discussion about [specific topic].

As promised, I've attached [resource] you might find useful.

I'd love to schedule a 30-minute call next week to explore [opportunity]. Are you available [date/time]?

Best regards,
[Your Name]
:::

## مواقف شائعة

### الانضمام لمجموعة:
"Hi everyone, mind if I join? I'm [Name]."

### الشخص يبدو منشغلاً:
"I see you're busy. I won't keep you. Just wanted to introduce myself briefly."

### لا تتذكر اسم شخص قابلته:
"Forgive me, I've met so many people today. Could you remind me of your name?"

### اللقاء بشخص مشهور:
:::warning
لا تكن متلهفاً!
:::
"I really admire your work on [specific project]. Could I ask one quick question?"

## في المؤتمرات الافتراضية (Virtual)

:::tip
- **استخدم الكاميرا**
- **تواصل بـ chat** خلال الجلسات
- **انضم لـ networking rooms**
- **تابع على LinkedIn فوراً**
- **أرسل DMs مهذبة**
:::

## مهارات Networking المتقدمة

### Givers Gain:
:::rule
بدلاً من "ماذا أحصل عليه؟"، اسأل "كيف أساعد؟"
الناس تتذكر من يساعدهم.
:::

أمثلة العطاء:
- شارك مقالاً مفيداً
- اعرف بشخصين يمكنهم العمل معاً
- عرض نصيحة في مجال خبرتك
- ادعم منشوراً على LinkedIn

## أخطاء قاتلة

:::warning
- البيع المباشر في أول لقاء
- التحدث عن نفسك فقط
- مقاطعة الآخرين
- النظر للهاتف باستمرار
- جمع بطاقات بدون متابعة
- إرسال LinkedIn requests بدون رسالة
- الكذب عن منصبك أو شركتك
:::

## نصائح ذهبية

:::tip
1. **العلاقات > المعاملات**
2. **استمع لتفهم، لا لترد**
3. **اطرح أسئلة عن الشخص**
4. **تذكر التفاصيل** (اكتبها بعد المحادثة)
5. **تابع خلال 48 ساعة** أو الفرصة تموت
6. **حافظ على العلاقة** بنشاطات دورية (لا تتواصل فقط عند الحاجة)
:::

## كتب مفيدة

- **"Never Eat Alone"** — Keith Ferrazzi
- **"How to Win Friends and Influence People"** — Dale Carnegie
- **"Give and Take"** — Adam Grant

## الخلاصة

Networking مهارة تُكتسب. حضّر جيداً، كن فضولياً، اعطِ قبل أن تأخذ، وتابع باستمرار. العلاقات اليوم = فرص الغد.
`,
}),

make({
  title_ar: 'الـ Small Talk للأعمال بالإنجليزية - فن المحادثة الخفيفة',
  title_en: 'Business Small Talk in English - The Art of Casual Conversation',
  slug: 'business-small-talk-english',
  excerpt_ar: 'تعلّم فن الـ Small Talk للأعمال بالإنجليزية: مواضيع آمنة، عبارات جاهزة، الانتقال للموضوع الجاد، وتجنب المواقف المحرجة.',
  excerpt_en: 'Master business small talk for professional success.',
  category_slug: 'conversation',
  tags: ['career-english','speaking-pronunciation'],
  reading_time_minutes: 6,
  seo_title: 'الـ Small Talk للأعمال بالإنجليزية - 50 موضوع جاهز',
  seo_description: 'دليل الـ Small Talk للأعمال بالإنجليزية: مواضيع آمنة، عبارات جاهزة، انتقال للموضوع الجاد، تجنب المحرج.',
  seo_keywords: ['small talk بالإنجليزية','business small talk','محادثات خفيفة','عبارات لطيفة'],
  published_at: D('06-05'),
  content_ar: `# الـ Small Talk للأعمال بالإنجليزية

الـ Small Talk ليس "كلام فاضي"، بل **جسر** يبني الثقة قبل الجد. إتقانه = نجاح في كل لقاء.

## لماذا Small Talk مهم؟

:::rule
- يكسر الجليد
- يبني الراحة
- يكشف نقاط مشتركة
- يخفف التوتر قبل اجتماع جاد
- يميّزك كشخص متحضّر
:::

## مواضيع آمنة (Safe Topics)

### 1. الطقس
- "Beautiful day, isn't it?"
- "Can you believe this rain?"
- "It's been so cold lately."

### 2. السفر
- "How was your flight?"
- "Did you have any trouble finding the place?"
- "Any travel plans for the holidays?"

### 3. الفعالية/المكان
- "Have you been here before?"
- "Great venue, isn't it?"
- "What did you think of the keynote?"

### 4. الأخبار العامة
- "Did you hear about [non-controversial news]?"
- "How about that game last night?"
- "Have you seen the new [movie/show]?"

### 5. العمل (سطحي)
- "How long have you been with [Company]?"
- "What does your role involve?"
- "Busy week?"

### 6. الهوايات
- "Any plans for the weekend?"
- "Do you follow [popular sport]?"
- "Have any vacation plans?"

## مواضيع للتجنب

:::warning
**الـ FORBID Topics:**
- **F**inances (المال/الراتب)
- **O**pinions السياسية
- **R**eligion
- **B**oss/زملاء بشكل سلبي
- **I**llnesses
- **D**eath / مواضيع كئيبة
:::

## بدء المحادثة

### في المصعد:
- "Going up?"
- "Quite a busy day, huh?"
- "Did you have a good morning?"

### في الكافيتيريا:
- "The coffee here is great, isn't it?"
- "Have you tried the [food]?"
- "Mind if I join you?"

### في الصفوف:
- "Long line today!"
- "Have you been waiting long?"

### في المصعد:
- "Hot one today!"
- "Almost Friday!"

### في اجتماع:
- "Did everyone find the place okay?"
- "Anyone need a refill on coffee?"

## عبارات الانتقال

### من Small Talk إلى الجاد:
:::example
- "Anyway, let's get down to business."
- "Speaking of which, I wanted to discuss…"
- "Before we start, did you have any questions?"
- "Shall we get started?"
:::

## أسئلة المتابعة (لإطالة المحادثة)

عند سماع أي معلومة، اسأل:
- "Oh really? How so?"
- "Tell me more about that."
- "What was that like?"
- "How did you get into that?"
- "And then what happened?"

## التعامل مع المواقف المحرجة

### الصمت الطويل:
:::tip
لا بأس بصمت قصير! إذا طال:
- "So, anyway…"
- "By the way, did you hear about…?"
- "I've been meaning to ask you about…"
:::

### نسيان الاسم:
- "I'm so sorry, your name escaped me."
- "Forgive me, I've met so many people today."

### عدم سماع جيد:
- "I'm sorry, could you repeat that?"
- "Pardon? I didn't catch that."

### عدم فهم:
- "I'm not sure I follow."
- "Could you elaborate?"

## Small Talk حسب الموقف

### في المؤتمر:
- "What sessions are you most excited about?"
- "Have you attended this conference before?"
- "What's the most interesting talk you've heard?"

### في رحلة عمل:
- "Where are you in from?"
- "How long are you in town for?"
- "Any restaurant recommendations?"

### في عشاء عمل:
- "Have you tried this restaurant before?"
- "What do you usually order?"
- "Is everything okay with your meal?"

### في عرض تقديمي:
قبل البدء:
- "Glad you could make it today."
- "Did everyone get their materials?"
- "Coffee, water, anything?"

## عبارات للموافقة

:::table
| موافقة قوية | موافقة عادية |
| --- | --- |
| Absolutely! | Yeah, definitely. |
| Couldn't agree more. | I see your point. |
| You're absolutely right. | That makes sense. |
| Spot on! | True. |
| Exactly! | Right. |
:::

## عبارات للاهتمام

- "Wow, really?"
- "That's amazing!"
- "I had no idea!"
- "Fascinating!"
- "Tell me more!"
- "How interesting!"

## الخروج من المحادثة بأدب

:::example
- "It was lovely chatting with you."
- "I should let you mingle."
- "I don't want to keep you."
- "I see [person], I need to say hi."
- "Lovely meeting you. Let's stay in touch."
- "I should grab a refill. Catch up later?"
:::

## نصائح للنجاح

:::tip
1. **ابتسم** — يفتح كل الأبواب
2. **استخدم اسم الشخص** — يحب الناس سماع اسمهم
3. **اطرح أسئلة مفتوحة** — تطيل المحادثة
4. **اسمع لتفهم** — لا لترد
5. **شارك قصصاً قصيرة** — تجعلك إنسانياً
6. **لا تكن "رجل المعلومات"** — لا تتباهى
:::

## الـ Small Talk في الثقافات المختلفة

:::table
| الثقافة | السلوك |
| --- | --- |
| أمريكية | ودودة، شخصية، مباشرة |
| بريطانية | الطقس + الفكاهة الذاتية |
| ألمانية | جدية، تتجنب الكثير |
| يابانية | مهذبة جداً، رسمية |
| عربية | عائلة، سفر، طعام |
| لاتينية | عاطفية، حارة |
:::

## أخطاء شائعة

:::warning
- التحدث عن نفسك فقط
- مقاطعة المتحدث
- النظر حولك بحثاً عن "أهم شخص"
- النظر للهاتف
- إعطاء إجابات قصيرة (Yes/No فقط)
- مواضيع جدلية في أول لقاء
:::

## تمرين عملي

تدرّب على بدء محادثة مع 3 غرباء يومياً:
- باريستا
- موظف الاستقبال
- شخص في الأسانسير

ستلاحظ تحسناً جذرياً في 30 يوماً.

## الخلاصة

Small Talk مهارة اجتماعية لا غنى عنها في عالم الأعمال. تدرّب على المواضيع الآمنة، استخدم العبارات الجاهزة، وكن فضولياً عن الآخرين. ستجد أبواباً تُفتح لم تتخيلها.
`,
}),

make({
  title_ar: 'مفردات سلسلة التوريد بالإنجليزية - دليل اللوجستيات',
  title_en: 'Supply Chain English Vocabulary - Logistics Guide',
  slug: 'supply-chain-english-vocabulary',
  excerpt_ar: 'دليل شامل لمصطلحات سلسلة التوريد واللوجستيات بالإنجليزية: الإنتاج، التخزين، الشحن، الجمارك، وإدارة المخزون.',
  excerpt_en: 'Comprehensive supply chain English vocabulary.',
  category_slug: 'vocabulary',
  tags: ['career-english','vocabulary-building'],
  reading_time_minutes: 7,
  seo_title: 'مفردات سلسلة التوريد بالإنجليزية - مصطلحات لوجستيات',
  seo_description: 'دليل لمصطلحات سلسلة التوريد واللوجستيات بالإنجليزية: إنتاج، تخزين، شحن، جمارك، مخزون، Incoterms.',
  seo_keywords: ['سلسلة التوريد بالإنجليزية','supply chain terms','مصطلحات لوجستيات','logistics english','incoterms'],
  published_at: D('06-06'),
  content_ar: `# مفردات سلسلة التوريد بالإنجليزية

سلسلة التوريد هي شريان الاقتصاد العالمي. مصطلحاتها الإنجليزية ضرورية لكل مهني في هذا المجال.

## مفاهيم أساسية

:::table
| Term | Meaning |
| --- | --- |
| Supply chain | سلسلة التوريد |
| Logistics | لوجستيات |
| Procurement | المشتريات |
| Sourcing | التموين |
| Vendor / Supplier | مورّد |
| Manufacturer | مصنّع |
| Distributor | موزّع |
| Wholesaler | تاجر جملة |
| Retailer | تاجر تجزئة |
| End customer | العميل النهائي |
| Lead time | زمن الانتظار |
| Throughput | الإنتاجية |
:::

## الإنتاج (Production)

:::table
| Term | Meaning |
| --- | --- |
| Manufacturing | تصنيع |
| Production line | خط إنتاج |
| Assembly | تجميع |
| Raw materials | مواد خام |
| Finished goods | بضاعة تامة الصنع |
| Work-in-progress (WIP) | تحت التشغيل |
| Quality control (QC) | ضبط الجودة |
| Quality assurance (QA) | ضمان الجودة |
| Defect rate | معدل العيوب |
| Yield | الإنتاج |
| Capacity | الطاقة الإنتاجية |
| Bottleneck | عنق الزجاجة |
:::

## المخزون (Inventory)

:::table
| Term | Meaning |
| --- | --- |
| Inventory | مخزون |
| Stock | بضاعة |
| Stockout | نفاذ المخزون |
| Overstock | فائض مخزون |
| Safety stock | مخزون أمان |
| Reorder point | نقطة إعادة الطلب |
| EOQ (Economic Order Quantity) | الكمية الاقتصادية للطلب |
| FIFO (First In, First Out) | الوارد أولاً يصرف أولاً |
| LIFO (Last In, First Out) | الوارد أخيراً يصرف أولاً |
| Inventory turnover | معدل دوران المخزون |
| Cycle counting | جرد دوري |
| ABC analysis | تحليل ABC |
:::

## التخزين (Warehousing)

:::table
| Term | Meaning |
| --- | --- |
| Warehouse | مستودع |
| Storage | تخزين |
| Pallet | منصة نقالة |
| Forklift | رافعة شوكية |
| Picking | الانتقاء |
| Packing | التعبئة |
| Sorting | الفرز |
| Cross-docking | عبور المستودع |
| Distribution center (DC) | مركز توزيع |
| Fulfillment center | مركز إنجاز |
| WMS (Warehouse Management System) | نظام إدارة المستودع |
:::

## الشحن (Shipping)

:::table
| Term | Meaning |
| --- | --- |
| Shipping | شحن |
| Freight | شحن (بضائع) |
| Cargo | حمولة |
| Carrier | شركة شحن |
| Ocean freight | شحن بحري |
| Air freight | شحن جوي |
| Land freight | شحن بري |
| LTL (Less Than Truckload) | أقل من حمولة شاحنة |
| FTL (Full Truckload) | حمولة شاحنة كاملة |
| Container | حاوية |
| Bill of Lading (BOL) | بوليصة شحن |
| Delivery | تسليم |
| Last-mile delivery | التوصيل النهائي |
| Express | سريع |
| Standard | عادي |
:::

## Incoterms (شروط التجارة الدولية)

:::table
| Term | Meaning |
| --- | --- |
| EXW (Ex Works) | تسليم المصنع |
| FOB (Free On Board) | تسليم على ظهر السفينة |
| CIF (Cost, Insurance, Freight) | شامل التكلفة والتأمين والشحن |
| CFR (Cost and Freight) | شامل التكلفة والشحن |
| DAP (Delivered At Place) | تسليم في المكان |
| DDP (Delivered Duty Paid) | تسليم مع دفع الجمارك |
| FCA (Free Carrier) | تسليم للناقل |
| CPT (Carriage Paid To) | الشحن مدفوع إلى |
:::

## الجمارك (Customs)

:::table
| Term | Meaning |
| --- | --- |
| Customs | جمارك |
| Duty | رسوم جمركية |
| Tariff | تعرفة جمركية |
| Import | استيراد |
| Export | تصدير |
| Customs broker | مخلّص جمركي |
| Commercial invoice | فاتورة تجارية |
| Packing list | قائمة التعبئة |
| Certificate of origin | شهادة منشأ |
| Harmonized System (HS) Code | رمز النظام المنسق |
| Free Trade Zone (FTZ) | منطقة تجارة حرة |
| Bonded warehouse | مستودع جمركي |
:::

## المشتريات (Procurement)

:::table
| Term | Meaning |
| --- | --- |
| Purchase order (PO) | أمر شراء |
| Request for quotation (RFQ) | طلب عرض سعر |
| Request for proposal (RFP) | طلب عرض |
| Tender | مناقصة |
| Bid | عطاء |
| Contract | عقد |
| Negotiation | تفاوض |
| Vendor management | إدارة الموردين |
| Strategic sourcing | تموين استراتيجي |
| Spend analysis | تحليل الإنفاق |
:::

## مفاهيم متقدمة

:::table
| Concept | Meaning |
| --- | --- |
| Just-in-Time (JIT) | في الوقت المناسب |
| Lean manufacturing | تصنيع رشيق |
| Six Sigma | ستة سيغما |
| Kanban | كانبان |
| Total Quality Management (TQM) | إدارة الجودة الشاملة |
| ERP (Enterprise Resource Planning) | تخطيط موارد المؤسسة |
| MRP (Material Requirements Planning) | تخطيط احتياجات المواد |
| S&OP (Sales and Operations Planning) | تخطيط المبيعات والعمليات |
| Demand forecasting | التنبؤ بالطلب |
| Reverse logistics | لوجستيات عكسية |
:::

## مقاييس الأداء

:::table
| KPI | Meaning |
| --- | --- |
| OTD (On-Time Delivery) | التسليم في الموعد |
| OTIF (On-Time In-Full) | في الموعد وكامل |
| Fill rate | معدل تلبية الطلب |
| Order accuracy | دقة الطلب |
| Cash-to-cash cycle | دورة النقد إلى النقد |
| Days of Inventory (DOI) | أيام المخزون |
| Cost per unit | التكلفة لكل وحدة |
| Inventory carrying cost | تكلفة الاحتفاظ بالمخزون |
:::

## التحديات الشائعة

:::table
| Challenge | Meaning |
| --- | --- |
| Disruption | اضطراب |
| Shortage | نقص |
| Surplus | فائض |
| Bottleneck | عنق الزجاجة |
| Stockout | نفاذ |
| Bullwhip effect | تأثير السوط |
| Supply shock | صدمة العرض |
:::

## التقنيات الحديثة

:::table
| Tech | Meaning |
| --- | --- |
| IoT (Internet of Things) | إنترنت الأشياء |
| Blockchain | بلوكتشين |
| AI / ML | ذكاء اصطناعي / تعلم آلة |
| RFID | تحديد الترددات الراديوية |
| GPS tracking | تتبع GPS |
| Drone delivery | توصيل بالطائرات المسيّرة |
| Autonomous vehicles | مركبات ذاتية القيادة |
:::

## شهادات مهنية

:::table
| Cert | Body |
| --- | --- |
| CSCP (Certified Supply Chain Professional) | APICS |
| CPSM (Certified Professional in Supply Management) | ISM |
| SCOR (Supply Chain Operations Reference) | APICS |
| Six Sigma Belts | Various |
| CILT | Chartered Institute of Logistics |
:::

## شركات لوجستية شهيرة

- **DHL, FedEx, UPS** (الشحن العالمي)
- **Maersk, MSC** (الشحن البحري)
- **Amazon Logistics** (التوصيل النهائي)
- **C.H. Robinson, Kuehne+Nagel** (وسطاء)

## عبارات شائعة

- "The shipment is in transit."
- "We're experiencing a stockout on item XYZ."
- "Our lead time is 4-6 weeks."
- "This is a JIT inventory model."
- "We need to optimize our supply chain."

## الخلاصة

سلسلة التوريد عمود الاقتصاد. تعلّم المصطلحات، احصل على شهادة CSCP، تابع تطورات Industry 4.0، وستفتح فرصاً عالمية بأجور ممتازة.
`,
}),

make({
  title_ar: 'كتابة التقارير المهنية بالإنجليزية - دليل المدير',
  title_en: 'Writing Business Reports in English - Manager Guide',
  slug: 'business-report-writing-english',
  excerpt_ar: 'دليل شامل لكتابة التقارير المهنية بالإنجليزية: البنية، الأقسام، اللغة، الجداول، التوصيات، وعرض البيانات بفعالية.',
  excerpt_en: 'Master writing professional business reports in English.',
  category_slug: 'writing',
  tags: ['career-english','professional-writing'],
  reading_time_minutes: 7,
  seo_title: 'كتابة التقارير المهنية بالإنجليزية - قالب جاهز',
  seo_description: 'دليل عملي لكتابة التقارير المهنية بالإنجليزية: بنية، أقسام، عبارات، عرض بيانات، توصيات.',
  seo_keywords: ['كتابة تقارير بالإنجليزية','business reports','تقرير مهني','report writing english'],
  published_at: D('06-07'),
  content_ar: `# كتابة التقارير المهنية بالإنجليزية

التقرير الجيد يسرّع القرارات. التقرير السيء يضيع وقت الجميع. هذا الدليل يعلّمك كيف تكتب تقريراً يُقرأ ويُستخدم.

## أنواع التقارير

:::table
| النوع | الاستخدام |
| --- | --- |
| Progress report | تقرير تقدم |
| Status report | تقرير حالة |
| Sales report | تقرير مبيعات |
| Financial report | تقرير مالي |
| Market analysis | تحليل سوق |
| Feasibility study | دراسة جدوى |
| Incident report | تقرير حادثة |
| Performance review | تقييم أداء |
| Annual report | تقرير سنوي |
| Audit report | تقرير تدقيق |
:::

## بنية التقرير القياسية

\`\`\`
1. Title Page
2. Executive Summary
3. Table of Contents
4. Introduction
5. Methodology (إذا لزم)
6. Findings / Analysis
7. Conclusions
8. Recommendations
9. Appendices
10. References (إذا لزم)
\`\`\`

## كل قسم بالتفصيل

### Title Page
:::example
- **Report Title**: Q3 2026 Sales Performance Report
- **Prepared by**: Ahmed Hassan, Sales Manager
- **Submitted to**: Mr. John Smith, CEO
- **Date**: October 15, 2026
:::

### Executive Summary
**الأهم!** كثير من المدراء يقرؤون هذا فقط.

:::rule
- 1-2 صفحة كحد أقصى
- يلخص: الموضوع، النتائج الرئيسية، التوصيات
- يُكتب **آخراً** بعد إنهاء التقرير
:::

:::example
"This report analyzes Q3 sales performance, which fell 8% short of target. Key findings include: weakened demand in Region A, strong growth in Region B (+22%), and product line C exceeding expectations. We recommend reallocating resources from Region A to Region B and expanding the C product line in Q4."
:::

### Introduction
- خلفية الموضوع
- الهدف من التقرير
- النطاق
- المصادر

### Methodology
كيف جمعت البيانات؟
- استبيانات
- مقابلات
- بيانات داخلية
- بحث ثانوي

### Findings / Analysis
**جسم التقرير**. اعرض الحقائق:

:::tip
- استخدم **رؤوس فرعية واضحة**
- استخدم **جداول ورسوم بيانية**
- اعرض **البيانات** + **التحليل**
- **لا توصيات هنا** (ضعها في القسم التالي)
:::

### Conclusions
ما الذي تستنتجه من البيانات؟
:::example
- "Sales declined due to three main factors: A, B, C."
- "Customer satisfaction is highly correlated with response time."
:::

### Recommendations
ماذا يجب فعله؟ كن **محدداً**:
:::example
- "Hire 3 additional sales reps for Region B by November 15."
- "Increase marketing budget for Product C by 20%."
- "Implement a new CRM system within Q4."
:::

### Appendices
- جداول مفصلة
- نسخ الاستبيانات
- بيانات إضافية

## اللغة المهنية

### عبارات افتتاحية:
- "This report examines…"
- "The purpose of this report is to…"
- "Following our discussion on [date]…"

### للتقديم:
- "It is worth noting that…"
- "Of particular interest is…"
- "An important consideration is…"

### للتحليل:
- "The data indicate that…"
- "Analysis shows…"
- "It is evident from the figures that…"
- "There appears to be a strong correlation between…"

### للنتائج:
- "It can be concluded that…"
- "These findings suggest…"
- "The results clearly demonstrate…"

### للتوصيات:
- "It is recommended that…"
- "We propose that…"
- "It would be advisable to…"
- "The optimal course of action would be…"

## عرض البيانات

### الجداول:
:::example
| Region | Q3 Sales | YoY Change |
| --- | --- | --- |
| North | $1.2M | +15% |
| South | $850K | -8% |
| East | $1.5M | +22% |
| West | $920K | +5% |
:::

### الرسوم البيانية:
- **Bar chart**: للمقارنات
- **Line chart**: للاتجاهات الزمنية
- **Pie chart**: للنسب من الكل
- **Scatter plot**: للعلاقات

### الإشارة للرسوم:
- "As shown in Table 1…"
- "Figure 2 illustrates…"
- "The graph below indicates…"

## التنسيق المهني

:::tip
- **خط**: Calibri / Arial 11pt للنص، 14pt للعناوين
- **مسافات**: 1.15 أو 1.5
- **هوامش**: 1 inch
- **ترقيم الصفحات**: في الأسفل
- **رؤوس فصول واضحة**
- **استخدم Bullet points** للنقاط
- **استخدم Bold** للتأكيد فقط
:::

## أسلوب الكتابة

### كن:
- ✅ مختصراً
- ✅ محدداً (أرقام بدلاً من "كثير")
- ✅ موضوعياً
- ✅ منظماً

### تجنب:
- ❌ Personal opinions ("I think…")
- ❌ Slang
- ❌ Long paragraphs
- ❌ Passive voice المفرط
- ❌ Jargon الزائد

## أخطاء قاتلة

:::warning
1. **Executive Summary غير واضح**
2. **بيانات بدون تحليل**
3. **توصيات غامضة**
4. **عدم إعادة قراءة قبل الإرسال**
5. **رسوم بيانية بدون عناوين**
6. **خلط الحقائق بالآراء**
7. **التقرير طويل جداً**
:::

## نصائح ذهبية

:::tip
1. **اعرف جمهورك**: ماذا يحتاجون؟
2. **ابدأ بالنتيجة**: لا تجعلهم يبحثون
3. **استخدم visuals**: 1 رسم = 1000 كلمة
4. **اكتب الـ Executive Summary أخيراً**
5. **اطلب مراجعة من زميل**
6. **احفظ نسخاً متعددة** (.docx + PDF)
:::

## قالب Email لإرسال تقرير

:::example
**Subject**: Q3 Sales Report — For Your Review

Dear Mr. Smith,

Please find attached the Q3 2026 Sales Performance Report.

**Key Highlights:**
- Total revenue: $4.5M (8% below target)
- Strong growth in Region B (+22%)
- Recommendations included for Q4 strategy

I'm happy to discuss the findings at your convenience. Please let me know if you'd like to schedule a meeting.

Best regards,
Ahmed Hassan
Sales Manager
:::

## أدوات مفيدة

:::table
| الأداة | الاستخدام |
| --- | --- |
| Microsoft Word | الكتابة |
| Google Docs | تعاوني |
| Excel / Google Sheets | البيانات والرسوم |
| Canva / Visme | تقارير بصرية |
| Grammarly | تصحيح اللغة |
| Hemingway Editor | تبسيط الجمل |
:::

## الخلاصة

التقرير المهني = بنية واضحة + لغة دقيقة + بيانات منظمة + توصيات عملية. اتبع القالب، استخدم visuals، راجع قبل الإرسال، وستصبح المرجع الذي يعتمد عليه فريقك.
`,
}),

make({
  title_ar: 'الإنجليزية لرواد الأعمال - دليل صياغة الفكرة وإطلاقها',
  title_en: 'English for Entrepreneurs - From Idea to Launch',
  slug: 'entrepreneurship-english-guide',
  excerpt_ar: 'دليل عملي لرواد الأعمال العرب: لغة عرض الأفكار، التحدث للمستثمرين، بناء فريق دولي، والتسويق العالمي بالإنجليزية.',
  excerpt_en: 'Comprehensive English guide for entrepreneurs.',
  category_slug: 'tips',
  tags: ['career-english'],
  reading_time_minutes: 7,
  seo_title: 'الإنجليزية لرواد الأعمال - من الفكرة إلى الإطلاق',
  seo_description: 'دليل شامل لرواد الأعمال العرب: لغة المستثمرين، Pitch، بناء فريق دولي، التسويق العالمي، Cold emails.',
  seo_keywords: ['ريادة الأعمال بالإنجليزية','english entrepreneurs','رائد أعمال','startup founder'],
  published_at: D('06-08'),
  content_ar: `# الإنجليزية لرواد الأعمال

كرائد أعمال عربي، الإنجليزية ليست خياراً — هي بوابتك للسوق العالمي والمستثمرين الدوليين.

## لماذا الإنجليزية حاسمة لرائد الأعمال؟

:::rule
- **المستثمرون الدوليون** (VCs) لا يستثمرون فيمن لا يتحدث الإنجليزية
- **الأسواق الكبرى** (USA, EU) تتطلب الإنجليزية
- **الموارد** (دورات، كتب، مرجعيات) أفضلها بالإنجليزية
- **الفريق الدولي** يحتاج لغة مشتركة
:::

## صياغة فكرة المشروع (One-liner)

### القالب:
:::example
"[Company] helps [target audience] [benefit] by [solution]."
:::

### أمثلة:
- "Airbnb helps travelers find unique places to stay by connecting them with local hosts."
- "Stripe helps internet businesses accept payments by providing developer-friendly APIs."
- "Calendly helps professionals schedule meetings by eliminating back-and-forth emails."

## Pitch لمستثمر (60 ثانية)

:::example
"Hi, I'm [Name], founder of [Company].

We're solving [problem] for [target audience].

Currently, [current solution] is [pain point]. Our solution [unique approach].

We've already [traction: users, revenue, partnerships].

The market is worth [TAM]. We're raising [amount] at [valuation] to [use of funds].

Want to learn more?"
:::

## مكونات Pitch Deck

### 1. Cover Slide
- اسم الشركة + الشعار
- One-liner

### 2. Problem
- ما المشكلة؟
- لمن؟
- لماذا مهمة الآن؟

### 3. Solution
- منتجك
- كيف يحلها؟
- ما الفرق؟

### 4. Market
- TAM (Total Addressable Market)
- SAM (Serviceable Addressable Market)
- SOM (Serviceable Obtainable Market)

### 5. Product
- لقطات شاشة
- demo فيديو

### 6. Traction
- مستخدمون
- إيرادات
- نمو
- شراكات

### 7. Business Model
- كيف تكسب المال؟
- B2B / B2C / Marketplace?

### 8. Competition
- جدول مقارنة
- ما يميزك

### 9. Team
- المؤسسون + الخبرات
- المستشارون

### 10. Financials
- توقعات 3-5 سنوات
- الـ unit economics

### 11. Ask
- المبلغ المطلوب
- استخدامات المال
- المدة الزمنية للوصول للنقطة التالية

## التحدث للمستثمرين

### عبارات قوية:
:::example
- "We're building the [Uber] of [industry]."
- "We have product-market fit."
- "We're growing 25% month-over-month."
- "Our LTV/CAC is 5:1."
- "We're cash-flow positive."
:::

### كلمات يحبها المستثمرون:
- **Scalable**
- **Defensible**
- **Recurring revenue**
- **Network effects**
- **High margins**
- **Massive market**

### كلمات يكرهونها:
- **No competition** (يعني سوق غير موجود)
- **We just need 1% of the market**
- **It's a no-brainer**
- **Our biggest risk is execution**

## بناء فريق دولي

### عرض وظيفي (Job Posting):
:::example
**Title**: Senior Full-Stack Engineer (Remote)
**Company**: [Startup name]
**Location**: Remote (Global)

About us: [2 sentences about company]

What you'll do:
- Build [feature]
- Work with [team]
- Own [responsibility]

What we're looking for:
- 5+ years experience
- Strong [skills]
- [Soft skills]

What we offer:
- Competitive salary + equity
- Flexible hours
- [Other benefits]

Apply: careers@company.com
:::

### مقابلة مرشحين:
:::example
- "Tell me about yourself."
- "Walk me through a project you're proud of."
- "How do you handle disagreements with team members?"
- "Where do you see yourself in 3 years?"
- "What questions do you have for us?"
:::

## Cold Emails للعملاء/المستثمرين

### مبادئ ذهبية:
:::tip
- **شخصي**: ابحث عن المستلم
- **قصير**: 5 أسطر كحد أقصى
- **محدد**: اطلب شيئاً واضحاً
- **له قيمة**: لماذا يجب أن يهتم؟
:::

### قالب:
:::example
**Subject**: [Specific reason] — [your name from company]

Hi [First name],

I noticed you [specific observation about them].

I'm [name], founder of [company]. We help [companies like theirs] [achieve specific outcome].

I think we could [specific value] for [their company].

Would you be open to a 15-minute call next week?

Best,
[Your name]
:::

## التسويق العالمي

### Content Marketing بالإنجليزية:
- مدونة بحد أدنى 1000 كلمة لكل مقال
- محسّنة لـ SEO
- تستهدف كلمات مفتاحية بحثية
- تنشر بشكل أسبوعي على الأقل

### Social Media:
- LinkedIn (B2B)
- Twitter (تكنولوجيا/SaaS)
- Instagram (B2C/Lifestyle)
- TikTok (Gen Z)

### Email Marketing:
- Welcome series
- Newsletter أسبوعية
- Drip campaigns

## مهارات التواصل الأساسية

### الكتابة الواضحة:
- جمل قصيرة
- كلمات بسيطة
- نقاط مرتبة
- لا jargon

### العرض المؤثر:
- ابدأ بـ Hook
- استخدم قصصاً
- أرقام مذهلة
- Call to action واضح

### التفاوض:
- اعرف BATNA
- استمع أكثر
- ضع رقمك أولاً (Anchor)

## كتب يجب قراءتها

:::table
| الكتاب | الموضوع |
| --- | --- |
| The Lean Startup | Eric Ries |
| Zero to One | Peter Thiel |
| The Hard Thing About Hard Things | Ben Horowitz |
| Founders at Work | Jessica Livingston |
| Crossing the Chasm | Geoffrey Moore |
| The Mom Test | Rob Fitzpatrick |
| Traction | Gabriel Weinberg |
:::

## بودكاست تابعها

- **How I Built This** (NPR)
- **Masters of Scale** (Reid Hoffman)
- **The Tim Ferriss Show**
- **My First Million**
- **Lenny's Podcast**
- **20VC**

## مصادر مجانية

- **Y Combinator's Startup Library**
- **First Round Review**
- **Paul Graham's Essays**
- **a16z Podcast & Blog**

## أخطاء قاتلة

:::warning
- إنجليزية ضعيفة في الـ pitch
- إيميلات بأخطاء إملائية
- عدم متابعة (90% من الفرص تموت بدون متابعة)
- البيع قبل بناء العلاقة
- التركيز على الميزات بدل الفوائد
- عدم معرفة المستثمر قبل اللقاء
:::

## نصائح ذهبية

:::tip
1. **حسّن إنجليزيتك يومياً** — اقرأ TechCrunch
2. **اكتب باللغة كل يوم** — على LinkedIn
3. **تحدث على Clubhouse / Twitter Spaces**
4. **استثمر في كورس English for Business**
5. **اطلب feedback** من ناطقين أصليين
6. **انضم لـ Y Combinator أو Techstars**
:::

## الخلاصة

ريادة الأعمال = أفكار + تنفيذ + لغة عالمية. حسّن إنجليزيتك، تعلّم لغة المستثمرين، ابنِ شبكة دولية، وستفتح أبواب الأسواق العالمية لمشروعك.
`,
}),

make({
  title_ar: 'مفردات العقارات بالإنجليزية - دليل الوسيط والمستثمر',
  title_en: 'Real Estate English Vocabulary - Agent and Investor Guide',
  slug: 'real-estate-english-vocabulary',
  excerpt_ar: 'دليل شامل لمفردات العقارات بالإنجليزية: الشراء، الإيجار، الرهن، الاستثمار العقاري، والمصطلحات الأساسية للوسطاء.',
  excerpt_en: 'Comprehensive real estate English vocabulary.',
  category_slug: 'vocabulary',
  tags: ['career-english','vocabulary-building'],
  reading_time_minutes: 7,
  seo_title: 'مفردات العقارات بالإنجليزية - دليل الوسيط والمستثمر',
  seo_description: 'دليل شامل لمفردات العقارات بالإنجليزية: الشراء، الإيجار، الرهن، الاستثمار، Closing، Escrow.',
  seo_keywords: ['مفردات العقارات','real estate english','مصطلحات عقارية','رهن عقاري','استثمار عقاري'],
  published_at: D('06-09'),
  content_ar: `# مفردات العقارات بالإنجليزية

سوق العقارات عالمي بمليارات الدولارات. سواء كنت وسيطاً أو مستثمراً، هذه المصطلحات أساسية.

## أنواع العقارات

:::table
| Term | Meaning |
| --- | --- |
| Property | عقار |
| Real estate | عقارات |
| Residential | سكني |
| Commercial | تجاري |
| Industrial | صناعي |
| Land | أرض |
| Apartment / Flat | شقة |
| Condo | شقة تمليك |
| House | منزل |
| Townhouse | منزل صف |
| Villa | فيلا |
| Mansion | قصر |
| Studio | استديو |
| Penthouse | بنتهاوس |
| Duplex | دوبلكس |
| Bungalow | منزل من طابق واحد |
:::

## الشراء (Buying)

:::table
| Term | Meaning |
| --- | --- |
| Buyer | مشتري |
| Seller | بائع |
| Purchase | شراء |
| Offer | عرض |
| Counter-offer | عرض مضاد |
| Bid | مزايدة |
| Closing | الإغلاق |
| Closing costs | تكاليف الإغلاق |
| Down payment | دفعة مقدمة |
| Earnest money | عربون |
| Escrow | حساب ضمان |
| Title | سند الملكية |
| Title deed | عقد الملكية |
| Title search | فحص الملكية |
| Title insurance | تأمين الملكية |
:::

## الإيجار (Renting)

:::table
| Term | Meaning |
| --- | --- |
| Rent | إيجار |
| Lease | عقد إيجار |
| Lessor / Landlord | مؤجر |
| Lessee / Tenant | مستأجر |
| Security deposit | عربون التأمين |
| Rental agreement | اتفاقية إيجار |
| Lease term | مدة الإيجار |
| Renewal | تجديد |
| Eviction | إخلاء |
| Sublease | تأجير من الباطن |
| Furnished | مفروش |
| Unfurnished | غير مفروش |
| Utilities | مرافق |
| HOA (Homeowners Association) | جمعية ملاك |
| HOA fees | رسوم الجمعية |
:::

## الرهن العقاري (Mortgage)

:::table
| Term | Meaning |
| --- | --- |
| Mortgage | رهن عقاري |
| Lender | مقرض |
| Borrower | مقترض |
| Principal | أصل المبلغ |
| Interest rate | سعر الفائدة |
| Fixed-rate | سعر ثابت |
| Adjustable-rate (ARM) | سعر متغيّر |
| Term | المدة (15, 30 سنة) |
| Amortization | استهلاك |
| Pre-approval | موافقة مبدئية |
| Pre-qualification | تأهيل مبدئي |
| Refinancing | إعادة تمويل |
| Foreclosure | حجز عقاري |
| Default | تعثر |
| Equity | حصة الملكية |
| LTV (Loan-to-Value) | نسبة القرض للقيمة |
:::

## التقييم (Appraisal)

:::table
| Term | Meaning |
| --- | --- |
| Appraisal | تقييم |
| Appraiser | مقيّم |
| Market value | القيمة السوقية |
| Assessed value | القيمة التقديرية |
| Comparable (Comp) | مقارنة |
| CMA (Comparative Market Analysis) | تحليل مقارن للسوق |
| Square footage | المساحة بالأقدام المربعة |
| Lot size | مساحة الأرض |
| Acre | فدان |
:::

## أوصاف العقار

:::table
| Term | Meaning |
| --- | --- |
| Bedroom | غرفة نوم |
| Bathroom | حمام |
| Half bath | نصف حمام |
| Master suite | جناح رئيسي |
| Living room | غرفة معيشة |
| Family room | غرفة عائلة |
| Dining room | غرفة طعام |
| Kitchen | مطبخ |
| Garage | كراج |
| Basement | بدروم |
| Attic | علّية |
| Garden / Yard | حديقة |
| Backyard | حديقة خلفية |
| Patio | فناء |
| Balcony | شرفة |
| Driveway | ممر سيارات |
:::

## مهنيون في القطاع

:::table
| Profession | Meaning |
| --- | --- |
| Real estate agent | وكيل عقاري |
| Real estate broker | وسيط عقاري |
| Realtor | عضو NAR |
| Property manager | مدير ممتلكات |
| Mortgage broker | وسيط رهن |
| Appraiser | مقيّم |
| Inspector | مفتش |
| Notary | كاتب عدل |
| Real estate attorney | محامي عقاري |
| Developer | مطوّر |
| Contractor | مقاول |
:::

## الاستثمار العقاري

:::table
| Term | Meaning |
| --- | --- |
| Investment property | عقار استثماري |
| Cash flow | تدفق نقدي |
| Cap rate (Capitalization) | نسبة الرسملة |
| ROI | عائد الاستثمار |
| Cash-on-cash return | عائد نقدي على نقدي |
| Gross rental yield | العائد الإجمالي للإيجار |
| Net rental yield | العائد الصافي للإيجار |
| Appreciation | ارتفاع القيمة |
| Depreciation | إهلاك |
| Flipping | البيع السريع بعد التجديد |
| BRRRR (Buy, Rehab, Rent, Refinance, Repeat) | استراتيجية BRRRR |
| REIT (Real Estate Investment Trust) | صندوق استثمار عقاري |
| 1031 Exchange | التبادل العقاري |
:::

## مرحلة الإغلاق (Closing)

:::table
| Term | Meaning |
| --- | --- |
| Closing date | تاريخ الإغلاق |
| Settlement | تسوية |
| Closing disclosure | إفصاح الإغلاق |
| Title transfer | نقل الملكية |
| Recording | تسجيل |
| Possession | الحيازة |
| Walk-through | جولة قبل الإغلاق |
| Contingency | شرط |
| Inspection contingency | شرط الفحص |
| Financing contingency | شرط التمويل |
:::

## وثائق مهمة

:::table
| Document | Meaning |
| --- | --- |
| Purchase agreement | اتفاقية الشراء |
| Sales contract | عقد البيع |
| Deed | عقد ملكية |
| Title | سند ملكية |
| Mortgage note | سند الرهن |
| Disclosure | إفصاح |
| Inspection report | تقرير الفحص |
| Appraisal report | تقرير التقييم |
| Survey | مسح |
| Closing statement | كشف الإغلاق |
:::

## عبارات شائعة

### للوسطاء:
- "This property has great curb appeal."
- "It's a buyer's/seller's market."
- "The home has been priced to sell."
- "We have multiple offers."
- "This property is move-in ready."
- "Location, location, location!"

### للمشترين:
- "What's the asking price?"
- "Are utilities included?"
- "What's the HOA fee?"
- "Are there any pending offers?"
- "When can we do an inspection?"

### للمستأجرين:
- "Is the lease month-to-month or annual?"
- "Are pets allowed?"
- "Who handles maintenance?"
- "What's the security deposit?"

## مصطلحات السوق

:::table
| Term | Meaning |
| --- | --- |
| Buyer's market | سوق المشترين |
| Seller's market | سوق البائعين |
| Bull market | سوق صاعد |
| Bear market | سوق هابط |
| Bubble | فقاعة |
| Crash | انهيار |
| Boom | ازدهار |
| Demand | طلب |
| Supply | عرض |
:::

## أدوات وموارد

:::table
| Resource | Use |
| --- | --- |
| Zillow | البحث عن عقارات (USA) |
| Realtor.com | عقارات أمريكية |
| Rightmove | عقارات بريطانية |
| Property Finder | عقارات الإمارات |
| LinkedIn | شبكة مهنية |
:::

## شهادات ودورات

:::table
| Cert | Body |
| --- | --- |
| CCIM | Certified Commercial Investment Member |
| CRS | Certified Residential Specialist |
| ABR | Accredited Buyer's Representative |
| GRI | Graduate, REALTOR® Institute |
:::

## نصائح للوسطاء

:::tip
- **اعرف السوق المحلي بدقة**
- **بناء شبكة قوية** من العملاء والمهنيين
- **قنوات تسويق متعددة** (Online + Offline)
- **خدمة عملاء ممتازة** = إحالات
- **متابعة دورية** للعملاء السابقين
:::

## الخلاصة

العقارات لغة عالمية. تعلّم المصطلحات، اقرأ المجلات العقارية الإنجليزية، تابع الأسواق الكبرى (NYC, London, Dubai)، وستفتح فرصاً للعمل والاستثمار الدولي.
`,
}),

make({
  title_ar: 'مصطلحات البنوك بالإنجليزية - دليل المهني المالي',
  title_en: 'Banking English Terms - Financial Professional Guide',
  slug: 'banking-english-terms',
  excerpt_ar: 'دليل شامل لمصطلحات البنوك بالإنجليزية: الحسابات، الإقراض، التمويل، البطاقات، التحويلات، والخدمات الإلكترونية.',
  excerpt_en: 'Comprehensive banking English terminology.',
  category_slug: 'vocabulary',
  tags: ['career-english','vocabulary-building'],
  reading_time_minutes: 7,
  seo_title: 'مصطلحات البنوك بالإنجليزية - قاموس المهني المصرفي',
  seo_description: 'قاموس شامل لمصطلحات البنوك بالإنجليزية: حسابات، قروض، بطاقات، تحويلات، استثمار، Banking 4.0.',
  seo_keywords: ['مصطلحات البنوك','banking terms','english banking','مصرفي','بنك بالإنجليزية'],
  published_at: D('06-10'),
  content_ar: `# مصطلحات البنوك بالإنجليزية

القطاع المصرفي يعمل بالإنجليزية عالمياً. سواء كنت موظفاً أو عميلاً، هذه المصطلحات أساسية.

## أنواع البنوك

:::table
| Bank Type | Meaning |
| --- | --- |
| Commercial bank | بنك تجاري |
| Investment bank | بنك استثمار |
| Central bank | بنك مركزي |
| Retail bank | بنك تجزئة |
| Private bank | بنك خاص |
| Online / Digital bank | بنك رقمي |
| Islamic bank | بنك إسلامي |
| Credit union | اتحاد ائتماني |
:::

## الحسابات (Accounts)

:::table
| Term | Meaning |
| --- | --- |
| Bank account | حساب بنكي |
| Checking account | حساب جاري |
| Savings account | حساب توفير |
| Money market account | حساب سوق المال |
| CD (Certificate of Deposit) | شهادة إيداع |
| Joint account | حساب مشترك |
| Business account | حساب أعمال |
| Account holder | صاحب الحساب |
| Account number | رقم الحساب |
| IBAN | رقم الحساب الدولي |
| SWIFT code | رمز سويفت |
| Routing number | رقم التوجيه |
| Sort code | رمز الفرز (UK) |
:::

## العمليات الأساسية

:::table
| Term | Meaning |
| --- | --- |
| Deposit | إيداع |
| Withdrawal | سحب |
| Transfer | تحويل |
| Payment | دفع |
| Balance | رصيد |
| Statement | كشف حساب |
| Transaction | معاملة |
| Direct deposit | إيداع مباشر |
| Standing order | أمر دائم |
| Direct debit | خصم مباشر |
| Wire transfer | حوالة بنكية |
| ACH transfer | تحويل ACH |
| Overdraft | السحب على المكشوف |
| Insufficient funds | رصيد غير كافٍ |
| NSF (Non-Sufficient Funds) | عدم كفاية الرصيد |
:::

## البطاقات (Cards)

:::table
| Term | Meaning |
| --- | --- |
| Debit card | بطاقة خصم |
| Credit card | بطاقة ائتمان |
| Prepaid card | بطاقة مسبقة الدفع |
| Charge card | بطاقة شحن |
| ATM card | بطاقة الصراف |
| Card number | رقم البطاقة |
| Expiration date | تاريخ الانتهاء |
| CVV | رمز التحقق |
| PIN | رقم سري |
| Chip | رقاقة |
| Contactless | بدون تلامس |
| Magnetic stripe | شريط مغناطيسي |
| Card limit | حد البطاقة |
| Statement balance | رصيد الفاتورة |
| Minimum payment | الحد الأدنى للدفع |
:::

## القروض (Loans)

:::table
| Term | Meaning |
| --- | --- |
| Loan | قرض |
| Personal loan | قرض شخصي |
| Auto loan | قرض سيارة |
| Mortgage | رهن عقاري |
| Student loan | قرض طالب |
| Business loan | قرض أعمال |
| Line of credit | خط ائتمان |
| Loan amount | مبلغ القرض |
| Principal | أصل المبلغ |
| Interest | فائدة |
| APR (Annual Percentage Rate) | معدل الفائدة السنوي |
| Term | المدة |
| Installment | قسط |
| Monthly payment | دفعة شهرية |
| Amortization schedule | جدول الاستهلاك |
| Collateral | ضمان |
| Co-signer | كفيل |
| Guarantor | ضامن |
| Default | تعثر |
| Repossession | استرداد |
:::

## التمويل التجاري

:::table
| Term | Meaning |
| --- | --- |
| Trade finance | تمويل تجاري |
| Letter of Credit (LC) | اعتماد مستندي |
| Bank guarantee | ضمان بنكي |
| Documentary collection | تحصيل مستندي |
| Factoring | تخصيم |
| Forfaiting | فورفايتنغ |
| Working capital | رأس مال عامل |
| Trade settlement | تسوية تجارية |
:::

## الاستثمار

:::table
| Term | Meaning |
| --- | --- |
| Investment | استثمار |
| Portfolio | محفظة |
| Wealth management | إدارة الثروات |
| Asset management | إدارة الأصول |
| Mutual fund | صندوق استثمار |
| ETF | صندوق متداول |
| Bond | سند |
| Stock | سهم |
| Brokerage account | حساب وساطة |
| Robo-advisor | مستشار آلي |
:::

## السلامة والاحتيال

:::table
| Term | Meaning |
| --- | --- |
| Fraud | احتيال |
| Identity theft | سرقة الهوية |
| Phishing | تصيّد |
| Skimming | قشط البطاقات |
| Money laundering | غسيل أموال |
| KYC (Know Your Customer) | اعرف عميلك |
| AML (Anti-Money Laundering) | مكافحة غسيل الأموال |
| Compliance | امتثال |
| Risk assessment | تقييم المخاطر |
| Two-factor authentication (2FA) | المصادقة الثنائية |
| Encryption | تشفير |
| Secure | آمن |
:::

## الخدمات المصرفية الرقمية

:::table
| Term | Meaning |
| --- | --- |
| Online banking | بنك إلكتروني |
| Mobile banking | بنك على الهاتف |
| Net banking | بنك على الإنترنت |
| Mobile wallet | محفظة رقمية |
| Apple Pay / Google Pay | محافظ هاتف |
| Tap to pay | الدفع بالنقر |
| QR code payment | دفع بكود QR |
| Peer-to-peer (P2P) | من شخص لشخص |
| Real-time payment | دفع فوري |
| Open Banking | بنك مفتوح |
| API banking | بنك API |
:::

## مفاهيم اقتصادية

:::table
| Term | Meaning |
| --- | --- |
| Interest rate | سعر الفائدة |
| Prime rate | السعر الأساسي |
| LIBOR / SOFR | معدلات مرجعية |
| Inflation | تضخم |
| Deflation | انكماش |
| Recession | ركود |
| Quantitative easing (QE) | التيسير الكمي |
| Reserve requirement | متطلبات الاحتياطي |
| Liquidity | سيولة |
| Capital adequacy | كفاية رأس المال |
| Basel III | اتفاقية بازل 3 |
:::

## الموظفون المصرفيون

:::table
| Position | Meaning |
| --- | --- |
| Bank teller | صراف |
| Cashier | كاشير |
| Branch manager | مدير فرع |
| Loan officer | موظف قروض |
| Investment banker | مصرفي استثمار |
| Financial advisor | مستشار مالي |
| Wealth manager | مدير ثروات |
| Compliance officer | مسؤول امتثال |
| Risk manager | مدير مخاطر |
| Treasury manager | مدير خزينة |
:::

## عبارات للعميل

### في الفرع:
- "I'd like to open an account."
- "How can I deposit a check?"
- "What's the interest rate on savings?"
- "Can I increase my credit limit?"
- "I'd like to apply for a loan."

### للشكوى:
- "I noticed an unauthorized transaction."
- "I'd like to report a lost card."
- "I was charged twice for the same purchase."

## عبارات للموظف

### الترحيب:
- "Welcome to [Bank]. How may I help you?"
- "Please have a seat. Someone will be with you shortly."

### التحقق:
- "May I see your ID, please?"
- "Could you confirm your account number?"
- "What's your date of birth?"

### الخدمة:
- "Your balance is $X."
- "The transfer will be processed in 1-2 business days."
- "Your loan has been approved."

## شهادات مهنية

:::table
| Cert | Body |
| --- | --- |
| CFA | Chartered Financial Analyst |
| CPA | Certified Public Accountant |
| CFP | Certified Financial Planner |
| FRM | Financial Risk Manager |
| AAMS | Accredited Asset Management Specialist |
:::

## بنوك عالمية مهمة

- **JPMorgan Chase, Bank of America, Wells Fargo** (USA)
- **HSBC, Barclays, Lloyds** (UK)
- **Deutsche Bank** (Germany)
- **BNP Paribas** (France)
- **Mitsubishi UFJ** (Japan)
- **ICBC** (China)

## الخلاصة

عالم البنوك يدور بالإنجليزية. تعلّم المصطلحات، اقرأ The Economist وBloomberg، تابع تطورات Fintech، وستفتح فرصاً ممتازة في القطاع المصرفي.
`,
}),

make({
  title_ar: 'الإنجليزية للعمل الحر (Freelancing) - دليل المستقل',
  title_en: 'English for Freelancing - Independent Worker Guide',
  slug: 'freelancing-english-guide',
  excerpt_ar: 'دليل شامل للمستقلين العرب: التعامل مع العملاء الأجانب بالإنجليزية، كتابة العروض، التفاوض على الأسعار، وبناء سمعة عالمية.',
  excerpt_en: 'Comprehensive English guide for freelancers.',
  category_slug: 'tips',
  tags: ['career-english'],
  reading_time_minutes: 7,
  is_featured: true,
  seo_title: 'الإنجليزية للعمل الحر - دليل المستقل العربي',
  seo_description: 'دليل عملي للمستقلين العرب بالإنجليزية: Upwork, Fiverr, كتابة عروض، التفاوض، إدارة العملاء الأجانب.',
  seo_keywords: ['العمل الحر بالإنجليزية','freelancing english','upwork عربي','مستقل عربي','إنجليزي للفريلانسر'],
  published_at: D('06-11'),
  content_ar: `# الإنجليزية للعمل الحر (Freelancing)

الفريلانسر العربي الذي يتقن الإنجليزية يكسب 5-10 أضعاف من يعمل بالعربية فقط. السوق العالمي مفتوح بدوره.

## لماذا الإنجليزية ضرورية للفريلانسر؟

:::rule
- **الأسواق الكبرى** (USA, UK, Australia) تدفع 50-200$/ساعة
- **منصات Upwork, Fiverr** تتطلب إنجليزية
- **العملاء الأجانب** يدفعون أعلى ويحترمون أكثر
- **المشاريع الدولية** أكثر تنوعاً وتحدياً
:::

## بناء Profile احترافي (Upwork مثالاً)

### العنوان (Title):
:::example
- ❌ "Web Developer"
- ✅ "Senior Full-Stack Developer | React, Node.js | $100K+ in Earnings"
:::

### الوصف (Overview):
:::example
**القالب:**
"I help [target audience] [achieve outcome] through [your service].

✅ [Specific achievement 1]
✅ [Specific achievement 2]
✅ [Specific achievement 3]

My services include:
• [Service 1]
• [Service 2]
• [Service 3]

Tools/Tech: [List]

Let's discuss your project — message me to get started!"
:::

## كتابة Proposal (العرض)

### القالب الفائز:
:::example
**Subject**: [Project title] — Solution from [Your Name]

Hi [Client name],

I read your job post about [specific detail] and I'm excited to help.

I've worked on similar projects, including [specific example with link].

For your project, I would:
1. [Specific step]
2. [Specific step]
3. [Specific step]

I can deliver in [timeframe] for [price]. I'm available to start [when].

Do you have any questions? Happy to jump on a quick call.

Best,
[Your Name]
:::

### نصائح للـ Proposal:
:::tip
- **اقرأ الوصف بدقة** قبل التقديم
- **اذكر اسم العميل** في البداية
- **أظهر فهمك للمشروع** (لست spammer)
- **اربط بأعمال سابقة** ذات صلة
- **اطرح سؤالاً ذكياً**
- **لا ترسل templates** — كل عرض مخصص
:::

## المقابلة الأولى مع العميل

### عبارات افتتاحية:
- "Hi [Name], thanks for considering me for this project."
- "I'd love to hear more about your vision."
- "Can you tell me about your goals for this?"

### أسئلة قوية:
:::example
- "What does success look like for this project?"
- "Who's your target audience?"
- "What's your timeline?"
- "What's your budget range?"
- "Have you worked with freelancers before?"
- "What challenges are you trying to solve?"
:::

### عرض نفسك:
- "Based on what you've shared, I can definitely help."
- "I've handled similar projects before. For example…"
- "My approach would be…"

## التفاوض على السعر

### عند سؤال "ما سعرك؟":
:::tip
لا تجب مباشرة! اطرح أسئلة:
- "What's your budget range?"
- "Is this an hourly or fixed-price project?"
- "What's the scope and timeline?"
:::

### رفع السعر بثقة:
:::example
- "My standard rate for this type of work is $X/hour."
- "Based on the scope, I'd estimate this at $X."
- "Considering the complexity, my rate would be $X."
:::

### عند المساومة:
:::warning
**لا تخفض السعر بدون مقابل!**
:::
- "I can lower the price if we reduce the scope."
- "If you commit to a longer engagement, I can offer a discount."
- "Unfortunately, that's below my minimum, but I can recommend other freelancers."

## إدارة المشروع

### الـ Onboarding:
:::example
"Hi [Client],

Excited to start! Here's what I need to begin:
1. [Asset/info needed]
2. [Asset/info needed]
3. Access to [tool]

Once I have these, I'll start [first deliverable] and share progress by [date].

Looking forward to working together!"
:::

### تحديث منتظم:
:::example
"Hi [Client],

Quick update on the project:

✅ Completed: [list]
🔄 In progress: [list]
📋 Next: [list]

Estimated completion: [date]

Any questions? Let me know!"
:::

### تسليم المشروع:
:::example
"Hi [Client],

I'm happy to deliver [project name]!

📁 Files: [link]
📝 Documentation: [link]
🎥 Walkthrough video: [link]

Please review and let me know if you have any feedback. I'm available for revisions.

Could I also ask for a quick review on Upwork once you're satisfied? It would mean a lot!

Thanks for the opportunity!
[Your Name]"
:::

## التعامل مع العملاء الصعبين

### العميل "Scope creep":
:::example
"I'd be happy to add that! Since it's outside the original scope, it would be an additional $X. Want me to send a contract amendment?"
:::

### العميل البطيء في الرد:
:::example
"Hi [Client], I haven't heard back about [item] and the project is on hold. Could you send the requested info by [date] so we can continue?"
:::

### العميل غير الراضي:
:::example
"I understand your concern. Let me make this right. Can we hop on a quick call to discuss what you'd like changed?"
:::

### العميل الذي يطلب تخفيض بعد الاتفاق:
:::warning
"The agreed rate covers the work as scoped. If you'd like to reduce scope, I can adjust the price accordingly."
:::

## كتابة Bio على Fiverr

:::example
"⭐ Top Rated Seller | 500+ Happy Clients

Hi! I'm [Name], a [profession] from [country] with [X] years of experience.

I specialize in:
✅ [Service 1]
✅ [Service 2]
✅ [Service 3]

Why work with me?
• Fast delivery (24-48 hours)
• Unlimited revisions
• 100% money-back guarantee
• 24/7 communication

Languages: English (Fluent), Arabic (Native)

Let's create something amazing!"
:::

## Pricing Strategies

### نماذج التسعير:
:::table
| Model | Use |
| --- | --- |
| Hourly | لمشاريع غامضة |
| Fixed price | لمشاريع واضحة |
| Retainer | لعملاء طويلي الأمد |
| Value-based | بناءً على القيمة |
| Per project | حسب الإنجاز |
:::

## إدارة الإيرادات

:::table
| Term | Meaning |
| --- | --- |
| Invoice | فاتورة |
| Payment | دفعة |
| Net 30 / Net 60 | الدفع خلال 30/60 يوم |
| Milestone payment | دفع بالمراحل |
| Escrow | حساب ضمان |
| Tax / VAT | ضريبة |
| 1099 / W-9 | نماذج ضريبية أمريكية |
| Withholding tax | ضريبة مستقطعة |
:::

## بناء سمعة (Reputation)

:::tip
1. **اطلب مراجعة** من كل عميل راضٍ
2. **رد سريع** (خلال ساعة)
3. **التزم بالمواعيد**
4. **سلّم أكثر مما وعدت**
5. **حافظ على الـ Job Success Score** فوق 95%
:::

## الـ Soft Skills المهمة

- **التواصل الواضح**
- **حل المشكلات**
- **إدارة الوقت**
- **الصبر**
- **الاحترافية**

## أدوات لا غنى عنها

:::table
| الأداة | الاستخدام |
| --- | --- |
| Upwork / Fiverr | منصات العمل |
| Toggl / Clockify | تتبع الوقت |
| Notion / Trello | إدارة المهام |
| Slack / Zoom | التواصل |
| PayPal / Wise | المدفوعات الدولية |
| Grammarly | تصحيح اللغة |
| Loom | فيديوهات الشرح |
:::

## أخطاء قاتلة

:::warning
- إنجليزية ضعيفة في Profile/Proposals
- التسعير المنخفض جداً (يقلل الجودة المتوقعة)
- قبول كل المشاريع (حتى السيئة)
- التأخر في الرد
- عدم وضع عقد واضح
- البدء قبل استلام دفعة جزئية
- عدم تحديد scope بدقة
:::

## الخلاصة

العمل الحر مع عملاء أجانب = فرصة ذهبية. حسّن إنجليزيتك، اكتب Profile قوي، تعلّم كتابة Proposals مقنعة، وستحصل على دخل مضاعف وحرية في العمل.
`,
}),

];

const cleaned = guides.filter(g => !existingSlugs.has(g.slug));
console.log(`Existing: ${existing.length}, new to add: ${cleaned.length} (skipped ${guides.length - cleaned.length} duplicates)`);
const out = [...existing, ...cleaned];
writeFileSync(file, JSON.stringify(out, null, 2), 'utf8');
console.log(`Wrote ${out.length} total articles`);
