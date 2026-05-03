#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
const file = join(process.cwd(), 'server/data/seoArticles.json');
const existing = JSON.parse(readFileSync(file, 'utf8'));
const existingSlugs = new Set(existing.map(a => a.slug));
const D = (d) => `2026-${d}T09:00:00Z`;
const make = (o) => ({ ...o, content_en: null, views: 0, status: 'published', is_featured: o.is_featured ?? false, level: o.level ?? 'intermediate' });

const guides = [

make({
  title_ar: 'مفردات القيادة بالإنجليزية - دليل القائد الفعّال',
  title_en: 'Leadership English Vocabulary - Effective Leader Guide',
  slug: 'leadership-english-vocabulary',
  excerpt_ar: 'دليل شامل لمفردات القيادة بالإنجليزية: مهارات القائد، الرؤية، التحفيز، اتخاذ القرار، وبناء فرق عالية الأداء.',
  excerpt_en: 'Essential leadership English vocabulary for effective leaders.',
  category_slug: 'vocabulary',
  tags: ['career-english','vocabulary-building'],
  reading_time_minutes: 7,
  is_featured: true,
  seo_title: 'مفردات القيادة بالإنجليزية - قاموس القائد الفعّال',
  seo_description: 'دليل شامل لمفردات القيادة بالإنجليزية: قائد، رؤية، تحفيز، اتخاذ قرار، فرق عالية الأداء.',
  seo_keywords: ['مفردات القيادة','leadership english','قاموس قيادة','قائد فعّال','leadership vocabulary'],
  published_at: D('06-12'),
  content_ar: `# مفردات القيادة بالإنجليزية

القيادة الفعّالة لها لغتها الخاصة. هذه المفردات تجعلك تتحدث وتفكّر كقائد عالمي.

## مصطلحات أساسية

:::table
| Term | Meaning |
| --- | --- |
| Leadership | قيادة |
| Leader | قائد |
| Manager | مدير |
| Executive | تنفيذي |
| CEO | المدير التنفيذي |
| Vision | رؤية |
| Mission | رسالة |
| Strategy | استراتيجية |
| Goals | أهداف |
| Objectives | غايات |
| Influence | تأثير |
| Authority | سلطة |
| Power | قوة |
| Authority vs Influence | سلطة مقابل تأثير |
:::

## صفات القائد الفعّال

:::table
| Trait | Meaning |
| --- | --- |
| Visionary | صاحب رؤية |
| Inspirational | ملهم |
| Charismatic | كاريزمي |
| Decisive | حاسم |
| Empathetic | متعاطف |
| Resilient | صامد |
| Adaptable | متكيّف |
| Authentic | أصيل |
| Trustworthy | موثوق |
| Accountable | مسؤول |
| Ethical | أخلاقي |
| Humble | متواضع |
| Confident | واثق |
| Strategic | استراتيجي |
| Innovative | مبتكر |
:::

## مهارات القائد

:::table
| Skill | Meaning |
| --- | --- |
| Communication | تواصل |
| Active listening | استماع نشط |
| Decision-making | اتخاذ قرار |
| Problem-solving | حل المشكلات |
| Delegation | تفويض |
| Conflict resolution | حل النزاعات |
| Negotiation | تفاوض |
| Time management | إدارة الوقت |
| Emotional intelligence (EQ) | الذكاء العاطفي |
| Critical thinking | تفكير نقدي |
| Strategic thinking | تفكير استراتيجي |
| Coaching | تدريب |
| Mentoring | إرشاد |
| Public speaking | الخطابة |
| Storytelling | سرد القصص |
:::

## أنماط القيادة

:::table
| Style | Description |
| --- | --- |
| Autocratic | استبدادي |
| Democratic | ديمقراطي |
| Laissez-faire | متساهل |
| Transformational | تحويلي |
| Transactional | معاملاتي |
| Servant leadership | قيادة الخدمة |
| Coaching leadership | قيادة التدريب |
| Visionary | رؤيوي |
| Pacesetter | محدد الإيقاع |
| Affiliative | تآلفي |
:::

## بناء الفريق

:::table
| Term | Meaning |
| --- | --- |
| Team building | بناء الفريق |
| Team dynamics | ديناميكيات الفريق |
| High-performing team | فريق عالي الأداء |
| Cross-functional team | فريق متعدد الوظائف |
| Trust | ثقة |
| Collaboration | تعاون |
| Synergy | تكامل |
| Cohesion | تماسك |
| Diversity | تنوع |
| Inclusion | شمولية |
| Psychological safety | الأمان النفسي |
| Empowerment | تمكين |
:::

## تحفيز الفريق

:::table
| Term | Meaning |
| --- | --- |
| Motivation | تحفيز |
| Engagement | انخراط |
| Recognition | تقدير |
| Appreciation | تقدير |
| Reward | مكافأة |
| Incentive | حافز |
| Praise | ثناء |
| Constructive feedback | تغذية راجعة بنّاءة |
| Acknowledgment | اعتراف |
| Encouragement | تشجيع |
:::

## نظريات القيادة

:::table
| Theory | Author |
| --- | --- |
| Trait Theory | Multiple |
| Situational Leadership | Hersey-Blanchard |
| Servant Leadership | Robert Greenleaf |
| Transformational Leadership | James Burns |
| Level 5 Leadership | Jim Collins |
| Authentic Leadership | Bill George |
| Adaptive Leadership | Ronald Heifetz |
:::

## التغيير (Change Management)

:::table
| Term | Meaning |
| --- | --- |
| Change management | إدارة التغيير |
| Transformation | تحوّل |
| Disruption | تعطيل |
| Innovation | ابتكار |
| Pivot | تحوّل |
| Reorganization | إعادة هيكلة |
| Restructuring | إعادة تنظيم |
| Culture change | تغيير الثقافة |
| Resistance to change | مقاومة التغيير |
| Change agent | عامل التغيير |
:::

## اتخاذ القرار

:::table
| Term | Meaning |
| --- | --- |
| Decision-making | اتخاذ القرار |
| Critical thinking | تفكير نقدي |
| Analytical | تحليلي |
| Data-driven | مبني على البيانات |
| Risk assessment | تقييم المخاطر |
| Trade-off | مقايضة |
| Pros and cons | إيجابيات وسلبيات |
| Cost-benefit analysis | تحليل التكلفة والعائد |
| Consensus | إجماع |
| Compromise | حل وسط |
:::

## التواصل القيادي

### عبارات التحفيز:
- "I believe in you."
- "You have what it takes."
- "Let's tackle this together."
- "I'm here to support you."

### عبارات الاعتراف:
- "Great job on the [project]!"
- "Your effort doesn't go unnoticed."
- "You really made a difference."

### عبارات الثقة:
- "I trust your judgment."
- "I'm giving you full ownership of this."
- "You decide, and I'll back you up."

## كتب يجب قراءتها

:::table
| الكتاب | الموضوع |
| --- | --- |
| Good to Great | Jim Collins |
| The 7 Habits | Stephen Covey |
| Start with Why | Simon Sinek |
| Leaders Eat Last | Simon Sinek |
| Dare to Lead | Brené Brown |
| Drive | Daniel Pink |
| Multipliers | Liz Wiseman |
| The Leadership Challenge | Kouzes & Posner |
:::

## كلمات أنيقة للقادة

- **Empower** instead of "let"
- **Cultivate** instead of "make"
- **Foster** instead of "create"
- **Champion** instead of "support"
- **Spearhead** instead of "lead"
- **Orchestrate** instead of "manage"

## مفاهيم حديثة

:::table
| Term | Meaning |
| --- | --- |
| Servant leadership | قيادة الخدمة |
| Conscious leadership | قيادة واعية |
| Inclusive leadership | قيادة شاملة |
| Remote leadership | القيادة عن بُعد |
| Digital leadership | القيادة الرقمية |
| VUCA (Volatile, Uncertain, Complex, Ambiguous) | فوكا |
| BANI (Brittle, Anxious, Nonlinear, Incomprehensible) | باني |
| Growth mindset | عقلية النمو |
| Fixed mindset | عقلية ثابتة |
:::

## الخلاصة

القيادة لغة تُكتسب. تعلّم المصطلحات، اقرأ سير القادة العظام، طبّق مع فريقك، وستتطور قدراتك القيادية بشكل ملحوظ.
`,
}),

make({
  title_ar: 'إدارة الفرق بالإنجليزية - دليل المدير الفعّال',
  title_en: 'Team Management in English - Effective Manager Guide',
  slug: 'team-management-english',
  excerpt_ar: 'دليل عملي لإدارة الفرق بالإنجليزية: التواصل، توزيع المهام، إدارة الأداء، الاجتماعات، وحل النزاعات.',
  excerpt_en: 'Practical team management guide in English.',
  category_slug: 'conversation',
  tags: ['career-english'],
  reading_time_minutes: 7,
  seo_title: 'إدارة الفرق بالإنجليزية - دليل المدير الفعّال',
  seo_description: 'دليل عملي لإدارة الفرق بالإنجليزية: تواصل، توزيع مهام، إدارة أداء، اجتماعات، حل نزاعات.',
  seo_keywords: ['إدارة الفرق','team management','مدير فعّال','إدارة فريق إنجليزي'],
  published_at: D('06-13'),
  content_ar: `# إدارة الفرق بالإنجليزية

إدارة الفريق ليست عن إصدار الأوامر، بل عن **بناء بيئة يزدهر فيها الجميع**.

## أساسيات إدارة الفريق

:::rule
**الفريق الناجح يحتاج:**
1. **Clarity** (وضوح الأهداف)
2. **Trust** (الثقة)
3. **Communication** (التواصل)
4. **Accountability** (المساءلة)
5. **Recognition** (التقدير)
:::

## تعيين الموظفين الجدد (Hiring)

### الإعلان عن وظيفة:
:::example
**Job Title**: Senior Marketing Manager

We're looking for an experienced marketing professional to lead our digital strategy.

**Responsibilities:**
- Develop and execute marketing campaigns
- Lead a team of 5
- Manage $500K annual budget

**Requirements:**
- 5+ years experience
- Strong analytical skills
- Excellent English communication
:::

### مقابلة العمل:
:::example
- "Tell me about yourself."
- "Why are you interested in this role?"
- "Walk me through a challenging project."
- "How do you handle conflict?"
- "Where do you see yourself in 5 years?"
- "Do you have any questions for us?"
:::

## التأهيل (Onboarding)

### اليوم الأول:
- "Welcome to the team!"
- "Let me introduce you to everyone."
- "Here's your workstation."
- "Let me walk you through our tools."

### الأسبوع الأول:
- 1:1 meeting
- Tour of the office
- Introduction to key stakeholders
- Setting 30/60/90 day goals

## توزيع المهام (Delegation)

### القاعدة الذهبية:
:::rule
**فوّض النتيجة، ليس الطريقة.**
أعطِ الـ "What" و"Why"، ودع الموظف يكتشف الـ "How".
:::

### عبارات التفويض:
:::example
- "I'd like you to take ownership of [task]."
- "Can you handle this and report back by [date]?"
- "I trust you to figure out the best approach."
- "What support do you need from me?"
:::

## الاجتماعات الفعّالة

### Daily Standup:
- "Quick check-in: what did you do yesterday, today, and any blockers?"

### 1:1 Meetings (أهم اجتماع!):
:::tip
كل أسبوع، 30 دقيقة لكل عضو فريق:
- "How are you feeling this week?"
- "What's working well?"
- "What's challenging?"
- "How can I support you?"
- "Any feedback for me?"
:::

### Team Meetings:
- "Let's review last week's progress."
- "What are our priorities for this week?"
- "Any blockers we need to address?"

## إدارة الأداء (Performance Management)

### تحديد الأهداف (SMART):
:::rule
- **S**pecific (محدد)
- **M**easurable (قابل للقياس)
- **A**chievable (قابل للتحقيق)
- **R**elevant (ذو صلة)
- **T**ime-bound (محدد بوقت)
:::

### تقييم الأداء:
:::example
**Quarterly Review:**
- "Let's reflect on the past quarter."
- "What achievements are you most proud of?"
- "Where do you feel you can improve?"
- "What goals should we set for next quarter?"
:::

## التغذية الراجعة (Feedback)

### القاعدة SBI:
:::rule
- **S**ituation (الموقف)
- **B**ehavior (السلوك)
- **I**mpact (الأثر)
:::

### مثال feedback إيجابي:
:::example
"In yesterday's client meeting (situation), you handled their objections calmly and confidently (behavior), which led them to extend the contract (impact). Great job!"
:::

### مثال feedback بنّاء:
:::example
"In the team meeting yesterday (S), you interrupted Sarah twice when she was presenting (B). I noticed she became hesitant to share more (I). Could we discuss how to ensure everyone's voice is heard?"
:::

## حل النزاعات

### خطوات الحل:
1. **Listen** to both sides separately
2. **Identify** the root cause
3. **Bring** them together
4. **Facilitate** discussion
5. **Find** common ground
6. **Agree** on action plan

### عبارات مفيدة:
- "I want to understand both perspectives."
- "Let's find a solution that works for everyone."
- "What would a fair outcome look like?"
- "How can we move forward together?"

## التحفيز

### نظرية Maslow في العمل:
:::table
| Level | What employees need |
| --- | --- |
| Physiological | Fair salary, benefits |
| Safety | Job security, fair treatment |
| Belonging | Team culture, inclusion |
| Esteem | Recognition, growth |
| Self-actualization | Meaningful work, purpose |
:::

### طرق التحفيز:
:::tip
- **Recognition**: "Great work on…"
- **Growth opportunities**: training, projects
- **Autonomy**: trust them to decide
- **Purpose**: connect work to mission
- **Mastery**: chance to develop skills
:::

## إدارة الموظفين الصعبين

### الموظف منخفض الأداء:
- 1:1 conversation
- Identify root cause
- Set clear expectations
- Performance Improvement Plan (PIP)
- If no improvement → terminate

### الموظف السلبي:
- Address behavior, not personality
- "I've noticed [specific behavior]. Can you help me understand?"

### الموظف المستقيل:
- Exit interview: "What can we learn?"
- Wish them well
- Maintain relationship

## الإقالة (Termination)

:::warning
**أصعب جزء في الإدارة.**
:::

### قبل الإقالة:
- وثّق كل شيء
- استشر HR
- اتبع الإجراءات القانونية

### في اللقاء:
:::example
"Thank you for coming in. After careful consideration, we've decided to end your employment effective [date]. This is a final decision. HR will explain the details."
:::

### بعد الإقالة:
- Be respectful
- Offer support (references, help finding work)
- Inform team professionally

## بناء ثقافة الفريق

### عناصر الثقافة الجيدة:
:::tip
- **Open communication** (الباب مفتوح)
- **Psychological safety** (آمن أن تخطئ)
- **Diversity & Inclusion** (كل الأصوات مسموعة)
- **Recognition** (الجهود مُقدّرة)
- **Growth** (فرص للتطور)
- **Fun** (الاستمتاع بالعمل)
:::

## إدارة الفرق عن بُعد

:::tip
- **Daily standups** قصيرة
- **Async communication** عبر Slack
- **Video calls** للقرارات المهمة
- **Documentation** كل شيء مكتوب
- **Trust over surveillance**
- **Virtual team building** events
:::

## أدوات لا غنى عنها

:::table
| Tool | Use |
| --- | --- |
| Slack | Communication |
| Asana / Trello | Task management |
| Zoom / Google Meet | Video calls |
| Notion | Documentation |
| 15Five / Lattice | Performance management |
| BambooHR | HR system |
:::

## أخطاء شائعة

:::warning
- Micromanaging (التدخل المفرط)
- Avoiding difficult conversations
- Showing favoritism
- Taking credit for team's work
- Not giving feedback
- Lack of clarity
- Not investing in team's growth
:::

## الخلاصة

إدارة الفريق فن وعلم. تعلّم اللغة، طبّق المبادئ، اعطِ التغذية الراجعة بانتظام، استثمر في فريقك، وستحصل على فريق عالي الأداء يحقق المعجزات.
`,
}),

make({
  title_ar: 'الـ Coaching والـ Mentoring بالإنجليزية - دليل المدرّب',
  title_en: 'Coaching and Mentoring in English - Coach Guide',
  slug: 'coaching-mentoring-english',
  excerpt_ar: 'دليل شامل للـ Coaching والـ Mentoring بالإنجليزية: الفرق بينهما، أساليب الأسئلة، نموذج GROW، وبناء علاقة فعّالة.',
  excerpt_en: 'Master coaching and mentoring in English.',
  category_slug: 'conversation',
  tags: ['career-english'],
  reading_time_minutes: 7,
  seo_title: 'الـ Coaching والـ Mentoring بالإنجليزية - نموذج GROW',
  seo_description: 'دليل شامل للـ Coaching والـ Mentoring: الفرق، أساليب الأسئلة، نموذج GROW، بناء علاقات تطويرية.',
  seo_keywords: ['coaching بالإنجليزية','mentoring','نموذج GROW','مدرّب تنفيذي','executive coach'],
  published_at: D('06-14'),
  content_ar: `# الـ Coaching والـ Mentoring بالإنجليزية

الـ Coaching والـ Mentoring من أقوى أدوات تطوير الموظفين والقادة. الفرق بينهما مهم.

## الفرق بين Coaching و Mentoring

:::table
| Coaching | Mentoring |
| --- | --- |
| موجّه بالأسئلة | موجّه بالنصائح |
| المدرّب لا يحتاج خبرة في المجال | المرشد له خبرة في المجال |
| قصير المدى (3-6 أشهر) | طويل المدى (سنوات) |
| محدد بأهداف | شامل للحياة المهنية |
| مدفوع غالباً | مجاني عادة |
:::

## نموذج GROW (الأشهر في الـ Coaching)

:::rule
- **G**oal (الهدف)
- **R**eality (الواقع الحالي)
- **O**ptions (الخيارات)
- **W**ill / Way Forward (الخطوة التالية)
:::

### Goal — أسئلة:
- "What do you want to achieve?"
- "What does success look like?"
- "How will you know you've achieved it?"
- "Why is this important to you?"

### Reality — أسئلة:
- "What's the current situation?"
- "What have you tried so far?"
- "What's working? What's not?"
- "What obstacles are you facing?"

### Options — أسئلة:
- "What could you do?"
- "What other options exist?"
- "What would you do if there were no constraints?"
- "Who could help you?"

### Will — أسئلة:
- "What will you do?"
- "When will you do it?"
- "What support do you need?"
- "On a scale of 1-10, how committed are you?"

## مبادئ الـ Coaching

### 1. اطرح، لا تخبر
:::rule
المدرّب الفعّال يطرح أسئلة قوية، لا يعطي إجابات.
:::

### 2. استمع بعمق
- استمع للكلمات
- استمع للنبرة
- استمع لما لا يُقال

### 3. الموكِل لديه الإجابات
:::tip
دور المدرّب: مساعدة الموكِل على اكتشاف إجاباته الخاصة.
:::

### 4. لا تحكم
- لا "right or wrong"
- اقبل وجهة نظر الموكِل
- ساعده على رؤية زوايا أخرى

## أنواع الأسئلة القوية

### Open-ended:
- "What…?"
- "How…?"
- "Why…?"
- "Tell me more about…"

### Probing:
- "What do you mean by that?"
- "Can you give me an example?"
- "What's behind that thought?"

### Reflective:
- "What's most important here?"
- "What pattern do you notice?"
- "What's the underlying issue?"

### Empowering:
- "What's possible if you do this?"
- "What would you advise a friend?"
- "What's the next small step?"

### Challenging:
- "What if the opposite were true?"
- "What assumptions are you making?"
- "What would happen if you did nothing?"

## مهارات الـ Active Listening

:::tip
**The 3 levels:**
1. **Internal listening**: تركّز على نفسك (سيء)
2. **Focused listening**: تركّز على المتحدث (جيد)
3. **Global listening**: تلاحظ كل شيء (ممتاز)
:::

## بناء الـ Rapport

### في أول جلسة:
:::example
"Hi [Name], I'm [Coach]. Before we start, I'd love to learn about you. Tell me about yourself."

"To make our coaching effective, I'd like to share how I work…"

"What are your hopes for our coaching relationship?"

"Is there anything I should know about your style or preferences?"
:::

## بنية جلسة Coaching (60 دقيقة)

:::example
**5 دقائق**: Check-in
- "How are you today?"
- "What's been on your mind since our last session?"

**5 دقائق**: Update on actions from last session
- "What did you accomplish?"
- "What got in the way?"

**40 دقيقة**: Main coaching topic (GROW)
- اختر موضوعاً واحداً
- اعمل عليه بعمق

**10 دقائق**: Action planning + close
- "What will you do this week?"
- "What did you learn today?"
- "How was this session for you?"
:::

## الـ Mentoring

### دور المرشد (Mentor):
:::rule
- شارك الخبرة والنصيحة
- افتح أبواباً (Networking)
- قدّم تغذية راجعة صادقة
- كن قدوة
:::

### عبارات الـ Mentor:
- "When I faced a similar situation, I…"
- "Have you considered…?"
- "I'd suggest you…"
- "Let me introduce you to…"
- "Based on my experience…"

### دور الـ Mentee:
- اطرح أسئلة محددة
- استمع بانفتاح
- طبّق النصيحة
- أبدِ الامتنان
- شارك التقدم

## نصائح للمرشد

:::tip
- **استمع أكثر مما تتحدث**
- **شارك قصصاً، ليس مجرد نصائح**
- **اسأل قبل أن تنصح**: "Would you like my perspective?"
- **اعترف بحدودك**: "I don't know, but I know who does."
- **شجّع الاستقلالية**
:::

## نصائح للـ Mentee

:::tip
- **حضّر لكل جلسة** (3 أسئلة محددة)
- **لا تطلب من المرشد أن يحل مشاكلك** بل أن يرشدك
- **طبّق ما تتعلم**
- **شارك تقدمك**
- **عبّر عن الامتنان**
:::

## التعامل مع المواقف الصعبة

### العميل المقاوم:
:::example
"I notice you seem hesitant. What's coming up for you?"
:::

### العميل العاطفي:
:::example
"Let's pause for a moment. What are you feeling right now?"
:::

### العميل الذي يدور في حلقة:
:::example
"We've discussed this for some time. What's keeping you stuck?"
:::

### العميل الذي يطلب نصيحة:
:::example
"What do you think I'd say?" أو "What do you already know about this?"
:::

## أنواع الـ Coaching

:::table
| Type | Focus |
| --- | --- |
| Executive Coaching | Senior leaders |
| Career Coaching | Career transitions |
| Life Coaching | Personal goals |
| Performance Coaching | Improving performance |
| Team Coaching | Whole teams |
| Health Coaching | Wellness |
| Spiritual Coaching | Inner growth |
:::

## شهادات معتمدة

:::table
| Cert | Body |
| --- | --- |
| ICF (PCC, ACC, MCC) | International Coach Federation |
| ICC | International Coaching Community |
| EMCC | European Mentoring & Coaching Council |
:::

## كتب يجب قراءتها

- **Coaching for Performance** — John Whitmore
- **Co-Active Coaching** — Henry Kimsey-House
- **The Coaching Habit** — Michael Bungay Stanier
- **Multipliers** — Liz Wiseman

## أخطاء شائعة

:::warning
- إعطاء النصائح بدلاً من طرح الأسئلة
- الحلول السريعة بدون فهم
- عدم الاستماع بعمق
- الحكم على الموكِل
- الانتقال بين المواضيع
- تجاوز الوقت
- عدم وجود action items
:::

## الخلاصة

الـ Coaching مهارة قوية تطوّر الناس من الداخل. تعلّم نموذج GROW، اطرح أسئلة قوية، استمع بعمق، وستصبح مدرّباً يغيّر حياة الآخرين.
`,
}),

make({
  title_ar: 'إدارة التغيير بالإنجليزية - دليل القائد التحويلي',
  title_en: 'Change Management in English - Transformational Leader Guide',
  slug: 'change-management-english',
  excerpt_ar: 'دليل عملي لإدارة التغيير في المؤسسات بالإنجليزية: نماذج (Kotter, ADKAR)، التواصل، التعامل مع المقاومة، والتثبيت.',
  excerpt_en: 'Master change management in English.',
  category_slug: 'tips',
  tags: ['career-english'],
  reading_time_minutes: 8,
  seo_title: 'إدارة التغيير بالإنجليزية - نماذج Kotter و ADKAR',
  seo_description: 'دليل شامل لإدارة التغيير بالإنجليزية: نماذج Kotter, ADKAR, التواصل، مقاومة التغيير، التثبيت.',
  seo_keywords: ['إدارة التغيير','change management','Kotter model','ADKAR','تحويل مؤسسي'],
  published_at: D('06-15'),
  content_ar: `# إدارة التغيير بالإنجليزية

70% من مبادرات التغيير تفشل! السبب الرئيسي: ضعف إدارة التغيير. هذا الدليل يساعدك على النجاح.

## ما هي إدارة التغيير؟

:::rule
**Change Management** = العملية المنظمة لقيادة الأفراد والمؤسسات من الوضع الحالي إلى الوضع المستقبلي بأقل مقاومة وأعلى تبنّي.
:::

## أنواع التغيير

:::table
| Type | Example |
| --- | --- |
| Strategic | تغيير الاستراتيجية |
| Structural | إعادة هيكلة |
| Process | تغيير العمليات |
| Cultural | تغيير الثقافة |
| Technological | تبني تقنية جديدة |
| People | تغيير الفريق |
:::

## نموذج Kotter (8 خطوات)

### 1. Create Urgency (خلق الإلحاح)
- "Why do we need to change NOW?"
- اعرض البيانات والمخاطر

### 2. Form a Powerful Coalition (بناء فريق قيادة)
- اختر قادة من مختلف الأقسام
- ضمّ صانعي القرار

### 3. Create a Vision (صياغة الرؤية)
- وضوح الوجهة
- بسيطة ومُلهمة

### 4. Communicate the Vision (التواصل المستمر)
- استخدم كل القنوات
- اشرح "Why" قبل "What"

### 5. Empower Action (إزالة العقبات)
- زوّد الفريق بالموارد
- ادعمهم لتجاوز العقبات

### 6. Create Short-term Wins (انتصارات سريعة)
- احتفل بالنجاحات الصغيرة
- ثبّت الإيمان بالتغيير

### 7. Build on the Change (البناء على التقدم)
- لا تعلن النصر مبكراً
- استمر بدفع التغيير

### 8. Anchor Changes in Culture (تثبيت التغيير)
- اجعله جزءاً من الثقافة
- اربطه بنظام التقدير والترقية

## نموذج ADKAR

:::rule
**على المستوى الفردي:**
- **A**wareness (الوعي بالحاجة للتغيير)
- **D**esire (الرغبة في التغيير)
- **K**nowledge (المعرفة بكيفية التغيير)
- **A**bility (القدرة على التطبيق)
- **R**einforcement (التعزيز للاستمرار)
:::

## نموذج Lewin (3 مراحل)

:::table
| Stage | Action |
| --- | --- |
| Unfreeze | تذويب الوضع الحالي |
| Change | تطبيق التغيير |
| Refreeze | تثبيت الوضع الجديد |
:::

## التواصل أثناء التغيير

### القاعدة الذهبية:
:::rule
**Communicate 7 times more than you think you need to.**
الموظفون يحتاجون لسماع الرسالة 7 مرات بطرق مختلفة قبل أن يصدقوها.
:::

### قنوات التواصل:
- All-hands meetings
- Town halls
- Team meetings
- 1:1 conversations
- Email updates
- Intranet
- Posters
- Video messages from CEO

## التعامل مع المقاومة

### أسباب المقاومة:
:::table
| Reason | Solution |
| --- | --- |
| Fear of unknown | شفافية + معلومات |
| Loss of control | إشراك في القرار |
| Loss of status | إعادة تعريف الأدوار |
| Lack of skills | تدريب |
| Bad past experiences | بناء الثقة |
| Disagreement with change | استمع وعدّل إن أمكن |
:::

### عبارات للمقاومين:
:::example
- "I understand your concerns. Let's discuss them."
- "What specifically worries you about this change?"
- "How can we make this work for you?"
- "What would need to be true for you to support this?"
:::

## مراحل ردود فعل الموظفين (Kübler-Ross)

:::table
| Stage | Behavior |
| --- | --- |
| Denial | "This won't happen." |
| Anger | "Why us?!" |
| Bargaining | "What if we…?" |
| Depression | "There's no point." |
| Acceptance | "Let's make it work." |
:::

## مفردات أساسية

:::table
| Term | Meaning |
| --- | --- |
| Change initiative | مبادرة تغيير |
| Transformation | تحوّل |
| Transition | انتقال |
| Stakeholder | صاحب مصلحة |
| Sponsor | راعٍ |
| Change agent | عامل التغيير |
| Change champion | بطل التغيير |
| Resistance | مقاومة |
| Buy-in | الموافقة والدعم |
| Adoption | التبنّي |
| Roadmap | خريطة الطريق |
| Milestone | معلم |
| Pilot | تجربة |
| Rollout | التنفيذ على نطاق واسع |
| Sustainability | الاستدامة |
:::

## Stakeholder Analysis

:::table
| Power / Interest | Strategy |
| --- | --- |
| High Power, High Interest | Manage closely |
| High Power, Low Interest | Keep satisfied |
| Low Power, High Interest | Keep informed |
| Low Power, Low Interest | Monitor |
:::

## بناء Change Plan

\`\`\`
1. Vision & Goals
2. Stakeholder Analysis
3. Communication Plan
4. Training Plan
5. Risk Assessment
6. Timeline
7. Success Metrics
8. Reinforcement Plan
\`\`\`

## مقاييس نجاح التغيير

:::table
| Metric | Meaning |
| --- | --- |
| Adoption rate | معدل التبنّي |
| Time to proficiency | الوقت للإتقان |
| Employee engagement | انخراط الموظفين |
| Productivity impact | تأثير الإنتاجية |
| Business KPIs | مؤشرات العمل |
| ROI | عائد الاستثمار |
:::

## التواصل القيادي القوي

:::example
**Town Hall Speech:**
"Team, I want to talk about the changes ahead.

We're moving to [new system] because [why - urgent business reason].

I know change is difficult. I've been through it myself.

Here's what to expect:
- [Timeline]
- [Training provided]
- [Support available]

I commit to:
- Listening to your concerns
- Providing resources you need
- Celebrating our progress together

Together, we'll come out stronger. Questions?"
:::

## أدوات الـ Change Management

:::table
| Tool | Use |
| --- | --- |
| Prosci ADKAR | Individual change |
| Kotter 8-Step | Organizational change |
| Lewin's Model | 3-stage change |
| McKinsey 7-S | Organizational design |
| RACI Matrix | Roles & responsibilities |
| Stakeholder Map | Influence mapping |
:::

## أخطاء قاتلة

:::warning
1. **عدم خلق إلحاح** كافٍ
2. **التواصل الضعيف** أو المتأخر
3. **تجاهل المقاومة**
4. **عدم إشراك الموظفين** في التخطيط
5. **عدم الاحتفال بالانتصارات** الصغيرة
6. **إعلان النصر مبكراً**
7. **عدم تثبيت التغيير** في الثقافة
:::

## كتب مرجعية

- **Leading Change** — John Kotter
- **Switch** — Chip & Dan Heath
- **Our Iceberg Is Melting** — John Kotter
- **The Heart of Change** — Kotter & Cohen
- **ADKAR** — Jeff Hiatt

## شهادات معتمدة

- **Prosci Change Management Practitioner**
- **APMG Change Management**
- **CCMP (Certified Change Management Professional)**

## الخلاصة

إدارة التغيير علم وفن. اتبع نموذجاً مجرّباً (Kotter أو ADKAR)، تواصل بشفافية، تعامل مع المقاومة بحكمة، احتفل بالانتصارات، وستقود تحولاً ناجحاً.
`,
}),

make({
  title_ar: 'أنماط القيادة بالإنجليزية - أيها يناسبك؟',
  title_en: 'Leadership Styles in English - Which Suits You?',
  slug: 'leadership-styles-english',
  excerpt_ar: 'تعرّف على أنماط القيادة بالإنجليزية: الأوتوقراطي، الديمقراطي، التحويلي، المعاملاتي، الخادم، ومتى تستخدم كل نمط.',
  excerpt_en: 'Discover leadership styles in English and when to use each.',
  category_slug: 'tips',
  tags: ['career-english'],
  reading_time_minutes: 7,
  seo_title: 'أنماط القيادة بالإنجليزية - 10 أنماط ومتى تستخدمها',
  seo_description: 'دليل أنماط القيادة بالإنجليزية: أوتوقراطي، ديمقراطي، تحويلي، خادم، معاملاتي، مع متى يناسب كل نمط.',
  seo_keywords: ['أنماط القيادة','leadership styles','transformational leadership','servant leadership','نمط قيادة'],
  published_at: D('06-16'),
  content_ar: `# أنماط القيادة بالإنجليزية - أيها يناسبك؟

لا يوجد "نمط قيادة واحد" يناسب الجميع. القائد الفعّال يكيّف نمطه حسب الموقف.

## 1. القيادة الأوتوقراطية (Autocratic)

### الوصف:
- القائد يتخذ القرارات وحده
- لا مشورة من الفريق
- توجيه واضح وحازم

### متى تستخدم:
:::tip
- في الأزمات (وقت قصير للقرار)
- مع فرق قليلة الخبرة
- مهام بسيطة ومتكررة
- العمليات العسكرية
:::

### السلبيات:
- يخنق الإبداع
- يخفض المعنويات
- يخلق اعتمادية على القائد

## 2. القيادة الديمقراطية (Democratic)

### الوصف:
- القائد يستشير الفريق
- القرارات تُتخذ بالتصويت أو الإجماع
- مشاركة في الرأي

### متى تستخدم:
- المشاريع الإبداعية
- فرق ذات خبرة عالية
- اتخاذ قرارات معقدة
- بناء الالتزام

### السلبيات:
- بطء في القرار
- صعب في الأزمات
- قد يؤدي لجدالات

## 3. القيادة المتساهلة (Laissez-faire)

### الوصف:
- "Hands-off" — أيدي مرفوعة
- الفريق يقرر
- القائد يتدخل عند الحاجة فقط

### متى تستخدم:
- فرق ذات خبرة عالية
- موظفون مبدعون (مصممون، باحثون)
- بيئة Innovation Labs

### السلبيات:
- فوضى إذا الفريق غير ناضج
- ضياع الاتجاه
- ضعف المساءلة

## 4. القيادة التحويلية (Transformational)

### الوصف:
- يلهم ويحفز
- يضع رؤية واضحة
- يطوّر الموظفين شخصياً

### الصفات:
- Charismatic (جذاب)
- Visionary (صاحب رؤية)
- Inspirational (مُلهم)

### أمثلة:
- Steve Jobs
- Elon Musk
- Nelson Mandela

### متى تستخدم:
- التغيير الكبير
- الإطلاق الاستراتيجي
- إعادة هيكلة

## 5. القيادة المعاملاتية (Transactional)

### الوصف:
- "أعطيني نتائج، أعطيك مكافأة"
- مكافآت وعقوبات واضحة
- التركيز على KPIs

### متى تستخدم:
- المبيعات
- الإنتاج
- مهام واضحة قابلة للقياس

### السلبيات:
- يقتل الإبداع
- يخلق ثقافة "ما المقابل؟"

## 6. قيادة الخدمة (Servant Leadership)

### الوصف:
- "أنا أخدم الفريق، لا الفريق يخدمني"
- يضع احتياجات الفريق أولاً
- يطوّر ويمكّن

### المبادئ:
- Listening (الاستماع)
- Empathy (التعاطف)
- Healing (الشفاء)
- Awareness (الوعي)
- Persuasion (الإقناع)
- Conceptualization (التصوّر)
- Foresight (البصيرة)
- Stewardship (الوصاية)
- Commitment to growth (الالتزام بالنمو)
- Building community (بناء المجتمع)

### أمثلة:
- Mahatma Gandhi
- Martin Luther King Jr.

## 7. القيادة الكاريزمية (Charismatic)

### الوصف:
- جاذبية شخصية قوية
- يكسب القلوب قبل العقول
- مهارة كلام عالية

### السلبيات:
- اعتماد على الشخص (يُنهار بدونه)
- قد يكون متطرفاً

## 8. القيادة بالمثال (Lead by Example)

### الوصف:
- "افعل ما أفعل"
- يعمل بنفس قواعد الفريق
- يطلب من نفسه قبل الآخرين

### القوة:
- يبني ثقة عالية
- يلهم الالتزام

## 9. قيادة الإيقاع (Pacesetter)

### الوصف:
- يضع معايير عالية
- يتوقع التميز من الجميع
- يقود بسرعة

### متى تستخدم:
- فرق عالية الأداء
- مشاريع عاجلة

### السلبيات:
- يستنزف الموظفين
- يخلق ضغطاً

## 10. القيادة التآلفية (Affiliative)

### الوصف:
- "الناس أولاً"
- يبني علاقات قوية
- يحلّ النزاعات بمهارة

### متى تستخدم:
- بعد الأزمات
- لرفع المعنويات
- لبناء الثقة

### السلبيات:
- قد يتجنب النقد البنّاء

## كيف تختار نمطك؟

### اختبار شخصي:
:::example
1. كيف تتخذ القرارات؟ (وحدك / بالمشاورة)
2. كيف تتعامل مع الأخطاء؟ (تأديب / تطوير)
3. ما أهم شيء عندك؟ (نتائج / علاقات / ابتكار)
4. كيف تتعامل مع التحدي؟ (تواجه / تستشير)
:::

## القيادة الموقفية (Situational Leadership)

:::rule
نظرية Hersey-Blanchard: لا يوجد نمط واحد. كيّف نمطك حسب نضج الفريق:

| نضج الفريق | النمط |
| --- | --- |
| منخفض | Directing (توجيه) |
| منخفض-متوسط | Coaching (تدريب) |
| متوسط-عالي | Supporting (دعم) |
| عالٍ | Delegating (تفويض) |
:::

## مفردات قيادية متقدمة

:::table
| Term | Meaning |
| --- | --- |
| Empower | يمكّن |
| Delegate | يفوّض |
| Inspire | يلهم |
| Motivate | يحفّز |
| Mentor | يرشد |
| Coach | يدرّب |
| Champion | يدعم بقوة |
| Cultivate | يطوّر |
| Foster | يعزز |
| Spearhead | يتصدّر |
:::

## كتب يجب قراءتها

- **Good to Great** — Jim Collins (Level 5 Leadership)
- **Leaders Eat Last** — Simon Sinek
- **The Leadership Challenge** — Kouzes & Posner
- **Multipliers** — Liz Wiseman
- **Dare to Lead** — Brené Brown

## نصيحة ذهبية

:::tip
القائد العظيم ليس من يتقن نمطاً واحداً، بل من يقرأ الموقف ويختار النمط الأنسب.
أنت لست "نمطاً"، أنت قائد متعدد الأنماط.
:::

## الخلاصة

كل نمط له مكانه. تعرّف على نمطك الأساسي، طوّر القدرة على التحوّل بين الأنماط، وستصبح قائداً متعدد الأبعاد يقود فريقه بفعالية في كل المواقف.
`,
}),

make({
  title_ar: 'الذكاء العاطفي للقادة بالإنجليزية - مفتاح القيادة العظيمة',
  title_en: 'Emotional Intelligence for Leaders - Key to Great Leadership',
  slug: 'emotional-intelligence-english',
  excerpt_ar: 'دليل شامل للذكاء العاطفي (EQ) للقادة بالإنجليزية: الوعي الذاتي، التنظيم الذاتي، التحفيز، التعاطف، والمهارات الاجتماعية.',
  excerpt_en: 'Master emotional intelligence for leadership.',
  category_slug: 'tips',
  tags: ['career-english'],
  reading_time_minutes: 7,
  is_featured: true,
  seo_title: 'الذكاء العاطفي للقادة - 5 ركائز EQ للقائد الناجح',
  seo_description: 'دليل الذكاء العاطفي للقادة: الوعي الذاتي، التنظيم، التحفيز، التعاطف، المهارات الاجتماعية، وكيف تطوّر EQ.',
  seo_keywords: ['الذكاء العاطفي','emotional intelligence','EQ للقادة','مهارات قيادة','goleman'],
  published_at: D('06-17'),
  content_ar: `# الذكاء العاطفي للقادة بالإنجليزية

90% من القادة المتفوقين لديهم EQ عالٍ. الذكاء التقني يفتح الباب، لكن الذكاء العاطفي يبقيك في الغرفة.

## ما هو الذكاء العاطفي؟

:::rule
**Emotional Intelligence (EQ)** = القدرة على فهم وإدارة عواطفك وعواطف الآخرين.
:::

عرّفه **Daniel Goleman** بـ 5 مكونات.

## الركيزة 1: Self-Awareness (الوعي الذاتي)

### التعريف:
معرفة عواطفك ونقاط قوتك وضعفك.

### علامات:
- تعرف ما تشعر به في كل لحظة
- تفهم تأثير عواطفك على الآخرين
- تعرف نقاط ضعفك بصدق

### كيف تطوّرها:
:::tip
1. **Journal**: اكتب يومياً عن عواطفك
2. **Pause**: قبل الرد، اسأل "ما الذي أشعر به؟"
3. **اطلب feedback** من الآخرين
4. **اختبارات نفسية**: MBTI, Big 5
:::

## الركيزة 2: Self-Regulation (التنظيم الذاتي)

### التعريف:
السيطرة على ردود أفعالك العاطفية.

### علامات:
- لا تنفجر عند الغضب
- تتعامل مع التوتر بهدوء
- تفكر قبل أن تتكلم

### تقنيات:
:::example
**عند الغضب:**
1. تنفّس عميقاً 10 ثواني
2. اعدّ من 10 إلى 0
3. اسأل: "هل ردي سيكون مفيداً؟"
4. ارد بهدوء أو اطلب وقتاً
:::

## الركيزة 3: Motivation (التحفيز الداخلي)

### التعريف:
الدافع الداخلي للإنجاز (ليس فقط للمكافأة).

### علامات القادة المُحفَّزين:
- شغف بالعمل
- التفاؤل في الصعاب
- التزام بالأهداف

### كيف تطوّرها:
:::tip
- اعرف "لماذا" تفعل ما تفعله
- ضع أهدافاً مُلهمة (Why + What + How)
- احتفل بالانتصارات الصغيرة
- اقرأ سير الناجحين
:::

## الركيزة 4: Empathy (التعاطف)

### التعريف:
فهم ومشاركة عواطف الآخرين.

### الأنواع:
:::table
| Type | Meaning |
| --- | --- |
| Cognitive empathy | فهم الفكر |
| Emotional empathy | الشعور بنفس العاطفة |
| Compassionate empathy | الفهم + الفعل |
:::

### عبارات تعاطفية:
- "I can see this is difficult for you."
- "How are you really doing?"
- "What support do you need?"
- "Tell me what's on your mind."

### كيف تطوّرها:
:::tip
- **Listen actively** (لا تخطط ردك)
- **Read body language**
- **Ask questions** بدلاً من الافتراض
- **Put yourself in their shoes**
- **Read fiction** (يطوّر التعاطف!)
:::

## الركيزة 5: Social Skills (المهارات الاجتماعية)

### التعريف:
بناء علاقات قوية وإدارة الآخرين بفعالية.

### المهارات:
- **Communication** (التواصل)
- **Conflict resolution** (حل النزاعات)
- **Influence** (التأثير)
- **Inspiration** (الإلهام)
- **Teamwork** (العمل الجماعي)
- **Networking** (بناء الشبكات)

## EQ vs IQ

:::table
| IQ | EQ |
| --- | --- |
| ذكاء تقني | ذكاء عاطفي |
| ثابت تقريباً | يمكن تطويره |
| يحدد قبولك | يحدد ترقيتك |
| 20% من النجاح | 80% من النجاح |
:::

## EQ في القيادة

### القائد عالي EQ:
:::tip
- يدير عواطفه في الأزمات
- يفهم احتياجات فريقه
- يحلّ النزاعات بحكمة
- يبني ثقافة إيجابية
- يلهم الالتزام، لا يفرض الطاعة
:::

### القائد منخفض EQ:
:::warning
- ينفعل في الاجتماعات
- لا يفهم لماذا الفريق غير سعيد
- يعزل الموهوبين
- يخلق بيئة سامة
- يفقد المخلصين سريعاً
:::

## تطبيقات عملية

### في الاجتماع:
- لاحظ لغة جسد الفريق
- اطرح أسئلة مفتوحة
- أعط مساحة للجميع للحديث
- اعترف بالتوتر إن وُجد

### في الـ 1:1:
- ابدأ بسؤال شخصي حقيقي
- استمع 80%، تحدث 20%
- اسأل عن تحدياتهم العاطفية، لا التقنية فقط

### في الأزمة:
- ابقَ هادئاً (يهدّي الآخرين)
- اعترف بصعوبة الموقف
- ركّز على الحلول، لا اللوم
- أظهر الأمل

### في إعطاء feedback:
- ابدأ بالإيجابي
- كن محدداً، لا عاماً
- ركّز على السلوك، لا الشخص
- اقترح حلولاً

## مفردات EQ المهمة

:::table
| Term | Meaning |
| --- | --- |
| Self-awareness | الوعي الذاتي |
| Self-regulation | التنظيم الذاتي |
| Empathy | التعاطف |
| Compassion | الرحمة |
| Active listening | الاستماع النشط |
| Authenticity | الأصالة |
| Vulnerability | الانكشاف |
| Mindfulness | اليقظة الذهنية |
| Resilience | الصمود |
| Humility | التواضع |
:::

## كتب يجب قراءتها

- **Emotional Intelligence** — Daniel Goleman
- **Working with Emotional Intelligence** — Goleman
- **Primal Leadership** — Goleman, Boyatzis, McKee
- **Dare to Lead** — Brené Brown
- **Atlas of the Heart** — Brené Brown
- **The 7 Habits** — Stephen Covey

## أدوات لتطوير EQ

:::tip
1. **Daily Journaling**: 10 دقائق يومياً
2. **Meditation**: تطبيقات مثل Headspace
3. **Therapy / Coaching**: مساحة للنمو
4. **360 Feedback**: من زملاء ومرؤوسين
5. **EQ Assessment**: EQ-i 2.0, MSCEIT
:::

## تمرين يومي

:::example
**كل مساء، اسأل نفسك:**
1. ما العواطف التي شعرت بها اليوم؟
2. ما الذي أثارها؟
3. كيف تعاملت معها؟
4. ماذا كان يمكنني فعله بشكل أفضل؟
5. ما الذي أفعله غداً بشكل مختلف؟
:::

## أخطاء شائعة

:::warning
- إخفاء العواطف بدلاً من إدارتها
- التظاهر بالقوة الزائفة
- تجاهل عواطف الفريق
- ردود فعل فورية في الغضب
- عدم طلب الـ feedback
- اعتبار EQ "للنساء فقط" (خرافة)
:::

## الخلاصة

EQ مهارة قابلة للتطوير، وهي الفرق بين القائد العادي والاستثنائي. ابدأ بالوعي الذاتي، تعلّم التنظيم، طوّر التعاطف، واستمتع بالنتائج: فريق ملتزم، علاقات قوية، ونجاح مستدام.
`,
}),

make({
  title_ar: 'حل النزاعات في العمل بالإنجليزية - مهارة القائد الحكيم',
  title_en: 'Conflict Resolution at Work - Wise Leader Skill',
  slug: 'conflict-resolution-english',
  excerpt_ar: 'دليل عملي لحل النزاعات في العمل بالإنجليزية: التعرف على أنواع النزاعات، استراتيجيات الحل، والوصول إلى نتائج Win-Win.',
  excerpt_en: 'Master workplace conflict resolution in English.',
  category_slug: 'conversation',
  tags: ['career-english'],
  reading_time_minutes: 7,
  seo_title: 'حل النزاعات في العمل بالإنجليزية - استراتيجيات Win-Win',
  seo_description: 'دليل حل النزاعات في العمل بالإنجليزية: أنواع النزاعات، نموذج Thomas-Kilmann، عبارات قوية، وحلول Win-Win.',
  seo_keywords: ['حل النزاعات','conflict resolution','نزاعات العمل','وساطة','win-win'],
  published_at: D('06-18'),
  content_ar: `# حل النزاعات في العمل بالإنجليزية

النزاع في العمل أمر طبيعي وصحي إذا أُدير بحكمة. القائد الجيد يحوّل النزاع إلى فرصة للنمو.

## أنواع النزاعات

:::table
| Type | Example |
| --- | --- |
| Task conflict | اختلاف على كيفية تنفيذ مهمة |
| Process conflict | اختلاف على المنهجية |
| Relationship conflict | شخصي بين أفراد |
| Value conflict | اختلاف في القيم |
| Interest conflict | تعارض المصالح |
:::

## مراحل النزاع

:::rule
1. **Latent** (كامن): توتر تحت السطح
2. **Perceived** (مدرك): الأطراف يشعرون به
3. **Felt** (محسوس): عواطف قوية
4. **Manifest** (ظاهر): سلوكيات واضحة
5. **Aftermath** (ما بعد): النتائج
:::

## نموذج Thomas-Kilmann (5 استراتيجيات)

:::table
| Strategy | When to use |
| --- | --- |
| Avoiding (تجنب) | نزاع تافه / لا وقت |
| Accommodating (استيعاب) | الموضوع مهم لهم، ليس لك |
| Compromising (تسوية) | حل سريع مقبول |
| Competing (تنافس) | قرار حاسم / أزمة |
| Collaborating (تعاون) | حل Win-Win طويل الأمد |
:::

## خطوات حل النزاع

### الخطوة 1: Acknowledge the Conflict
:::example
"I sense there's some tension here. Let's talk about it."
:::

### الخطوة 2: Listen to Both Sides
- بشكل منفصل أولاً
- اطرح أسئلة مفتوحة
- لا تقاطع

### الخطوة 3: Identify the Root Cause
ليس "ما السلوك؟" بل **"لماذا؟"**

### الخطوة 4: Bring Them Together
في بيئة محايدة وآمنة.

### الخطوة 5: Facilitate Discussion
:::example
- "Each of you, share your perspective for 5 minutes."
- "What do you understand about the other's view?"
- "What's the common ground?"
:::

### الخطوة 6: Find Common Ground
- "What do you both want?"
- "What's the shared goal?"

### الخطوة 7: Agree on Action Plan
- محدد
- قابل للقياس
- بمواعيد

### الخطوة 8: Follow Up
- "How is the agreement working?"
- "Need any adjustments?"

## عبارات للوسيط

### الافتتاح:
- "Thanks for being here. I know this isn't easy."
- "My role is to help us find a path forward."
- "Let's set some ground rules."

### للقواعد:
- "Speak respectfully."
- "No interruptions."
- "Focus on the issue, not the person."
- "What's said here, stays here."

### للاستماع:
- "Tell me more about that."
- "Help me understand…"
- "What's important to you?"

### لإعادة التأطير:
- "So what I'm hearing is…"
- "It sounds like you both want…"
- "Is there a way to…?"

### للتوافق:
- "What can each of you commit to?"
- "How will we know this is working?"
- "What if X happens again?"

## التعامل مع نزاعات شائعة

### نزاع بين زميلين:
:::example
1. تحدّث مع كل واحد منفرداً
2. حدد الجوهر (ليس الأعراض)
3. أحضرهما معاً
4. وسّط بمهارة
5. اتفقا على عمل
6. تابع
:::

### نزاع مع رئيسك:
- تحدّث *في خاص*، لا أمام الجميع
- ابدأ بالاحترام: "I value our working relationship"
- استخدم "I" statements: "I feel concerned about…"
- اقترح حلولاً، لا تشتكي فقط

### نزاع مع مرؤوس:
- اسأل قبل الافتراض
- استمع بانفتاح
- ركّز على السلوك، لا الشخص
- ضع توقعات واضحة

### نزاع ثقافي/قيمي:
- اعترف بالاختلاف
- ابحث عن المشترك
- اتفقا على القواعد المهنية
- لا تحاول تغيير قيم الآخر

## التعامل مع المواقف الصعبة

### العميل/الزميل العدواني:
:::example
- ابقَ هادئاً (يخفّض النبرة)
- "I want to help. Let's discuss this calmly."
- إذا استمر: "I'd like to continue when we can talk respectfully."
:::

### الشخص الذي يتجنب المواجهة:
- "I notice you've been quiet about this."
- "Your perspective is important to me."
- "It's safe to share here."

### الشخص العاطفي جداً:
- "I see this is upsetting. Take a moment if you need."
- "Your feelings make sense."
- "Let's continue when you're ready."

## مهارات أساسية

### Active Listening:
:::tip
- ركّز 100% (أقفل الهاتف)
- لا تخطط ردك أثناء حديثهم
- أعد صياغة ما سمعت
- اسأل أسئلة توضيحية
:::

### "I" Statements:
:::example
- ❌ "You always interrupt me!"
- ✅ "I feel frustrated when I'm interrupted because I lose my train of thought."
:::

### إعادة التأطير (Reframing):
:::example
- ❌ "We disagree on everything."
- ✅ "We have different perspectives, which can lead to better solutions."
:::

## مفردات حل النزاعات

:::table
| Term | Meaning |
| --- | --- |
| Conflict | نزاع |
| Dispute | خلاف |
| Mediation | وساطة |
| Negotiation | تفاوض |
| Arbitration | تحكيم |
| Resolution | حل |
| Compromise | تسوية |
| Reconciliation | مصالحة |
| Win-Win | كلاهما يفوز |
| Common ground | أرضية مشتركة |
| De-escalation | تخفيف التصعيد |
:::

## متى تتدخل HR / الإدارة؟

:::warning
**اطلب تدخل أعلى عند:**
- التحرش
- التمييز
- العنف اللفظي/الجسدي
- النزاع المتكرر بين نفس الأشخاص
- تأثير على إنتاجية الفريق ككل
- نزاع بسبب سياسة شركة
:::

## كتب يجب قراءتها

- **Crucial Conversations** — Patterson, Grenny, McMillan
- **Difficult Conversations** — Stone, Patton, Heen
- **Getting to Yes** — Roger Fisher
- **Nonviolent Communication** — Marshall Rosenberg
- **The Anatomy of Peace** — Arbinger Institute

## أخطاء قاتلة

:::warning
- تجاهل النزاع (لا يختفي وحده!)
- التحيز لأحد الأطراف
- الحديث عنهم (gossip)
- اللوم الشخصي
- فرض حل بدون موافقة الأطراف
- عدم متابعة الاتفاق
:::

## نصيحة ذهبية

:::tip
**النزاع ليس عدوّاً، بل مرآة.**
يكشف فجوات في التواصل، تباين في القيم، أو ضعف في النظام.
استخدمه لتحسين فريقك ومؤسستك.
:::

## الخلاصة

حل النزاعات مهارة قيادية جوهرية. تعلّم النموذج، اطرح أسئلة، استمع بعمق، ووسّط بحكمة. ستحوّل التوترات إلى فرص نمو وروابط أقوى.
`,
}),

make({
  title_ar: 'فن التفويض للقادة بالإنجليزية - مفتاح التوسع',
  title_en: 'The Art of Delegation in English - Key to Scaling',
  slug: 'delegation-english-leadership',
  excerpt_ar: 'دليل شامل لفن التفويض الفعّال بالإنجليزية: متى تفوّض، لمن، كيف، وكيف تتغلب على الخوف من فقدان السيطرة.',
  excerpt_en: 'Master the art of effective delegation in English.',
  category_slug: 'tips',
  tags: ['career-english'],
  reading_time_minutes: 7,
  seo_title: 'فن التفويض للقادة بالإنجليزية - متى وكيف تفوّض؟',
  seo_description: 'دليل شامل للتفويض الفعّال: متى، لمن، كيف، التغلب على الخوف، أدوات الـ Delegation Matrix.',
  seo_keywords: ['التفويض','delegation','مدير فعّال','تفويض المهام','leadership skills'],
  published_at: D('06-19'),
  content_ar: `# فن التفويض للقادة بالإنجليزية

القائد الذي لا يفوّض = موظف بمسمى مدير. التفويض الفعّال يضاعف إنتاجيتك ويطوّر فريقك.

## لماذا القادة لا يفوّضون؟

:::warning
**أسباب شائعة (وكلها خاطئة!):**
- "أعمل أسرع منهم"
- "لن يفعلوها بشكل جيد"
- "لا وقت لشرحها"
- "ماذا سأفعل أنا إذن؟"
- "أخاف فقدان السيطرة"
:::

## فوائد التفويض الفعّال

:::tip
- **تركّز على ما يخصك**: استراتيجية، رؤية
- **تطوّر الفريق**: يكسبون مهارات جديدة
- **توسّع التأثير**: تنجز أكثر
- **تخفّض الإرهاق**: لا تحمل كل شيء
- **تبني خلفاء**: نجاحك مستدام
:::

## ما يجب أن تفوّضه

:::table
| Type | Examples |
| --- | --- |
| Routine tasks | تقارير دورية، الردود الروتينية |
| Tasks others can do | عمليات قابلة للتعليم |
| Development opportunities | تحديات لتطوير الفريق |
| Tasks you dislike | شيء آخر يحبه! |
| Tasks below your level | لا تكتب عرضاً ينبغي للمساعد كتابته |
:::

## ما لا تفوّضه

:::warning
- القرارات الاستراتيجية
- إدارة الأداء (تقييمات، إقالات)
- العلاقات الحساسة (مع كبار العملاء)
- المعلومات السرية
- المهام المرتبطة بقيمك الشخصية
:::

## نموذج المصفوفة (Eisenhower)

:::table
| | Urgent | Not Urgent |
| --- | --- | --- |
| Important | افعلها بنفسك | خطّط |
| Not Important | فوّضها! | احذفها |
:::

## مستويات التفويض (5 مستويات)

:::rule
1. **Do exactly as I say** — افعل ما أقول
2. **Research and report** — ابحث وأخبرني
3. **Recommend** — قدّم توصية، أنا أقرر
4. **Decide and inform** — قرّر وأخبرني
5. **Act** — قرّر ونفّذ بدون الحاجة للرجوع
:::

كيّف المستوى حسب نضج الموظف للمهمة.

## كيف تفوّض بفعالية

### الخطوة 1: اختر المهمة
- محددة وواضحة
- لها قيمة تعليمية للموظف

### الخطوة 2: اختر الشخص
- الذي يملك القدرة + الوقت
- يستفيد من التطوير

### الخطوة 3: اشرح بوضوح

#### استخدم نموذج 5W + H:
:::example
- **What**: ما المهمة بالضبط؟
- **Why**: لماذا مهمة؟
- **Who**: من المعنيون؟
- **When**: متى الموعد النهائي؟
- **Where**: أين تُعرض النتيجة؟
- **How**: ما الموارد المتاحة؟
:::

### الخطوة 4: امنح الصلاحيات
- صلاحية اتخاذ قرارات
- وصول للمعلومات
- ميزانية إن لزم

### الخطوة 5: ضع نقاط فحص (Checkpoints)
- ليس micromanaging
- اجتماعات قصيرة منتظمة
- "How's it going?"

### الخطوة 6: ادعم بدون تدخّل
- كن متاحاً للأسئلة
- لا تسحب المهمة عند أول عقبة
- اسمح بالخطأ (يتعلمون منه)

### الخطوة 7: قيّم وأشكر
- بعد الإنجاز، قيّم النتيجة
- اعطِ feedback صادق
- اشكرهم علناً

## عبارات التفويض

### للتفويض:
:::example
- "I'd like you to take ownership of [project]."
- "You're the right person for this. Can you handle it?"
- "I'm trusting you with this important task."
- "I want you to lead the [meeting/project]."
:::

### لتوضيح التوقعات:
- "Here's what success looks like…"
- "The deadline is [date]."
- "Feel free to make decisions about X, but check with me on Y."
- "Let's meet weekly to discuss progress."

### عند سؤال الموظف:
- "What do you think we should do?"
- "How would you approach this?"
- "I trust your judgment on this."

### عند الخطأ:
:::tip
**لا تعاقب** — استخدمها فرصة للتعلم.
:::
- "What did we learn from this?"
- "How will you handle it differently next time?"
- "What support do you need?"

## التغلب على الخوف من فقدان السيطرة

### قبل التفويض، اسأل نفسك:
:::example
- "ما أسوأ شيء يمكن أن يحدث؟"
- "هل هذا قابل للتراجع؟"
- "هل أنا أحتفظ بهذا لأنني أحبه فقط؟"
- "هل أمنع موظفي من النمو؟"
:::

## مفردات التفويض

:::table
| Term | Meaning |
| --- | --- |
| Delegate | يفوّض |
| Empower | يمكّن |
| Authority | صلاحية |
| Responsibility | مسؤولية |
| Accountability | مساءلة |
| Ownership | امتلاك |
| Autonomy | استقلالية |
| Trust | ثقة |
| Stretch assignment | مهمة تطوير |
| Hand off | تسليم |
:::

## الفرق بين Delegation و Dumping

:::warning
**Dumping** = "خذها وافعلها" بدون شرح أو دعم.
**Delegation** = شرح + صلاحيات + دعم + متابعة.
:::

## مصفوفة التفويض

:::table
| Skill / Will | Low Will | High Will |
| --- | --- | --- |
| **High Skill** | Coach to inspire | Delegate fully |
| **Low Skill** | Direct & supervise | Train & support |
:::

## أخطاء قاتلة

:::warning
1. **عدم التفويض** أصلاً
2. **Micromanaging** بعد التفويض
3. **سحب المهمة** عند أول مشكلة
4. **التفويض بدون صلاحيات**
5. **عدم وضع توقعات واضحة**
6. **النسيان متابعة**
7. **تفويض المهام السيئة فقط**
8. **عدم الشكر**
:::

## نصائح ذهبية

:::tip
1. **ابدأ صغيراً**: فوّض مهمة بسيطة أولاً
2. **اسأل**: "ماذا أفعل لا يُمكن لشخص آخر فعله؟"
3. **استثمر في التدريب**: الأسبوع الأول مكلف، السنة موفّرة
4. **اقبل أن النتيجة مختلفة عن طريقتك** (ليست بالضرورة أسوأ!)
5. **احتفل بنجاح فريقك** (نجاحهم = نجاحك)
:::

## كتب يجب قراءتها

- **The 4-Hour Workweek** — Tim Ferriss
- **Multipliers** — Liz Wiseman
- **The 7 Habits** — Stephen Covey
- **Turn the Ship Around** — David Marquet

## الخلاصة

التفويض ليس "تخلّياً عن المسؤولية"، بل **توزيع للقيمة**. تعلّم متى وكيف تفوّض، وستجد نفسك أكثر إنتاجية، وفريقك أكثر تطوراً، ومؤسستك أكثر قوة.
`,
}),

make({
  title_ar: 'تحفيز الفريق بالإنجليزية - أسرار القائد المُلهم',
  title_en: 'Motivating Your Team in English - Inspiring Leader Secrets',
  slug: 'motivating-team-english',
  excerpt_ar: 'دليل شامل لتحفيز الفريق بالإنجليزية: نظريات التحفيز، طرق عملية، التقدير، وبناء بيئة عمل ملهمة.',
  excerpt_en: 'Master team motivation strategies in English.',
  category_slug: 'tips',
  tags: ['career-english'],
  reading_time_minutes: 7,
  seo_title: 'تحفيز الفريق بالإنجليزية - 20 طريقة عملية',
  seo_description: 'دليل شامل لتحفيز الفريق: نظرية Maslow, Herzberg, التقدير، النمو، Drive، بناء بيئة ملهمة.',
  seo_keywords: ['تحفيز الفريق','team motivation','إلهام الموظفين','engagement','بيئة عمل ملهمة'],
  published_at: D('06-20'),
  content_ar: `# تحفيز الفريق بالإنجليزية - أسرار القائد المُلهم

الراتب يجلب الموظف للعمل، لكن **التحفيز** يجعله يعطي 100%.

## نظريات التحفيز الأساسية

### 1. هرم Maslow في العمل

:::table
| Level | What employees need |
| --- | --- |
| Physiological | Salary, benefits, safe workspace |
| Safety | Job security, fair contracts |
| Belonging | Team culture, inclusion |
| Esteem | Recognition, growth |
| Self-actualization | Meaningful work, mastery |
:::

### 2. نظرية Herzberg (Two-Factor)

:::rule
**Hygiene Factors** (تمنع عدم الرضا، لا تحفّز):
- Salary, working conditions, policies, supervision

**Motivators** (تحفّز فعلاً):
- Achievement, recognition, growth, responsibility, work itself
:::

### 3. نظرية Daniel Pink (Drive)

:::rule
**3 محفّزات داخلية:**
- **Autonomy** (استقلالية): التحكم بكيفية العمل
- **Mastery** (إتقان): التطور والتحدي
- **Purpose** (هدف): الإيمان برسالة أكبر
:::

## 20 طريقة عملية للتحفيز

### 1. اعرف موظفيك شخصياً
- ما يحفّز Sara قد لا يحفّز Ahmed
- استخدم 1:1 لتعرف دوافع كل شخص

### 2. عبّر عن الامتنان
:::example
- "Thank you for going the extra mile."
- "Your work made a real difference."
:::

### 3. تقدير محدد
:::warning
"Good job" غامض. كن محدداً!
:::
:::example
"Sarah, your presentation today was excellent. The way you handled the client's tough question impressed me."
:::

### 4. أعطِ صلاحيات
- ثق بقراراتهم
- لا تتدخل في التفاصيل

### 5. ربط العمل بالرسالة
- اعرض كيف تصنع أعمالهم فرقاً
- شارك قصص نجاح العملاء

### 6. وفّر فرص النمو
- تدريب
- مؤتمرات
- مشاريع تحدّي

### 7. كن قدوة
- اعمل بشغف
- التزم بالمواعيد
- اعترف بالأخطاء

### 8. احتفل بالانتصارات
- صغيرة وكبيرة
- علناً (Slack, اجتماعات)

### 9. استثمر في رفاهيتهم
- مرونة الساعات
- إجازات معقولة
- صحة نفسية

### 10. اطلب رأيهم
- في القرارات المهمة
- استمع فعلاً وطبّق

### 11. كن متاحاً
- باب مفتوح (literal أو virtual)
- ردود سريعة

### 12. أعطِ feedback إيجابي + بنّاء
- بانتظام
- لا تنتظر التقييم السنوي

### 13. ادعم تطورهم المهني
- خطة مسار وظيفي واضحة
- ترقيات عادلة

### 14. خلق ثقافة تعلم
- تشجيع المخاطرة المحسوبة
- اعتبار الفشل مدرسة

### 15. اعترف بإنجازاتهم علناً
- في Town Halls
- في LinkedIn
- في النشرة الداخلية

### 16. مكافآت متنوعة
- ليس مالاً فقط
- وقت إجازة، تقدير، فرص

### 17. حلّ النزاعات بسرعة
- لا تترك توتراً يكبر
- وسّط بحكمة

### 18. وفّر الأدوات الجيدة
- تقنية حديثة
- بيئة عمل مريحة

### 19. شجّع الـ Work-Life Balance
- لا ترسل إيميلات في الإجازات
- احترم وقتهم الشخصي

### 20. كن إنساناً
- تذكّر أعياد الميلاد
- اسأل عن العائلة
- شارك الأخبار الشخصية

## عبارات تحفيزية قوية

### للأداء العالي:
- "I'm so proud of what you've accomplished."
- "You set the bar high for the team."
- "Your dedication doesn't go unnoticed."

### للتحديات:
- "I believe in you."
- "You've got this."
- "Tough times don't last, tough people do."

### للنمو:
- "I see great potential in you."
- "Let's create a plan for your next level."
- "What can I do to support your growth?"

### للأخطاء:
- "What did you learn?"
- "How will you handle it differently?"
- "I trust you to fix this."

## أسوأ ما يقتل التحفيز

:::warning
1. **Micromanaging** (التدخل المفرط)
2. **عدم التقدير**
3. **سرقة الفضل**
4. **العدالة المفقودة** (محاباة)
5. **التواصل الضعيف**
6. **عدم النمو**
7. **بيئة سامة**
8. **مدير سيء**
:::

> "People don't leave companies, they leave managers." — Marcus Buckingham

## نظرية Self-Determination

:::rule
الموظفون مُحفَّزون داخلياً عند توفر:
- **Competence** (الكفاءة)
- **Autonomy** (الاستقلالية)
- **Relatedness** (الانتماء)
:::

## تحفيز الـ Remote Teams

:::tip
- **Daily check-ins** قصيرة
- **Virtual coffee chats**
- **Send physical gifts** لمنازلهم
- **Celebrate online**
- **Trust over surveillance**
- **Async-friendly culture**
:::

## أنواع المكافآت

:::table
| Type | Example |
| --- | --- |
| Monetary | Bonus, raise, stock options |
| Career | Promotion, new role, training |
| Recognition | Award, public praise |
| Time | Extra vacation, sabbatical |
| Experience | Conference, retreat |
| Personal | Gift, wellness package |
:::

## قياس انخراط الموظفين

:::table
| Tool | Purpose |
| --- | --- |
| eNPS (Employee NPS) | "Would you recommend us as employer?" |
| Engagement Survey | استبيانات سنوية |
| Pulse Surveys | كل أسبوع/شهر |
| 1:1 conversations | تغذية مباشرة |
| Exit interviews | لماذا غادروا |
:::

## كتب يجب قراءتها

- **Drive** — Daniel Pink
- **Multipliers** — Liz Wiseman
- **The Carrot Principle** — Adrian Gostick
- **First, Break All the Rules** — Marcus Buckingham
- **Radical Candor** — Kim Scott

## نصيحة ذهبية

:::tip
**الموظف المُحفَّز يُنتج 3 أضعاف.**
الاستثمار في التحفيز ليس "ترف"، بل أعلى عائد على الاستثمار.
:::

## الخلاصة

تحفيز الفريق فن وعلم. اعرف موظفيك، اعطِ التقدير، وفّر الاستقلالية، اربطهم بالرسالة، استثمر في نموهم. ستجد فريقاً يحقق المعجزات لأنه *يريد* لا لأنه *يجب*.
`,
}),

make({
  title_ar: 'التواصل القيادي بالإنجليزية - صوت القائد المؤثر',
  title_en: 'Leadership Communication in English - Influential Leader Voice',
  slug: 'leadership-communication-english',
  excerpt_ar: 'دليل التواصل القيادي بالإنجليزية: كيف تتحدث كقائد، تكتب رسائل قوية، تلقي خطباً مؤثرة، وتبني سرداً مقنعاً.',
  excerpt_en: 'Master leadership communication in English.',
  category_slug: 'conversation',
  tags: ['career-english','speaking-pronunciation'],
  reading_time_minutes: 7,
  seo_title: 'التواصل القيادي بالإنجليزية - صوت القائد المؤثر',
  seo_description: 'دليل التواصل القيادي بالإنجليزية: خطب، رسائل، Storytelling، صوت القائد، الكاريزما.',
  seo_keywords: ['التواصل القيادي','leadership communication','صوت القائد','executive communication'],
  published_at: D('06-21'),
  content_ar: `# التواصل القيادي بالإنجليزية

التواصل = 90% من القيادة. كلماتك تشكّل ثقافة فريقك، تحفّز الإنجاز، وتبني (أو تهدم) الثقة.

## أنواع التواصل القيادي

:::table
| Type | Use |
| --- | --- |
| Vision communication | إلهام الفريق برؤية |
| Strategic communication | شرح الاستراتيجية |
| Crisis communication | إدارة الأزمات |
| Change communication | قيادة التغيير |
| Performance communication | تغذية راجعة |
| Inspirational | الخطب الكبرى |
| Tactical | التعليمات اليومية |
:::

## أساسيات التواصل القيادي

### 1. كن واضحاً
:::rule
الوضوح > الذكاء.
رسالة بسيطة مفهومة > رسالة معقدة لا تُفهم.
:::

### 2. كن صادقاً
- اعترف بالأخطاء
- لا تخفي الأخبار السيئة
- شارك المعلومات بشفافية

### 3. كن متّسقاً
- ما تقوله = ما تفعله
- لا تناقض في الرسائل

### 4. كن مُلهماً
- ابدأ بـ Why (Simon Sinek)
- استخدم القصص
- ارسم صورة المستقبل

## بنية الخطاب القيادي

### القالب الكلاسيكي:

:::example
**Opening (Hook):**
"Three years ago, when I joined this company, we were ranked #15. Today, we're #3. Here's how we get to #1."

**Vision:**
"I see a future where our product is used by every person on the planet."

**Reality:**
"Right now, we have [challenges]. But we also have [strengths]."

**Strategy:**
"Our path forward involves three pillars: [1, 2, 3]."

**Call to Action:**
"I'm asking each of you to [specific action]."

**Inspiration:**
"Together, we will achieve what others said was impossible."
:::

## فن الـ Storytelling القيادي

:::rule
الناس يتذكرون القصص 22 مرة أكثر من الحقائق.
:::

### بنية القصة (Hero's Journey):
1. **الوضع الحالي** (المشكلة)
2. **الدعوة للمغامرة** (لماذا التغيير)
3. **التحديات** (ما سنواجهه)
4. **التحول** (كيف ننتصر)
5. **الانتصار** (الصورة المُلهمة)

### مصادر القصص:
- قصص شخصية
- قصص العملاء
- قصص الموظفين
- قصص قادة عظام

## التواصل في المواقف المختلفة

### في الأزمات:
:::tip
**القاعدة 5C:**
- **C**alm (هدوء)
- **C**lear (وضوح)
- **C**ompassionate (تعاطف)
- **C**onfident (ثقة)
- **C**ommitted (التزام)
:::

:::example
"Team, we're facing a serious challenge. Here's what we know, what we're doing, and how I need your help."
:::

### عند الأخبار السيئة:
- لا تخفِ الحقيقة
- اعترف بالألم
- اشرح السياق
- ركّز على الأمام

:::example
"I have difficult news. We've decided to [change]. I know this is hard. Here's why we made this decision, and how we'll move forward together."
:::

### عند الأخبار الجيدة:
- شارك بحماس
- اعترف بالفريق
- اربطها بالرؤية الكبرى

:::example
"I have incredible news! We hit our quarterly target — exceeded by 15%. This is YOUR achievement. Each of you contributed. Here's what's next…"
:::

## كتابة Memos قيادية

### القالب:
:::example
**TO**: All Employees
**FROM**: [Your Name], CEO
**DATE**: [Date]
**SUBJECT**: [Clear subject]

**Opening**: One-sentence summary

**Context**: Why am I writing?

**Key Points**:
1. [Point]
2. [Point]
3. [Point]

**Action Required**: What do I need from you?

**Closing**: Inspiration / next steps

[Signature]
:::

## نصائح للخطاب الجماهيري

:::tip
- **ابدأ بـ Hook** (سؤال، قصة، إحصائية)
- **3 نقاط رئيسية فقط** (الناس تنسى أكثر من 3)
- **انتقالات واضحة** بين النقاط
- **اختم بقوة** (Call to Action)
- **تدرّب** 5-10 مرات قبل العرض
:::

## لغة الجسد القيادية

### القائد المؤثر:
:::table
| ✅ افعل | ❌ لا تفعل |
| --- | --- |
| اتصل بالعين | انظر للأرض |
| قف منتصباً | انحنِ |
| ابتسم | تجمّد |
| استخدم يديك | اجمعها أمامك |
| تنفّس بهدوء | لاهث |
| تحرّك | جامد |
:::

## صوت القائد

### التدريب على الصوت:
- **الـ Volume**: مسموع لكن غير صارخ
- **الـ Pace**: ليس سريعاً (يدل على توتر)
- **الـ Pitch**: نبرة منخفضة قليلاً (سلطة)
- **الـ Pauses**: استخدم الصمت بقوة

## أسرار الـ Charisma

:::rule
**Charisma = Presence + Power + Warmth**
- **Presence**: الحضور الكامل (لا ذهن في مكان آخر)
- **Power**: الثقة (لغة جسد، لغة قوية)
- **Warmth**: الود (الابتسامة، الاهتمام بالآخر)
:::

## كلمات قوية يستخدمها القادة

:::table
| كلمات قوية | بدلاً من |
| --- | --- |
| Achieve | get |
| Empower | let |
| Cultivate | grow |
| Champion | support |
| Spearhead | lead |
| Orchestrate | manage |
| Forge | make |
| Galvanize | motivate |
:::

## تجنّب هذه الكلمات

:::warning
- "Maybe" / "I think" (يقلل من السلطة)
- "Just" ("I just wanted to…")
- "Sorry" (إلا عند الاعتذار الفعلي)
- "Like" (filler word)
- "Um, ah" (تردد)
- "Actually" (defensive)
:::

## التواصل في Town Hall

### بنية ناجحة:
:::example
**Opening (5 min)**: Welcome + agenda
**Business Update (10 min)**: Numbers, achievements
**Strategic Update (10 min)**: What's next, why
**Recognition (10 min)**: Highlight team members
**Q&A (20 min)**: Open floor
**Closing (5 min)**: Inspiration + Call to Action
:::

## التواصل عبر الـ Email

:::tip
- **Subject**: واضح وقصير
- **Opening**: شخصي
- **Body**: 5 أسطر بحد أقصى
- **CTA**: ما الفعل المطلوب؟
- **Tone**: ودود وحازم
:::

## التواصل في الـ All-Hands الافتراضي

:::tip
- **Camera ON** (يبني اتصالاً)
- **Engaging visuals** (لا شرائح نصية)
- **Polls and Q&A** (تفاعل)
- **Recording للذين فاتهم**
:::

## أخطاء قاتلة

:::warning
- التواصل الزائد (إيميلات لا تُقرأ)
- التواصل غير الكافي (الفريق في الظلام)
- اللغة المعقدة (تنفّر)
- الكذب (يُكتشف فوراً)
- إخفاء الأخبار السيئة (تتسرب أسوأ)
- التواصل من اتجاه واحد فقط
- استخدام Email للأمور العاطفية
:::

## كتب يجب قراءتها

- **Talk Like TED** — Carmine Gallo
- **Made to Stick** — Chip & Dan Heath
- **Start with Why** — Simon Sinek
- **The Power of Storytelling** — Jonah Sachs
- **Crucial Conversations** — Patterson, Grenny

## الخلاصة

التواصل القيادي مهارة قابلة للتطوير. كن واضحاً، صادقاً، مُلهماً. تعلّم Storytelling، اعمل على صوتك ولغة جسدك، تواصل بانتظام. ستلاحظ كيف تتحول كلماتك إلى نتائج وتأثير حقيقي.
`,
}),

make({
  title_ar: 'التفكير الاستراتيجي بالإنجليزية - عقلية القائد التنفيذي',
  title_en: 'Strategic Thinking in English - Executive Mindset',
  slug: 'strategic-thinking-english',
  excerpt_ar: 'دليل التفكير الاستراتيجي بالإنجليزية: من التكتيك إلى الاستراتيجية، تحليل SWOT، Porter Five Forces، وبناء رؤية بعيدة المدى.',
  excerpt_en: 'Master strategic thinking with English frameworks.',
  category_slug: 'tips',
  tags: ['career-english'],
  reading_time_minutes: 7,
  seo_title: 'التفكير الاستراتيجي بالإنجليزية - أدوات SWOT و Porter',
  seo_description: 'دليل التفكير الاستراتيجي: SWOT، Porter, Blue Ocean, BCG Matrix, Vision, Mission, Strategy.',
  seo_keywords: ['التفكير الاستراتيجي','strategic thinking','SWOT','استراتيجية الأعمال','Porter five forces'],
  published_at: D('06-22'),
  content_ar: `# التفكير الاستراتيجي بالإنجليزية

الفرق بين Manager و Executive؟ التفكير الاستراتيجي. القادة لا يفكرون فقط في الأسبوع القادم، بل في 5 سنوات قادمة.

## ما هو التفكير الاستراتيجي؟

:::rule
**Strategic Thinking** = القدرة على رؤية الصورة الكبيرة، توقع المستقبل، واتخاذ قرارات تخدم الأهداف بعيدة المدى.
:::

## الفرق بين Tactical و Strategic

:::table
| Tactical | Strategic |
| --- | --- |
| قصير المدى (أسبوع) | طويل المدى (سنوات) |
| كيف نفعل؟ | لماذا نفعل؟ |
| تنفيذ | تخطيط |
| Manager | Executive |
| تفاصيل | صورة كبيرة |
:::

## مكوّنات الاستراتيجية

:::rule
1. **Vision** (الرؤية): إلى أين نذهب؟
2. **Mission** (الرسالة): لماذا نوجد؟
3. **Values** (القيم): ما نؤمن به؟
4. **Goals** (الأهداف): ماذا نريد تحقيقه؟
5. **Strategy** (الاستراتيجية): كيف نصل؟
6. **Tactics** (التكتيكات): الإجراءات اليومية
:::

## أدوات التفكير الاستراتيجي

### 1. SWOT Analysis

:::table
| Internal | External |
| --- | --- |
| **S**trengths | **O**pportunities |
| **W**eaknesses | **T**hreats |
:::

أسئلة:
- **Strengths**: ما يميزنا؟
- **Weaknesses**: أين نضعف؟
- **Opportunities**: ما الفرص الخارجية؟
- **Threats**: ما يهددنا؟

### 2. PESTEL Analysis

:::table
| Factor | Examples |
| --- | --- |
| **P**olitical | تشريعات، استقرار |
| **E**conomic | التضخم، النمو |
| **S**ocial | ديموغرافيا، ثقافة |
| **T**echnological | تكنولوجيا جديدة |
| **E**nvironmental | استدامة، تغير مناخ |
| **L**egal | قوانين، لوائح |
:::

### 3. Porter's Five Forces

:::rule
لتحليل جاذبية صناعة:
1. **Threat of new entrants** (تهديد الداخلين)
2. **Bargaining power of suppliers** (قوة الموردين)
3. **Bargaining power of buyers** (قوة المشترين)
4. **Threat of substitutes** (تهديد البدائل)
5. **Industry rivalry** (التنافس الصناعي)
:::

### 4. BCG Matrix

:::table
| | Low Growth | High Growth |
| --- | --- | --- |
| **High Share** | Cash Cow | Star |
| **Low Share** | Dog | Question Mark |
:::

### 5. Blue Ocean Strategy

:::rule
- **Red Ocean**: التنافس في سوق موجود (دموي!)
- **Blue Ocean**: خلق سوق جديد (بدون منافسة)
:::

أمثلة Blue Ocean:
- Cirque du Soleil (ليس سيركاً تقليدياً)
- iPhone (ليس هاتفاً عادياً)
- Tesla (ليست سيارة عادية)

### 6. Value Chain Analysis

تحليل كل خطوة في إنتاج القيمة:
- **Inbound logistics** (لوجستيات داخلة)
- **Operations** (عمليات)
- **Outbound logistics** (لوجستيات خارجة)
- **Marketing & Sales**
- **Service**

### 7. Ansoff Matrix

:::table
| | Existing Product | New Product |
| --- | --- | --- |
| **Existing Market** | Penetration | Development |
| **New Market** | Development | Diversification |
:::

## مفردات استراتيجية

:::table
| Term | Meaning |
| --- | --- |
| Strategy | استراتيجية |
| Tactic | تكتيك |
| Initiative | مبادرة |
| Roadmap | خريطة طريق |
| Long-term | طويل المدى |
| Sustainable | مستدام |
| Competitive advantage | ميزة تنافسية |
| Differentiation | تمييز |
| Positioning | تموضع |
| Pivot | تحوّل |
| Disruption | تعطيل |
| Innovation | ابتكار |
| Synergy | تكامل |
| Leverage | استثمار |
| Scale | توسع |
:::

## كيف تطوّر التفكير الاستراتيجي

### 1. اقرأ على نطاق واسع
- ليس فقط في تخصصك
- التاريخ، الفلسفة، العلوم

### 2. اطرح أسئلة كبيرة
- "ماذا لو؟"
- "ما الفرضيات الخفية؟"
- "ماذا سيحدث بعد 10 سنوات؟"

### 3. تعلّم من الأخطاء
- اعمل Post-mortem
- اكتشف الأنماط
- وثّق الدروس

### 4. تواصل مع متنوعين
- اخرج من فقاعتك
- استمع لخبراء آخرين
- تحدّ افتراضاتك

### 5. خذ وقتاً للتفكير
- لا تكن منشغلاً دائماً
- خصص ساعة أسبوعياً للتفكير
- مارس التأمل

## أسئلة الاستراتيجية

### للوضع الحالي:
- "Where are we today?"
- "What's working? What's not?"
- "Who are our customers? What do they need?"

### للوضع المستقبلي:
- "Where do we want to be in 5 years?"
- "What does success look like?"
- "Who do we need to become?"

### للفجوة:
- "What stands between us and our goal?"
- "What capabilities do we need to build?"
- "What must we stop doing?"

### للموارد:
- "What investments are needed?"
- "What's our risk tolerance?"
- "Who are our partners?"

## بناء استراتيجية عملية

### الخطوة 1: تحليل الوضع
- SWOT
- PESTEL
- Customer insights
- Competitive analysis

### الخطوة 2: تحديد الرؤية
- صورة المستقبل
- مُلهمة وواقعية
- 3-5 سنوات

### الخطوة 3: صياغة الاستراتيجية
- اختيارات واضحة
- ما لن نفعله مهم بقدر ما سنفعله
- 3-5 ركائز

### الخطوة 4: ترجمتها لخطط
- OKRs أو KPIs
- مشاريع وأولويات
- ميزانية وموارد

### الخطوة 5: التنفيذ
- اتصال متكرر
- متابعة دقيقة
- تعديل مستمر

## أمثلة على استراتيجيات شهيرة

:::table
| Company | Strategy |
| --- | --- |
| Apple | Premium products + ecosystem |
| Walmart | Lowest prices + scale |
| IKEA | Affordable design + flat-pack |
| Tesla | Electric + self-driving |
| Amazon | Customer obsession + invest in growth |
| Netflix | Content + global scale |
:::

## مفاهيم متقدمة

### Strategic Foresight
- التنبؤ بالمستقبل بقصد التخطيط

### Scenario Planning
- بناء سيناريوهات متعددة (متفائل، متشائم، محتمل)

### Game Theory
- تحليل قرارات اللاعبين الآخرين

### Systems Thinking
- رؤية الترابطات والـ feedback loops

## القائد الاستراتيجي

:::tip
- **يفكر بـ 3 خطوات للأمام**
- **يربط القرارات اليومية بالرؤية الكبيرة**
- **يقول لا للأشياء الكثيرة** ليقول نعم للقليل المهم
- **يستثمر في تطوير الفريق**
- **يتعلم من المنافسين**
:::

## أخطاء استراتيجية شائعة

:::warning
- التركيز على القصير دون الطويل
- محاولة فعل كل شيء (no focus)
- نسخ المنافسين (no differentiation)
- تجاهل التغييرات الخارجية
- عدم تنفيذ الاستراتيجية (تبقى وثيقة فقط)
- عدم مراجعة الاستراتيجية دورياً
:::

## كتب يجب قراءتها

- **Good Strategy / Bad Strategy** — Richard Rumelt
- **Playing to Win** — A.G. Lafley
- **Blue Ocean Strategy** — Kim & Mauborgne
- **Competitive Strategy** — Michael Porter
- **The Innovator's Dilemma** — Clayton Christensen
- **Thinking in Systems** — Donella Meadows

## الخلاصة

التفكير الاستراتيجي مهارة قابلة للتطوير. تعلّم الأدوات (SWOT, Porter, Blue Ocean)، اطرح أسئلة كبيرة، اقرأ بعمق، تواصل مع متنوعين. ستجد نفسك تنتقل من Manager إلى Executive.
`,
}),

make({
  title_ar: 'اتخاذ القرار للقادة بالإنجليزية - فن القرار الحكيم',
  title_en: 'Decision-Making for Leaders in English - Art of Wise Decisions',
  slug: 'decision-making-english-leaders',
  excerpt_ar: 'دليل اتخاذ القرار للقادة بالإنجليزية: نماذج عقلانية، التحيزات المعرفية، اتخاذ القرار في الغموض، والتعامل مع الندم.',
  excerpt_en: 'Master decision-making for leaders in English.',
  category_slug: 'tips',
  tags: ['career-english'],
  reading_time_minutes: 7,
  seo_title: 'اتخاذ القرار للقادة بالإنجليزية - نماذج وأدوات',
  seo_description: 'دليل اتخاذ القرار: نماذج عقلانية، تحيزات معرفية، قرار في الغموض، Premortem, Decision Trees.',
  seo_keywords: ['اتخاذ القرار','decision making','قرار قيادي','decision frameworks'],
  published_at: D('06-23'),
  content_ar: `# اتخاذ القرار للقادة بالإنجليزية

القادة يتخذون قرارات بمعدل عالٍ. جودة قراراتك تحدد جودة قيادتك.

## أنواع القرارات

:::table
| Type | Example |
| --- | --- |
| Strategic | استراتيجية الشركة (سنوات) |
| Tactical | تنفيذ الاستراتيجية (شهور) |
| Operational | يومية (ساعات) |
| Reversible | يمكن التراجع |
| Irreversible | لا يمكن التراجع |
| High-stakes | عواقب كبيرة |
| Low-stakes | عواقب صغيرة |
:::

## نموذج اتخاذ القرار العقلاني

:::rule
**6 خطوات:**
1. **Define** the problem
2. **Gather** information
3. **Identify** alternatives
4. **Evaluate** alternatives
5. **Choose** the best
6. **Implement** and review
:::

## أدوات اتخاذ القرار

### 1. Pros and Cons List
الأبسط لكن الأكثر فعالية للقرارات اليومية.

### 2. Decision Matrix
:::example
| Criteria (Weight) | Option A | Option B | Option C |
| --- | --- | --- | --- |
| Cost (3) | 4 | 5 | 3 |
| Speed (4) | 5 | 3 | 4 |
| Quality (5) | 4 | 5 | 3 |
| **Total** | 52 | 52 | 39 |
:::

### 3. Decision Tree
رسم بياني يُظهر كل القرارات والنتائج المحتملة.

### 4. Cost-Benefit Analysis
حسابي:
- جمع الفوائد المتوقعة
- جمع التكاليف
- إذا الفائدة > التكلفة → نفّذ

### 5. SWOT للقرار
- ما نقاط القوة في هذا الخيار؟
- نقاط الضعف؟
- الفرص؟
- التهديدات؟

### 6. Premortem
:::tip
**قبل القرار**، تخيّل أنه فشل:
- لماذا فشل؟
- ما الذي يمكن أن يحدث؟
- كيف نمنع ذلك؟
:::

## تحيزات معرفية شائعة (Cognitive Biases)

:::warning
**احذر منها!**
:::

### 1. Confirmation Bias
البحث عن معلومات تؤكد ما تعتقده مسبقاً.
**الحل**: ابحث عن أدلة معاكسة.

### 2. Anchoring Bias
التأثر بأول رقم/معلومة.
**الحل**: اطلع على عدة وجهات نظر.

### 3. Availability Heuristic
الاعتقاد أن الأمثلة الحديثة هي الأكثر احتمالاً.
**الحل**: انظر للبيانات، ليس الذكريات.

### 4. Sunk Cost Fallacy
الاستمرار في فاشل لأنك "أنفقت كثيراً".
**الحل**: قرّر بناءً على المستقبل، ليس الماضي.

### 5. Overconfidence
المبالغة في الثقة بالحكم الذاتي.
**الحل**: اطلب رأي الآخرين.

### 6. Groupthink
الموافقة على رأي المجموعة لتجنب النزاع.
**الحل**: شجّع النقد البنّاء.

### 7. Status Quo Bias
تفضيل البقاء على الوضع الحالي.
**الحل**: اسأل "لو كنا نبدأ من الصفر، ماذا نختار؟"

### 8. Loss Aversion
الخوف من الخسارة > حب الربح.
**الحل**: قارن بموضوعية.

## نموذج Eisenhower للأولويات

:::table
| | Urgent | Not Urgent |
| --- | --- | --- |
| **Important** | Do now | Schedule |
| **Not Important** | Delegate | Eliminate |
:::

## القرار في الغموض (VUCA World)

:::rule
**VUCA**:
- **V**olatile (متقلب)
- **U**ncertain (غير مؤكد)
- **C**omplex (معقد)
- **A**mbiguous (غامض)
:::

### استراتيجيات:
1. **Embrace uncertainty** — لا توجد إجابة كاملة
2. **Make small bets** — جرّب على نطاق صغير
3. **Iterate quickly** — تعلّم وعدّل
4. **Diverse perspectives** — اسمع آراء مختلفة
5. **Reversibility test** — هل يمكن التراجع؟

## نموذج Bezos للقرارات

:::rule
**Two types of decisions:**
- **Type 1 (One-way doors)**: لا يمكن التراجع → فكّر طويلاً
- **Type 2 (Two-way doors)**: يمكن التراجع → قرّر بسرعة
:::

## تجنّب التحليل المفرط (Analysis Paralysis)

:::warning
**علامات:**
- تجمع معلومات بلا نهاية
- تؤجل القرار باستمرار
- تخاف من الخطأ
- لا تثق بحدسك
:::

### الحلول:
:::tip
- ضع موعداً نهائياً للقرار
- 70% رأي كافٍ (Bezos)
- اقبل أن قرارك قد يكون خاطئاً
- تذكّر: عدم القرار = قرار
:::

## الحدس (Intuition) في القرار

:::rule
الحدس ليس "تخمين"، بل **خبرة مكثفة** يستخدمها العقل اللاواعي.
:::

### متى تثق بحدسك:
- لديك خبرة عميقة في المجال
- الموقف مألوف
- البيانات شحيحة
- الوقت ضيق

### متى لا تثق به:
- مجال جديد عليك
- قرار بمعطيات معقدة
- عواقب كبيرة وقابلة للتحليل

## القرار الجماعي

### مزاياه:
- معلومات أكثر
- وجهات نظر متنوعة
- التزام أعلى بالتنفيذ

### عيوبه:
- بطيء
- Groupthink
- تخفيف المسؤولية

### تقنيات للحوارات الجماعية:
- **Brainstorming** (طرح أفكار)
- **Devil's Advocate** (المعارض)
- **Six Thinking Hats** (إدوارد دي بونو)
- **Delphi Method** (آراء خبراء بشكل منفصل)

## كيف تتعامل مع القرار الخاطئ

:::tip
1. **اعترف بسرعة** (لا تنكر)
2. **اعتذر إذا لزم**
3. **خفّف الضرر**
4. **تعلّم الدرس**
5. **انطلق للأمام**
:::

> "I make mistakes; I'll be the second to admit it." — Jean Kerr

## مفردات اتخاذ القرار

:::table
| Term | Meaning |
| --- | --- |
| Decision | قرار |
| Choice | اختيار |
| Option | خيار |
| Alternative | بديل |
| Trade-off | مقايضة |
| Risk | مخاطر |
| Uncertainty | عدم يقين |
| Bias | تحيز |
| Heuristic | حكم بدائي |
| Consensus | إجماع |
| Override | إلغاء |
| Veto | اعتراض |
:::

## عبارات للقرارات

### عند طرح القرار:
- "After careful consideration, I've decided to…"
- "Based on the data, the best path forward is…"
- "Given the trade-offs, we'll go with…"

### عند الحاجة لمزيد من المعلومات:
- "I need more information before deciding."
- "Let me think on this overnight."
- "Can you bring me data on X?"

### عند التراجع:
- "I've changed my mind, and here's why."
- "New information has changed my decision."
- "I made a mistake, and we're correcting course."

## كتب يجب قراءتها

- **Thinking, Fast and Slow** — Daniel Kahneman
- **Decisive** — Chip & Dan Heath
- **Predictably Irrational** — Dan Ariely
- **Black Box Thinking** — Matthew Syed
- **Noise** — Kahneman, Sibony, Sunstein
- **The Art of Choosing** — Sheena Iyengar

## نصيحة ذهبية

:::tip
**القرار الجيد ≠ النتيجة الجيدة دائماً.**
- قرار جيد بنتيجة سيئة (سوء حظ)
- قرار سيء بنتيجة جيدة (حظ سعيد)

قيّم *جودة العملية*، ليس فقط النتيجة.
:::

## الخلاصة

اتخاذ القرار مهارة. تعلّم الأدوات، احذر التحيزات، تقبّل الغموض، وثق بحدسك المُدرّب. ستصبح قائداً يتخذ قرارات حكيمة في السراء والضراء.
`,
}),

make({
  title_ar: 'الخطابة العامة للقادة بالإنجليزية - فن التحدث الجماهيري',
  title_en: 'Public Speaking for Leaders in English',
  slug: 'public-speaking-leaders-english',
  excerpt_ar: 'دليل الخطابة العامة للقادة بالإنجليزية: التحضير، البنية، التغلب على الخوف، لغة الجسد، وتقنيات TED Talks.',
  excerpt_en: 'Master public speaking for leaders in English.',
  category_slug: 'conversation',
  tags: ['career-english','speaking-pronunciation'],
  reading_time_minutes: 7,
  seo_title: 'الخطابة العامة للقادة بالإنجليزية - تقنيات TED Talks',
  seo_description: 'دليل الخطابة العامة للقادة: تحضير، بنية، التغلب على الخوف، تقنيات TED Talks، Steve Jobs، Obama.',
  seo_keywords: ['الخطابة العامة','public speaking','TED talks','خطب قيادية'],
  published_at: D('06-24'),
  content_ar: `# الخطابة العامة للقادة بالإنجليزية

القائد الذي لا يجيد الخطابة محدود التأثير. الخطابة الجيدة مهارة قابلة للتطوير، وليست موهبة فطرية.

## لماذا الخطابة مهمة للقادة؟

:::rule
- **تكسب الثقة**: من الفريق والمستثمرين والعملاء
- **تلهم العمل**: تحرّك الناس
- **تبني سمعتك**: تصبح "Thought Leader"
- **تفتح فرصاً**: مؤتمرات، شراكات
:::

## التغلب على الخوف من الخطابة

:::warning
75% من الناس يخافون الخطابة أكثر من الموت!
لكن هذا الخوف **قابل للقهر**.
:::

### تقنيات للتحضير:
:::tip
1. **تدرّب 10 مرات** على الأقل
2. **سجّل نفسك** واستمع
3. **تخيّل النجاح** يومياً قبل العرض
4. **زر القاعة** قبل العرض
5. **تنفّس عميقاً** قبل الصعود
:::

### تقنيات أثناء الخطاب:
- ابدأ ببطء
- ركّز على وجوه ودودة
- استخدم *الصمت* بدلاً من "umm"
- تذكّر: الجمهور يدعمك

## بنية الخطاب الفعّال

### القالب الكلاسيكي:
:::example
**Opening (10%)**: Hook + إعلان الموضوع
**Body (75%)**: 3 نقاط رئيسية + قصص
**Closing (15%)**: تلخيص + Call to Action
:::

### نماذج بنية أخرى:

#### Problem-Solution-Benefit
1. حدد المشكلة بقوة
2. اعرض حلك
3. أظهر الفوائد

#### Past-Present-Future
1. كيف كنا؟
2. أين نحن الآن؟
3. إلى أين نتجه؟

#### Story-Lesson-Action
1. اروِ قصة
2. استخلص الدرس
3. ادعُ للعمل

## فن الـ Hook (الافتتاحية)

### أنواع Hooks:

#### 1. سؤال مثير
:::example
"Have you ever wondered why some teams achieve the impossible while others struggle with the basics?"
:::

#### 2. إحصائية صادمة
:::example
"Every year, 70% of change initiatives fail. I'm here to tell you why — and how to be in the 30%."
:::

#### 3. قصة شخصية
:::example
"Five years ago, I was fired from my dream job. Today, I run a company that just acquired that same employer."
:::

#### 4. اقتباس قوي
:::example
"Steve Jobs once said, 'Innovation distinguishes between a leader and a follower.' Today, let's talk about how to be a leader."
:::

#### 5. حقيقة غير متوقعة
:::example
"The number one reason employees leave is NOT money. It's something far more shocking."
:::

## فن الـ Storytelling

### بنية القصة (Hero's Journey):
:::rule
1. **The Setup** (الوضع العادي)
2. **The Challenge** (التحدي يظهر)
3. **The Struggle** (الصراع)
4. **The Insight** (اللحظة الفارقة)
5. **The Triumph** (الانتصار)
6. **The Lesson** (الدرس)
:::

### قصص يحبها الجمهور:
- قصصك الشخصية (الفشل أكثر من النجاح)
- قصص العملاء
- قصص شخصيات تاريخية
- قصص الفريق

## تقنيات TED Talks

:::tip
**18 دقيقة** هو الحد الأقصى المثالي.
- 1-2 فكرة رئيسية
- 1-2 قصص قوية
- 1-2 visuals مذهلة
- خاتمة لا تُنسى
:::

### وصفة TED:
1. **Topic worth sharing** (موضوع يستحق)
2. **Sharp idea** (فكرة محددة)
3. **Personal stories** (قصص شخصية)
4. **Conversational tone** (نبرة محادثة)
5. **Practiced delivery** (تدريب مكثف)

## لغة الجسد المؤثرة

:::table
| ✅ افعل | ❌ لا تفعل |
| --- | --- |
| اتصل بالعين 3-5 ثواني | تجنّب النظر |
| استخدم يديك بحرية | اجمعها أمامك |
| تحرّك بهدف | تجمّد |
| ابتسم في المناسب | تجهّم |
| قف منتصباً | انحنِ |
| تنفّس عميقاً | لاهث |
:::

## فن الصوت

### التغييرات الصوتية:
- **Volume**: ارفع/اخفض حسب الأهمية
- **Pace**: بطيء للنقاط المهمة، سريع للحماس
- **Pitch**: نبرة منخفضة للسلطة
- **Pauses**: استخدم الصمت بقوة!

### تجنّب:
- نبرة رتيبة
- "Filler words": umm, ah, like
- التحدث بسرعة
- الهمس

## شرائح ممتازة

:::tip
**قواعد Apple/TED:**
- 1 فكرة لكل شريحة
- خط كبير (32pt+)
- صور قوية بدلاً من نصوص
- 6×6 rule (6 سطور، 6 كلمات)
- خلفية بسيطة
:::

:::warning
**أكبر خطأ**: شرائح مليئة بالنصوص!
:::

## الإغلاق المؤثر (Memorable Close)

### تقنيات:

#### 1. Circle Back
عُد للقصة من البداية:
"At the start, I told you about my failure. Today, I shared the lessons. Now, I challenge YOU to use them."

#### 2. Call to Action واضح
"This week, do one thing: [specific action]."

#### 3. اقتباس مُلهم
"As Mandela said, 'It always seems impossible until it's done.' Now let's go and do it."

#### 4. سؤال للجمهور
"What will YOU do differently tomorrow?"

#### 5. رؤية مُلهمة
"Imagine a world where… That world starts with us, today."

## التعامل مع الأسئلة (Q&A)

### قبل الإجابة:
- استمع كاملاً
- كرر السؤال (لتأكد + الجمهور يسمع)
- توقف 2 ثانية للتفكير

### إذا عرفت:
- "Great question. The answer is…"

### إذا لم تعرف:
:::warning
**لا تخترع!**
:::
- "I don't have that data, but I'll follow up."
- "That's a great question I haven't considered. What's your view?"

### إذا السؤال عدائي:
- ابقَ هادئاً
- أعد الصياغة بحياد
- أجب بحقائق

## أسرار قادة عظام

### Steve Jobs:
- شغف يُعدي
- استخدم الـ "Rule of 3"
- "One More Thing"
- شرائح بصور وعدد كلمات قليلة

### Barack Obama:
- استخدام Pauses قوية
- Anaphora (تكرار العبارة)
- "Yes We Can"

### Simon Sinek:
- "Start with Why"
- بسيط ومباشر
- يستخدم الأسئلة

## كتب يجب قراءتها

- **Talk Like TED** — Carmine Gallo
- **The Presentation Secrets of Steve Jobs** — Carmine Gallo
- **Resonate** — Nancy Duarte
- **Made to Stick** — Chip & Dan Heath
- **Confessions of a Public Speaker** — Scott Berkun

## ممارسات يومية

:::tip
- **سجّل نفسك** يتحدث 5 دقائق يومياً
- **شاهد TED Talks** يومياً
- **تكلم بصوت عالٍ** عند القراءة
- **انضم لـ Toastmasters**
- **اطلب فرصاً للتحدث**
:::

## أخطاء قاتلة

:::warning
- عدم التحضير الكافي
- قراءة الشرائح
- تجاوز الوقت
- استخدام jargon
- النظر للساعة
- الاعتذار في البداية
- إنهاء بـ "OK that's it"
:::

## الخلاصة

الخطابة العامة مهارة مكتسبة. تعلّم البنية، احكِ قصصاً، اعمل على لغة جسدك وصوتك، وتدرّب يومياً. ستجد نفسك على منصات أكبر، وأبواب أكثر تُفتح أمامك.
`,
}),

make({
  title_ar: 'إدارة الأزمات بالإنجليزية - دليل القائد في وقت الشدائد',
  title_en: 'Crisis Management in English - Leader Guide in Tough Times',
  slug: 'crisis-management-english',
  excerpt_ar: 'دليل إدارة الأزمات بالإنجليزية: أنواع الأزمات، التواصل في الأزمة، اتخاذ القرار السريع، وحماية سمعة المؤسسة.',
  excerpt_en: 'Master crisis management in English.',
  category_slug: 'tips',
  tags: ['career-english'],
  reading_time_minutes: 7,
  seo_title: 'إدارة الأزمات بالإنجليزية - دليل القائد المحنك',
  seo_description: 'دليل شامل لإدارة الأزمات بالإنجليزية: أنواع الأزمات، التواصل، القرارات، حماية السمعة، التعافي.',
  seo_keywords: ['إدارة الأزمات','crisis management','crisis communication','قيادة في الأزمات'],
  published_at: D('06-25'),
  content_ar: `# إدارة الأزمات بالإنجليزية

الأزمة تكشف القائد الحقيقي. كيف تتصرف في 24 ساعة من الأزمة قد يحدد مستقبل مؤسستك.

## أنواع الأزمات

:::table
| Type | Example |
| --- | --- |
| Operational | تعطّل أنظمة |
| Financial | إفلاس، خسائر فادحة |
| Reputational | فضيحة، تسريبات |
| Natural | كوارث طبيعية |
| Technological | اختراق سيبراني |
| Human resources | موت/استقالة قائد |
| Legal | دعاوى قضائية |
| Public health | جائحة |
| Cybersecurity | هجمات إلكترونية |
:::

## مراحل الأزمة

:::rule
1. **Pre-crisis** (ما قبل الأزمة): التحضير
2. **Crisis** (الأزمة): الاستجابة الفورية
3. **Post-crisis** (ما بعد الأزمة): التعافي والتعلم
:::

## التحضير للأزمة (Pre-Crisis)

:::tip
**لا تنتظر الأزمة لتفكر! حضّر قبلها.**
:::

### عناصر التحضير:
1. **Crisis Management Team** (فريق إدارة الأزمات)
2. **Crisis Communication Plan** (خطة التواصل)
3. **Spokesperson** (متحدث رسمي)
4. **Scenario Planning** (سيناريوهات محتملة)
5. **Drills** (تدريبات دورية)
6. **Contact Lists** (قوائم اتصال)
7. **Pre-approved Statements** (بيانات جاهزة)

## أول 24 ساعة من الأزمة

### الساعات الأولى (1-3):
:::example
1. **Acknowledge** (اعترف): لا تنكر
2. **Assess** (قيّم): ما الحقائق؟
3. **Assemble** (اجمع): فريق إدارة الأزمات
4. **Stabilize** (ثبّت): أوقف النزيف
:::

### الساعات (4-12):
- اجمع المعلومات
- اتصل بـ Stakeholders الرئيسيين
- جهّز البيان الأول
- تواصل مع الفريق

### الساعات (12-24):
- بيان رسمي للجمهور
- مؤتمر صحفي إن لزم
- تحديث الفريق
- مراقبة وسائل التواصل

## التواصل في الأزمة (Crisis Communication)

### القاعدة 5C:
:::rule
- **C**andor (صراحة): قل الحقيقة
- **C**ompassion (تعاطف): اعترف بالألم
- **C**ompetence (كفاءة): أظهر السيطرة
- **C**ommitment (التزام): تعهّد بالإصلاح
- **C**onsistency (اتساق): رسالة موحّدة
:::

### بنية بيان الأزمة:

:::example
**Acknowledge** the situation:
"We are aware of [incident]. We take this very seriously."

**Express empathy**:
"Our hearts go out to those affected."

**Take responsibility**:
"We accept full responsibility and apologize sincerely."

**Action**:
"Here's what we're doing immediately:
1. [Action]
2. [Action]
3. [Action]"

**Commitment**:
"We are committed to [long-term action] to ensure this never happens again."

**Update promise**:
"We will provide updates every [timeframe]."
:::

### ما يجب قوله:
:::tip
- "We are sorry" (اعتذار حقيقي)
- "Here are the facts" (شفافية)
- "We are doing X" (إجراءات)
- "We will update you" (التزام)
- "Lessons learned" (تعلّم)
:::

### ما يجب تجنّبه:
:::warning
- "No comment" (يفسّر بالذنب)
- "We can't discuss this" (يثير الشك)
- إلقاء اللوم على الآخرين
- التقليل من الحدث
- وعود لا يمكن الوفاء بها
- الانفعال أو الغضب
:::

## التواصل الداخلي

:::rule
**أولاً، تواصل مع موظفيك. ثم الجمهور.**
:::

### قنوات داخلية:
- All-hands emergency meeting
- Email from CEO
- Slack/Teams updates
- Manager talking points
- FAQ document

### رسالة CEO للموظفين:
:::example
"Team,

I want to address [crisis] directly with you.

What happened: [facts]
What we know: [what we know]
What we're doing: [actions]
What we ask of you: [requests]

I will hold a town hall tomorrow at [time] for questions.

Until then, please:
- Stay calm and focused
- Don't speak to media (refer to PR)
- Continue serving customers

Thank you for your trust and dedication."
:::

## التواصل الخارجي

### الجمهور المستهدف:
1. **Customers** (العملاء)
2. **Media** (الإعلام)
3. **Investors** (المستثمرون)
4. **Regulators** (الجهات التنظيمية)
5. **Partners** (الشركاء)
6. **Public** (الجمهور العام)

### المؤتمر الصحفي:
:::tip
- **CEO هو الذي يتحدث** (يُظهر جدية)
- **بيان قصير وواضح** (3-5 دقائق)
- **أسئلة محدودة** (10-15 دقيقة)
- **تمرّن أولاً!**
:::

## اتخاذ القرار في الأزمة

### نموذج OODA Loop:
:::rule
- **O**bserve (راقب)
- **O**rient (وجّه)
- **D**ecide (قرّر)
- **A**ct (نفّذ)
:::

### مبادئ:
:::tip
1. **سرعة > كمال**: 70% قرار سريع > 100% متأخر
2. **معلومات محدودة**: قرّر بما لديك
3. **قابل للتراجع**: ابدأ صغيراً
4. **استشر سريعاً**: لا تعزل نفسك
5. **وثّق كل شيء**: للمراجعة لاحقاً
:::

## التعامل مع وسائل التواصل

### مراقبة:
- Twitter, Facebook, LinkedIn
- مدونات وأخبار
- تعليقات العملاء
- مراجعات Glassdoor

### الاستجابة:
- ردود سريعة
- صادقة
- شخصية (ليس robotic)
- تحويل المحادثة لقنوات خاصة عند اللزوم

### عند الانتقاد:
- لا تتجادل
- شكر للملاحظات
- اعرض حلولاً
- اطلب فرصة للإصلاح

## أمثلة شهيرة (Case Studies)

### Tylenol (1982) — نموذج جيد:
- استدعاء فوري لكل المنتجات (350 مليون دولار)
- شفافية كاملة
- تطوير عبوة آمنة
- استعادت الثقة في 6 أشهر

### BP Deepwater Horizon (2010) — نموذج سيء:
- إنكار حجم المشكلة
- "I want my life back" — CEO
- عقود من تدهور السمعة

### United Airlines (2017) — نموذج سيء:
- دفاع عن الموقف
- اعتذار متأخر وضعيف
- خسر ملايين الدولارات

### Johnson & Johnson — نموذج جيد:
- "Our Credo" أولوية المرضى
- استدعاءات استباقية
- تواصل مفتوح

## التعافي بعد الأزمة (Post-Crisis)

### مراحل التعافي:
1. **Stabilization** (الاستقرار): العودة للوضع الطبيعي
2. **Investigation** (التحقيق): ما الذي حدث؟
3. **Learning** (التعلم): دروس مستفادة
4. **Improvement** (التحسين): تطبيق الإصلاحات
5. **Rebuilding Trust** (إعادة بناء الثقة)

### Post-Mortem Meeting:
:::example
- "What happened?"
- "Why did it happen?"
- "How did we respond?"
- "What worked?"
- "What didn't work?"
- "What will we do differently?"
:::

## مفردات إدارة الأزمات

:::table
| Term | Meaning |
| --- | --- |
| Crisis | أزمة |
| Emergency | طارئ |
| Disaster | كارثة |
| Incident | حادثة |
| Damage control | احتواء الأضرار |
| Containment | احتواء |
| Recovery | تعافي |
| Resilience | صمود |
| Reputation management | إدارة السمعة |
| Stakeholder | صاحب مصلحة |
| Spokesperson | متحدث رسمي |
| Press release | بيان صحفي |
| FAQ | أسئلة متكررة |
:::

## القائد في الأزمة

:::tip
**الصفات المطلوبة:**
- **Calm** (هدوء)
- **Decisive** (حاسم)
- **Transparent** (شفاف)
- **Empathetic** (متعاطف)
- **Visible** (حاضر، ليس مختبئاً)
- **Accountable** (مسؤول)
:::

## كتب يجب قراءتها

- **Crisis in Organizations** — Laurence Barton
- **The Crisis Manager** — Otto Lerbinger
- **Damage Control** — Eric Dezenhall
- **Trust Me, I'm Lying** — Ryan Holiday

## أخطاء قاتلة

:::warning
1. **الإنكار**
2. **الانتظار** قبل الرد
3. **عدم التحضير** مسبقاً
4. **اللوم على الآخرين**
5. **الاختفاء** كقائد
6. **الكذب** (يُكتشف!)
7. **عدم الاعتذار**
8. **عدم التعلم** من الأزمة
:::

## الخلاصة

الأزمة لا تختار وقتها، لكن استجابتك تختار نتيجتها. حضّر قبلها، تواصل بشفافية، اعترف بالخطأ، أصلح الضرر، تعلّم. ستخرج المؤسسة أقوى وأكثر مصداقية.
`,
}),

make({
  title_ar: 'القيادة الخادمة بالإنجليزية - فلسفة القائد العصري',
  title_en: 'Servant Leadership in English - Modern Leader Philosophy',
  slug: 'servant-leadership-english',
  excerpt_ar: 'دليل القيادة الخادمة (Servant Leadership) بالإنجليزية: المبادئ، الفرق عن القيادة التقليدية، وكيف تطبّقها في فريقك.',
  excerpt_en: 'Master servant leadership philosophy in English.',
  category_slug: 'tips',
  tags: ['career-english'],
  reading_time_minutes: 7,
  seo_title: 'القيادة الخادمة بالإنجليزية - أنا أخدم فريقي',
  seo_description: 'دليل القيادة الخادمة (Servant Leadership): المبادئ، التطبيق، أمثلة من Mandela وGandhi، وكيف تطبّقها.',
  seo_keywords: ['القيادة الخادمة','servant leadership','Robert Greenleaf','قائد خادم'],
  published_at: D('06-26'),
  content_ar: `# القيادة الخادمة بالإنجليزية

عكس النموذج التقليدي. القائد الخادم لا يقول "كيف يخدمني فريقي؟" بل **"كيف أخدم فريقي؟"**

## ما هي القيادة الخادمة؟

:::rule
**Servant Leadership** = فلسفة قيادة تضع *احتياجات الفريق* قبل احتياجات القائد.

ابتكرها **Robert Greenleaf** عام 1970.
:::

## الفرق عن القيادة التقليدية

:::table
| Traditional | Servant |
| --- | --- |
| القائد فوق | القائد أسفل (يدعم) |
| السلطة من الموقع | السلطة من الخدمة |
| "افعل ما أقول" | "كيف أساعدك؟" |
| التركيز على النتائج | التركيز على الناس |
| السيطرة | الثقة |
| قرارات فردية | قرارات تشاركية |
:::

## المبادئ الـ 10 (Greenleaf)

### 1. Listening (الاستماع)
:::rule
**اسمع لتفهم، ليس لترد.**
:::
- استماع نشط للفريق
- استماع لما يُقال وما لا يُقال
- اسأل أكثر مما تجيب

### 2. Empathy (التعاطف)
- ضع نفسك مكان الموظف
- تفهّم تحدياته
- لا تحكم سريعاً

### 3. Healing (الشفاء)
- ساعد على تجاوز الإصابات العاطفية
- أصلح العلاقات المكسورة
- اعتذر عند الخطأ

### 4. Awareness (الوعي)
- وعي ذاتي
- وعي بالفريق
- وعي بالموقف الأكبر

### 5. Persuasion (الإقناع)
- ✅ أقنع
- ❌ لا تأمر
- اشرح "لماذا"

### 6. Conceptualization (التصوّر)
- رؤية المستقبل
- التفكير الاستراتيجي
- الصورة الكبيرة

### 7. Foresight (البصيرة)
- توقّع التحديات
- تعلّم من الماضي
- خطط للمستقبل

### 8. Stewardship (الوصاية)
- أنت مسؤول عن الموارد والناس
- تترك المؤسسة أفضل مما وجدتها
- تخدم الجميع

### 9. Commitment to Growth (الالتزام بالنمو)
- استثمر في تطوير الفريق
- وفّر تدريباً
- خصص وقتاً للـ Mentoring

### 10. Building Community (بناء المجتمع)
- اخلق ثقافة فريق متماسكة
- شجّع التعاون
- احتفل بالنجاحات معاً

## أمثلة على قادة خدميين

:::table
| Leader | Contribution |
| --- | --- |
| Mahatma Gandhi | "Be the change" |
| Nelson Mandela | المصالحة بعد السجن |
| Martin Luther King Jr. | "I have a dream" |
| Mother Teresa | خدمة الفقراء |
| Dalai Lama | الرحمة |
| Howard Schultz (Starbucks) | "Partners" بدلاً من Employees |
| Herb Kelleher (Southwest) | الموظف أولاً |
| Cheryl Bachelder (Popeyes) | تحول الشركة بالخدمة |
:::

## كيف تطبّق Servant Leadership

### في 1:1 Meetings:
:::example
- "How are you really doing?"
- "What's challenging right now?"
- "How can I support you?"
- "What's getting in your way that I can remove?"
- "What do you need from me to succeed?"
:::

### في الاجتماعات:
- اطرح أسئلة، لا تفرض آراء
- اسمع للجميع
- ادعم أصواتاً مهمشة
- اعترف بإسهامات الفريق

### في القرارات:
- اطلب رأي الفريق
- شارك المنطق وراء القرار
- اعترف عند الخطأ

### في الأزمات:
- خذ المسؤولية
- لا تلقي اللوم على الفريق
- ادعم بدلاً من المعاقبة

## الفوائد

:::tip
**للموظفين:**
- ولاء أعلى (3 أضعاف)
- انخراط أعلى
- ابتكار أكثر
- صحة نفسية أفضل

**للمؤسسة:**
- خفض دوران الموظفين 50%
- إنتاجية أعلى
- خدمة عملاء أفضل
- نمو مستدام
:::

## التحديات

:::warning
**صعوبات تطبيق Servant Leadership:**
- ثقافة الشركة قد لا تدعم
- يبدو "ضعفاً" في عيون البعض
- يستهلك وقتاً أكثر
- يتطلب نضجاً عاطفياً
- لا يناسب كل المواقف (الأزمات الفورية)
:::

## مفاهيم خاطئة

### Servant Leadership ≠ Weakness
:::rule
القائد الخادم **حازم** عند اللزوم.
يخدم الفريق لا الكسالى.
:::

### Servant Leadership ≠ "Yes Man"
- يقول لا عند اللزوم
- يحاسب الفريق
- يطلب التميز

### Servant Leadership ≠ بدون توقعات
- يضع معايير عالية
- يتوقع الجدية
- يعاقب التقصير المتكرر

## عبارات للقائد الخادم

### الاهتمام:
- "How can I help you succeed?"
- "What do you need from me?"
- "Your wellbeing matters to me."

### التواضع:
- "I don't have all the answers."
- "I learned this from [team member]."
- "I made a mistake here."

### التمكين:
- "I trust your judgment."
- "You decide, I'll support."
- "Take the lead on this."

### الاعتراف:
- "Thank you for your hard work."
- "I see your contributions."
- "Your perspective is valuable."

## القياس

### كيف تعرف أنك قائد خادم؟

:::example
**اسأل فريقك:**
1. Do you trust me?
2. Do I listen to you?
3. Do I support your growth?
4. Do I remove obstacles for you?
5. Do you feel valued?

**اسأل نفسك:**
1. هل قراراتي تخدم الفريق أم نفسي؟
2. هل أعطي fail-safe environment؟
3. هل أعترف بالأخطاء؟
4. هل أتعلم من فريقي؟
5. هل أستثمر في نموهم؟
:::

## كتب يجب قراءتها

- **The Servant Leader** — Robert Greenleaf
- **Leaders Eat Last** — Simon Sinek
- **Dare to Serve** — Cheryl Bachelder
- **The Heart of Leadership** — Mark Miller
- **The Mind of the Leader** — Hougaard & Carter

## أمثلة عملية

### Howard Schultz (Starbucks):
- يسمي الموظفين "Partners"
- يوفّر تأمين صحي للجزئيين (نادر في أمريكا)
- منح أسهم لجميع Partners
- استمع للموظفين قبل القرارات

### Herb Kelleher (Southwest Airlines):
- "Employees first, customers second"
- ثقافة المرح والاحترام
- أقل دوران موظفين في الصناعة
- 47 سنة من الربحية المستمرة

## نصيحة ذهبية

:::tip
**القائد الخادم لا يفقد سلطته، بل يكسب احتراماً ودعماً.**
الناس تتبع من يخدمها بصدق، أكثر بكثير من يأمرها بسلطة.
:::

## أخطاء شائعة

:::warning
- الخلط بين الخدمة والضعف
- محاولة إرضاء الجميع
- عدم وضع حدود
- إهمال النتائج
- التضحية الذاتية المفرطة (احترق!)
- نسيان الحاجة لاتخاذ قرارات صعبة
:::

## الخلاصة

Servant Leadership فلسفة قوية للقرن 21. الناس لا يريدون رؤساء، بل قادة يخدمونهم ويلهمونهم. ابدأ بسؤال "كيف أخدم فريقي؟"، وستلاحظ تحولاً في الثقة، الإنتاجية، والولاء.
`,
}),

make({
  title_ar: 'القيادة النسائية بالإنجليزية - دليل المرأة القائدة',
  title_en: "Women's Leadership in English - Female Leader Guide",
  slug: 'women-leadership-english',
  excerpt_ar: 'دليل القيادة النسائية بالإنجليزية: التغلب على التحديات، بناء الثقة، التفاوض، والقيادة بأسلوبك الفريد.',
  excerpt_en: "Master women's leadership in English.",
  category_slug: 'tips',
  tags: ['career-english'],
  reading_time_minutes: 7,
  seo_title: 'القيادة النسائية بالإنجليزية - دليل المرأة القائدة',
  seo_description: 'دليل القيادة النسائية: التحديات، الثقة، التفاوض، Imposter Syndrome، ميشيل أوباما، شيريل سانبدرغ.',
  seo_keywords: ['القيادة النسائية','women leadership','المرأة القائدة','female leaders'],
  published_at: D('06-27'),
  content_ar: `# القيادة النسائية بالإنجليزية

النساء يقدن بنجاح في كل المجالات. هذا الدليل يساعد القائدات على التميز رغم التحديات الفريدة.

## القائدات الملهمات

:::table
| Leader | Achievement |
| --- | --- |
| Mary Barra | CEO of GM |
| Indra Nooyi | Former CEO of PepsiCo |
| Sheryl Sandberg | COO of Meta |
| Oprah Winfrey | Media Mogul |
| Michelle Obama | Former First Lady |
| Jacinda Ardern | Former PM of New Zealand |
| Angela Merkel | Former Chancellor of Germany |
| Christine Lagarde | President of ECB |
| Tsai Ing-wen | President of Taiwan |
| Ursula von der Leyen | President of EU Commission |
:::

## التحديات الفريدة

### 1. Imposter Syndrome
:::warning
70% من النساء يعانين منه (vs 50% رجال).
:::

### علامات:
- "أنا لست مؤهلة"
- "سيكتشفون أنني لا أعرف"
- "كان مجرد حظ"

### الحل:
:::tip
- وثّق إنجازاتك
- ابحث عن mentors نساء
- تذكّر: الرجال يتقدمون بـ 60% ثقة
- النساء يحتاجن 100% — هذا غير عادل!
:::

### 2. Double Standard
:::table
| Behavior | Man | Woman |
| --- | --- | --- |
| Assertive | "Strong leader" | "Bossy" |
| Emotional | "Passionate" | "Hysterical" |
| Ambitious | "Hungry" | "Aggressive" |
| Direct | "Confident" | "Rude" |
:::

### الحل:
- لا تعتذري عن قيادتك
- استخدمي لغة قوية
- ابحثي عن داعمين
- ركزي على النتائج

### 3. Pay Gap
- النساء تكسبن 82 سنتاً لكل دولار للرجل (USA)
- في المنطقة العربية، الفجوة أكبر

### الحل:
:::tip
- اعرفي قيمتك السوقية
- تفاوضي بقوة
- ادعمي قائدات أخريات
- اطلبي الترقية لا تنتظري
:::

### 4. Work-Life Balance
- 80% من العمل المنزلي يقع على المرأة
- "Mommy track" يعطّل المسار المهني

### الحل:
- شراكة عادلة في البيت
- استعيني بالمساعدة (لا تعتذري!)
- ضعي حدوداً واضحة في العمل

## بناء الثقة (Confidence)

### القاعدة الذهبية:
:::rule
Confidence ليست "أعرف كل شيء"، بل **"يمكنني أن أتعلم/أحلّ".**
:::

### تقنيات:
:::tip
- **Power Pose** قبل الاجتماعات (دقيقتان) — Amy Cuddy
- **سجلي إنجازاتك** أسبوعياً
- **استبدلي "I think" بـ "I believe"**
- **اطلبي ما تستحقين** بدون اعتذار
- **انضمي لمجموعات نسائية**
:::

## القيادة بأسلوبك

:::warning
**لا تحاولي القيادة "كرجل".**
أسلوبك الطبيعي قوة، ليس ضعفاً.
:::

### نقاط قوة نسائية في القيادة:
- **التعاطف** (يبني فرقاً قوية)
- **الاستماع** (يحلّ المشاكل عميقاً)
- **التعاون** (يكسر الـ silos)
- **الـ Multi-tasking**
- **الـ Long-term thinking**

## التفاوض كقائدة

### النساء يتفاوضن أقل من الرجال 4 مرات!

### استراتيجيات:
:::tip
1. **حضّري الأرقام**: ابحثي السوق
2. **مارسي مسبقاً**: مع صديقة
3. **ابدئي عالياً**: يمكنك النزول، لا الصعود
4. **استخدمي الصمت**: قوة قوية
5. **ركزي على القيمة** التي تقدمينها
:::

### عبارات للتفاوض:
- "Based on my contributions and market data, I'm seeking [X]."
- "I'd like to discuss my compensation."
- "What's the path to [position/salary]?"
- "I appreciate the offer. Can we explore X?"

## التواصل بثقة

### تجنّبي:
:::warning
- "Sorry, but…" (لا تعتذري عن آرائك!)
- "I'm not sure if…" (يضعف رسالتك)
- "Just" ("I just wanted to…")
- "Maybe we could…" (كوني حازمة)
- التصاعد الصوتي في النهاية (يبدو سؤالاً)
:::

### استخدمي:
:::tip
- "I recommend…"
- "I've decided…"
- "Let's…"
- "We need to…"
- "I'm confident that…"
:::

## التغلب على المقاطعة

النساء يُقاطعن 3 أضعاف الرجال!

### استراتيجيات:
:::example
- "Let me finish my point."
- "I wasn't done."
- "Hold that thought, I'll get to it."
:::

### تقنية Amplification:
نساء يدعمن بعضهن في الاجتماعات:
- "As Sarah just said…"
- "Building on Sarah's point…"
- "Sarah made an important observation…"

## بناء شبكة قوية (Networking)

:::tip
- انضمي لـ Women's organizations
- ابحثي عن female mentors
- كوني mentor لقائدات أصغر
- شاركي في مؤتمرات
- بناء LinkedIn قوي
:::

### منظمات قوية:
- Lean In Circles (Sheryl Sandberg)
- Women in Tech
- Female Founders
- C200 (CEOs)

## التعامل مع الـ Bias

### اللاوعي (Unconscious Bias):
- "She's too emotional"
- "She must be on her period"
- "She'll get pregnant soon"
- "Are you sure you can handle it?"

### الردود:
:::example
- "Can you elaborate on what specifically concerns you?"
- "I'd appreciate if we focused on the work."
- "That comment isn't appropriate. Let's get back to business."
:::

## القيادة في عالم الذكور

### في صناعات تقليدياً للرجال (Tech, Finance, Engineering):
:::tip
- **اعرفي ملف عملك** بدقة
- **بنائي علاقات** مع رجال داعمين
- **تحدثي بقوة** في الاجتماعات
- **لا تتجنبي** المواجهات الصعبة
- **احتفلي بإنجازاتك** علناً
:::

## بناء فريق متنوع

كقائدة، لديك مسؤولية:
- توظيف النساء
- ترقية النساء
- دفع المساواة في الراتب
- خلق بيئة آمنة
- محاربة التحرش

## عبارات للقائدة

### في تقديم نفسك:
- "I'm [Name], I lead [Team] at [Company]."
- "I have 10 years of experience in…"
- "I've achieved [specific results]."

### في الاجتماعات:
- "Let me share my perspective."
- "Based on my experience…"
- "Here's what I recommend…"

### عند الإنجاز:
- "I'm proud of what we achieved."
- "This success belongs to the team."
- "I led the team to deliver…"

## التوازن بين الحياة والعمل

:::warning
**خرافة "Having It All".**
Sheryl Sandberg تعترف الآن: لا أحد يحصل على كل شيء.
:::

### نصائح واقعية:
:::tip
- اختاري ما يهم
- استعيني بمن تستطيعين
- دعمي زوجك بالشراكة (لا "المساعدة")
- وقت للنفس مهم
- لا تشعري بالذنب
:::

## كتب يجب قراءتها

- **Lean In** — Sheryl Sandberg
- **Becoming** — Michelle Obama
- **Dare to Lead** — Brené Brown
- **The Confidence Code** — Katty Kay & Claire Shipman
- **Nice Girls Don't Get the Corner Office** — Lois Frankel
- **Drop the Ball** — Tiffany Dufu

## بودكاست تابعيها

- **The goop Podcast** (Gwyneth Paltrow)
- **How I Built This** (نساء مؤسسات)
- **Women at Work** (HBR)
- **The Broad Experience**

## نصيحة من Michelle Obama

:::tip
"There is no limit to what we, as women, can accomplish."

ابني نسخة من نفسك تكونين فخورة بها — قوية، رحيمة، حقيقية.
:::

## الخلاصة

القيادة النسائية ليست عن "أن تصبحي رجلاً"، بل أن تكوني نسخة قوية من نفسك. ابني الثقة، تفاوضي بقوة، ادعمي قائدات أخريات، واتركي بصمتك في العالم.
`,
}),

make({
  title_ar: 'قيادة الفرق عن بُعد بالإنجليزية - دليل القائد الافتراضي',
  title_en: 'Remote Team Leadership in English - Virtual Leader Guide',
  slug: 'remote-team-leadership-english',
  excerpt_ar: 'دليل قيادة الفرق عن بُعد بالإنجليزية: بناء الثقة افتراضياً، الاجتماعات، التواصل غير المتزامن، وثقافة الـ Remote.',
  excerpt_en: 'Master remote team leadership in English.',
  category_slug: 'tips',
  tags: ['career-english'],
  reading_time_minutes: 7,
  seo_title: 'قيادة الفرق عن بُعد بالإنجليزية - دليل القائد الافتراضي',
  seo_description: 'دليل قيادة الفرق عن بُعد بالإنجليزية: بناء ثقة، اجتماعات، تواصل غير متزامن، Async Communication, GitLab.',
  seo_keywords: ['القيادة عن بُعد','remote leadership','virtual teams','async communication'],
  published_at: D('06-28'),
  content_ar: `# قيادة الفرق عن بُعد بالإنجليزية

العمل عن بُعد ليس "Plan B" بعد الجائحة. هو الواقع الجديد. القادة الذين يتقنونه يقودون أفضل المواهب عالمياً.

## التحديات الفريدة للقيادة عن بُعد

:::warning
- بناء الثقة بدون لقاء شخصي
- اختلاف المناطق الزمنية
- الشعور بالعزلة
- صعوبة قراءة لغة الجسد
- التواصل غير الواضح
- مراقبة الأداء بدون micromanagement
- ثقافة الفريق الافتراضي
:::

## مبادئ القيادة عن بُعد

### 1. Trust over Surveillance
:::rule
**ركّز على النتائج، ليس الساعات.**
:::
- لا تطلب "الكاميرا مفتوحة" دائماً
- لا تستخدم برامج مراقبة
- وفّر مرونة في الساعات
- قيّم بالـ deliverables

### 2. Async by Default
:::tip
**الاجتماعات هي آخر حل، ليس أول حل.**
- إيميل / Slack message قبل المكالمة
- وثّق كل قرار
- لا تتوقع رداً فورياً
- احترم المناطق الزمنية
:::

### 3. Over-communicate
- تواصل 7 مرات أكثر من الحاجة
- وضّح كل شيء مرتين
- استخدم أمثلة محددة
- اطلب التأكيد

### 4. Document Everything
:::rule
"If it's not documented, it didn't happen."
:::

### 5. Build Relationships
- Virtual coffee chats
- Team retreats سنوية
- Personal check-ins
- احتفل بالأعياد

## بناء الثقة افتراضياً

### في أول 30 يوم:
:::example
- 1:1 weekly مع كل عضو
- اشرح التوقعات بوضوح
- ادعمهم في التحديات
- اطلب feedback عنك
:::

### خلال السنة:
- اعرف اهتماماتهم الشخصية
- احتفل بأعياد الميلاد
- ادعمهم في صعوبات الحياة
- شاركهم نجاحاتك وفشلك

## الاجتماعات الافتراضية الفعّالة

### قبل الاجتماع:
:::tip
- **Agenda واضحة** قبل 24 ساعة
- **Pre-read materials** بدلاً من العرض في الاجتماع
- **Define decisions** المطلوبة
- **محدد الوقت** (45 دقيقة بدلاً من 60)
:::

### أثناء الاجتماع:
- ابدأ بـ check-in قصير
- اعرف من الحضور بأسمائهم
- شجّع الكاميرا (لا تفرضها)
- استخدم Polls و Reactions
- وزّع الكلام

### بعد الاجتماع:
- Action items واضحة
- Owner لكل action
- Deadlines محددة
- Recording للذين فاتهم

## أنواع الاجتماعات

:::table
| Type | Frequency | Duration |
| --- | --- | --- |
| Daily standup | Daily | 15 min |
| 1:1 with manager | Weekly | 30 min |
| Team meeting | Weekly | 60 min |
| All-hands | Monthly | 60 min |
| Retros | Bi-weekly | 60 min |
| Virtual coffee | Weekly | 30 min (optional) |
:::

## التواصل غير المتزامن (Async)

### قنوات Async:
:::table
| Channel | Use |
| --- | --- |
| Email | قرارات رسمية |
| Slack | تواصل يومي |
| Notion / Confluence | توثيق |
| Loom | فيديوهات قصيرة |
| GitHub | كود ومراجعات |
:::

### قواعد Slack:
:::tip
- اكتب رسائل كاملة (ليس "Hi" فقط ثم انتظار)
- استخدم Threads لتنظيم
- @mention فقط عند الحاجة
- DND outside working hours
- Status واضح
:::

## إدارة المناطق الزمنية

### استراتيجيات:
:::example
- استخدم **World Clock** في Slack
- جدول الاجتماعات في **overlap windows**
- وثّق القرارات للذين فاتهم
- تناوب وقت الاجتماعات (لا تجعل نفس المنطقة دائماً تستيقظ مبكراً)
- Async-first culture
:::

### أدوات:
- Every Time Zone
- World Time Buddy
- Calendly مع timezone detection

## ثقافة الفريق الافتراضي

### عناصر الثقافة الجيدة:
:::tip
- **Psychological safety**
- **Inclusivity** (كل الأصوات مسموعة)
- **Trust**
- **Transparency**
- **Recognition**
- **Fun**
:::

### Virtual Team Building:
- Online games (Jackbox, Among Us)
- Virtual escape rooms
- Cooking together
- Book clubs
- Show and tell sessions
- Trivia nights

## أدوات لا غنى عنها

:::table
| Tool | Use |
| --- | --- |
| Zoom / Google Meet | Video calls |
| Slack / MS Teams | Chat |
| Notion / Confluence | Documentation |
| Asana / Trello | Task management |
| Loom | Async video |
| Miro | Whiteboards |
| Figma | Design collaboration |
| GitHub | Code |
| Donut | Random coffee chats |
| Officevibe | Pulse surveys |
:::

## التعامل مع التحديات

### العزلة:
:::tip
- 1:1 منتظمة
- Virtual coffee
- Retreats سنوية
- شجّع interaction
- Mental health support
:::

### Underperformance:
- 1:1 صريح
- اسأل عن السبب
- ضع توقعات واضحة
- اعطِ resources
- PIP إذا لزم

### Conflict:
- لا تتأخر
- مكالمة فيديو (ليس Slack!)
- استمع لكلا الطرفين
- وسّط بحكمة

### Burnout:
- علامات: عزلة، تأخير، أخطاء، انخفاض جودة
- اقترح إجازة
- خفّف الـ workload
- احترم الـ off-hours

## شركات remote-first ناجحة

:::table
| Company | Note |
| --- | --- |
| GitLab | 1700+ موظف عن بُعد |
| Automattic | WordPress |
| Buffer | شفافية كاملة |
| Zapier | 100% remote |
| Doist | "Async-first" |
| Basecamp | 37signals |
:::

## مفردات Remote Work

:::table
| Term | Meaning |
| --- | --- |
| Remote work | عمل عن بُعد |
| Hybrid work | هجين |
| Distributed team | فريق موزّع |
| Async communication | تواصل غير متزامن |
| Sync communication | تواصل متزامن |
| WFH (Work From Home) | عمل من البيت |
| Digital nomad | بدوي رقمي |
| Co-working space | مساحة عمل مشتركة |
| Time zone overlap | تداخل المناطق الزمنية |
| Deep work | عمل مركّز |
:::

## عبارات للقائد عن بُعد

### في 1:1:
- "How's your week going?"
- "What's working well?"
- "What's challenging?"
- "How can I support you?"
- "Any feedback for me?"

### في الـ Team Meeting:
- "Let's start with quick check-ins."
- "Anyone have updates to share?"
- "Let's discuss [topic] briefly."
- "Action items: [list]"

### في Slack:
- "FYI: [info]"
- "Thoughts? Cc @person"
- "No rush, get to this when you can."
- "Great work on [project]! 🎉"

## بناء Onboarding ممتاز

### الأسبوع الأول:
:::example
**Day 1**: Welcome message + Buddy assignment
**Day 2**: Tools setup + Team intros
**Day 3**: 1:1 مع المدير
**Day 4-5**: Documentation review
:::

### الشهر الأول:
- Weekly 1:1 مع المدير
- Intros مع stakeholders
- صغار المهام تجريبية
- Feedback loop

### 30/60/90 Day Plan:
- **30 days**: Learn
- **60 days**: Contribute
- **90 days**: Lead

## أخطاء قاتلة

:::warning
1. **Micromanaging**
2. **اجتماعات كثيرة جداً**
3. **توقع كاميرات مفتوحة دائماً**
4. **تجاهل اختلاف المناطق الزمنية**
5. **عدم توثيق القرارات**
6. **عدم Onboarding كافٍ**
7. **إهمال الجانب الاجتماعي**
8. **عدم الاستثمار في Tools**
:::

## كتب يجب قراءتها

- **Remote: Office Not Required** — Jason Fried
- **The Remote Team Leader's Playbook** — Liam Martin
- **Distributed Teams** — John O'Duinn
- **Working From Home** — various

## نصيحة ذهبية

:::tip
**Remote work يكشف القائد الحقيقي.**
بدون السلطة الفيزيائية، لا يبقى إلا التأثير الحقيقي.
طوّر مهارات التواصل، ابنِ الثقة، استثمر في الناس، وستقود فريقاً عالمي المستوى.
:::

## الخلاصة

قيادة الفرق عن بُعد فن يحتاج لمهارات جديدة. اعتمد Async-first، تواصل بكثرة، وثّق كل شيء، استثمر في الثقافة. ستصل إلى أفضل المواهب عالمياً بدون قيود جغرافية.
`,
}),

make({
  title_ar: 'إعطاء التغذية الراجعة بالإنجليزية - فن الـ Feedback',
  title_en: 'Giving Feedback in English - The Art of Feedback',
  slug: 'leadership-feedback-english',
  excerpt_ar: 'دليل إعطاء التغذية الراجعة بالإنجليزية: متى، كيف، نموذج SBI، Radical Candor، والتعامل مع ردود الفعل.',
  excerpt_en: 'Master the art of giving feedback in English.',
  category_slug: 'conversation',
  tags: ['career-english'],
  reading_time_minutes: 7,
  seo_title: 'إعطاء التغذية الراجعة بالإنجليزية - نموذج SBI',
  seo_description: 'دليل شامل لإعطاء Feedback بالإنجليزية: نموذج SBI، Radical Candor, إيجابي وبنّاء، التعامل مع ردود الفعل.',
  seo_keywords: ['التغذية الراجعة','feedback','radical candor','SBI model','إعطاء feedback'],
  published_at: D('06-29'),
  content_ar: `# إعطاء التغذية الراجعة بالإنجليزية

Feedback من أصعب وأهم مهارات القائد. إعطاءه بشكل صحيح يطوّر فريقك. بشكل خاطئ، يدمّر العلاقات.

## أنواع Feedback

:::table
| Type | Example |
| --- | --- |
| Positive | "Great job on the presentation!" |
| Constructive (developmental) | "Here's how to improve…" |
| Corrective (negative) | "This needs to change." |
| Real-time | فوراً بعد الحدث |
| Scheduled | في 1:1 أو Performance Review |
:::

## نموذج SBI (الأشهر)

:::rule
- **S**ituation (الموقف): متى وأين؟
- **B**ehavior (السلوك): ما حدث بالضبط؟
- **I**mpact (الأثر): ما النتيجة؟
:::

### مثال إيجابي:
:::example
"In yesterday's client meeting (Situation), you handled their tough questions with confidence and provided clear answers (Behavior). As a result, they extended the contract by another year (Impact). Excellent work!"
:::

### مثال بنّاء:
:::example
"In the team meeting on Monday (S), you interrupted Sarah twice while she was presenting (B). I noticed she became hesitant to share her ideas afterward (I). Could we discuss how to ensure everyone feels heard?"
:::

## نموذج SKS

:::rule
- **S**top (توقّف عن…)
- **K**eep (استمر في…)
- **S**tart (ابدأ في…)
:::

## Radical Candor (Kim Scott)

:::table
| | Care Personally |
| --- | --- |
| Challenge Directly | Radical Candor (الأفضل) |
| | Ruinous Empathy |
| | Manipulative Insincerity |
| | Obnoxious Aggression |
:::

### الفلسفة:
:::rule
**اهتم شخصياً + تحدّى مباشرة.**
الـ Feedback الصادق هو هدية، إذا أُعطي بحب.
:::

## متى تعطي Feedback

### إيجابي:
- فوراً بعد الإنجاز
- علناً (إذا مناسب)
- محدد ومفصّل

### بنّاء:
- خلال 24-48 ساعة
- في خاص
- في وقت هادئ (ليس بعد فشل مباشرة)

## كيف تعطي Feedback إيجابي

### القاعدة:
:::tip
كن **محدداً** ليس عاماً.
:::

### بدلاً من:
- ❌ "Good job"
- ❌ "Nice work"
- ❌ "Well done"

### قل:
- ✅ "I appreciated how you handled the angry customer with patience."
- ✅ "Your data analysis caught an error that would have cost us $10K."
- ✅ "Your initiative to fix the bug saved the team hours of debugging."

## كيف تعطي Feedback بنّاء

### الخطوات:

#### 1. اطلب الإذن (اختياري لكن قوي):
:::example
"Do you have a few minutes? I'd like to share some feedback."
:::

#### 2. ابدأ بالنية الإيجابية:
:::example
"I'm sharing this because I want to help you succeed."
:::

#### 3. استخدم SBI:
- موقف محدد
- سلوك محدد
- أثر محدد

#### 4. استمع لردهم:
:::example
"What's your perspective on this?"
"How do you see it?"
:::

#### 5. اقترح حلولاً معاً:
:::example
"What can we do differently next time?"
"How can I support you in this?"
:::

#### 6. اختم بإيجابية:
:::example
"I have full confidence in your ability to grow from this."
:::

## القاعدة 5:1

:::rule
**لكل feedback بنّاء، أعطِ 5 إيجابية.**
هذا يبني رصيداً من الثقة، فيمكن للنقد أن يُسمع.
:::

## تجنّب Sandwich Feedback

:::warning
**القديم**: إيجابي → سلبي → إيجابي
**المشكلة**: الناس يصبحون "حذرين" من المديح، ينتظرون السلبي.
:::

### الأفضل:
- إيجابي مستقل
- بنّاء مستقل
- كلاهما واضح وصادق

## Feedback من الفريق إليك

كقائد، اطلب Feedback عنك:

### عبارات لطلبه:
:::example
- "What's one thing I can do better?"
- "How can I support you better?"
- "What should I stop, start, continue doing?"
- "Any feedback for me?"
:::

### كيف تتلقّاه:
:::tip
- استمع بدون دفاع
- اشكر على الصدق
- اطلب أمثلة محددة
- خذ وقتاً للتفكير
- اتخذ إجراء
:::

## التعامل مع ردود الفعل

### الموظف الذي يرفض:
- "I hear you. Help me understand your perspective."
- "Let's look at the data together."

### الموظف الذي يبكي:
- "Take your time. I'm here when you're ready."
- "I know this is hard. I appreciate your honesty."

### الموظف الذي يلوم الآخرين:
- "Let's focus on what's in your control."
- "What can YOU do differently?"

### الموظف الذي يصبح غاضباً:
- "Let's pause and reconvene in an hour."
- ابقَ هادئاً
- لا ترد بغضب

## Feedback Culture

:::tip
**خلق ثقافة Feedback يتطلب:**
1. **Lead by example**: اطلب feedback عنك
2. **Make it safe**: لا عقاب على الصدق
3. **Make it normal**: ليس فقط في Performance Reviews
4. **Make it specific**: ليس أحكاماً عامة
5. **Make it actionable**: ماذا يفعلون بهذا؟
:::

## مفردات Feedback

:::table
| Term | Meaning |
| --- | --- |
| Feedback | تغذية راجعة |
| Constructive | بنّاء |
| Critique | نقد |
| Praise | ثناء |
| Recognition | تقدير |
| Performance review | تقييم الأداء |
| 360-degree feedback | تغذية من 360 درجة |
| Pulse survey | استبيان نبض |
| 1:1 conversation | محادثة فردية |
| Coaching | تدريب |
| Mentoring | إرشاد |
:::

## عبارات قوية لإعطاء Feedback

### للإنجاز:
- "I want to recognize your work on…"
- "Your contribution made a real difference."
- "I'm proud of how you handled…"
- "This is exactly the kind of [quality] we need."

### للتطوير:
- "I want to share an observation that might help."
- "I noticed [behavior]. Have you considered…?"
- "Here's something to think about…"
- "What if you tried…?"

### للنقد:
- "We need to talk about [issue]."
- "This needs to change. Here's why…"
- "I expect different next time."
- "This is below our standards."

## Performance Review السنوي

### بنية فعّالة:
:::example
1. **Achievements**: ما حقق؟
2. **Strengths**: نقاط القوة
3. **Areas for Development**: نقاط التطوير
4. **Goals for next period**: الأهداف
5. **Career Discussion**: المسار المهني
6. **Q&A**: أسئلته
:::

## كتب يجب قراءتها

- **Radical Candor** — Kim Scott
- **Crucial Conversations** — Patterson, Grenny
- **Difficult Conversations** — Stone, Patton, Heen
- **Thanks for the Feedback** — Stone & Heen
- **Nine Lies About Work** — Buckingham & Goodall

## أخطاء قاتلة

:::warning
1. **عدم إعطاء feedback** أصلاً
2. **Feedback عام** ("good job")
3. **النقد علناً**
4. **النقد بعد فترة طويلة**
5. **التركيز على الشخص بدلاً من السلوك**
6. **الـ Sandwich** التقليدي
7. **عدم اقتراح حلول**
8. **النسيان متابعة**
:::

## نصيحة ذهبية

:::tip
**Feedback هو الهدية الأكثر قيمة التي يمكن أن تقدمها لشخص.**
لكنها يجب أن تُغلَّف بـ care، ليس بـ cruelty.
:::

## الخلاصة

Feedback مهارة قابلة للتطوير. استخدم نموذج SBI، أعطِ إيجابي محدداً وبنّاء صادقاً، اطلب feedback عنك، خلق ثقافة آمنة. ستلاحظ كيف يتطور فريقك ونتائجك.
`,
}),

make({
  title_ar: 'بناء الثقة في الفريق بالإنجليزية - أساس القيادة الفعّالة',
  title_en: 'Building Team Trust in English - Foundation of Effective Leadership',
  slug: 'building-trust-team-english',
  excerpt_ar: 'دليل بناء الثقة في الفريق بالإنجليزية: 5 ركائز الثقة، استعادة الثقة المفقودة، وبناء فرق نفسية آمنة.',
  excerpt_en: 'Master building team trust in English.',
  category_slug: 'tips',
  tags: ['career-english'],
  reading_time_minutes: 7,
  seo_title: 'بناء الثقة في الفريق - 5 ركائز الفريق الناجح',
  seo_description: 'دليل بناء الثقة في الفريق بالإنجليزية: 5 ركائز، Patrick Lencioni, Psychological Safety, Google Aristotle.',
  seo_keywords: ['بناء الثقة','team trust','psychological safety','Patrick Lencioni'],
  published_at: D('06-30'),
  content_ar: `# بناء الثقة في الفريق بالإنجليزية

الثقة هي أساس كل فريق ناجح. بدونها، لا يمكن لأي مهارة قيادية أن تعمل.

## لماذا الثقة مهمة؟

:::rule
**فريق بثقة عالية:**
- يتواصل بصراحة
- يحلّ النزاعات بصحة
- يتخذ مخاطر محسوبة
- يبتكر بدون خوف
- يدعم بعضه

**فريق بثقة منخفضة:**
- مجاملات سطحية
- نزاعات خفية
- خوف من الفشل
- لا ابتكار
- منافسة سامة
:::

## نموذج Patrick Lencioni (5 خلل)

:::rule
**Pyramid of dysfunctions:**
1. **Absence of Trust** (غياب الثقة) ← الأساس!
2. **Fear of Conflict** (الخوف من النزاع)
3. **Lack of Commitment** (عدم الالتزام)
4. **Avoidance of Accountability** (تجنب المساءلة)
5. **Inattention to Results** (تجاهل النتائج)
:::

كل طبقة تبني على ما تحتها.

## ركائز الثقة الـ 5

### 1. Vulnerability (الانكشاف)

:::rule
الثقة تبدأ من **القائد المنكشف**.
:::

#### عبارات الانكشاف:
- "I don't have all the answers."
- "I made a mistake."
- "I need your help."
- "I'm struggling with this."

### 2. Competence (الكفاءة)

تثق بمن **يعرف ما يفعل**.

#### كيف تظهر الكفاءة:
- اعرف مجالك
- اعترف بحدودك
- استثمر في التطوير المستمر
- شارك خبراتك

### 3. Reliability (الموثوقية)

تثق بمن **يلتزم بكلمته**.

#### كيف تكون موثوقاً:
- التزم بالمواعيد
- نفّذ ما تعد به
- إن لم تستطع، أخبر مبكراً
- اعتذر عند التأخير

### 4. Sincerity (الصدق)

تثق بمن **يقول الحقيقة**.

#### كيف تكون صادقاً:
- لا تكذب أبداً (حتى الكذبات البيضاء)
- لا تجامل بـ hollow praise
- اعترف عند عدم المعرفة
- شارك الأخبار السيئة بسرعة

### 5. Care (الاهتمام)

تثق بمن **يهتم بك حقاً**.

#### كيف تظهر الاهتمام:
- اعرف موظفيك شخصياً
- استمع بدون phone
- ادعمهم في الصعاب الشخصية
- تذكّر التفاصيل

## Psychological Safety

ابتكره **Amy Edmondson** (Harvard).

:::rule
**Psychological Safety** = شعور الموظفين بالأمان للتحدث، طرح الأسئلة، الاعتراف بالأخطاء، والمخاطرة.
:::

### بحث Google (Project Aristotle):
العامل الأهم في فرق Google الناجحة = **Psychological Safety**.

### كيف تخلقها:
:::tip
1. **اعترف بأخطائك** علناً
2. **رحّب بالأسئلة** ("Great question!")
3. **شجّع التحدي** ("What am I missing?")
4. **عاقب الفشل ≠ عاقب التعلم**
5. **استمع بدون مقاطعة**
6. **لا تسخر** من أحد
:::

## بناء الثقة كقائد جديد

### في أول 30 يوماً:
:::example
1. **استمع أكثر مما تتكلم**
2. **اطرح أسئلة كثيرة**
3. **لا تغيّر كل شيء فوراً**
4. **التقِ كل عضو 1:1**
5. **ابحث عن "Quick Wins"**
6. **شارك خلفيتك بصراحة**
:::

### عبارات للقائد الجديد:
- "I'm here to learn from you first."
- "Tell me about your work."
- "What's working? What's not?"
- "How can I best support you?"

## استعادة الثقة المفقودة

### إذا فقدت الثقة (خطأ كبير):

#### الخطوة 1: اعترف
- لا تنكر
- لا تبرر
- "I made a mistake."

#### الخطوة 2: اعتذر
- صادق
- محدد
- بدون "but"

:::example
**سيء**: "Sorry I yelled, but you deserved it."
**جيد**: "I'm sorry I raised my voice. It was unprofessional and I won't do it again."
:::

#### الخطوة 3: تحمّل العواقب
- أصلح ما يمكن إصلاحه
- اقبل الانتقاد
- اعرض التعويض

#### الخطوة 4: غيّر السلوك
- بشكل دائم
- ليس فقط أمام الناس
- اطلب مراقبة

#### الخطوة 5: امنح وقتاً
- الثقة تُبنى ببطء
- تُهدم بسرعة
- تستعاد بصبر

## بناء الثقة بين أعضاء الفريق

### Activities:
:::tip
- **Personal Histories Exercise**: شارك 3 حقائق عن طفولتك
- **Vulnerability-Based Trust**: اعترف بضعف
- **Lifelines**: ارسم رحلة حياتك
- **Strengths Sharing**: ما أقوى صفة في كل عضو؟
- **MBTI / DISC** assessments
:::

## الثقة في الفرق عن بُعد

:::warning
**أصعب لأن:**
- لا لقاء وجهاً لوجه
- لا small talk عضوي
- لا قراءة لغة جسد
:::

### استراتيجيات:
:::tip
- **Camera ON** في الاجتماعات المهمة
- **Virtual coffee** أسبوعي
- **Personal channel** في Slack (#random)
- **Annual retreats** (لقاء فيزيائي)
- **Visible commitment** للموعد
:::

## Trust Equation (David Maister)

:::rule
**Trust = (Credibility + Reliability + Intimacy) / Self-Orientation**

- Credibility: الكفاءة
- Reliability: الموثوقية
- Intimacy: العلاقة الحميمية
- Self-Orientation: التركيز على نفسك (يجب أن يكون منخفضاً!)
:::

## مفردات الثقة

:::table
| Term | Meaning |
| --- | --- |
| Trust | ثقة |
| Distrust | عدم ثقة |
| Credibility | مصداقية |
| Reliability | موثوقية |
| Integrity | نزاهة |
| Authenticity | أصالة |
| Vulnerability | انكشاف |
| Transparency | شفافية |
| Honesty | صدق |
| Sincerity | إخلاص |
| Loyalty | ولاء |
| Betrayal | خيانة |
:::

## عبارات تبني الثقة

- "I trust your judgment."
- "I have your back."
- "What you said stays with me."
- "I appreciate your honesty."
- "I made a mistake — let me fix it."
- "I don't know, but I'll find out."

## عبارات تهدم الثقة

:::warning
- "Trust me"
- "Honestly…"
- "To be honest…"
- "Between you and me…"
- لكنها لاحقاً ينتشر!
:::

## أخطاء تدمّر الثقة

:::warning
1. **الكذب** (حتى الصغير)
2. **عدم الالتزام** بالكلمة
3. **الـ Gossip** عن أعضاء الفريق
4. **سرقة الفضل**
5. **اللوم العام**
6. **عدم الاعتراف بالخطأ**
7. **الـ Favoritism** (محاباة)
8. **خرق السرية**
9. **التغيير المستمر** للقرارات
10. **عدم الدفاع عن الفريق** أمام الإدارة
:::

## تقييم الثقة في فريقك

### اسأل نفسك (وفريقك):

:::example
1. هل الموظفون يطرحون أفكاراً جديدة؟ (إذا لا → ثقة منخفضة)
2. هل يعترفون بأخطائهم؟
3. هل يطلبون المساعدة؟
4. هل يتحدّى أحد قراراتي؟
5. هل يشاركون في القرارات الصعبة؟
:::

## كتب يجب قراءتها

- **The 5 Dysfunctions of a Team** — Patrick Lencioni
- **The Speed of Trust** — Stephen Covey
- **Daring Greatly** — Brené Brown
- **The Fearless Organization** — Amy Edmondson
- **Trust** — Henry Cloud

## نصيحة ذهبية

:::tip
**الثقة تُبنى بالقطرات وتُفقد بالدلاء.**
كل تفاعل، كل قرار، كل كلمة — تبني أو تهدم الثقة.
كن مدركاً.
:::

## الخلاصة

الثقة هي العملة الأقوى في القيادة. ابنها بالـ Vulnerability، الكفاءة، الموثوقية، الصدق، والاهتمام. ستحصل على فريق يبدع، يبتكر، ويحقق المعجزات معك.
`,
}),

make({
  title_ar: 'القيادة الرؤيوية بالإنجليزية - رسم المستقبل',
  title_en: 'Visionary Leadership in English - Painting the Future',
  slug: 'visionary-leadership-english',
  excerpt_ar: 'دليل القيادة الرؤيوية بالإنجليزية: صياغة الرؤية، توصيلها، وتحويلها إلى واقع، مع أمثلة من Steve Jobs و Elon Musk.',
  excerpt_en: 'Master visionary leadership in English.',
  category_slug: 'tips',
  tags: ['career-english'],
  reading_time_minutes: 7,
  seo_title: 'القيادة الرؤيوية بالإنجليزية - من الحلم إلى الواقع',
  seo_description: 'دليل القيادة الرؤيوية: صياغة الرؤية، توصيلها، تحويلها لواقع، Steve Jobs, Elon Musk, MLK.',
  seo_keywords: ['القيادة الرؤيوية','visionary leadership','vision statement','steve jobs','elon musk'],
  published_at: D('07-01'),
  content_ar: `# القيادة الرؤيوية بالإنجليزية

القائد الرؤيوي يرى ما لا يراه الآخرون، ويحوّل الحلم إلى واقع. هذه أرفع مستويات القيادة.

## ما هي الرؤية؟

:::rule
**Vision** = صورة ملهمة للمستقبل المرغوب، تجذب الناس وتوجّه القرارات.
:::

### الفرق بين Vision و Mission:
:::table
| Vision | Mission |
| --- | --- |
| إلى أين نذهب؟ | لماذا نوجد؟ |
| المستقبل | الحاضر |
| طموح | عملي |
| ملهمة | محددة |
:::

## أمثلة على Visions قوية

:::table
| Company | Vision |
| --- | --- |
| Microsoft (1980) | "A computer on every desk and in every home." |
| Tesla | "Accelerate the world's transition to sustainable energy." |
| Google | "Organize the world's information." |
| SpaceX | "Make humans a multi-planetary species." |
| Disney | "Make people happy." |
| Amazon | "Earth's most customer-centric company." |
| NASA (1960) | "A man on the moon by the end of the decade." |
:::

## صفات الرؤية القوية

:::tip
- **Clear** (واضحة)
- **Inspirational** (ملهمة)
- **Ambitious** (طموحة)
- **Time-bound** (محددة بزمن)
- **Memorable** (لا تُنسى)
- **Specific** enough to guide
- **Big** enough to inspire
:::

## كيف تصوغ Vision

### نموذج BHAG (Jim Collins)

:::rule
**Big Hairy Audacious Goal** = هدف ضخم، مخيف، جريء.
:::

أنواع BHAG:
1. **Target**: "Become #1 in market by 2030"
2. **Common Enemy**: "Beat Boeing" (Honda 1970)
3. **Role Model**: "Be the Nike of XYZ"
4. **Internal Transformation**: "From regional to global"

### أسئلة لصياغة Vision:
:::example
1. "ما الذي يحرّكنا حقاً؟"
2. "ماذا سنحقق إذا نجحنا تماماً؟"
3. "ما تأثيرنا على العالم؟"
4. "كيف ستبدو شركتنا بعد 10 سنوات؟"
5. "ما الذي يجعلنا فخورين كل يوم؟"
:::

## القائد الرؤيوي العظيم

### Steve Jobs (Apple):
- "Think Different"
- "Make a dent in the universe"
- 1984 رؤية الـ Mac
- 2007 رؤية الـ iPhone

### Elon Musk:
- **SpaceX**: استعمار المريخ
- **Tesla**: انتقال للطاقة المستدامة
- **Neuralink**: دمج الإنسان والذكاء الاصطناعي

### Martin Luther King Jr.:
- "I have a dream"
- ليس "I have a plan"
- صورة قوية للمستقبل

### Walt Disney:
- "Disneyland will never be completed."
- رؤية لا تنتهي

## كيف توصل الرؤية

### القاعدة 7×7:
:::rule
كرر الرؤية **7 مرات بـ 7 طرق مختلفة**:
- خطب
- إيميلات
- شرائح
- لافتات
- محادثات شخصية
- قصص
- فيديوهات
:::

### عبارات قوية:
:::example
- "I see a future where…"
- "Imagine a world in which…"
- "Our destiny is to…"
- "We will be the company that…"
- "By 2030, we will have…"
:::

## Vision vs Strategy

:::table
| Vision | Strategy |
| --- | --- |
| Where (إلى أين) | How (كيف) |
| Inspiration | Execution |
| Long-term | Short-term |
| Stable | Adaptable |
| One sentence | Many pages |
:::

## تحويل الرؤية إلى واقع

### الخطوات:

#### 1. صياغة الرؤية
- بسيطة (15 كلمة كحد أقصى)
- ملهمة
- محددة

#### 2. توصيلها بحماس
- في كل اجتماع
- في كل إيميل
- في كل لقاء

#### 3. ترجمتها إلى استراتيجية
- 3-5 ركائز
- أهداف سنوية
- مشاريع

#### 4. التنفيذ
- OKRs
- مساءلة
- تتبع التقدم

#### 5. الاحتفال بالتقدم
- معالم مهمة
- نجاحات صغيرة
- قصص نجاح

## التغلب على المشككين

### عبارات شائعة من المشككين:
- "It's impossible."
- "It's been tried before."
- "We don't have resources."
- "Customers won't accept it."
- "The board won't approve."

### كيف ترد:
:::tip
- **بيانات**: "Here's evidence that says otherwise."
- **قصص**: "When [Company] did this, they succeeded."
- **خطوات صغيرة**: "Let's pilot it first."
- **مشاركة المخاطر**: "What's the worst that could happen?"
:::

## Visioning Workshop

### كيف تنظّم:

:::example
**1. Imagine 10 Years From Now (30 min)**
- "Picture our company in 2036."
- "What does it look like?"
- "What are people saying about us?"

**2. Map Trends (30 min)**
- Technology trends
- Customer trends
- Market trends

**3. Identify Opportunities (30 min)**
- Where can we lead?
- What's unique to us?

**4. Draft Vision Statement (60 min)**
- Multiple drafts
- Test with stakeholders
- Refine
:::

## مفردات القيادة الرؤيوية

:::table
| Term | Meaning |
| --- | --- |
| Vision | رؤية |
| Mission | رسالة |
| Purpose | غرض |
| BHAG | هدف ضخم وجريء |
| Aspiration | طموح |
| Inspiration | إلهام |
| Foresight | بصيرة |
| Innovation | ابتكار |
| Disruption | تعطيل |
| Transformation | تحوّل |
| Legacy | إرث |
:::

## القائد الرؤيوي vs العملي

:::warning
**خطر القائد الرؤيوي بدون منفّذ:**
- أحلام بدون نتائج
- "Visionary tax" — يخسر المال

**خطر القائد العملي بدون رؤية:**
- نمو خطي
- لا ابتكار
- يخسر السوق
:::

### الحل: **شراكات**
- Steve Jobs (Vision) + Tim Cook (Operations)
- Walt Disney (Vision) + Roy Disney (Business)
- Larry Page (Vision) + Sundar Pichai (Execution)

## الخصائص النفسية للقائد الرؤيوي

:::tip
- **Big-picture thinker**
- **Optimist**
- **Risk-tolerant**
- **Inspirational communicator**
- **Pattern recognizer**
- **Curious**
- **Persistent**
- **Passionate**
:::

## عيوب القائد الرؤيوي

:::warning
- يهمل التفاصيل
- صعوبة في التنفيذ
- يفقد الصبر
- يقفز لفكرة جديدة قبل إنهاء السابقة
- غير واقعي أحياناً
- يتجاهل المخاطر
:::

### الحل:
- شراكة مع Operator
- توظيف فريق منفّذ قوي
- ضبط النفس على فكرة واحدة

## كتب يجب قراءتها

- **Built to Last** — Jim Collins
- **Good to Great** — Jim Collins
- **The Innovator's DNA** — Christensen
- **Start with Why** — Simon Sinek
- **Zero to One** — Peter Thiel
- **Crossing the Chasm** — Geoffrey Moore

## نموذج Vision Statement

### القالب:
:::example
"By [year], we will [bold accomplishment] for [target audience], making us [position]."

**أمثلة:**
- "By 2030, we will be the #1 e-learning platform in the Middle East, transforming how 10 million students learn."
- "By 2035, we will eliminate single-use plastic from 1 million households worldwide."
:::

## نصيحة ذهبية

:::tip
**Vision بدون Action = Hallucination.**
**Action بدون Vision = Random Activity.**
**Vision + Action = Transformation.**
:::

## الخلاصة

القيادة الرؤيوية فن الرؤية والإلهام. صُغ رؤية واضحة وجريئة، وصّلها بحماس، ترجمها لاستراتيجية، احتفل بالتقدم. ستلهم فريقك ليحقق ما يبدو مستحيلاً.
`,
}),

];

const cleaned = guides.filter(g => !existingSlugs.has(g.slug));
console.log(`Existing: ${existing.length}, new to add: ${cleaned.length}`);
const out = [...existing, ...cleaned];
writeFileSync(file, JSON.stringify(out, null, 2), 'utf8');
console.log(`Wrote ${out.length} total articles`);
