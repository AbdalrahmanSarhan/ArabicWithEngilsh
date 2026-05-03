#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

const file = join(process.cwd(), 'server/data/seoArticles.json');
const existing = JSON.parse(readFileSync(file, 'utf8'));
const existingSlugs = new Set(existing.map(a => a.slug));

const D = (date) => `2026-${date}T09:00:00Z`;

const guides = [
  {
    title_ar: 'أفضل تطبيقات تعلم اللغة الإنجليزية للعرب 2026',
    title_en: 'Best English Learning Apps for Arabic Speakers 2026',
    slug: 'best-english-learning-apps-2026',
    excerpt_ar: 'مراجعة شاملة لأفضل تطبيقات تعلم اللغة الإنجليزية للناطقين بالعربية في 2026، مع مقارنة المميزات والأسعار وللمن يناسب كل تطبيق.',
    excerpt_en: 'Comprehensive review of the best English learning apps for Arabic speakers in 2026.',
    category_slug: 'tips',
    level: 'all',
    tags: ['vocabulary-building', 'speaking-pronunciation'],
    reading_time_minutes: 9,
    is_featured: true,
    seo_title: 'أفضل 10 تطبيقات لتعلم اللغة الإنجليزية للعرب 2026',
    seo_description: 'دليل محدث لأفضل تطبيقات تعلم اللغة الإنجليزية للناطقين بالعربية في 2026: Duolingo، Cambly، Busuu، عربي مع إنجليزي وغيرها.',
    seo_keywords: ['أفضل تطبيق لتعلم الإنجليزية','تطبيقات تعلم الإنجليزية','تطبيق إنجليزي مجاني','تعلم الإنجليزية بالموبايل','أحسن برنامج لتعلم الإنجليزية'],
    published_at: D('04-15'),
    content_ar: `# أفضل تطبيقات تعلم اللغة الإنجليزية للعرب 2026

اختيار التطبيق المناسب يصنع فرقاً كبيراً في رحلة تعلمك للإنجليزية. في هذا الدليل نقارن أهم 10 تطبيقات يستخدمها العرب اليوم.

:::tip
لا يوجد تطبيق سحري واحد. الأفضل هو دمج تطبيقين: واحد للقواعد والمفردات وآخر للمحادثة الفعلية.
:::

## معايير الاختيار

قبل أن تختار تطبيقاً اسأل نفسك:
- **هدفك**: محادثة؟ امتحان IELTS؟ عمل؟
- **مستواك الحالي**: مبتدئ، متوسط، متقدم
- **ميزانيتك**: مجاني، اشتراك شهري، رسوم سنوية
- **وقتك المتاح**: 10 دقائق يومياً أم ساعة؟

## أفضل 10 تطبيقات في 2026

:::table
| التطبيق | الأنسب لـ | السعر |
| --- | --- | --- |
| عربي مع إنجليزي | شرح بالعربي + مغامرات تفاعلية | مجاني + باقات |
| Duolingo | المبتدئين والأطفال | مجاني + Plus |
| Cambly | المحادثة مع متحدثين أصليين | اشتراك |
| Busuu | المتوسطين | مجاني محدود |
| BBC Learning English | الاستماع والقراءة | مجاني |
| Memrise | حفظ المفردات | مجاني + Pro |
| ELSA Speak | تحسين النطق بالذكاء الاصطناعي | اشتراك |
| Rosetta Stone | الانغماس الكامل | اشتراك مرتفع |
| HelloTalk | التبادل اللغوي | مجاني |
| Italki | دروس مع مدرسين | حسب المدرس |
:::

## مقارنة تفصيلية

### للمحادثة الحقيقية
:::example
- **Cambly**: متحدثين أصليين 24/7 لكن مكلف
- **HelloTalk**: مجاني وتبادل ثقافي رائع
- **Italki**: دروس خاصة بأسعار متفاوتة
:::

### للقواعد والمفردات
:::example
- **عربي مع إنجليزي**: شرح بالعربية + أمثلة عملية
- **Duolingo**: متعة + ألعاب + مكافآت
- **Memrise**: تقنية التكرار المتباعد لحفظ الكلمات
:::

### لتحسين النطق
:::rule
استخدم تطبيقاً يدعم الذكاء الاصطناعي لتقييم نطقك مثل ELSA Speak أو Speak (من OpenAI). هذه التطبيقات تحلل صوتك وتحدد الأخطاء بدقة.
:::

## كيف تستخدم التطبيقات بفعالية

:::warning
أكبر خطأ هو تحميل 10 تطبيقات والقفز بينها. اختر تطبيقين فقط والتزم بهما لمدة 3 أشهر على الأقل لترى نتائج حقيقية.
:::

### جدول مقترح
- **الصباح (10 دقائق)**: Duolingo أو عربي مع إنجليزي
- **في الطريق (15 دقيقة)**: استماع لـ BBC أو بودكاست
- **المساء (15 دقيقة)**: محادثة على Cambly أو HelloTalk

## التطبيقات المجانية الأفضل

إذا كانت ميزانيتك محدودة، ركّز على:
1. **عربي مع إنجليزي** — للمحتوى العربي المخصص
2. **Duolingo** — للأساسيات
3. **BBC Learning English** — للاستماع
4. **HelloTalk** — لممارسة التحدث مع الأجانب

## الخلاصة

أفضل تطبيق هو الذي تستخدمه يومياً، وليس الأغلى أو الأشهر. ابدأ مجاناً، ثم استثمر في اشتراك واحد فقط بعد أن تتأكد من جدية رحلتك.

:::tip
جرّب "عربي مع إنجليزي" لأنه مصمم خصيصاً للعقل العربي ويشرح الفروقات الدقيقة بين العربية والإنجليزية بطريقة لا تجدها في التطبيقات العالمية.
:::
`,
  },
  {
    title_ar: 'الفرق بين Make و Do في الإنجليزية مع 50 مثال',
    title_en: 'Make vs Do in English with 50 Examples',
    slug: 'difference-make-do-english',
    excerpt_ar: 'دليل شامل للفرق بين Make و Do في اللغة الإنجليزية مع 50 مثالاً عملياً وقاعدة سهلة لتجنب الخلط بين الفعلين.',
    excerpt_en: 'Complete guide to the difference between Make and Do with 50 practical examples.',
    category_slug: 'grammar',
    level: 'beginner',
    tags: ['grammar-basics','vocabulary-building'],
    reading_time_minutes: 7,
    is_featured: false,
    seo_title: 'الفرق بين Make و Do في الإنجليزية - شرح مبسط مع أمثلة',
    seo_description: 'تعلم الفرق بين Make و Do بطريقة سهلة مع قاعدة ذهبية و50 مثالاً وتعابير شائعة. لا تخلط بينهما مرة أخرى.',
    seo_keywords: ['الفرق بين Make و Do','متى نستخدم make','متى نستخدم do','make do إنجليزي','تعلم Make Do'],
    published_at: D('03-22'),
    content_ar: `# الفرق بين Make و Do في الإنجليزية

من أكثر الأخطاء شيوعاً عند العرب هو الخلط بين **Make** و **Do**. كلاهما يُترجم أحياناً "يفعل" أو "يصنع"، لكن لكل منهما استخدام مختلف.

:::rule
**القاعدة الذهبية:**
- استخدم **Make** عند *إنشاء* أو *إنتاج* شيء جديد (نتيجة ملموسة).
- استخدم **Do** عند أداء *مهمة*، *عمل*، أو *نشاط* (الفعل نفسه).
:::

## متى نستخدم Make؟

### 1. الإنتاج والصنع
:::example
- I **make** coffee every morning — أصنع قهوة كل صباح
- She **made** a cake for the party — صنعت كعكة للحفلة
- They **make** cars in this factory — يصنعون السيارات في هذا المصنع
:::

### 2. القرارات والاختيارات
:::example
- **Make** a decision — اتخذ قراراً
- **Make** a choice — اختر
- **Make** plans — ضع خططاً
:::

### 3. الأخطاء والإنجازات
:::example
- I **made** a mistake — ارتكبت خطأ
- She **made** progress — أحرزت تقدماً
- He **made** an effort — بذل مجهوداً
:::

## متى نستخدم Do؟

### 1. الأعمال والواجبات
:::example
- I **do** my homework — أحلّ واجباتي
- He **does** his job well — يؤدي عمله جيداً
- We **do** the dishes — نغسل الصحون
:::

### 2. الأنشطة العامة
:::example
- **Do** sports — يمارس الرياضة
- **Do** exercise — يتمرن
- **Do** business — يمارس التجارة
:::

### 3. الأشياء غير المحددة
:::example
- What are you **doing**? — ماذا تفعل؟
- I have nothing to **do** — ليس لدي شيء أفعله
- **Do** something! — افعل شيئاً!
:::

## جدول مقارن سريع

:::table
| Make | Do |
| --- | --- |
| make breakfast (يصنع فطور) | do the cooking (يطبخ) |
| make money (يربح مال) | do business (يتاجر) |
| make a phone call (يجري مكالمة) | do a favor (يقدم خدمة) |
| make a noise (يصدر ضجة) | do the laundry (يغسل الملابس) |
| make a promise (يعد) | do your best (يبذل قصارى جهده) |
| make friends (يكوّن صداقات) | do harm (يؤذي) |
| make sense (يكون منطقياً) | do good (يفعل خيراً) |
| make sure (يتأكد) | do research (يجري بحثاً) |
:::

## تعابير شائعة يجب حفظها

:::tip
هذه التعابير لا تتبع قاعدة منطقية — احفظها كما هي:
:::

**مع Make:**
- Make a difference — يحدث فرقاً
- Make up your mind — اتخذ قرارك
- Make ends meet — يدبر معيشته
- Make fun of — يسخر من
- Make room for — يفسح مكاناً لـ

**مع Do:**
- Do the trick — يؤدي الغرض
- Do without — يستغني عن
- Do over — يعيد العمل
- Do up — يربط/يزرّر
- Have nothing to do with — لا علاقة له بـ

## أخطاء شائعة عند العرب

:::warning
- ❌ I make my homework → ✅ I **do** my homework
- ❌ Do a cake → ✅ **Make** a cake
- ❌ Make a sport → ✅ **Do** sport
- ❌ Do a mistake → ✅ **Make** a mistake
:::

## تمرين سريع

أكمل بـ make أو do:
1. I want to ___ a phone call.
2. Did you ___ your homework?
3. Don't ___ noise, the baby is sleeping.
4. We need to ___ a decision today.
5. She ___ the laundry every Sunday.

**الإجابات**: 1-make, 2-do, 3-make, 4-make, 5-does

## الخلاصة

تذكر القاعدة الذهبية: **Make = إنتاج/إنشاء**، **Do = أداء/نشاط**. ومع التعابير الشاذة، الحل الوحيد هو الحفظ والممارسة اليومية.
`,
  },
  {
    title_ar: 'الفرق بين Say و Tell في الإنجليزية - شرح مبسط',
    title_en: 'Say vs Tell in English - Simple Explanation',
    slug: 'difference-say-tell-english',
    excerpt_ar: 'تعلم الفرق بين Say و Tell بقاعدة بسيطة وأمثلة من الحياة اليومية، مع تعابير شائعة وأخطاء يقع فيها العرب.',
    excerpt_en: 'Learn the difference between Say and Tell with a simple rule and everyday examples.',
    category_slug: 'grammar',
    level: 'beginner',
    tags: ['grammar-basics','daily-conversation'],
    reading_time_minutes: 6,
    is_featured: false,
    seo_title: 'الفرق بين Say و Tell - متى نستخدم كل منهما؟',
    seo_description: 'شرح الفرق بين Say و Tell في الإنجليزية مع قاعدة سهلة وأمثلة عملية وتعابير ثابتة لا تنسى.',
    seo_keywords: ['الفرق بين Say و Tell','متى نستخدم say','متى نستخدم tell','say tell إنجليزي'],
    published_at: D('03-25'),
    content_ar: `# الفرق بين Say و Tell في الإنجليزية

كثير من العرب يخلط بين **Say** و **Tell** لأنهما يعنيان "يقول". لكن استخدام كل منهما يختلف تماماً.

:::rule
**القاعدة الأهم:**
- **Tell** يحتاج إلى مفعول به مباشر (شخص).
- **Say** لا يحتاج إلى ذكر الشخص (وإذا ذُكر فمع to).
:::

## أمثلة توضح الفرق

:::example
- ✅ He **told** me a story — أخبرني قصة
- ✅ He **said** a story → ❌ خطأ
- ✅ He **said** "hello" — قال "مرحباً"
- ✅ She **said** to me that she was tired — قالت لي إنها متعبة
- ✅ She **told** me she was tired — أخبرتني أنها متعبة
:::

## استخدامات Say

### 1. نقل الكلام المباشر
- He said, "I'm hungry."
- She said, "I'll be late."

### 2. التعبير عن رأي
- I'd say it's a good idea.
- They say money can't buy happiness.

### 3. مع to + شخص
- What did you say **to** him?
- She said something **to** me.

## استخدامات Tell

### 1. إخبار شخص بمعلومة
:::example
- Tell me your name — أخبرني باسمك
- Can you tell me the time? — هل يمكنك إخباري بالوقت؟
- He told us the truth — أخبرنا بالحقيقة
:::

### 2. مع تعابير ثابتة
:::table
| التعبير | المعنى |
| --- | --- |
| Tell a story | يحكي قصة |
| Tell the truth | يقول الحقيقة |
| Tell a lie | يكذب |
| Tell a joke | يحكي نكتة |
| Tell the difference | يميّز الفرق |
| Tell time | يقرأ الوقت |
| Tell a secret | يفشي سراً |
:::

### 3. الأوامر والتعليمات
- The teacher told us to be quiet.
- I told him to call me later.

## تعابير ثابتة مع Say

:::table
| التعبير | المعنى |
| --- | --- |
| Say hello | يلقي التحية |
| Say goodbye | يودّع |
| Say sorry | يعتذر |
| Say thank you | يشكر |
| Say a prayer | يصلي |
| Say a few words | يلقي كلمة قصيرة |
:::

## أخطاء شائعة

:::warning
- ❌ He told that he was sick → ✅ He **said** that he was sick / He **told me** that he was sick
- ❌ Say me your name → ✅ **Tell** me your name
- ❌ She told to me a story → ✅ She **told me** a story (بدون to)
- ❌ Can you say me the time? → ✅ Can you **tell me** the time?
:::

## قاعدة الذاكرة السريعة

:::tip
**Tell** = أخبر شخصاً (يجب ذكر الشخص)
**Say** = قال (الشخص اختياري وبـ to)

تذكّر: "**Tell me**" دائماً صحيحة، "**Say me**" دائماً خاطئة.
:::

## تمرين

اختر say أو tell:
1. Could you ___ me where the bank is?
2. She ___ "good morning" to everyone.
3. Don't ___ lies!
4. What did he ___?
5. I want to ___ you something important.

**الإجابات**: 1-tell, 2-said/says, 3-tell, 4-say, 5-tell

## الخلاصة

اربط كل فعل بكلمة بسيطة في ذهنك:
- **Tell + me/him/her/us** (شخص)
- **Say + something** (شيء قيل)
وستتجنب 95% من الأخطاء.
`,
  },
  {
    title_ar: 'استخدام a و an و the في الإنجليزية - شرح كامل',
    title_en: 'A, An, The in English - Complete Guide',
    slug: 'english-articles-a-an-the',
    excerpt_ar: 'دليل شامل لاستخدام أدوات التعريف والتنكير a و an و the في اللغة الإنجليزية مع قواعد مبسطة وأمثلة من الحياة اليومية.',
    excerpt_en: 'Complete guide to using a, an, and the in English with simple rules and examples.',
    category_slug: 'grammar',
    level: 'beginner',
    tags: ['grammar-basics'],
    reading_time_minutes: 8,
    is_featured: true,
    seo_title: 'متى نستخدم a و an و the؟ شرح أدوات التعريف بالإنجليزية',
    seo_description: 'شرح مبسط لمتى نستخدم a وan وthe في اللغة الإنجليزية مع قواعد ذهبية وأمثلة عملية وأخطاء شائعة.',
    seo_keywords: ['متى نستخدم a و an','الفرق بين a و an','استخدام the','أدوات التعريف الإنجليزية','a an the قواعد'],
    published_at: D('03-28'),
    content_ar: `# استخدام a و an و the في اللغة الإنجليزية

أدوات التعريف (Articles) من أصعب القواعد على العرب لأن العربية تستخدم "الـ" فقط. الإنجليزية لها 3 خيارات: **a**، **an**، **the**.

:::rule
- **a / an** = أداة تنكير (شيء غير محدد، يُذكر لأول مرة)
- **the** = أداة تعريف (شيء محدد ومعروف للسامع)
- **بدون أداة** = للعموميات والجموع
:::

## a vs an

القاعدة بسيطة لكن فيها استثناءات بناءً على *الصوت* وليس الحرف.

:::rule
- **a** قبل صوت ساكن (consonant sound)
- **an** قبل صوت متحرك (vowel sound)
:::

:::example
- **a** book / **a** car / **a** university (يبدأ بصوت "يو")
- **an** apple / **an** hour (الـ h صامتة) / **an** MBA (تُلفظ إم-بي-إيه)
:::

:::warning
لا تنظر للحرف الأول، انظر للصوت الأول!
- **an** honest man (h صامتة)
- **a** European country (يبدأ بصوت "يو")
:::

## متى نستخدم a / an؟

### 1. أول ذكر لشيء
- I saw **a** dog in the park.
- She bought **an** umbrella.

### 2. وظيفة أو مهنة
- He is **a** doctor.
- She wants to be **an** engineer.

### 3. الكميات
- once **a** week
- twice **a** day

## متى نستخدم the؟

### 1. شيء معروف للطرفين
:::example
- Close **the** door, please. (الباب الذي نعرفه)
- Pass me **the** salt. (الملح على الطاولة)
:::

### 2. الذكر الثاني للشيء
- I bought a car. **The** car is red.

### 3. الأشياء الفريدة
:::example
- **the** sun, **the** moon, **the** sky, **the** earth
- **the** president, **the** capital
:::

### 4. مع الصفات العليا (superlatives)
- **the** best, **the** tallest, **the** most beautiful

### 5. أسماء البحار، الأنهار، الجبال
:::table
| نستخدم The | لا نستخدم The |
| --- | --- |
| the Nile (نهر النيل) | Egypt (مصر) |
| the Atlantic (المحيط الأطلسي) | Cairo (القاهرة) |
| the Alps (جبال الألب) | Mount Everest |
| the United States | France |
| the Quran | Islam |
:::

## متى لا نستخدم أي أداة؟

### 1. الجموع للعموميات
- ❌ The cats are cute → ✅ Cats are cute (القطط بشكل عام)

### 2. أسماء الدول والمدن
- ❌ The Egypt → ✅ Egypt
- ❌ The London → ✅ London

### 3. الوجبات
- ✅ I had breakfast at 7.
- ❌ I had **the** breakfast.

### 4. الرياضات والألعاب
- I play football. (بدون the)
- She likes tennis.

### 5. اللغات
- I speak Arabic and English. (بدون the)

## أمثلة مقارنة

:::example
- I want **a** coffee. (أي قهوة)
- I want **the** coffee. (القهوة المحددة التي نتحدث عنها)
- I love coffee. (القهوة بشكل عام)
:::

## أخطاء شائعة عند العرب

:::warning
- ❌ I am student → ✅ I am **a** student
- ❌ I love the music → ✅ I love music
- ❌ The Egypt is beautiful → ✅ Egypt is beautiful
- ❌ I go to the school → ✅ I go to school (للدراسة) / I go to **the** school (لمكان محدد)
:::

## قاعدة ذهبية للتذكر

:::tip
اسأل نفسك 3 أسئلة:
1. هل هذا الشيء *محدد* ويعرفه السامع؟ → استخدم **the**
2. هل هذا الشيء *لأول مرة* أُذكر؟ → استخدم **a/an**
3. هل أتحدث *عن العموم*؟ → بدون أداة
:::

## تمرين

أكمل بـ a/an/the/—:
1. ___ sun rises in ___ east.
2. I saw ___ elephant at ___ zoo.
3. ___ love is ___ beautiful feeling.
4. She is ___ best teacher in ___ school.

**الإجابات**: 1-The/the, 2-an/the, 3-—/a, 4-the/the
`,
  },
  {
    title_ar: 'شرح Phrasal Verbs - أهم 50 فعل مركّب في الإنجليزية',
    title_en: 'Phrasal Verbs Guide - Top 50 in English',
    slug: 'phrasal-verbs-arabic-guide',
    excerpt_ar: 'دليل عربي شامل للأفعال المركّبة Phrasal Verbs مع أمثلة عملية لأهم 50 فعلاً تستخدم يومياً في المحادثة الإنجليزية.',
    excerpt_en: 'Comprehensive Arabic guide to Phrasal Verbs with examples of the top 50.',
    category_slug: 'grammar',
    level: 'intermediate',
    tags: ['grammar-advanced','expressions-idioms'],
    reading_time_minutes: 10,
    is_featured: true,
    seo_title: 'شرح Phrasal Verbs بالعربي - أهم 50 فعل مركب 2026',
    seo_description: 'تعلم الأفعال المركبة Phrasal Verbs بالعربي مع أمثلة وقاعدة سهلة. أهم 50 فعلاً للمحادثة اليومية والكتابة.',
    seo_keywords: ['phrasal verbs بالعربي','الأفعال المركبة الإنجليزية','شرح phrasal verbs','أفعال إنجليزية مع حروف جر','تعلم phrasal verbs'],
    published_at: D('04-02'),
    content_ar: `# شرح Phrasal Verbs بالعربي

**Phrasal Verbs** أو الأفعال المركّبة هي عبارة من *فعل* + *حرف جر* أو *ظرف*. معناها يختلف تماماً عن معنى الفعل الأصلي، وهذا ما يصعّبها على العرب.

:::tip
المتحدث الأصلي يستخدم phrasal verbs في كل جملة تقريباً. إتقانها يميّزك من متحدث "كتابي" إلى متحدث "طبيعي".
:::

## مثال تمهيدي

:::example
- **look** = ينظر
- **look up** = يبحث في القاموس
- **look for** = يبحث عن
- **look after** = يعتني بـ
- **look forward to** = يتطلّع إلى
- **look down on** = يحتقر
:::

نفس الفعل "look" يعطي 6 معانٍ مختلفة!

## أنواع Phrasal Verbs

:::rule
**1. منفصلة (Separable)**: يمكن وضع المفعول بين الفعل والحرف
- Turn **the TV** off / Turn off **the TV** ✅

**2. غير منفصلة (Inseparable)**: المفعول دائماً بعد الكل
- Look after **the children** ✅
- Look the children after ❌
:::

## أهم 50 فعلاً مع أمثلة

### الفئة 1: Look
:::table
| Phrasal Verb | المعنى | مثال |
| --- | --- | --- |
| look up | يبحث | I'll look it up online |
| look after | يعتني بـ | She looks after her kids |
| look for | يبحث عن | I'm looking for my keys |
| look forward to | يتطلع إلى | I look forward to seeing you |
| look into | يحقق في | Police are looking into it |
:::

### الفئة 2: Get
:::table
| Phrasal Verb | المعنى | مثال |
| --- | --- | --- |
| get up | ينهض/يستيقظ | I get up at 6 am |
| get along with | ينسجم مع | I get along with my coworkers |
| get over | يتعافى من | He got over the flu |
| get back | يعود | When did you get back? |
| get rid of | يتخلص من | Get rid of old clothes |
:::

### الفئة 3: Take
:::table
| Phrasal Verb | المعنى | مثال |
| --- | --- | --- |
| take off | يقلع/يخلع | The plane took off |
| take care of | يهتم بـ | Take care of yourself |
| take after | يشبه | She takes after her mother |
| take up | يبدأ هواية | I took up yoga |
| take back | يسترد/يتراجع | I take back what I said |
:::

### الفئة 4: Put
:::table
| Phrasal Verb | المعنى | مثال |
| --- | --- | --- |
| put on | يلبس | Put on your jacket |
| put off | يؤجل | Don't put it off |
| put up with | يتحمّل | I can't put up with this noise |
| put away | يضع في مكانه | Put away your toys |
| put out | يطفئ | Put out the fire |
:::

### الفئة 5: Turn
:::table
| Phrasal Verb | المعنى | مثال |
| --- | --- | --- |
| turn on | يشغّل | Turn on the light |
| turn off | يطفئ | Turn off the TV |
| turn up | يرفع الصوت | Turn up the music |
| turn down | يرفض / يخفض | She turned down the offer |
| turn into | يتحول إلى | Water turns into ice |
:::

### الفئة 6: Give
:::table
| Phrasal Verb | المعنى | مثال |
| --- | --- | --- |
| give up | يستسلم | Don't give up! |
| give back | يُرجع | Give me back my book |
| give in | ينصاع | He finally gave in |
| give away | يهدي/يكشف | He gave away the secret |
| give out | يوزّع | They gave out free samples |
:::

### الفئة 7: Run
:::table
| Phrasal Verb | المعنى | مثال |
| --- | --- | --- |
| run out of | ينفد منه | We ran out of milk |
| run into | يصادف | I ran into an old friend |
| run away | يهرب | The thief ran away |
| run over | يدهس | A car ran over the cat |
:::

### الفئة 8: Break
:::table
| Phrasal Verb | المعنى | مثال |
| --- | --- | --- |
| break up | ينفصل | They broke up last week |
| break down | يتعطّل | My car broke down |
| break in | يقتحم | Someone broke in last night |
| break out | ينشب/يتفشى | Fire broke out in the kitchen |
:::

### الفئة 9: Come
:::table
| Phrasal Verb | المعنى | مثال |
| --- | --- | --- |
| come up with | يبتكر | She came up with a great idea |
| come across | يصادف | I came across an old photo |
| come back | يعود | Come back soon! |
| come over | يأتي للزيارة | Come over for dinner |
:::

### الفئة 10: Set / Show
:::table
| Phrasal Verb | المعنى | مثال |
| --- | --- | --- |
| set up | ينشئ/يجهّز | I set up a new business |
| set off | ينطلق | We set off at dawn |
| show up | يحضر | He showed up late |
| show off | يتباهى | Stop showing off! |
:::

## نصائح لإتقانها

:::tip
1. **لا تحفظ القائمة دفعة واحدة** — تعلّم 5 يومياً مع أمثلة
2. **اكتب جملاً خاصة بك** بكل فعل
3. **لاحظها في الأفلام والأغاني** الإنجليزية
4. **استخدمها فوراً** في محادثاتك حتى تترسخ
:::

## أخطاء شائعة

:::warning
- ❌ Look up the word in the dictionary → look it up (مع الضمائر يجب الفصل)
- ❌ I'm looking for my keys to find them → "looking for" تكفي وحدها
- لا تستخدم phrasal verbs في الكتابة الرسمية جداً (استخدم المرادف الرسمي مثلاً: postpone بدلاً من put off)
:::

## الخلاصة

Phrasal verbs ليست قواعد بل مفردات. كلما استخدمتها أكثر، كلما أصبحت طبيعية على لسانك. ابدأ بالـ 50 الأكثر شيوعاً، ثم وسّع تدريجياً.
`,
  },
  {
    title_ar: 'قائمة الأفعال الشاذة في الإنجليزية - أهم 100 فعل',
    title_en: 'English Irregular Verbs List - Top 100',
    slug: 'irregular-verbs-list-english',
    excerpt_ar: 'قائمة شاملة لأهم 100 فعل شاذ في اللغة الإنجليزية مع التصريفات الثلاثة والمعنى بالعربية وطريقة سهلة لحفظها.',
    excerpt_en: 'Comprehensive list of the top 100 English irregular verbs with all three forms.',
    category_slug: 'grammar',
    level: 'beginner',
    tags: ['grammar-basics','vocabulary-building'],
    reading_time_minutes: 11,
    is_featured: false,
    seo_title: 'الأفعال الشاذة في الإنجليزية - قائمة 100 فعل + تصريفاتها',
    seo_description: 'قائمة كاملة لأهم 100 فعل شاذ في اللغة الإنجليزية مع التصريف الثاني والثالث والمعنى بالعربية وأمثلة استخدامها.',
    seo_keywords: ['الأفعال الشاذة في الإنجليزية','irregular verbs بالعربي','تصريف الأفعال الإنجليزية','قائمة الأفعال الشاذة','أفعال إنجليزية شائعة'],
    published_at: D('04-08'),
    content_ar: `# قائمة الأفعال الشاذة في الإنجليزية

الأفعال الشاذة (Irregular Verbs) هي أفعال لا تتبع قاعدة إضافة "ed" في الماضي. حفظها أساس لإتقان الأزمنة الإنجليزية.

:::tip
لا تحفظها كقائمة جامدة. اقرأ الفعل + ماضيه + التصريف الثالث بصوت عالٍ، ثم كوّن جملة بكل تصريف.
:::

## كيف تنظّمها لحفظ أسرع

:::rule
صنّفها في 4 مجموعات:
1. **الثلاثة متطابقة**: cut - cut - cut
2. **الأول والثالث متطابقان**: come - came - come
3. **الثاني والثالث متطابقان**: buy - bought - bought
4. **الثلاثة مختلفة**: go - went - gone
:::

## المجموعة 1: الثلاثة متطابقة

:::table
| المضارع | الماضي | التصريف 3 | المعنى |
| --- | --- | --- | --- |
| cut | cut | cut | يقطع |
| put | put | put | يضع |
| hit | hit | hit | يضرب |
| let | let | let | يسمح |
| set | set | set | يضع/يجهّز |
| cost | cost | cost | يكلّف |
| hurt | hurt | hurt | يؤذي |
| read | read | read | يقرأ (النطق يختلف) |
| shut | shut | shut | يغلق |
| spread | spread | spread | ينشر |
:::

## المجموعة 2: الأول والثالث متطابقان

:::table
| المضارع | الماضي | التصريف 3 | المعنى |
| --- | --- | --- | --- |
| come | came | come | يأتي |
| become | became | become | يصبح |
| run | ran | run | يجري |
:::

## المجموعة 3: الثاني والثالث متطابقان

:::table
| المضارع | الماضي | التصريف 3 | المعنى |
| --- | --- | --- | --- |
| buy | bought | bought | يشتري |
| bring | brought | brought | يحضر |
| think | thought | thought | يفكر |
| catch | caught | caught | يمسك |
| teach | taught | taught | يعلّم |
| build | built | built | يبني |
| send | sent | sent | يرسل |
| spend | spent | spent | ينفق |
| sit | sat | sat | يجلس |
| stand | stood | stood | يقف |
| sleep | slept | slept | ينام |
| keep | kept | kept | يحتفظ |
| feel | felt | felt | يشعر |
| meet | met | met | يقابل |
| lose | lost | lost | يخسر |
| find | found | found | يجد |
| have | had | had | يملك |
| make | made | made | يصنع |
| pay | paid | paid | يدفع |
| say | said | said | يقول |
| tell | told | told | يخبر |
| sell | sold | sold | يبيع |
| hold | held | held | يمسك |
| feed | fed | fed | يطعم |
| lead | led | led | يقود |
| leave | left | left | يغادر |
| hear | heard | heard | يسمع |
| understand | understood | understood | يفهم |
:::

## المجموعة 4: الثلاثة مختلفة

:::table
| المضارع | الماضي | التصريف 3 | المعنى |
| --- | --- | --- | --- |
| go | went | gone | يذهب |
| do | did | done | يفعل |
| see | saw | seen | يرى |
| be | was/were | been | يكون |
| eat | ate | eaten | يأكل |
| drink | drank | drunk | يشرب |
| give | gave | given | يعطي |
| take | took | taken | يأخذ |
| write | wrote | written | يكتب |
| speak | spoke | spoken | يتحدث |
| break | broke | broken | يكسر |
| choose | chose | chosen | يختار |
| drive | drove | driven | يقود سيارة |
| ride | rode | ridden | يركب |
| rise | rose | risen | يرتفع |
| fall | fell | fallen | يسقط |
| begin | began | begun | يبدأ |
| swim | swam | swum | يسبح |
| sing | sang | sung | يغني |
| ring | rang | rung | يرن |
| wear | wore | worn | يلبس |
| tear | tore | torn | يمزّق |
| draw | drew | drawn | يرسم |
| throw | threw | thrown | يرمي |
| know | knew | known | يعرف |
| grow | grew | grown | ينمو |
| show | showed | shown | يُري |
| forget | forgot | forgotten | ينسى |
| get | got | gotten/got | يحصل |
| fly | flew | flown | يطير |
| wake | woke | woken | يستيقظ |
| steal | stole | stolen | يسرق |
| freeze | froze | frozen | يجمّد |
| hide | hid | hidden | يخفي |
:::

## أمثلة على الاستخدام

:::example
**Past Simple** (التصريف الثاني):
- I **went** to school yesterday.
- She **bought** a new car.

**Present Perfect** (التصريف الثالث + have/has):
- I have **gone** to Paris three times.
- She has **bought** many cars.

**Passive** (التصريف الثالث + be):
- The book was **written** by him.
- The window is **broken**.
:::

## نصائح للحفظ

:::tip
1. **احفظ 5 أفعال يومياً** بالتصريفات الثلاثة
2. **اكتب جملاً قصيرة** بكل فعل
3. **سجّل صوتك** وأنت تنطقها
4. **استخدم قافية**: "go went gone، do did done، see saw seen"
5. **اقرأ القصص الإنجليزية** لرؤيتها في سياقها الطبيعي
:::

## أخطاء شائعة

:::warning
- ❌ I goed → ✅ I **went**
- ❌ He buyed → ✅ He **bought**
- ❌ She hitted → ✅ She **hit**
- ❌ I have went → ✅ I have **gone**
- ❌ He has did → ✅ He has **done**
:::

## الخلاصة

100 فعل قد تبدو كثيرة، لكنك ستقابلها يومياً في كل جملة تقريباً. خصص 10 دقائق يومياً لمدة شهر، وستحفظها كلها.
`,
  },
  {
    title_ar: 'كيف تكتب CV / السيرة الذاتية بالإنجليزية - دليل 2026',
    title_en: 'How to Write an English CV / Resume - 2026 Guide',
    slug: 'english-cv-resume-writing-guide',
    excerpt_ar: 'دليل عملي لكتابة CV / Resume احترافي بالإنجليزية يجذب أصحاب العمل، مع قالب جاهز وأخطاء يجب تجنبها.',
    excerpt_en: 'Practical guide to writing a professional English CV/Resume with a ready template.',
    category_slug: 'writing',
    level: 'intermediate',
    tags: ['career-english','professional-writing'],
    reading_time_minutes: 9,
    is_featured: true,
    seo_title: 'كيف أكتب CV بالإنجليزية - قالب احترافي + نصائح 2026',
    seo_description: 'دليل خطوة بخطوة لكتابة سيرة ذاتية CV / Resume احترافية بالإنجليزية، مع قالب جاهز وكلمات قوية وأخطاء شائعة يجب تجنبها.',
    seo_keywords: ['كتابة CV بالإنجليزية','سيرة ذاتية إنجليزي','english resume','CV احترافي','قالب CV إنجليزي'],
    published_at: D('04-12'),
    content_ar: `# كيف تكتب CV / Resume احترافي بالإنجليزية

سيرتك الذاتية هي أول انطباع يأخذه صاحب العمل عنك. CV ضعيف بالإنجليزية يخسرك الوظيفة قبل أن تبدأ المقابلة.

:::tip
الفرق بين CV و Resume:
- **CV** (شائع في أوروبا والشرق الأوسط) — تفصيلي، 2-3 صفحات
- **Resume** (شائع في أمريكا) — مختصر، صفحة واحدة
:::

## الأقسام الأساسية

### 1. Header (المعلومات الشخصية)
:::example
**John Mohamed Hassan**
Cairo, Egypt | +20 100 000 0000
john.hassan@email.com | linkedin.com/in/johnhassan
:::

:::warning
- لا تكتب "CV" أو "Resume" كعنوان (واضح)
- لا تضع صورة (إلا في دول الخليج)
- لا تذكر العمر أو الحالة الاجتماعية أو الدين
:::

### 2. Professional Summary (الملخص المهني)

3-4 أسطر تختصر خبرتك ومهاراتك.

:::example
**Marketing Specialist with 5+ years of experience driving brand growth for SaaS companies. Proven track record of increasing organic traffic by 240% and managing $500K+ annual ad budgets. Seeking a senior marketing role to scale impact in MENA markets.**
:::

### 3. Work Experience (الخبرة العملية)

استخدم تنسيق:
**Job Title** | Company Name | City, Country | Date – Date

تحت كل وظيفة، اكتب 3-5 إنجازات (وليس مهام).

:::rule
**القاعدة الذهبية**: ابدأ كل نقطة بفعل قوي (action verb) + رقم/نتيجة محددة.
:::

:::example
**Senior Marketing Specialist** | TechCo | Dubai, UAE | Jan 2022 – Present
- Increased website traffic by **240%** in 18 months through SEO optimization
- Managed **$500K** annual ad budget across Google and Meta
- Led a team of **6** marketers and grew the department from 2 to 8 hires
- Launched email campaigns that generated **$1.2M** in pipeline revenue
:::

### 4. Education (التعليم)

:::example
**Bachelor of Business Administration** | Cairo University | 2018
- GPA: 3.8/4.0 | Graduated with Honors
- Relevant coursework: Marketing, Digital Strategy, Statistics
:::

### 5. Skills (المهارات)

اقسمها لفئات:
- **Technical**: Google Analytics, Salesforce, Python (basic)
- **Marketing**: SEO, SEM, Content Strategy, A/B Testing
- **Languages**: Arabic (Native), English (Fluent), French (Intermediate)

### 6. Certifications (الشهادات)
- Google Analytics 4 Certification (2024)
- HubSpot Inbound Marketing (2023)
- IELTS: Band 7.5 (2023)

## أفعال قوية تستخدمها

:::table
| Action Verb | المعنى |
| --- | --- |
| Achieved | حقّقت |
| Increased | زدت |
| Reduced | قلّلت |
| Managed | أدرت |
| Led | قُدت |
| Implemented | نفّذت |
| Developed | طوّرت |
| Created | أنشأت |
| Improved | حسّنت |
| Negotiated | تفاوضت |
| Coordinated | نسّقت |
| Spearheaded | قُدت بمبادرة |
:::

## كلمات يجب تجنبها

:::warning
كلمات مكررة وضعيفة:
- ❌ Hard worker → ✅ Delivered X% improvement under tight deadlines
- ❌ Team player → ✅ Led cross-functional team of 6
- ❌ Responsible for → ✅ Managed / Owned / Led
- ❌ Helped with → ✅ Drove / Executed
:::

## قالب جاهز

\`\`\`
[FULL NAME]
[City, Country] | [Phone] | [Email] | [LinkedIn]

PROFESSIONAL SUMMARY
[3-4 lines summarizing experience, key skills, and career goal]

EXPERIENCE
[Job Title] | [Company] | [City] | [Dates]
- [Achievement with number]
- [Achievement with number]
- [Achievement with number]

[Job Title] | [Company] | [City] | [Dates]
- [Achievement]
- [Achievement]

EDUCATION
[Degree] | [University] | [Year]
- [GPA / honors / relevant coursework]

SKILLS
- Technical: [list]
- Languages: [list with levels]

CERTIFICATIONS
- [Cert name] ([Year])
\`\`\`

## نصائح لتمييز CV الخاص بك

:::tip
1. **خصّصه لكل وظيفة** — أعد ترتيب المهارات حسب الإعلان
2. **استخدم الكلمات المفتاحية** من إعلان الوظيفة (للـ ATS)
3. **حافظ على PDF** وليس Word
4. **سمّ الملف**: FirstName_LastName_CV.pdf
5. **اطلب مراجعة** من شخص متحدث أصلي للإنجليزية
:::

## أخطاء شائعة عند العرب

:::warning
- ترجمة حرفية من العربية ("I worked in company..." بدلاً من "I worked at...")
- استخدام Google Translate دون مراجعة
- كتابة CV بصيغة أنا (I) — يُفضّل البدء بالفعل مباشرة
- ذكر مرتب مطلوب بدون طلب
- إرفاق رسالة طويلة بدلاً من Cover Letter موجز
:::

## الخلاصة

CV احترافي بالإنجليزية = أفعال قوية + أرقام محددة + تنسيق نظيف. خصص ساعتين لتحسين CV الخاص بك، وستزيد فرصك بشكل ملحوظ.
`,
  },
  {
    title_ar: 'مقابلة العمل بالإنجليزية - 30 سؤال شائع وإجاباته',
    title_en: 'English Job Interview - 30 Common Questions & Answers',
    slug: 'english-job-interview-guide',
    excerpt_ar: 'تحضير شامل لمقابلة العمل بالإنجليزية مع 30 سؤالاً شائعاً، إجابات نموذجية، ونصائح من خبراء التوظيف لتترك انطباعاً قوياً.',
    excerpt_en: 'Comprehensive English job interview prep with 30 common questions and sample answers.',
    category_slug: 'conversation',
    level: 'intermediate',
    tags: ['career-english','daily-conversation'],
    reading_time_minutes: 10,
    is_featured: true,
    seo_title: 'مقابلة العمل بالإنجليزية - 30 سؤال شائع + إجابات نموذجية',
    seo_description: 'تحضير شامل لمقابلة العمل بالإنجليزية: 30 سؤالاً شائعاً مع إجابات نموذجية ونصائح خبراء وعبارات قوية لتترك انطباعاً ممتازاً.',
    seo_keywords: ['مقابلة عمل بالإنجليزية','أسئلة مقابلة العمل','English job interview','إجابات مقابلة العمل','تحضير مقابلة عمل'],
    published_at: D('04-18'),
    content_ar: `# مقابلة العمل بالإنجليزية - دليل شامل

مقابلة العمل بالإنجليزية تختبر *لغتك* و*شخصيتك* معاً. الإعداد الجيد يصنع فرقاً هائلاً.

:::tip
70% من النجاح في المقابلة هو التحضير المسبق، 30% هو الأداء في اللحظة. لا تترك أي شيء للصدفة.
:::

## قبل المقابلة

### ابحث عن الشركة
- اقرأ موقعها الرسمي وصفحة "About Us"
- تابع آخر أخبارها على LinkedIn
- افهم منتجاتها/خدماتها بدقة

### حضّر إجابات للأسئلة المتوقعة
- استخدم تقنية **STAR**: Situation, Task, Action, Result
- اكتب الإجابات ثم تدرب عليها بصوت عالٍ

## الأسئلة الـ 30 الأكثر شيوعاً

### القسم 1: عن نفسك

**1. Tell me about yourself.**
:::example
"I'm a marketing professional with 5 years of experience in B2B SaaS. I started my career at XYZ as a content writer, then moved into demand generation at ABC where I now lead a team of 6 and manage a $500K budget. I'm passionate about data-driven marketing and looking for a role where I can scale my impact in a growth-stage company like yours."
:::

**2. Why do you want this job?**
- اربط مهاراتك بالوظيفة + اذكر سبباً يخص الشركة

**3. Why should we hire you?**
- 3 نقاط قوة محددة + كيف تحلّ مشكلة الشركة

**4. What are your strengths?**
- اذكر 2-3 + مثال محدد لكل واحدة

**5. What are your weaknesses?**
:::example
"I used to struggle with public speaking. To address this, I joined Toastmasters two years ago and now regularly present to executive teams. It's still not my favorite thing, but I've turned it into a manageable skill."
:::

### القسم 2: عن خبرتك

**6. Tell me about a challenge you faced at work.**
**7. Describe a time you failed.**
**8. Tell me about a successful project you led.**
**9. How do you handle conflict with coworkers?**
**10. Describe your management style.**

### القسم 3: عن أهدافك

**11. Where do you see yourself in 5 years?**
:::example
"In 5 years, I see myself in a senior leadership role, ideally heading a marketing department and mentoring a larger team. This role aligns with that path because…"
:::

**12. What are your salary expectations?**
:::tip
رد بنطاق وليس رقم محدد:
"Based on my research and experience, I'd expect a range of $X to $Y, but I'm open to discussing the full compensation package."
:::

**13. Why are you leaving your current job?**
- لا تنتقد رئيسك السابق
- ركّز على البحث عن نمو/فرص جديدة

### القسم 4: السلوكية (Behavioral)

**14. Tell me about a time you went above and beyond.**
**15. How do you prioritize tasks?**
**16. Describe a time you missed a deadline.**
**17. Tell me about a time you disagreed with your manager.**
**18. How do you handle stress?**
**19. Describe a time you received tough feedback.**
**20. Tell me about a creative solution you came up with.**

### القسم 5: عن الشركة

**21. What do you know about our company?**
**22. Why do you want to work here specifically?**
**23. What questions do you have for us?**
:::warning
لا تقل "I have no questions". اسأل دائماً!
:::

### القسم 6: أسئلة قوية لتسألها

:::example
- "What does success look like in this role in the first 90 days?"
- "What are the biggest challenges facing the team right now?"
- "How would you describe the company culture?"
- "What's the next step in the process?"
:::

## عبارات قوية للاستخدام

:::table
| العبارة | الاستخدام |
| --- | --- |
| In my previous role… | للحديث عن خبرة سابقة |
| I led a team of… | لإظهار القيادة |
| I increased X by Y% | لإثبات النتائج |
| I'm passionate about… | لإظهار الحماس |
| I see this role as… | لربط نفسك بالوظيفة |
| One challenge I'm proud of… | للأسئلة السلوكية |
| What attracted me to your company… | لإظهار البحث |
:::

## أخطاء يجب تجنبها

:::warning
- ❌ التحدث بشكل سلبي عن رؤسائك السابقين
- ❌ الإجابات الطويلة جداً (أكثر من 2 دقيقة)
- ❌ الكذب في الخبرة أو المهارات
- ❌ عدم طرح أسئلة في النهاية
- ❌ تجاهل لغة الجسد وفي مقابلات الفيديو: ضعف الإضاءة والصوت
:::

## نصائح للمقابلة عبر Zoom

:::tip
1. اختبر الكاميرا والمايك قبل 30 دقيقة
2. اجلس أمام نافذة (إضاءة طبيعية)
3. ضع الكاميرا على مستوى عينيك
4. ارتدِ ملابس مهنية كاملة (ليس فقط النصف العلوي!)
5. أبعد الهاتف وأغلق التطبيقات الأخرى
:::

## بعد المقابلة

أرسل **Thank You Email** خلال 24 ساعة:

:::example
"Dear [Name],

Thank you for taking the time to meet with me today. I enjoyed learning about [specific topic discussed] and am even more excited about the opportunity to join [Company].

If you need any additional information, please let me know.

Best regards,
[Your Name]"
:::

## الخلاصة

النجاح في مقابلة بالإنجليزية = تحضير + ممارسة + ثقة. تدرّب على الأسئلة بصوت عالٍ، سجّل نفسك، وستلاحظ تحسناً كبيراً في كل مقابلة.
`,
  },
  {
    title_ar: 'محادثات المطار بالإنجليزية - دليل المسافر العربي',
    title_en: 'Airport English Conversations - Arab Traveler Guide',
    slug: 'airport-english-conversation',
    excerpt_ar: 'كل ما تحتاجه من عبارات إنجليزية للمسافر في المطار: تسجيل الوصول، الجوازات، الجمارك، التأخيرات والمشاكل الشائعة.',
    excerpt_en: 'All the English phrases an Arab traveler needs at the airport: check-in, passport control, customs.',
    category_slug: 'conversation',
    level: 'beginner',
    tags: ['daily-conversation'],
    reading_time_minutes: 8,
    is_featured: false,
    seo_title: 'محادثات المطار بالإنجليزية - 100 عبارة للمسافر العربي',
    seo_description: 'دليل عملي لمحادثات المطار بالإنجليزية: تسجيل الوصول، فحص الجوازات، الجمارك، الإرشاد، التأخيرات. أكثر من 100 عبارة جاهزة.',
    seo_keywords: ['محادثة المطار بالإنجليزية','إنجليزي المطار','عبارات السفر بالإنجليزية','airport english','تسجيل الوصول إنجليزي'],
    published_at: D('04-22'),
    content_ar: `# محادثات المطار بالإنجليزية - دليل المسافر العربي

السفر يصبح أسهل بكثير عندما تتقن العبارات الأساسية. هذا الدليل يغطي كل مرحلة في المطار.

:::tip
المطار بيئة مكررة. نفس الأسئلة في كل العالم. احفظ 30 عبارة فقط، وستجتاز أي مطار بثقة.
:::

## 1. الوصول إلى المطار

### سؤال الطريق
:::example
- Where is **the check-in counter** for Emirates? — أين كاونتر التسجيل لطيران الإمارات؟
- Which **terminal** is flight EK 245? — أي مبنى للرحلة EK 245؟
- How do I get to **gate B12**? — كيف أصل للبوابة B12؟
:::

## 2. تسجيل الوصول (Check-in)

### عبارات الموظف الشائعة
:::table
| الإنجليزية | العربية |
| --- | --- |
| May I see your passport, please? | هل يمكنني رؤية جوازك؟ |
| Window or aisle seat? | مقعد بالنافذة أم الممر؟ |
| How many bags are you checking in? | كم حقيبة ستسجلها؟ |
| Please place your bag on the scale. | ضع حقيبتك على الميزان. |
| Your bag is overweight. | حقيبتك زائدة الوزن. |
| Here is your boarding pass. | هذه بطاقة صعودك. |
:::

### كيف ترد
:::example
- I'd like a **window seat**, please. — أريد مقعداً بالنافذة من فضلك.
- I have **one** bag to check in and **one** carry-on. — لدي حقيبة لتسجيلها وأخرى محمولة.
- How much extra is the **excess baggage fee**? — كم رسوم الوزن الزائد؟
- Can I have my boarding pass on my phone? — هل يمكنني الحصول على بطاقة الصعود على هاتفي؟
:::

## 3. التفتيش الأمني (Security)

### عبارات الموظف
:::table
| الإنجليزية | العربية |
| --- | --- |
| Please remove your shoes. | اخلع حذاءك. |
| Take your laptop out of the bag. | أخرج اللاب توب من الحقيبة. |
| Empty your pockets. | أفرغ جيوبك. |
| Step through the scanner. | اعبر الجهاز. |
| Raise your arms, please. | ارفع ذراعيك. |
| Are these your bags? | هل هذه حقائبك؟ |
:::

### كيف ترد
- I have **a laptop** and **a tablet** in my bag.
- These liquids are under **100ml**.
- I have **a metal implant** (in case you set off the alarm).

## 4. مراقبة الجوازات (Passport Control)

### الأسئلة الشائعة من الموظف
:::example
- What is the **purpose of your visit**? (الغرض من زيارتك؟)
- How **long** will you be staying? (كم مدة إقامتك؟)
- Where will you be **staying**? (أين ستقيم؟)
- Do you have a **return ticket**? (هل لديك تذكرة عودة؟)
- Are you carrying any **gifts** or **cash** over $10,000? (هل تحمل هدايا أو نقوداً تتجاوز 10 آلاف دولار؟)
:::

### إجابات نموذجية
:::example
- I'm here for **tourism / business / studying / visiting family**. — أنا هنا للسياحة/العمل/الدراسة/زيارة العائلة.
- I'll be staying for **two weeks**. — سأبقى لمدة أسبوعين.
- I'll be staying at the **Hilton Hotel** in downtown. — سأقيم في فندق هيلتون وسط المدينة.
- Yes, here it is. (مع تقديم التذكرة) — نعم، تفضل.
:::

## 5. استلام الحقائب (Baggage Claim)

:::example
- Where is the **baggage claim** for flight EK 203? — أين استلام حقائب الرحلة EK 203؟
- My bag is **missing**. — حقيبتي مفقودة.
- I'd like to file a **lost baggage report**. — أريد تقديم بلاغ حقيبة مفقودة.
- My bag is **damaged**. — حقيبتي تالفة.
:::

## 6. الجمارك (Customs)

:::table
| السؤال | كيف ترد |
| --- | --- |
| Anything to declare? | No, nothing to declare. |
| Are you carrying any food/plants/medicine? | I have some prescription medicine. |
| What's the value of these items? | About $200. |
| Please open your bag. | Of course, here you go. |
:::

## 7. مشاكل شائعة

### الرحلة متأخرة
:::example
- Is flight EK 245 **delayed**? — هل الرحلة EK 245 متأخرة؟
- How long is the **delay**? — كم مدة التأخير؟
- Will I miss my **connecting flight**? — هل سأفقد رحلتي التالية؟
- Can I get a **meal voucher**? — هل يمكنني الحصول على قسيمة طعام؟
:::

### الرحلة ملغاة
:::example
- My flight has been **cancelled**. What are my options? — رحلتي ألغيت، ما خياراتي؟
- Can you **rebook** me on the next flight? — هل يمكنك حجزي على الرحلة التالية؟
- Will the airline cover my **hotel**? — هل ستغطي الشركة الفندق؟
- I need a **refund**. — أحتاج استرداد المبلغ.
:::

### فقدان الجواز
- I've **lost my passport**. Where is the **embassy**?
- I need to contact the **Egyptian embassy / Saudi consulate**.

## 8. عبارات صعود الطائرة

:::example
- We are now **boarding** rows 30 to 50. — نبدأ صعود المقاعد من 30 إلى 50.
- Please have your **boarding pass** and **passport** ready. — جهّز بطاقة الصعود والجواز.
- Final boarding call for flight EK 203. — آخر نداء لصعود الرحلة EK 203.
:::

## 9. على متن الطائرة

:::table
| العبارة | المعنى |
| --- | --- |
| Could I have some water, please? | هل يمكنني الحصول على ماء؟ |
| Excuse me, this is my seat. | عذراً، هذا مقعدي. |
| Can I switch seats with you? | هل يمكننا تبديل المقاعد؟ |
| Where is the bathroom? | أين الحمام؟ |
| I feel sick. Do you have any medicine? | أشعر بدوار، هل لديكم دواء؟ |
| Could I have a blanket? | هل يمكنني الحصول على بطانية؟ |
| What time do we land? | متى نهبط؟ |
:::

## نصائح للنجاح

:::tip
1. **اطبع جدول رحلتك** بالإنجليزية للرجوع السريع
2. **احفظ كلمات الترانزيت**: gate, terminal, layover, transit
3. **لا تخف من السؤال** — موظفو المطار معتادون على لغات الجميع
4. **تكلّم ببطء ووضوح** — هذا يساعدك ويساعد الموظف
5. **استخدم الإيماءات** عند الحاجة
:::

## مفردات يجب حفظها

:::table
| الكلمة | المعنى |
| --- | --- |
| Departure | المغادرة |
| Arrival | الوصول |
| Boarding | الصعود |
| Gate | البوابة |
| Terminal | المبنى |
| Layover | التوقف بين رحلتين |
| Carry-on | الحقيبة المحمولة |
| Checked baggage | الحقيبة المسجلة |
| Customs | الجمارك |
| Immigration | الجوازات |
| Connecting flight | الرحلة التالية |
| Boarding pass | بطاقة الصعود |
:::

## الخلاصة

اطبع هذا الدليل أو احفظه في هاتفك قبل سفرك. مع القليل من التحضير، ستجتاز أي مطار في العالم بثقة كاملة.
`,
  },
  {
    title_ar: 'كيف تطلب الطعام في المطعم بالإنجليزية - دليل عملي',
    title_en: 'How to Order Food at a Restaurant in English',
    slug: 'ordering-food-restaurant-english',
    excerpt_ar: 'تعلم كيف تطلب الطعام في المطاعم العالمية بالإنجليزية بثقة، مع 80 عبارة جاهزة وقائمة طعام كاملة بالعربية.',
    excerpt_en: 'Learn how to order food at restaurants in English with 80 ready phrases.',
    category_slug: 'conversation',
    level: 'beginner',
    tags: ['daily-conversation','vocabulary-building'],
    reading_time_minutes: 7,
    is_featured: false,
    seo_title: 'طلب الطعام بالإنجليزية - 80 عبارة جاهزة لأي مطعم',
    seo_description: 'دليل شامل لطلب الطعام في المطاعم بالإنجليزية: الحجز، الطلب، الشكاوى، طلب الفاتورة وكل شيء يجب معرفته.',
    seo_keywords: ['طلب الطعام بالإنجليزية','مطعم إنجليزي','restaurant english','حجز مطعم بالإنجليزية','إنجليزي للسياحة'],
    published_at: D('04-25'),
    content_ar: `# كيف تطلب الطعام في المطعم بالإنجليزية

سواء كنت في مطعم في لندن أو نيويورك أو دبي، إتقان عبارات قليلة سيجعل تجربتك ممتعة وسلسة.

:::tip
الفرق بين الـ Diner البسيط و Fine Dining: في الأول استخدم لغة عادية، في الثاني استخدم "May I" و "Could you" بدلاً من "Can I" و "Get me".
:::

## 1. حجز طاولة

### بالهاتف
:::example
- I'd like to **make a reservation** for two people, please. — أريد حجز طاولة لشخصين.
- For tonight at **8 PM**, please. — لهذه الليلة الساعة 8 مساءً.
- Do you have a table available for **four** at **7:30**? — هل لديكم طاولة لأربعة في 7:30؟
- The name is **Hassan**. H-A-S-S-A-N. — الاسم حسن.
- Could we get a **window seat / outdoor table**? — هل يمكننا طاولة بالنافذة/خارج؟
:::

### رد المطعم الشائع
:::table
| العبارة | المعنى |
| --- | --- |
| For how many people? | لكم شخصاً؟ |
| What time would you like? | في أي وقت؟ |
| Under what name? | تحت أي اسم؟ |
| We're fully booked tonight. | نحن محجوزون بالكامل الليلة. |
| We have an opening at 9 PM. | لدينا موعد متاح الساعة 9. |
:::

## 2. عند الوصول

:::example
- I have a **reservation** under Hassan. — لدي حجز باسم حسن.
- A table for **two**, please. — طاولة لشخصين من فضلك.
- Could we sit **outside / by the window / in a quiet area**? — هل يمكننا الجلوس خارجاً/بالنافذة/في مكان هادئ؟
- How long is the **wait**? — كم مدة الانتظار؟
:::

## 3. قراءة القائمة

### تقسيمات قائمة الطعام
:::table
| القسم | المعنى |
| --- | --- |
| Appetizers / Starters | المقبلات |
| Soups | الشوربات |
| Salads | السلطات |
| Main course / Entrées | الأطباق الرئيسية |
| Sides | الأطباق الجانبية |
| Desserts | الحلويات |
| Beverages / Drinks | المشروبات |
| Specials | أطباق اليوم |
:::

### طلب التوصية
:::example
- What do you **recommend**? — ماذا تنصح؟
- What's your most **popular** dish? — ما هو الطبق الأكثر طلباً؟
- What's the **special** today? — ما هو طبق اليوم؟
- Is the chicken **spicy**? — هل الدجاج حار؟
- Does this contain **nuts / dairy / pork**? — هل يحتوي على مكسرات/ألبان/خنزير؟
:::

## 4. تقديم الطلب

### الجمل الأساسية
:::example
- I'll have the **grilled chicken**, please. — سآخذ الدجاج المشوي.
- Could I get the **salmon**? — هل يمكنني الحصول على السلمون؟
- I'd like to **start with** the soup, then the steak. — أبدأ بالشوربة ثم الستيك.
- Make that **two**, please. (إذا أردت نفس طلب الآخر) — اجعلها اثنتين من فضلك.
:::

### تخصيص الطلب
:::example
- **No onions**, please. — بدون بصل من فضلك.
- Could I have it **without cheese**? — هل يمكنني الحصول عليه بدون جبن؟
- On the **side**, please. (للصلصة) — على الجانب من فضلك.
- I'm **allergic to** nuts. — لدي حساسية من المكسرات.
- Could I get **extra** sauce? — هل يمكنني الحصول على صلصة إضافية؟
:::

### درجة طهي اللحم
:::table
| الإنجليزية | المعنى |
| --- | --- |
| Rare | نيء قليلاً |
| Medium-rare | نصف نيء |
| Medium | متوسط |
| Medium-well | شبه مطهو |
| Well-done | مطهو جيداً |
:::

:::example
- I'd like my steak **medium-well**, please. — أريد ستيك شبه مطهو.
:::

## 5. المشروبات

:::example
- What do you have for **non-alcoholic** drinks? — ما لديكم من مشروبات غير كحولية؟
- I'll have a **bottle of still water**, please. — قنينة ماء عادي من فضلك.
- **Sparkling water**, please. — مياه فوارة.
- A **coffee with milk** (latte). — قهوة بالحليب.
- Just **tap water**, please. — فقط ماء الصنبور.
:::

## 6. أثناء الوجبة

:::example
- Could I have **another** napkin? — هل يمكنني الحصول على فوطة أخرى؟
- This is **delicious**! — هذا لذيذ!
- Could I get the **bread refilled**? — هل يمكن إعادة ملء الخبز؟
- Where is the **restroom / bathroom**? — أين الحمام؟
:::

## 7. الشكاوى المهذبة

:::warning
لا تكن عدوانياً. استخدم "Excuse me" و "I'm sorry to bother you".
:::

:::example
- Excuse me, this isn't what I **ordered**. — عذراً، هذا ليس ما طلبته.
- The food is a bit **cold**, could you warm it up? — الطعام بارد قليلاً، هل يمكن تسخينه؟
- This is **undercooked / overcooked**. — هذا غير مطبوخ/مطبوخ زيادة.
- I asked for **no onions** but there are some. — طلبت بدون بصل لكن يوجد.
- Could you bring us another **fork**? It's dirty. — هل يمكن إحضار شوكة أخرى؟ هذه متسخة.
:::

## 8. طلب الفاتورة والدفع

:::example
- Could we get the **check / bill**, please? — هل يمكننا الحصول على الفاتورة؟
- Is **service** included? — هل الخدمة محتسبة؟
- Do you accept **credit cards**? — هل تقبلون بطاقات الائتمان؟
- Could we **split the bill**? — هل يمكن تقسيم الفاتورة؟
- Keep the **change**. — احتفظ بالباقي.
- I'd like to leave a **tip**. — أريد ترك بقشيش.
:::

:::tip
**معلومة مهمة عن البقشيش (Tipping):**
- أمريكا: 15-20% (إجباري تقريباً)
- أوروبا: 5-10% (اختياري إذا الخدمة جيدة)
- المطاعم العربية: غالباً مشمولة بالفاتورة
:::

## 9. عبارات للحالات الخاصة

### نباتي
- Is this dish **vegetarian / vegan**? — هل هذا الطبق نباتي/نباتي صرف؟
- Do you have **vegetarian options**? — هل لديكم خيارات نباتية؟

### حلال
- Do you serve **halal** food? — هل تقدمون طعاماً حلالاً؟
- Is the meat **halal-certified**? — هل اللحم معتمد كحلال؟

### الحساسية
- I have a **gluten allergy / lactose intolerance**. — لدي حساسية من القمح/سكر اللبن.
- Could you make this **gluten-free**? — هل يمكن تحضيره بدون قمح؟

## مفردات أساسية

:::table
| الكلمة | المعنى |
| --- | --- |
| Server / Waiter | النادل |
| Menu | القائمة |
| Order | الطلب |
| Bill / Check | الفاتورة |
| Receipt | الإيصال |
| Tip | البقشيش |
| To go / Takeaway | للأخذ معك |
| For here | للأكل في المطعم |
| Refill | إعادة ملء |
| Doggy bag | كيس لأخذ ما تبقى |
:::

## الخلاصة

تجربة المطعم بالإنجليزية = حفظ 30 عبارة + الثقة في طلبها. ابدأ بـ "I'd like..." و "Could I have..." وستفهم وتُفهم في أي مطعم في العالم.
`,
  },
  {
    title_ar: '20 خطأ شائع يرتكبها العرب في الإنجليزية وكيف تتجنبها',
    title_en: '20 Common English Mistakes Arabs Make and How to Fix Them',
    slug: 'common-arabic-english-mistakes',
    excerpt_ar: 'تعرف على أكثر 20 خطأً يقع فيه العرب عند تعلم الإنجليزية، مع شرح السبب والحل الصحيح لتتحدث بثقة.',
    excerpt_en: 'Learn the top 20 mistakes Arabs make in English and how to fix them.',
    category_slug: 'tips',
    level: 'all',
    tags: ['grammar-basics','speaking-pronunciation'],
    reading_time_minutes: 9,
    is_featured: true,
    seo_title: '20 خطأ شائع يرتكبها العرب في اللغة الإنجليزية + الحل',
    seo_description: 'دليل لأكثر 20 خطأً يقع فيه العرب عند تحدث الإنجليزية: نطق، قواعد، ترجمة حرفية. تعرّف على الأخطاء وتجنبها.',
    seo_keywords: ['أخطاء العرب في الإنجليزية','أخطاء شائعة في الإنجليزية','تصحيح الإنجليزية','common mistakes arabs english'],
    published_at: D('05-01'),
    content_ar: `# 20 خطأ شائع يرتكبها العرب في الإنجليزية

كثير من الأخطاء التي يرتكبها العرب في الإنجليزية ليست بسبب ضعف التعلم، بل بسبب *الترجمة الحرفية* من العربية. هذه الأخطاء صغيرة لكنها تكشفك فوراً.

:::tip
معرفة الخطأ هي نصف الحل. اقرأ هذه القائمة، ثم لاحظ أيها ترتكبه أنت، وركّز على إصلاحها واحدة تلو الأخرى.
:::

## أخطاء النطق

### 1. خلط P و B
العربية لا تحتوي حرف P. كثير يقولون "Beoble" بدلاً من "People".

:::rule
**الحل**: ضع يدك أمام فمك. عند نطق P يجب أن تشعر بدفعة هواء قوية. مع B لا.
:::

### 2. نطق حرف V كـ F
- ❌ "Fery good" → ✅ "Very good"
- ❌ "I lif here" → ✅ "I live here"

:::tip
عض شفتك السفلية بأسنانك العلوية لنطق V بشكل صحيح.
:::

### 3. إضافة "إ" قبل كلمات تبدأ بـ S+حرف
- ❌ "Espain" → ✅ "Spain"
- ❌ "Estudent" → ✅ "Student"
- ❌ "Estreet" → ✅ "Street"

## أخطاء القواعد

### 4. نسيان "s" في المضارع البسيط مع الضمير الثالث
- ❌ "He go to school" → ✅ "He **goes** to school"
- ❌ "She like it" → ✅ "She **likes** it"

### 5. استخدام "the" مع أسماء الدول
- ❌ "I live in **the** Egypt" → ✅ "I live in Egypt"
- ❌ "**The** London is beautiful" → ✅ "London is beautiful"

:::warning
استثناءات: the United States, the UK, the Netherlands, the UAE, the Philippines.
:::

### 6. الترجمة الحرفية للملكية
- ❌ "I have 25 years" (من الفرنسية/العربية J'ai 25 ans) → ✅ "I **am** 25 years old"
- ❌ "I have hungry" → ✅ "I **am** hungry"
- ❌ "I have cold" → ✅ "I **am** cold"

### 7. "I am agree"
- ❌ "I am agree with you" → ✅ "I **agree** with you"

agree فعل وليس صفة، لا يحتاج am/is/are.

### 8. استخدام Will مع المستقبل القريب المؤكد
- ❌ "I will go to gym tomorrow" (إذا كنت متأكداً)
- ✅ "I'm **going to** go to the gym tomorrow"

:::rule
- **will** = قرار لحظي أو توقع
- **going to** = خطة مسبقة
:::

### 9. خلط Since و For
- ❌ "I live here **since** 5 years" → ✅ "I live here **for** 5 years"
- ✅ "I've lived here **since** 2019"

:::rule
- **for** + مدة (5 years, 2 months)
- **since** + نقطة بداية (2019, last week)
:::

### 10. خلط Make و Do
- ❌ "I make my homework" → ✅ "I **do** my homework"
- ❌ "She did a cake" → ✅ "She **made** a cake"

## أخطاء حروف الجر

### 11. "I am in the bus / car"
- ❌ "I am **in** the bus"
- ✅ "I am **on** the bus / on the train / on the plane"
- ✅ لكن: "**in** the car / **in** the taxi"

:::rule
وسائل النقل الكبيرة (تستطيع المشي فيها) → on
وسائل النقل الصغيرة → in
:::

### 12. "Married with"
- ❌ "She is married **with** John" → ✅ "She is married **to** John"

### 13. "Listen the music"
- ❌ "I listen the music" → ✅ "I listen **to** the music"

### 14. "Discuss about"
- ❌ "Let's discuss about this" → ✅ "Let's discuss this" (بدون about)

## أخطاء المفردات

### 15. خلط Borrow و Lend
- **borrow** = يستعير (يأخذ)
- **lend** = يُعير (يعطي)

- ❌ "Can you borrow me 10 dollars?" → ✅ "Can you **lend** me 10 dollars?"

### 16. خلط Win و Beat
- **win** = يفوز بـ (مباراة، جائزة)
- **beat** = يهزم (شخصاً)

- ❌ "I won my brother in chess" → ✅ "I **beat** my brother at chess"

### 17. خلط Bring و Take
- **bring** = يجلب (إلى المتحدث)
- **take** = يأخذ (بعيداً عن المتحدث)

- ❌ "I'll bring my laptop to school" (إذا كنت في البيت) → ✅ "I'll **take** my laptop to school"

### 18. Funny vs Fun
- **funny** = مضحك
- **fun** = ممتع

- ❌ "The party was funny" (إذا قصدت ممتع) → ✅ "The party was **fun**"
- ✅ "The clown was funny" (مضحك)

## أخطاء الترجمة الحرفية

### 19. "How is your name?"
- ❌ من العربية "كيف اسمك" → ✅ "**What's** your name?"
- ❌ "What is your work?" → ✅ "**What do you do**?"

### 20. "Open the light"
- ❌ "Open the light / Close the TV" (من العربية "افتح/سكّر")
- ✅ "**Turn on** the light / **Turn off** the TV"

## جدول مقارنة سريع

:::table
| الخطأ ❌ | الصواب ✅ |
| --- | --- |
| I have 25 years | I am 25 years old |
| I am agree | I agree |
| Open the light | Turn on the light |
| He go to school | He goes to school |
| In the bus | On the bus |
| Listen the music | Listen to the music |
| Married with | Married to |
| Borrow me money | Lend me money |
| The Egypt | Egypt |
| What is your name? — How is your name | What's your name? |
:::

## كيف تتجنب هذه الأخطاء

:::tip
1. **اقرأ هذه القائمة أسبوعياً** — ستترسخ تدريجياً
2. **سجّل صوتك** وأنت تتحدث، ولاحظ أخطاءك
3. **اطلب من صديق متحدث أصلي** أن يصححك دون مجاملة
4. **اقرأ بصوت عالٍ** نصوصاً إنجليزية يومياً
5. **شاهد الأفلام بترجمة إنجليزية** (وليس عربية)
:::

## الخلاصة

ارتكاب الأخطاء طبيعي وضروري للتعلم. لكن تكرار نفس الخطأ لسنوات هو ما يجب تجنبه. خصص شهراً لإصلاح 5 أخطاء فقط، وسترى تحسناً جذرياً في إنجليزيتك.
`,
  },
  {
    title_ar: 'تعلم الإنجليزية من الأفلام والمسلسلات - دليل عملي',
    title_en: 'Learn English from Movies and TV Shows - Practical Guide',
    slug: 'learn-english-from-movies-series',
    excerpt_ar: 'كيف تستفيد من الأفلام والمسلسلات الإنجليزية بشكل عملي في تطوير لغتك، مع اقتراح أفضل المسلسلات حسب مستواك.',
    excerpt_en: 'How to practically learn English from movies and TV shows with suggested series by level.',
    category_slug: 'tips',
    level: 'all',
    tags: ['speaking-pronunciation','vocabulary-building'],
    reading_time_minutes: 8,
    is_featured: false,
    seo_title: 'تعلم الإنجليزية من الأفلام والمسلسلات - أفضل 20 مسلسلاً',
    seo_description: 'دليل شامل لتعلم الإنجليزية من الأفلام والمسلسلات: استراتيجية مجربة + قائمة أفضل 20 مسلسلاً مرتبة حسب المستوى.',
    seo_keywords: ['تعلم الإنجليزية من الأفلام','أفضل المسلسلات لتعلم الإنجليزية','مسلسلات إنجليزية للمبتدئين','english from movies'],
    published_at: D('03-15'),
    content_ar: `# تعلم الإنجليزية من الأفلام والمسلسلات

مشاهدة الأفلام بدون استراتيجية = ترفيه. مع استراتيجية = تعلم سريع. الفرق هو *الطريقة*.

:::warning
المشاهدة السلبية مع ترجمة عربية لا تعلّمك إنجليزية. ربما تعلّمك مفردة هنا أو هناك، لكن التحسن يكون بطيئاً جداً.
:::

## لماذا الأفلام طريقة فعّالة؟

1. **اللغة الطبيعية** — تختلف عن الإنجليزية الكتابية
2. **السياق البصري** — يساعدك على فهم المعنى بدون قاموس
3. **النطق الحقيقي** — تسمع لهجات متعددة (أمريكية، بريطانية، أسترالية)
4. **العامية والتعابير** — التي لا تُدرّس في الكتب
5. **الممتعة** — تستمر بسبب الترفيه، لا الواجب

## القاعدة الذهبية: 3 جولات للحلقة الواحدة

:::rule
**الجولة 1**: شاهد الحلقة بترجمة عربية للاستمتاع وفهم القصة.
**الجولة 2**: شاهدها بترجمة *إنجليزية* لربط الكلام المنطوق بالكتابة.
**الجولة 3**: شاهدها بدون ترجمة لتدريب أذنك على الفهم المباشر.
:::

3 جولات × 30 دقيقة = ساعة ونصف من التعلم المركّز.

## أدوات أساسية

### Language Reactor (إضافة Chrome)
- ترجمة مزدوجة (عربي + إنجليزي معاً)
- ضغط على أي كلمة → ترجمتها فوراً
- إعادة الجملة بضغطة واحدة
- حفظ الكلمات في قائمة شخصية

### LingoPie / Lingoda Cinema
- منصات مخصصة لتعلم اللغات من الأفلام
- تتضمن تمارين وترجمة ذكية

### يدوياً
- استخدم Netflix + سرعة 0.75x للحلقات الصعبة
- جهّز دفتراً لكتابة 5 عبارات جديدة لكل حلقة

## أفضل المسلسلات حسب المستوى

### للمبتدئين (Beginner)

:::table
| المسلسل | لماذا؟ | عدد المواسم |
| --- | --- | --- |
| Friends | كلام يومي وبسيط، مكرر | 10 |
| Extra English | مصمم لتعليم الإنجليزية | 1 |
| Peppa Pig | للأطفال + الكبار المبتدئين | 9 |
| The Simpsons | مفردات يومية + ثقافة | 35+ |
| Modern Family | محادثات عائلية واضحة | 11 |
:::

:::tip
**لماذا Friends للمبتدئين؟** الحوارات قصيرة، اللهجة الأمريكية واضحة، السياق مرئي والمواضيع يومية.
:::

### للمستوى المتوسط (Intermediate)

:::table
| المسلسل | لماذا؟ |
| --- | --- |
| How I Met Your Mother | كلام سريع لكن ممتع |
| The Office (US) | مفردات عمل + كوميدي |
| Brooklyn 99 | حوارات سريعة + لغة شرطة |
| Big Bang Theory | لغة علمية + يومية |
| Seinfeld | إنجليزية يومية مكثفة |
:::

### للمستوى المتقدم (Advanced)

:::table
| المسلسل | لماذا؟ |
| --- | --- |
| Breaking Bad | حوارات معقدة + لغة شارع |
| The Crown | لهجة بريطانية رسمية |
| Sherlock | كلام سريع + مفردات راقية |
| Sucession | لغة عمل وسياسة |
| Better Call Saul | مفردات قانونية متقدمة |
:::

### للأفلام

**مبتدئ:**
- Toy Story / Up / Finding Nemo (أفلام بيكسار)
- Forrest Gump
- The Pursuit of Happyness

**متوسط:**
- The Social Network
- The Devil Wears Prada
- Inception

**متقدم:**
- The Godfather
- 12 Angry Men
- The King's Speech

## استراتيجية يومية مقترحة

:::example
**اليوم 1 (السبت)**:
- شاهد حلقة Friends بترجمة عربية (22 دقيقة)
- استمتع فقط

**اليوم 2 (الأحد)**:
- نفس الحلقة بترجمة إنجليزية
- اكتب 10 كلمات جديدة + معانيها

**اليوم 3 (الاثنين)**:
- نفس الحلقة بدون ترجمة
- لاحظ كم فهمت

**اليوم 4 (الثلاثاء)**:
- راجع الكلمات الـ 10 + كوّن جملة بكل كلمة

**الأيام 5-7**:
- كرر مع حلقة جديدة
:::

## كيف تستفيد من الأغاني أيضاً

:::tip
الأغاني ممتازة لتدريب الأذن والإيقاع:
1. اختر أغنية تحبها
2. اقرأ كلماتها (lyrics) أثناء الاستماع
3. ترجم الكلمات الجديدة
4. غنّ معها (يحسّن النطق!)
5. استمع لها 10 مرات على مدى الأسبوع
:::

أغانٍ مقترحة للمبتدئين:
- Imagine — John Lennon
- Lemon Tree — Fool's Garden
- Let It Be — Beatles
- Hello — Adele

## تطبيق YouTube

YouTube كنز مجاني لتعلم الإنجليزية:

**قنوات للاستماع:**
- TED Talks (محاضرات قصيرة، ترجمة متاحة)
- BBC Learning English
- Vsauce / Veritasium (مفاهيم علمية)
- Kurzgesagt (أنيميشن تعليمي)

**قنوات للتعلم المباشر:**
- English Addict with Mr Steve
- Speak English With Vanessa
- Learn English with EnglishClass101

## أخطاء شائعة في هذه الطريقة

:::warning
1. **الترجمة العربية فقط** — لن تتعلم منها الكثير
2. **القفز بين 10 مسلسلات** — التزم بمسلسل واحد لـ 3 موسم
3. **عدم تدوين الكلمات** — ستنساها فوراً
4. **اختيار محتوى صعب جداً** — يحبطك
5. **مشاهدة 5 حلقات متتالية** — أفضل حلقة واحدة بتركيز
:::

## كيف تقيس تقدمك

:::tip
كل شهر، أعد مشاهدة حلقة من بداية رحلتك. ستتفاجأ بكم فهمت الآن. هذا أفضل مقياس للتقدم.
:::

## الخلاصة

الأفلام والمسلسلات أكثر طريقة ممتعة لتعلم الإنجليزية، بشرط أن تستخدمها بطريقة *نشطة*. التزم بحلقة يومياً مع 3 جولات، وفي 3 شهور ستلاحظ قفزة كبيرة في فهمك ولغتك.
`,
  },
  {
    title_ar: 'كيف تتحدث الإنجليزية بطلاقة وثقة - 7 خطوات مجربة',
    title_en: 'How to Speak English Fluently and Confidently - 7 Proven Steps',
    slug: 'speak-english-fluently-confidently',
    excerpt_ar: 'دليل عملي للتحدث بالإنجليزية بطلاقة وثقة دون خوف من الأخطاء، مع تمارين يومية وتقنيات يستخدمها المتحدثون الماهرون.',
    excerpt_en: 'Practical guide to speaking English fluently and confidently without fear of mistakes.',
    category_slug: 'tips',
    level: 'intermediate',
    tags: ['speaking-pronunciation','daily-conversation'],
    reading_time_minutes: 8,
    is_featured: true,
    seo_title: 'كيف أتحدث الإنجليزية بطلاقة - 7 خطوات لكسر حاجز الخوف',
    seo_description: 'دليل شامل للتحدث بالإنجليزية بطلاقة وثقة: تقنيات مجربة، تمارين يومية، وكيف تتغلب على الخوف من الأخطاء.',
    seo_keywords: ['التحدث بالإنجليزية بطلاقة','كيف أتحدث إنجليزي','تطوير المحادثة الإنجليزية','speak english fluently','كسر حاجز الخوف الإنجليزي'],
    published_at: D('03-18'),
    content_ar: `# كيف تتحدث الإنجليزية بطلاقة وثقة

أكبر مشكلة عند العرب ليست أنهم لا يعرفون الإنجليزية، بل أنهم *يخافون* من التحدث بها. هذا الدليل يحل المشكلتين.

:::tip
الطلاقة ≠ الكمال. الطلاقة = القدرة على التعبير عن أفكارك *بدون توقف طويل* حتى لو مع أخطاء.
:::

## لماذا تخاف من التحدث؟

السبب الحقيقي ليس "ضعف اللغة". السبب هو:
1. **خوف من الحكم** — ماذا سيقولون؟
2. **سعي للكمال** — أريد أن أتحدث "بشكل مثالي"
3. **مقارنة بالمتحدث الأصلي** — مستحيلة وغير عادلة
4. **تجارب سلبية سابقة** — موقف محرج تذكره
5. **قلة الممارسة** — لا تتحدث في حياتك اليومية

## الحل: 7 خطوات عملية

### الخطوة 1: تخلَّ عن الكمال

:::rule
هدفك ليس التحدث *بشكل صحيح*، بل التحدث *بشكل مفهوم*. حتى المتحدثون الأصليون يخطئون!
:::

تذكر: المستمع يهتم برسالتك، لا بكل قاعدة قواعد.

### الخطوة 2: تحدّث مع نفسك يومياً

:::example
- أثناء القيادة: تحدث عن يومك بالإنجليزية
- في الحمّام: صف ما ستفعله اليوم
- قبل النوم: لخص يومك بالإنجليزية
- في المرآة: اقرأ أخبار اليوم بصوت عالٍ
:::

15 دقيقة يومياً تعادل ساعتين أسبوعياً من المحادثة الفعلية.

### الخطوة 3: تقنية Shadowing (الترديد)

:::rule
**كيف تطبقها:**
1. اختر فيديو/بودكاست بسرعة طبيعية (3-5 دقائق)
2. شغّله واستمع جملة جملة
3. كرر *فوراً* بعد المتحدث (دون الانتظار)
4. حاول تقليد *إيقاعه ونبرته* لا الكلمات فقط
:::

هذه التقنية يستخدمها المتحدثون الفوريون. تطور نطقك وطلاقتك معاً.

### الخطوة 4: ابحث عن شريك محادثة

:::table
| المنصة | الوصف | السعر |
| --- | --- | --- |
| Tandem | تبادل لغوي مع متحدثين أصليين | مجاني |
| HelloTalk | شات + مكالمات صوتية | مجاني |
| Cambly | مدرّسون متاحون 24/7 | اشتراك |
| Italki | دروس خاصة بأسعار متفاوتة | حسب المدرس |
| Speak with AI | محادثة مع ذكاء اصطناعي | متفاوت |
:::

:::tip
لا تستخدم Tandem فقط للترفيه. خصص 3 جلسات أسبوعياً، 30 دقيقة كل واحدة، وستلاحظ فرقاً في شهر.
:::

### الخطوة 5: استخدم تقنية "بالأحرى أتحدث"

:::warning
عندما لا تجد كلمة، **لا تتوقف**. استخدم بدائل:
:::

:::example
- نسيت "elevator"؟ قل: "**The thing that takes you up between floors**"
- نسيت "umbrella"؟ قل: "**The thing you use when it rains**"
- نسيت "overwhelmed"؟ قل: "**I have too much to do**"
:::

هذه المهارة (Circumlocution) أهم من حفظ المفردات!

### الخطوة 6: سجّل صوتك

كل أسبوع:
1. سجّل نفسك تتحدث 2-3 دقائق عن أي موضوع
2. استمع للتسجيل
3. اكتب الأخطاء التي لاحظتها
4. حاول إصلاحها في الأسبوع التالي

:::tip
ستلاحظ أنك تكرر نفس الأخطاء 5-10 مرات. ركّز على إصلاحها واحدة تلو الأخرى.
:::

### الخطوة 7: انغمس في بيئة إنجليزية

حتى لو لم تكن في دولة ناطقة بالإنجليزية، يمكنك إنشاء "بيئة" خاصة:

:::example
- غيّر لغة هاتفك وتطبيقاتك للإنجليزية
- اقرأ أخبارك بالإنجليزية (BBC, CNN)
- اتبع حسابات إنجليزية على تويتر/إنستغرام
- استمع لبودكاست إنجليزي يومياً
- شاهد يوتيوب بالإنجليزية فقط
- فكّر بالإنجليزية (نعم، حتى أفكارك الداخلية!)
:::

## تمارين يومية للتطبيق الفوري

### التمرين 1: 60 ثانية موضوع
كل صباح، اختر موضوعاً واطلب من نفسك التحدث عنه 60 ثانية بدون توقف:
- موضوع اليوم: My favorite food
- بدون توقف، حتى لو كررت كلمات

### التمرين 2: ترجمة فورية
استمع لجملة عربية، ترجمها فوراً للإنجليزية (بدون كتابة). يطور سرعة معالجتك.

### التمرين 3: 5 أسئلة 5 إجابات
اختر 5 أسئلة شائعة وأجب عليها بصوت عالٍ:
- What did you do today?
- What's your favorite hobby?
- Tell me about your family.
- Describe your hometown.
- What are your plans for tomorrow?

### التمرين 4: قراءة بصوت عالٍ
اقرأ مقالاً قصيراً بالإنجليزية بصوت عالٍ، كأنك مذيع أخبار. يحسّن نطقك وإيقاعك.

## كيف تتعامل مع الجمود الذهني

:::tip
عندما تنسى ما تقول، استخدم *عبارات الوصل*:
- Well…
- You know…
- Let me think…
- What I mean is…
- The thing is…
- How can I put this…
:::

هذه العبارات تعطيك وقتاً للتفكير ولا تقطع تدفق الكلام.

## أخطاء يجب تجنبها

:::warning
1. **الترجمة من العربية في رأسك** — تباطئك. فكّر بالإنجليزية مباشرة.
2. **القلق من القواعد أثناء التحدث** — انسَ القواعد، تحدث، صحح لاحقاً.
3. **انتظار "اللحظة المناسبة"** — لن تأتي. ابدأ اليوم.
4. **مقارنة نفسك بآخرين** — قارن نفسك *بنفسك قبل شهر*.
5. **التوقف عن الممارسة عند الإحباط** — الإحباط طبيعي، استمر.
:::

## خطة 30 يوماً لتطلق لسانك

:::example
**الأسبوع 1**: تحدث مع نفسك 15 دقيقة يومياً + سجّل
**الأسبوع 2**: أضف 30 دقيقة Shadowing لفيديو
**الأسبوع 3**: محادثة مع شخص حقيقي 3 مرات
**الأسبوع 4**: قدّم عرضاً بسيطاً 5 دقائق على موضوع تحبه
:::

## الخلاصة

الطلاقة ليست هدية، بل عادة. أعطِ نفسك *إذناً للأخطاء*، تحدث يومياً، وستفاجئك النتيجة في 90 يوماً. تذكر: الفائز هو الذي يستمر، لا الأذكى.
`,
  },
  {
    title_ar: 'كيف تحفظ الكلمات الإنجليزية بسرعة - 10 تقنيات علمية',
    title_en: 'How to Memorize English Vocabulary Fast - 10 Scientific Techniques',
    slug: 'memorize-english-vocabulary-fast',
    excerpt_ar: '10 تقنيات علمية مجربة لحفظ المفردات الإنجليزية بسرعة وتذكرها لفترة طويلة، مبنية على أبحاث علم النفس المعرفي.',
    excerpt_en: '10 scientific techniques to memorize English vocabulary fast and remember it long-term.',
    category_slug: 'tips',
    level: 'all',
    tags: ['vocabulary-building'],
    reading_time_minutes: 8,
    is_featured: false,
    seo_title: 'كيف أحفظ الكلمات الإنجليزية بسرعة؟ 10 طرق علمية',
    seo_description: '10 طرق علمية مجربة لحفظ المفردات الإنجليزية بسرعة وفعالية، مبنية على علم النفس المعرفي وتقنيات التذكر.',
    seo_keywords: ['كيف أحفظ الكلمات الإنجليزية','حفظ المفردات بسرعة','تقنيات حفظ الكلمات','memorize english','تذكر الكلمات الإنجليزية'],
    published_at: D('03-30'),
    content_ar: `# كيف تحفظ الكلمات الإنجليزية بسرعة

مشكلة معظم العرب: يحفظون 100 كلمة، ينسون 80 منها بعد أسبوع. الحل ليس الحفظ *الأكثر*، بل الحفظ *الأذكى*.

:::tip
الدماغ ليس مكتبة تخزّن، بل عضلة تتقوى بالاستخدام. الكلمات التي لا تستخدمها تختفي.
:::

## القاعدة الأولى: التكرار المتباعد (Spaced Repetition)

:::rule
بدلاً من حفظ 50 كلمة في يوم، احفظ 10 كلمات في 5 أيام. ثم راجعها بعد:
- يوم واحد
- 3 أيام
- أسبوع
- شهر
- 3 شهور
:::

**أدوات تقدم لك ذلك تلقائياً:**
- **Anki** (مجاني، الأقوى)
- **Quizlet** (سهل وممتع)
- **Memrise** (مرئي + سياق)

## التقنية 2: ربط الكلمة بصورة ذهنية

الدماغ يتذكر الصور 1000% أفضل من النص.

:::example
كلمة **Elephant** (فيل):
- ❌ احفظها كنص: "Elephant = فيل"
- ✅ تخيّل فيلاً ضخماً يحمل علم بريطانيا ويصرخ "ELEPHANT!"

كلمة **Procrastinate** (يماطل):
- تخيل نفسك تكتب تقريراً والساعة تدور خلفك بسرعة جنونية بينما تتصفح هاتفك
:::

كلما كانت الصورة *غريبة* و*مضحكة*، كانت الذاكرة أقوى.

## التقنية 3: ربط الكلمة بكلمة عربية مشابهة (Mnemonics)

:::example
- **Sympathy** (تعاطف) → "سيمفونية + ت" → تخيل سيمفونية تجعل الناس يتعاطفون
- **Eloquent** (فصيح) → "إلى كوا + نت" → اذهب إلى الانترنت لتسمع الفصحاء
- **Inevitable** (حتمي) → "إن إيف + تيبل" → إن إيف ستسقط من على الطاولة، حتمي
- **Stubborn** (عنيد) → "ستب + بورن" → الثور (Bull) عنيد حتى الموت
:::

ابتكر قصصك الخاصة — كلما كانت غريبة كانت أفضل.

## التقنية 4: الكلمات في سياق (Context)

:::warning
لا تحفظ كلمات مجردة من قاموس! احفظها في *جمل كاملة*.
:::

:::example
- ❌ Brave = شجاع
- ✅ "He was **brave** enough to speak in front of 1000 people."
- ✅ "The **brave** firefighter saved the child."
- ✅ "It takes a **brave** person to admit they're wrong."
:::

3 جمل لكل كلمة = ذاكرة ثلاثية الأبعاد.

## التقنية 5: ربط الكلمات الجديدة بكلمات تعرفها

:::rule
الدماغ يحب *الشبكات*. كل كلمة جديدة اربطها بـ 3 كلمات مرتبطة:
:::

:::example
كلمة جديدة: **Generous** (كريم)
- مرادفات: Kind, Giving, Charitable
- أضداد: Stingy, Selfish, Greedy
- استخدامات: a generous donation, a generous offer, generous portions
:::

## التقنية 6: استخدم Flashcards الذكية

تصميم بطاقة ممتازة:

**الجهة الأمامية:**
- الكلمة الإنجليزية فقط (Generous)
- جملة بدون الكلمة: "He gave a ___ tip to the waiter"

**الجهة الخلفية:**
- المعنى العربي
- 3 جمل أمثلة
- النطق (صوتياً أو IPA)
- صورة معبّرة

## التقنية 7: علّم شخصاً آخر

:::tip
أقوى طريقة لحفظ كلمة هي تعليمها لشخص آخر. حتى لو "علّمت" نفسك بصوت عالٍ في الغرفة!
:::

تقنية Feynman:
1. اختر كلمة جديدة
2. اشرحها بكلمات بسيطة جداً (كأنك تشرحها لطفل)
3. اكتشف الفجوات في فهمك
4. عُد للقاموس واملأ الفجوات

## التقنية 8: استخدم الكلمة 5 مرات في يومها

:::rule
**قاعدة الـ 5×5×5:**
- 5 مرات في اليوم الأول
- 5 مرات في الأسبوع الأول
- 5 مرات في الشهر الأول

بعد ذلك تصبح الكلمة جزءاً منك.
:::

كيف تستخدمها:
- اكتب جملة بها على تويتر
- استخدمها في رسالة لصديق
- استخدمها وأنت تتحدث مع نفسك
- اكتبها في يومياتك
- شاركها مع شريك محادثة

## التقنية 9: تعلّم العائلات الكلمية (Word Families)

كلمة واحدة = 5-7 كلمات إذا تعلمت عائلتها:

:::example
**Beauty** (جمال) — اسم
- **Beautiful** (جميل) — صفة
- **Beautifully** (بشكل جميل) — ظرف
- **Beautify** (يجمّل) — فعل
- **Beautician** (خبير تجميل) — اسم شخص
:::

تعلّم بادئات (prefixes) ولاحقات (suffixes) شائعة:
- **un-**, **dis-**, **re-**, **pre-** (بادئات نفي/إعادة)
- **-tion**, **-ness**, **-ity** (لاحقات أسماء)
- **-ful**, **-less**, **-able** (لاحقات صفات)

## التقنية 10: استخدم تطبيقات الذكاء الاصطناعي

:::example
- اطلب من ChatGPT: "Use the word 'serendipity' in 5 different sentences across different contexts."
- اطلب: "Create a short story (200 words) using these 10 words: [list]"
- اطلب: "Quiz me on these 20 vocabulary words."
:::

## كم كلمة تحتاج؟

:::table
| المستوى | عدد الكلمات | يكفي لـ |
| --- | --- | --- |
| 500 | محادثة بسيطة | الأساسيات |
| 1500 | فهم 75% من المحادثات | السفر |
| 3000 | فهم 95% من المحتوى اليومي | العمل |
| 5000+ | متحدث متقدم | إتقان كامل |
| 10000+ | كاتب/أكاديمي | تخصص |
:::

أفضل قائمة للبدء: **Oxford 3000** (أهم 3000 كلمة في الإنجليزية).

## جدول 30 يوماً

:::example
**يومياً:**
- صباحاً (10 د): 5 كلمات جديدة + Anki review
- ظهراً (5 د): استخدم الكلمات الـ 5 في جمل
- مساءً (10 د): اقرأ نصاً قصيراً ولاحظ الكلمات

**أسبوعياً:**
- الجمعة: راجع 35 كلمة الأسبوع
- اكتب قصة قصيرة بـ 10 منها

**نتيجة 30 يوماً:** 150 كلمة جديدة محفوظة *حقاً*.
:::

## أخطاء يجب تجنبها

:::warning
1. **الحفظ الأكبر دفعة واحدة** — أنسى أسرع
2. **القاموس الأحادي عربي-إنجليزي** — استخدم قاموساً إنجليزياً (Oxford, Cambridge)
3. **عدم استخدام الكلمات** — الحفظ بدون استخدام = نسيان مؤكد
4. **القفز بين الموضوعات** — التزم بمجال واحد لمدة (طبخ، رياضة، تكنولوجيا)
5. **الاعتماد على Google Translate** — يخطئ كثيراً في السياق
:::

## الخلاصة

الحفظ السريع ليس عن *الكثير* بل عن *الذكي*. اتبع هذه الـ 10 تقنيات، خصص 25 دقيقة يومياً، وفي 90 يوماً ستضاعف مفرداتك. الأهم: استخدم ما تتعلم في حياتك اليومية.
`,
  },
  {
    title_ar: 'الإنجليزية الطبية للأطباء والممرضين العرب - دليل شامل',
    title_en: 'Medical English for Arab Doctors and Nurses - Complete Guide',
    slug: 'medical-english-vocabulary',
    excerpt_ar: 'دليل عملي للإنجليزية الطبية للأطباء والممرضين العرب يغطي المصطلحات الأساسية، التواصل مع المرضى، والكتابة الطبية.',
    excerpt_en: 'Practical guide to Medical English for Arab healthcare professionals.',
    category_slug: 'vocabulary',
    level: 'advanced',
    tags: ['career-english','vocabulary-building'],
    reading_time_minutes: 10,
    is_featured: false,
    seo_title: 'الإنجليزية الطبية للأطباء والممرضين - مصطلحات وعبارات',
    seo_description: 'دليل شامل للإنجليزية الطبية للأطباء والممرضين العرب: المصطلحات، التواصل مع المرضى، الفحص السريري، التقارير الطبية.',
    seo_keywords: ['الإنجليزية الطبية','إنجليزي للأطباء','medical english','مصطلحات طبية إنجليزية','إنجليزي للممرضين'],
    published_at: D('04-05'),
    content_ar: `# الإنجليزية الطبية للأطباء والممرضين العرب

العمل في مستشفى دولي أو اجتياز اختبار PLAB / USMLE / OET يتطلب إنجليزية طبية متخصصة. هذا الدليل يجمع لك ما تحتاجه.

:::tip
الإنجليزية الطبية ليست أصعب، بل أكثر *تخصصاً*. جزء كبير منها مصطلحات لاتينية مشابهة للعربية الطبية.
:::

## التواصل مع المريض

### الترحيب وأخذ التاريخ المرضي
:::example
- Good morning, I'm Dr. Hassan. How are you feeling today?
- What brings you in today? — ما الذي أحضرك اليوم؟
- Can you tell me about your symptoms? — أخبرني عن أعراضك.
- When did this start? — متى بدأ هذا؟
- On a scale of 1 to 10, how bad is the pain? — على مقياس 1-10، كم شدة الألم؟
- Have you had this before? — هل حدث لك هذا من قبل؟
:::

### أسئلة عن الأعراض
:::table
| السؤال | الترجمة |
| --- | --- |
| Where does it hurt? | أين يؤلمك؟ |
| Is the pain sharp or dull? | هل الألم حاد أم خفيف؟ |
| Does it come and go? | هل يأتي ويذهب؟ |
| What makes it better/worse? | ما الذي يحسّنه/يسوّئه؟ |
| Any nausea or vomiting? | أي غثيان أو قيء؟ |
| Any shortness of breath? | أي ضيق في التنفس؟ |
| Have you lost any weight recently? | هل فقدت وزناً مؤخراً؟ |
:::

### التاريخ الطبي السابق
:::example
- Do you have any **chronic conditions**? — أي أمراض مزمنة؟
- Are you taking any **medications**? — أي أدوية تتناول؟
- Any **allergies** to medications? — أي حساسية من أدوية؟
- Have you had any **surgeries**? — أي عمليات سابقة؟
- Is there a **family history** of heart disease? — هل يوجد تاريخ عائلي لأمراض القلب؟
- Do you **smoke / drink alcohol**? — هل تدخن/تشرب الكحول؟
:::

## الفحص السريري

### إعطاء التعليمات
:::example
- Please **lie down** on the bed. — استلقِ على السرير.
- **Take a deep breath**, please. — خذ نفساً عميقاً.
- **Hold your breath** for a moment. — احبس أنفاسك لحظة.
- **Open your mouth** and say "ah". — افتح فمك وقل "آه".
- **Sit up**, please. — اجلس من فضلك.
- This may feel **a bit uncomfortable**. — قد تشعر بشيء من الإزعاج.
- I'm going to **listen to your heart**. — سأستمع لقلبك.
- I'm going to **press on your abdomen**. — سأضغط على بطنك.
:::

## المصطلحات الطبية الأساسية

### الأعضاء (Organs)
:::table
| الإنجليزية | العربية |
| --- | --- |
| Heart | القلب |
| Lungs | الرئتان |
| Liver | الكبد |
| Kidneys | الكليتان |
| Stomach | المعدة |
| Brain | الدماغ |
| Spleen | الطحال |
| Pancreas | البنكرياس |
| Gallbladder | المرارة |
| Bladder | المثانة |
:::

### الأجهزة (Systems)
:::table
| الإنجليزية | العربية |
| --- | --- |
| Cardiovascular system | الجهاز القلبي الوعائي |
| Respiratory system | الجهاز التنفسي |
| Digestive system | الجهاز الهضمي |
| Nervous system | الجهاز العصبي |
| Musculoskeletal system | الجهاز العضلي الهيكلي |
| Endocrine system | جهاز الغدد الصماء |
| Urinary system | الجهاز البولي |
| Immune system | جهاز المناعة |
:::

### الأعراض الشائعة (Symptoms)
:::table
| الإنجليزية | العربية |
| --- | --- |
| Fever | حمى |
| Chills | قشعريرة |
| Fatigue | إرهاق |
| Dizziness | دوخة |
| Headache | صداع |
| Nausea | غثيان |
| Vomiting | قيء |
| Diarrhea | إسهال |
| Constipation | إمساك |
| Shortness of breath | ضيق التنفس |
| Chest pain | ألم في الصدر |
| Palpitations | خفقان |
| Rash | طفح جلدي |
| Swelling | تورم |
:::

### الأمراض الشائعة (Common Conditions)
:::table
| الإنجليزية | العربية |
| --- | --- |
| Hypertension | ارتفاع ضغط الدم |
| Diabetes | السكري |
| Asthma | الربو |
| Pneumonia | الالتهاب الرئوي |
| Bronchitis | التهاب الشعب الهوائية |
| Heart attack (Myocardial infarction) | نوبة قلبية |
| Stroke | جلطة دماغية |
| Migraine | الشقيقة |
| Anemia | فقر الدم |
| Arthritis | التهاب المفاصل |
| Depression | الاكتئاب |
| Anxiety | القلق |
:::

## الأدوية والوصفات الطبية

:::example
- I'm going to **prescribe** you an antibiotic. — سأصف لك مضاداً حيوياً.
- Take **one tablet** every 8 hours. — خذ قرصاً كل 8 ساعات.
- Take it **with food** to avoid stomach upset. — خذه مع الطعام.
- Complete the full course, even if you feel better. — أكمل الكورس كاملاً.
- **Side effects** may include nausea and dizziness. — الأعراض الجانبية قد تشمل الغثيان.
- Come back in **two weeks** for a **follow-up**. — عد بعد أسبوعين للمتابعة.
:::

### أنواع الأدوية
:::table
| الإنجليزية | العربية |
| --- | --- |
| Antibiotic | مضاد حيوي |
| Painkiller / Analgesic | مسكّن |
| Antipyretic | خافض للحرارة |
| Anti-inflammatory | مضاد للالتهاب |
| Antihistamine | مضاد للحساسية |
| Antidepressant | مضاد للاكتئاب |
| Sedative | مهدّئ |
| Vaccine | لقاح |
| Insulin | الإنسولين |
| Statin | خافض للكوليسترول |
:::

## التقارير والكتابة الطبية

### بنية ملاحظة طبية (SOAP Note)

:::example
**S — Subjective** (ما يقوله المريض):
"Patient reports a 3-day history of fever, sore throat, and difficulty swallowing."

**O — Objective** (ما تلاحظه):
"Temp 38.5°C, BP 120/80, HR 95. Pharynx erythematous with white exudates. Tender cervical lymphadenopathy."

**A — Assessment** (التشخيص):
"Probable streptococcal pharyngitis."

**P — Plan** (الخطة):
"1. Rapid strep test
2. If positive, amoxicillin 500mg PO TID × 10 days
3. Symptomatic treatment with paracetamol
4. Return if symptoms worsen"
:::

### الاختصارات الشائعة
:::table
| الاختصار | المعنى |
| --- | --- |
| Hx | History (تاريخ) |
| Dx | Diagnosis (تشخيص) |
| Tx | Treatment (علاج) |
| Rx | Prescription (وصفة) |
| Sx | Symptoms (أعراض) |
| Pt | Patient (مريض) |
| BP | Blood Pressure |
| HR | Heart Rate |
| RR | Respiratory Rate |
| O2 sat | Oxygen Saturation |
| BID | Twice daily |
| TID | Three times daily |
| QID | Four times daily |
| PRN | As needed |
| NPO | Nothing by mouth |
:::

## مواقف خاصة

### إخبار المريض بأخبار سيئة (SPIKES Protocol)
:::tip
استخدم SPIKES:
- **S**etting up — اختر مكاناً هادئاً
- **P**erception — تأكد ما يعرفه المريض
- **I**nvitation — اسأل ما يريد معرفته
- **K**nowledge — اشرح بوضوح وببطء
- **E**motions — تعاطف مع رد فعله
- **S**trategy — اطرح الخطة المقبلة
:::

:::example
"I'm afraid I have some difficult news. The biopsy results show that you have cancer. I know this is a lot to take in. Take your time, and we'll discuss what comes next when you're ready."
:::

### الطمأنة
- Everything is going to be okay.
- We're going to take good care of you.
- This is a routine procedure.
- The pain will subside soon.

## اختبارات الإنجليزية الطبية

:::table
| الاختبار | لمن؟ |
| --- | --- |
| OET | الأطباء والممرضين للعمل في بريطانيا/أستراليا |
| IELTS Academic | عام لدخول كليات الطب |
| USMLE Step 2 CS | للأطباء في أمريكا (تواصل مع المريض) |
| PLAB | للأطباء في بريطانيا |
:::

## الخلاصة

الإنجليزية الطبية تتطلب جزئين: **مصطلحات** (للقواميس والكتب) و**تواصل بشري** (للمريض). ركز على الثانية أكثر — لأن إنقاذ مريض يبدأ بفهمه له.
`,
  },
  {
    title_ar: 'الإنجليزية للمبرمجين والمطورين - دليل المصطلحات التقنية',
    title_en: 'English for Programmers and Developers - Technical Vocabulary Guide',
    slug: 'english-for-programmers-developers',
    excerpt_ar: 'دليل المبرمج العربي للإنجليزية التقنية: مصطلحات البرمجة، فهم Documentation، التواصل في فرق دولية، ومقابلات العمل التقنية.',
    excerpt_en: 'Arab programmer guide to technical English: programming terms, documentation, international team communication.',
    category_slug: 'vocabulary',
    level: 'intermediate',
    tags: ['career-english','vocabulary-building'],
    reading_time_minutes: 9,
    is_featured: false,
    seo_title: 'الإنجليزية للمبرمجين - دليل المصطلحات التقنية ومقابلات العمل',
    seo_description: 'دليل شامل للإنجليزية التقنية للمبرمجين العرب: مصطلحات البرمجة، فهم التوثيق، Stand-up meetings، Code reviews، ومقابلات FAANG.',
    seo_keywords: ['الإنجليزية للمبرمجين','english for programmers','مصطلحات البرمجة بالإنجليزية','مقابلة برمجة بالإنجليزية','إنجليزي للمطورين'],
    published_at: D('04-10'),
    content_ar: `# الإنجليزية للمبرمجين والمطورين العرب

كل مبرمج محترف يجب أن يتقن الإنجليزية التقنية — ليس فقط للقراءة، بل للعمل في فرق دولية والترقي في وظائف ذات راتب عالٍ.

:::tip
أهم 3 مهارات إنجليزية للمبرمج: قراءة الـ Documentation، الكتابة في Pull Requests، والتحدث في Stand-up Meetings.
:::

## المصطلحات الأساسية

### مصطلحات البرمجة
:::table
| الإنجليزية | المعنى |
| --- | --- |
| Variable | متغير |
| Function | دالة |
| Loop | حلقة |
| Array | مصفوفة |
| Object | كائن |
| Class | فئة |
| Method | دالة في فئة |
| Parameter / Argument | معامل / وسيط |
| Return value | قيمة مُرجعة |
| Conditional statement | جملة شرطية |
| Iteration | تكرار |
| Recursion | استدعاء ذاتي |
:::

### المفاهيم الكبرى
:::table
| الإنجليزية | المعنى |
| --- | --- |
| Algorithm | خوارزمية |
| Data structure | بنية البيانات |
| Database | قاعدة بيانات |
| API | واجهة برمجية |
| Framework | إطار عمل |
| Library | مكتبة |
| Repository | مستودع |
| Branch | فرع |
| Merge / Rebase | دمج |
| Pull request | طلب دمج |
| Code review | مراجعة الكود |
| Refactoring | إعادة هيكلة |
| Debugging | تصحيح الأخطاء |
| Deployment | نشر |
| Production / Staging | بيئة الإنتاج/الاختبار |
:::

### تطوير الويب
:::table
| الإنجليزية | المعنى |
| --- | --- |
| Frontend | الواجهة الأمامية |
| Backend | الخلفية |
| Full-stack | كامل المكونات |
| Server | خادم |
| Client | العميل |
| Request / Response | طلب / استجابة |
| Endpoint | نقطة نهاية |
| Authentication | المصادقة |
| Authorization | التفويض |
| Cache | ذاكرة مؤقتة |
| Cookie / Session | كوكي / جلسة |
| SSL / HTTPS | تشفير |
:::

## التواصل اليومي في الفريق

### Stand-up Meeting (الاجتماع اليومي)

النموذج الكلاسيكي:
:::example
"Yesterday, I worked on the user authentication endpoint and finished the JWT validation logic.

Today, I'll start implementing the password reset flow and write unit tests for it.

I'm blocked on the email service credentials — I need them from DevOps to test the reset email."
:::

عبارات شائعة:
- I'm working on…
- I finished…
- I'm blocked on…
- I need help with…
- I'll pair with [name] on…
- ETA is end of day / by Friday.

### في Slack / المراسلة

:::example
**سؤال مهذب:**
"Hey, when you have a moment, could you take a look at PR #245? I'd appreciate your feedback on the validation approach."

**طلب توضيح:**
"Quick question: when you say 'idempotent endpoint', do you mean we should return the same response or just not duplicate the side effects?"

**نقل خبر سيء:**
"Heads up — I just merged a fix for the bug we discussed, but it's a temporary workaround. We'll need a proper solution by next sprint."
:::

## كتابة Pull Request احترافية

### العنوان
:::example
- ✅ feat(auth): add JWT refresh token rotation
- ✅ fix(api): handle null user in profile endpoint
- ✅ refactor(db): extract query builder into utility
- ❌ "Update code" / "Fix bug" / "Changes"
:::

### الوصف
:::example
**## What does this PR do?**
Adds JWT refresh token rotation to prevent session hijacking attacks.

**## Why?**
Closes #312. Security audit flagged that our long-lived access tokens are a risk.

**## How?**
- New \`/auth/refresh\` endpoint that rotates both access and refresh tokens
- Old refresh token is invalidated on use
- Refresh tokens stored hashed in DB

**## Testing**
- Added unit tests for rotation logic
- Manually verified with Postman
- Old tokens correctly rejected

**## Breaking changes**
None — refresh endpoint is additive.

**## Screenshots**
N/A
:::

## Code Review — كيف تكتب تعليقاً

### نموذج جيد
:::example
"Nice approach overall! One suggestion: I think we can simplify this by using \`Array.prototype.reduce\` here — it would avoid the mutation. What do you think?"
:::

### نموذج سيء
:::example
"This is wrong. Use reduce."
:::

### عبارات لطيفة لطلب التغيير
- Could we consider…?
- What do you think about…?
- Would it make sense to…?
- One small nit: …
- Not a blocker, but…
- I'd love to see…

### عبارات لطيفة لتقبل التعليق
- Good catch! I'll fix it.
- That makes sense, updating now.
- I see your point, let me refactor this.
- Thanks for the careful review!

## فهم الـ Documentation

### مصطلحات شائعة في التوثيق
:::table
| المصطلح | المعنى |
| --- | --- |
| Deprecated | لم يعد مدعوماً، تجنبه |
| Beta / Alpha | إصدار تجريبي |
| Stable | إصدار مستقر |
| Breaking change | تغيير غير متوافق |
| Backward compatible | متوافق مع الإصدارات السابقة |
| Edge case | حالة استثنائية |
| Out of scope | خارج النطاق |
| Under the hood | تحت الكواليس |
:::

### رموز شائعة
:::example
- \`> 1.0.0\` — أكبر من 1.0.0
- \`>= 1.0.0\` — 1.0.0 أو أعلى
- \`~1.2.3\` — 1.2.x (نفس minor)
- \`^1.2.3\` — 1.x.x (نفس major)
- \`*\` — أي إصدار
:::

## مقابلات العمل التقنية

### الأسئلة الشائعة

**1. Tell me about yourself.**
:::example
"I'm a software engineer with 5 years of experience, mostly in backend with Node.js and Python. I've worked at two startups, where I built scalable APIs handling millions of requests. I'm passionate about clean architecture and mentoring junior devs."
:::

**2. Walk me through your approach.** (حل خوارزمية)
:::example
"Let me start by clarifying the requirements...
The brute force approach would be O(n²) — iterate twice.
I think we can do better with a hash map for O(n).
Let me code it up step by step..."
:::

**3. Tell me about a difficult bug.**
- استخدم STAR: Situation, Task, Action, Result
- ركّز على *كيف* حللتها، ليس فقط *ماذا*

**4. How would you design [system]?**
:::example
"Let me start with clarifying questions:
- How many users?
- Read-heavy or write-heavy?
- Latency requirements?

Then we can talk about:
- Data model
- API design
- Database choice (SQL vs NoSQL)
- Caching strategy
- Scaling considerations..."
:::

### أسئلة قوية تسألها المُحاور

:::example
- "What does the codebase look like? Mono-repo or microservices?"
- "How do you handle on-call rotation?"
- "What's the testing culture? TDD?"
- "How are decisions made about technical debt?"
- "What does success look like in this role in 6 months?"
:::

## عبارات للحالات الحرجة

### عند الإنتاج المعطّل
- "We have an outage in production. Investigating now."
- "I've identified the root cause. Rolling out a fix."
- "Service is restored. Will write a postmortem tomorrow."

### عند تأخر الدِليفري
- "I'm running behind on this feature. The integration with X is more complex than expected."
- "Realistic ETA is end of next week. Want me to scope it down?"

### عند طلب المساعدة
- "I'm stuck on this. Could we pair for 30 minutes?"
- "Has anyone seen this error before?"
- "I've tried X and Y, but neither worked. Any ideas?"

## أدوات لتطوير لغتك

:::tip
- **GitHub** — اقرأ كود وPRs لمشاريع مفتوحة المصدر
- **Stack Overflow** — اقرأ الأسئلة والإجابات
- **YouTube**: ThePrimeagen, Fireship, Theo
- **Podcasts**: Syntax.fm, Software Engineering Daily
- **Books**: "The Pragmatic Programmer", "Clean Code"
:::

## الخلاصة

الإنجليزية التقنية ليست عقبة، بل سلّم. كل عبارة تتعلمها ترفعك درجة في حرفتك. اكتب PRs بالإنجليزية، اقرأ التوثيق، واطلب الـ Code Reviews — وستتطور لغتك مع كودك.
`,
  },
  {
    title_ar: 'أهم 100 صفة في اللغة الإنجليزية - مع الأضداد والاستخدام',
    title_en: 'Top 100 English Adjectives - With Opposites and Usage',
    slug: 'top-100-english-adjectives',
    excerpt_ar: 'قائمة شاملة لأهم 100 صفة في اللغة الإنجليزية، مع المعنى بالعربية، الأضداد، وأمثلة استخدام لكل صفة.',
    excerpt_en: 'Comprehensive list of the top 100 English adjectives with meanings, opposites, and usage examples.',
    category_slug: 'vocabulary',
    level: 'beginner',
    tags: ['vocabulary-building'],
    reading_time_minutes: 9,
    is_featured: false,
    seo_title: 'أهم 100 صفة في اللغة الإنجليزية - قائمة شاملة + الأضداد',
    seo_description: 'قائمة شاملة لأهم 100 صفة إنجليزية مع الترجمة العربية والأضداد وأمثلة استخدام في جمل لتطوير مفرداتك.',
    seo_keywords: ['الصفات الإنجليزية','أهم الصفات بالإنجليزية','english adjectives','صفات شائعة بالإنجليزية','أضداد الصفات الإنجليزية'],
    published_at: D('04-20'),
    content_ar: `# أهم 100 صفة في اللغة الإنجليزية

الصفات (Adjectives) هي وقود لغتك. كلما زادت صفاتك، زادت قدرتك على وصف العالم بدقة.

:::tip
بدلاً من قول "good" 100 مرة، تعلّم 10 مرادفات لها (great, excellent, wonderful, amazing...)، ولغتك ستبدو فوراً أكثر احترافية.
:::

## الصفات حسب المعنى

### المظهر والحجم

:::table
| الصفة | المعنى | الضد |
| --- | --- | --- |
| Big | كبير | Small |
| Huge | ضخم | Tiny |
| Tall | طويل | Short |
| Wide | عريض | Narrow |
| Thick | سميك | Thin |
| Heavy | ثقيل | Light |
| Long | طويل | Short |
| Deep | عميق | Shallow |
| Round | دائري | Square |
| Beautiful | جميل | Ugly |
:::

### المشاعر والمزاج

:::table
| الصفة | المعنى | الضد |
| --- | --- | --- |
| Happy | سعيد | Sad |
| Angry | غاضب | Calm |
| Excited | متحمس | Bored |
| Worried | قلق | Relaxed |
| Confident | واثق | Insecure |
| Nervous | متوتر | Composed |
| Surprised | متفاجئ | Expected |
| Embarrassed | محرَج | Confident |
| Grateful | ممتن | Ungrateful |
| Disappointed | محبَط | Pleased |
:::

### الشخصية والصفات الإنسانية

:::table
| الصفة | المعنى | الضد |
| --- | --- | --- |
| Kind | لطيف | Mean |
| Generous | كريم | Stingy |
| Honest | صادق | Dishonest |
| Brave | شجاع | Cowardly |
| Patient | صبور | Impatient |
| Funny | مضحك | Serious |
| Smart / Clever | ذكي | Stupid |
| Hardworking | مجتهد | Lazy |
| Friendly | ودود | Unfriendly |
| Loyal | مخلص | Disloyal |
| Reliable | يُعتمد عليه | Unreliable |
| Stubborn | عنيد | Flexible |
| Selfish | أناني | Selfless |
| Polite | مهذب | Rude |
| Modest | متواضع | Arrogant |
:::

### الجودة والتقييم

:::table
| الصفة | المعنى | الضد |
| --- | --- | --- |
| Excellent | ممتاز | Terrible |
| Amazing | مذهل | Awful |
| Wonderful | رائع | Dreadful |
| Fantastic | خيالي | Horrible |
| Great | عظيم | Bad |
| Good | جيد | Bad |
| Average | متوسط | Outstanding |
| Poor | ضعيف | Excellent |
| Perfect | مثالي | Imperfect |
| Useful | مفيد | Useless |
| Important | مهم | Trivial |
| Necessary | ضروري | Optional |
| Essential | أساسي | Optional |
| Effective | فعّال | Ineffective |
| Efficient | كفؤ | Inefficient |
:::

### الزمن والسرعة

:::table
| الصفة | المعنى | الضد |
| --- | --- | --- |
| Fast / Quick | سريع | Slow |
| Early | مبكّر | Late |
| New | جديد | Old |
| Recent | حديث | Ancient |
| Modern | حديث | Old-fashioned |
| Permanent | دائم | Temporary |
| Frequent | متكرر | Rare |
| Sudden | مفاجئ | Gradual |
:::

### الطعام والذوق

:::table
| الصفة | المعنى | الضد |
| --- | --- | --- |
| Delicious | لذيذ | Disgusting |
| Tasty | شهي | Bland |
| Sweet | حلو | Sour / Bitter |
| Spicy | حار | Mild |
| Salty | مالح | Bland |
| Fresh | طازج | Stale |
| Crispy | مقرمش | Soggy |
| Juicy | عصيري | Dry |
| Healthy | صحي | Unhealthy |
:::

### الطبيعة والطقس

:::table
| الصفة | المعنى | الضد |
| --- | --- | --- |
| Hot | حار | Cold |
| Warm | دافئ | Cool |
| Sunny | مشمس | Cloudy |
| Rainy | ممطر | Dry |
| Windy | عاصف | Calm |
| Foggy | ضبابي | Clear |
| Humid | رطب | Dry |
| Stormy | عاصف | Peaceful |
:::

### السلوك والحالة

:::table
| الصفة | المعنى | الضد |
| --- | --- | --- |
| Easy | سهل | Difficult / Hard |
| Possible | ممكن | Impossible |
| Safe | آمن | Dangerous |
| Clean | نظيف | Dirty |
| Quiet | هادئ | Loud / Noisy |
| Empty | فارغ | Full |
| Open | مفتوح | Closed |
| Free | مجاني / حر | Expensive / Trapped |
| Cheap | رخيص | Expensive |
| Rich | غني | Poor |
| Strong | قوي | Weak |
| Sharp | حاد | Dull |
:::

### الذكاء والعقل

:::table
| الصفة | المعنى |
| --- | --- |
| Brilliant | عبقري |
| Wise | حكيم |
| Curious | فضولي |
| Creative | مبدع |
| Logical | منطقي |
| Practical | عملي |
| Thoughtful | متأمل |
:::

### قوية للوصف الراقي

:::tip
استبدل الصفات الشائعة بصفات أقوى:
:::

:::table
| بدلاً من | استخدم |
| --- | --- |
| Big | enormous, massive, vast, immense |
| Small | tiny, minute, microscopic |
| Good | excellent, superb, outstanding |
| Bad | terrible, awful, dreadful, horrendous |
| Happy | delighted, ecstatic, overjoyed |
| Sad | miserable, devastated, heartbroken |
| Tired | exhausted, drained, wiped out |
| Hungry | starving, ravenous, famished |
:::

## ترتيب الصفات في الجملة

:::rule
الترتيب الصحيح:
**Opinion → Size → Age → Shape → Color → Origin → Material → Purpose → Noun**

مثال: A *beautiful, small, old, round, red, Italian, wooden, dining* table.
:::

:::example
- ✅ A lovely little old French silver wine glass
- ❌ A French silver old little lovely wine glass
:::

## درجات المقارنة

:::table
| الصفة | Comparative | Superlative |
| --- | --- | --- |
| big | bigger | biggest |
| small | smaller | smallest |
| good | better | best |
| bad | worse | worst |
| beautiful | more beautiful | most beautiful |
| important | more important | most important |
:::

:::rule
- صفات قصيرة (1 مقطع): + er / + est
- صفات طويلة (2+ مقطع): more / most + الصفة
- صفات شاذة: good→better, bad→worse
:::

## أخطاء شائعة

:::warning
- ❌ "More better" → ✅ "Better"
- ❌ "Most happiest" → ✅ "Happiest"
- ❌ "Funnier than him" → ✅ صحيح! ✓
- ❌ Adjective بعد noun: "a car red" → ✅ "a red car"
:::

## كيف تحفظ هذه الـ 100 صفة

:::tip
1. **اقسمها لأسابيع**: 14 صفة × 7 أيام = أسبوعان
2. **استخدم كل صفة في جملة شخصية**: "My mother is **patient** and **kind**."
3. **اربطها بأضدادها**: تعلم Happy / Sad معاً
4. **استخدمها في يومك**: غيّر طريقة وصفك للأشياء
:::

## الخلاصة

الصفات هي ألوان لغتك. مع 100 صفة قوية، يمكنك التعبير عن أي شعور أو وصف أي شيء. ابدأ بـ 5 صفات يومياً، وفي 3 أسابيع ستملك مفردات وصفية احترافية.
`,
  },
  {
    title_ar: 'الفرق بين Since و For في اللغة الإنجليزية - شرح كامل',
    title_en: 'Since vs For in English - Complete Explanation',
    slug: 'since-vs-for-english',
    excerpt_ar: 'تعلم الفرق بين since و for في اللغة الإنجليزية بقاعدة سهلة وأمثلة عملية، مع تجنب الخطأ الأشهر عند العرب.',
    excerpt_en: 'Learn the difference between since and for with an easy rule and practical examples.',
    category_slug: 'grammar',
    level: 'beginner',
    tags: ['grammar-basics'],
    reading_time_minutes: 5,
    is_featured: false,
    seo_title: 'الفرق بين Since و For - متى نستخدم كل منهما؟',
    seo_description: 'شرح مبسط للفرق بين since و for في اللغة الإنجليزية مع قاعدة ذهبية وأمثلة وتمارين تطبيقية.',
    seo_keywords: ['الفرق بين since و for','متى نستخدم since','متى نستخدم for','since for إنجليزي'],
    published_at: D('05-02'),
    content_ar: `# الفرق بين Since و For في اللغة الإنجليزية

من أكثر الأخطاء شيوعاً عند العرب هو خلط **since** و **for**. كلاهما يُترجم "منذ"، لكنهما مختلفان تماماً.

:::rule
**القاعدة الذهبية:**
- **for** + *مدة زمنية* (كم من الوقت)
- **since** + *نقطة زمنية محددة* (متى بدأ)
:::

## أمثلة توضيحية

:::example
- I have lived here **for** 5 years. (مدة)
- I have lived here **since** 2019. (نقطة بداية)

- She has worked here **for** 6 months.
- She has worked here **since** January.

- We've known each other **for** a long time.
- We've known each other **since** we were kids.
:::

## متى نستخدم For

استخدم **for** مع *مدة زمنية* — كم استمر شيء.

:::table
| For + مدة |
| --- |
| for 2 hours |
| for 3 days |
| for 5 weeks |
| for 6 months |
| for 10 years |
| for a long time |
| for ages |
| for a moment |
| for ever |
:::

:::example
- I waited **for 30 minutes**.
- He stayed **for a week**.
- They have been married **for 25 years**.
:::

## متى نستخدم Since

استخدم **since** مع *نقطة بداية* — متى بدأ الشيء.

:::table
| Since + نقطة بداية |
| --- |
| since Monday |
| since 8 AM |
| since 2020 |
| since last week |
| since yesterday |
| since I was a child |
| since the meeting |
| since you arrived |
:::

:::example
- I haven't seen him **since Friday**.
- She has been studying **since 6 AM**.
- We've been friends **since high school**.
:::

## الزمن المستخدم مع Since و For

:::warning
**since** و **for** بهذا المعنى تستخدم غالباً مع **Present Perfect** أو **Present Perfect Continuous**.
:::

:::example
- ✅ I have lived here **for** 5 years. (Present Perfect)
- ✅ I have been studying **for** 3 hours. (Present Perfect Continuous)
- ❌ I live here **for** 5 years. (Present Simple → خطأ)
- ❌ I lived here **for** 5 years. (إذا كنت لا تزال تعيش)
:::

## الفرق بصورة بسيطة

:::tip
تخيّل خطاً زمنياً:

**الماضي ←—— for ——→ الحاضر**
                ↑
                نقطة بداية = since
:::

كلاهما يصف نفس الفكرة لكن من زاوية مختلفة:
- **for 5 years** = من 2020 إلى 2025
- **since 2020** = من 2020 إلى الآن (5 سنوات)

## أخطاء شائعة عند العرب

:::warning
- ❌ I am here **since** 2 hours → ✅ I have been here **for** 2 hours
- ❌ I work here **since** 5 years → ✅ I have worked here **for** 5 years
- ❌ I know him **for** 2010 → ✅ I have known him **since** 2010
- ❌ I am studying English **since** 3 months → ✅ I have been studying English **for** 3 months
:::

## استخدامات أخرى لـ Since

**since** لها معنى ثانٍ غير زمني = "بما أن":

:::example
- **Since** you're tired, let's stay home. (بما أنك متعب)
- **Since** it's raining, we'll cancel the picnic.
:::

## استخدامات أخرى لـ For

**for** لها معاني كثيرة غير الزمن:

:::example
- This gift is **for** you. (لـ)
- I work **for** Google. (لصالح)
- Thank you **for** your help. (على)
- Vote **for** the best candidate. (لصالح)
:::

## تمرين سريع

أكمل بـ since أو for:
1. I have lived in Cairo ___ 10 years.
2. She has been working ___ this morning.
3. We haven't met ___ last summer.
4. I will stay ___ a week.
5. He has been my friend ___ 2015.

**الإجابات**: 1-for, 2-since, 3-since, 4-for, 5-since

## الخلاصة

اسأل نفسك سؤالاً واحداً قبل الاختيار:
- "هل هذا **رقم/مدة**؟" → استخدم **for**
- "هل هذا **وقت محدد/تاريخ**؟" → استخدم **since**

ولا تنسَ: استخدم زمن المضارع التام (have/has + V3) معهما.
`,
  },
  {
    title_ar: 'نصائح IELTS Speaking - كيف تحصل على Band 7 وأعلى',
    title_en: 'IELTS Speaking Tips - How to Score Band 7+',
    slug: 'ielts-speaking-tips-band-7',
    excerpt_ar: 'دليل عملي للحصول على Band 7 أو أعلى في اختبار IELTS Speaking، مع نصائح من المراقبين، عبارات قوية، وتقنيات الإجابة الفعّالة.',
    excerpt_en: 'Practical guide to scoring Band 7+ in IELTS Speaking with examiner tips and powerful phrases.',
    category_slug: 'tips',
    level: 'advanced',
    tags: ['ielts-prep','speaking-pronunciation'],
    reading_time_minutes: 9,
    is_featured: true,
    seo_title: 'نصائح IELTS Speaking للحصول على Band 7+ | دليل شامل',
    seo_description: 'دليل عملي لاختبار IELTS Speaking: شرح الأقسام الثلاثة، عبارات قوية، تقنيات للإجابة، أخطاء شائعة لتجنبها للحصول على Band 7+.',
    seo_keywords: ['IELTS speaking band 7','نصائح IELTS speaking','تحضير IELTS speaking','IELTS speaking عربي','أسئلة IELTS speaking'],
    published_at: D('03-12'),
    content_ar: `# نصائح IELTS Speaking - كيف تحصل على Band 7+

اختبار **IELTS Speaking** يستمر 11-14 دقيقة فقط، لكنه قد يحدد قبولك في جامعة أو وظيفة. القليل من التحضير يُحدث فرقاً كبيراً.

:::tip
المراقب لا يقيّم *ما تقول*، بل *كيف تقول*. يمكنك التحدث عن موضوع تافه وتحصل على Band 8 إذا كانت لغتك متقدمة.
:::

## معايير التقييم الأربعة

:::rule
كل معيار 25%:
1. **Fluency & Coherence** — الطلاقة والترابط
2. **Lexical Resource** — ثراء المفردات
3. **Grammatical Range** — تنوع القواعد
4. **Pronunciation** — النطق
:::

## أقسام الاختبار

### Part 1: Introduction (4-5 دقائق)
أسئلة شخصية: عملك، دراستك، منزلك، هواياتك.

:::example
- Do you work or study?
- What's your hometown like?
- Do you enjoy reading?
- What kind of music do you like?
:::

### Part 2: Long Turn (3-4 دقائق)
يعطيك بطاقة بموضوع، تتحدث 1-2 دقيقة بعد دقيقة تحضير.

:::example
**Cue card مثال:**
"Describe a memorable journey you've taken.
You should say:
- Where you went
- Who you went with
- What you did there
- And explain why it was memorable."
:::

### Part 3: Discussion (4-5 دقائق)
أسئلة أكاديمية ومعمّقة مرتبطة بـ Part 2.

:::example
- How has tourism changed in the last 20 years?
- Do you think travel is important for personal growth?
- What are the negative impacts of mass tourism?
:::

## استراتيجية لكل قسم

### Part 1: مدّد إجاباتك

:::warning
لا تجب بـ "Yes" أو "No" فقط. ابسط إجاباتك.
:::

:::example
**سؤال**: Do you enjoy cooking?

❌ "Yes."
❌ "Yes, I do."
✅ "Absolutely. I find cooking really therapeutic, especially after a long day at work. I particularly enjoy experimenting with Mediterranean cuisines — there's something incredibly satisfying about creating a meal from scratch."
:::

### Part 2: استخدم دقيقة التحضير بذكاء

:::tip
في 60 ثانية، اكتب فقط:
- 4-5 كلمات مفتاحية (لا جمل كاملة)
- مفردات قوية تريد استخدامها
- تواريخ أو تفاصيل محددة
:::

**هيكل ممتاز للإجابة:**

:::example
1. **مقدمة** (15 ثانية): "I'd like to talk about… which is something I'll never forget."
2. **التفاصيل** (1 دقيقة): اذكر الأسئلة الأربعة من البطاقة بترتيب
3. **خاتمة** (15 ثانية): "All in all, this experience taught me…"
:::

### Part 3: أعطِ رأيك مع تبرير

:::rule
كل إجابة في Part 3 يجب أن تتضمن:
1. **رأيك المباشر**
2. **تبرير منطقي** (because, due to, since)
3. **مثال محدد**
4. **رأي معاكس** (However, on the other hand)
:::

:::example
**سؤال**: Should governments invest in space exploration?

"In my view, governments should absolutely invest in space exploration, primarily because it drives technological innovation. For instance, GPS, satellite communication, and even some medical technologies originated from space programs. However, I do see the counterargument that this money could solve immediate problems like poverty. Personally, I believe a balanced approach is best — we shouldn't have to choose one over the other."
:::

## عبارات قوية ترفع درجتك

### للموافقة
- I couldn't agree more.
- That's a fair point.
- Absolutely / Definitely.

### للمعارضة بأدب
- I'm not entirely convinced…
- I see your point, but…
- That's true to some extent, however…

### لكسب الوقت
- That's an interesting question. Let me think for a moment…
- That's a tough one, but I'd say…
- Well, it depends on…

### للأمثلة
- For instance / For example
- A good case in point is…
- To illustrate this…

### للخلاصة
- All things considered…
- At the end of the day…
- Overall…

## مفردات تحصل لك Band 7+

:::table
| بدلاً من | استخدم |
| --- | --- |
| Very good | exceptional, outstanding, remarkable |
| Important | crucial, vital, paramount |
| Big problem | significant challenge, major issue |
| I think | In my view, I would argue, From my perspective |
| Many people | A large proportion, the vast majority |
| Nowadays | In contemporary society, in this day and age |
| Difficult | challenging, demanding, daunting |
| Famous | renowned, well-known, prominent |
:::

## القواعد التي تظهر للمراقب

استخدم تنوعاً قواعدياً متعمداً:

:::example
- **Conditional**: "If I had more time, I would learn another language."
- **Passive**: "It is widely believed that…"
- **Relative clauses**: "The book that changed my life was…"
- **Present Perfect**: "I have been studying English for 5 years."
- **Modal verbs**: "Governments should invest…", "It might be the case that…"
:::

## النطق — ليس عن "اللهجة"

:::warning
المراقب لا يهتم إن كنت تتحدث بلهجة أمريكية أو بريطانية أو حتى عربية. يهتم بـ:
1. **الوضوح** — هل يفهمك بسهولة؟
2. **الإيقاع والتنغيم** (Stress & Intonation)
3. **نطق الأصوات الصعبة** (P, V, TH)
:::

تمارين النطق:
- ⭐ سجّل صوتك يومياً
- ⭐ تدرّب على Minimal Pairs (ship/sheep, vet/wet, three/tree)
- ⭐ ارتفع وانخفض في نبرة صوتك (لا تتحدث بصوت رتيب)

## أخطاء شائعة تخفّض درجتك

:::warning
1. **حفظ إجابات نموذجية** — المراقب يكتشفها فوراً (يخفض الدرجة!)
2. **التوقفات الطويلة** ("uhhh… emm…")
3. **تكرار نفس الكلمات** (good, very, nice في كل جملة)
4. **عدم تطوير الإجابة** ("Yes" / "I don't know")
5. **سرعة كلام مفرطة** (تحاول التغطية على ضعف اللغة)
6. **لغة جسد ميتة** (التواصل البصري مهم!)
:::

## نصائح يوم الاختبار

:::tip
1. **اشرب ماءً** قبل الاختبار (لا تجف حنجرتك)
2. **ابتسم وكن ودوداً** — يخلق جواً إيجابياً
3. **استمع جيداً** — لا تجب قبل أن ينهي السؤال
4. **اسأل للتوضيح** بأدب: "Could you rephrase that?"
5. **لا تتوتر من الأخطاء** — أصلحها وانتقل
6. **حافظ على ابتسامة في صوتك** — يبدو أكثر طلاقة
:::

## خطة 30 يوماً

:::example
**الأسبوع 1**: تدرب على Part 1 (10 دقائق يومياً)
**الأسبوع 2**: تدرب على Part 2 (5 cue cards مختلفة)
**الأسبوع 3**: تدرب على Part 3 (مواضيع أكاديمية)
**الأسبوع 4**: محاكاة كاملة 3 مرات + سجّل وراجع
:::

## مصادر مجانية ممتازة

- **IELTS Liz** (يوتيوب وموقع)
- **E2 Test Prep** (قناة يوتيوب)
- **British Council IELTS** (موقع رسمي)
- **Cambly / iTalki** (محادثة مع مدرّسين)

## الخلاصة

Band 7 ليس عن الكمال، بل عن **الطلاقة الواثقة + المفردات المتنوعة + القواعد المتقدمة**. تدرّب يومياً، سجّل نفسك، واستفد من ملاحظات مدرّس متخصص. ستفاجئك النتيجة.
`,
  },
  {
    title_ar: 'دليل تحضير اختبار TOEFL - من الصفر إلى Band 100+',
    title_en: 'TOEFL Preparation Guide - From Zero to 100+',
    slug: 'toefl-preparation-arabic-guide',
    excerpt_ar: 'دليل عربي شامل لتحضير اختبار TOEFL iBT من الصفر، مع شرح الأقسام الأربعة، استراتيجيات لكل سؤال، وخطة دراسة 60 يوماً.',
    excerpt_en: 'Complete Arabic guide to TOEFL iBT prep with strategies and a 60-day study plan.',
    category_slug: 'tips',
    level: 'advanced',
    tags: ['ielts-prep','study-abroad'],
    reading_time_minutes: 11,
    is_featured: false,
    seo_title: 'تحضير اختبار TOEFL بالعربي - دليل من الصفر إلى Band 100+',
    seo_description: 'دليل عربي كامل لاختبار TOEFL iBT: شرح الأقسام الأربعة، استراتيجيات للقراءة والاستماع والكتابة والتحدث، وخطة دراسة 60 يوماً.',
    seo_keywords: ['تحضير TOEFL','اختبار TOEFL بالعربي','TOEFL iBT','نصائح TOEFL','tofel preparation arabic'],
    published_at: D('03-08'),
    content_ar: `# دليل تحضير اختبار TOEFL بالعربي

اختبار **TOEFL iBT** هو بوابة الجامعات الأمريكية والكندية. هذا الدليل يحضّرك من الصفر للوصول إلى الدرجة التي تحتاجها.

:::tip
الفرق بين IELTS و TOEFL: TOEFL = أكاديمي بحت + إنترنت + لهجة أمريكية. IELTS = أكاديمي وعام + ورقي/كمبيوتر + لهجات متعددة.
:::

## معلومات أساسية

:::table
| المعلومة | التفاصيل |
| --- | --- |
| المدة | 2 ساعة |
| الأقسام | 4 (Reading, Listening, Speaking, Writing) |
| الدرجة | 0-120 (كل قسم 30) |
| السعر | $190-260 (يختلف حسب البلد) |
| النوع | عبر الإنترنت في مركز معتمد أو من المنزل |
| النتيجة | بعد 4-8 أيام |
| صلاحية النتيجة | سنتان |
:::

## الدرجات المطلوبة

:::table
| الجامعة | الدرجة المطلوبة |
| --- | --- |
| جامعات Ivy League | 100-110 |
| جامعات أمريكية متوسطة | 80-100 |
| جامعات بريطانية تقبل TOEFL | 90-100 |
| جامعات كندية | 86-100 |
| دراسات عليا (Master's) | 90+ |
| دكتوراه (PhD) | 100+ |
:::

## القسم 1: Reading (54-72 دقيقة)

### الشكل
- 3-4 نصوص أكاديمية، كل نص ~700 كلمة
- 10 أسئلة لكل نص

### أنواع الأسئلة
1. **Factual Information** — معلومة محددة
2. **Inference** — استنتاج
3. **Vocabulary** — معنى كلمة في السياق
4. **Sentence Insertion** — أين تضع جملة في الفقرة
5. **Summary** — اختر 3 أفكار رئيسية من 6

### استراتيجيات

:::tip
1. **اقرأ السؤال أولاً، ثم النص** — يوفر الوقت
2. **لا تحتاج فهم 100% من النص** — اختر الإجابة بالقرائن
3. **في أسئلة المفردات**: اقرأ الجملة قبل وبعد، خمّن المعنى
4. **في أسئلة الاستنتاج**: ابحث عن إجابة *مدعومة* بالنص (ليست مذكورة حرفياً ولا متناقضة)
:::

### مفردات أكاديمية شائعة

:::table
| كلمة | معنى |
| --- | --- |
| Hypothesis | فرضية |
| Significant | ملحوظ |
| Phenomenon | ظاهرة |
| Subsequently | لاحقاً |
| Therefore | لذلك |
| Nevertheless | ومع ذلك |
| Implications | تداعيات |
| Comprehensive | شامل |
| Predominant | السائد |
| Inherent | متأصل |
:::

## القسم 2: Listening (41-57 دقيقة)

### الشكل
- 2-3 محادثات (3 دقائق كل واحدة)
- 3-4 محاضرات (5 دقائق كل واحدة)

### استراتيجيات

:::tip
1. **خذ ملاحظات** بنشاط — لكن باختصار (كلمات مفتاحية فقط)
2. **انتبه للتنغيم** — يكشف رأي المتحدث
3. **لاحظ كلمات الانتقال**: "However", "On the other hand", "In contrast"
4. **انتبه للأسئلة عن "Attitude"** — هل المتحدث متحمس، شاكّ، محايد؟
:::

### اختصارات للملاحظات

:::example
- → بدلاً من "leads to"
- ↑ بدلاً من "increase"
- ↓ بدلاً من "decrease"
- ≈ بدلاً من "approximately"
- ∵ بدلاً من "because"
- ∴ بدلاً من "therefore"
:::

## القسم 3: Speaking (17 دقيقة)

### 4 مهام

**Task 1: Independent (15 ثانية تحضير + 45 ثانية كلام)**
- سؤال شخصي
- "Describe a person who has influenced you."

**Task 2: Integrated — Reading + Listening + Speaking**
- اقرأ نصاً، استمع لردة فعل عليه، لخّص رأي المتحدث.

**Task 3: Integrated — Reading + Listening + Speaking**
- اقرأ مفهوماً أكاديمياً، استمع لمحاضرة عن أمثلة، اشرح المفهوم.

**Task 4: Integrated — Listening + Speaking**
- استمع لمحاضرة، لخّصها.

### قالب لـ Task 1

:::example
"In my opinion, [your view]. There are two main reasons for this.

First, [reason 1] + [example].

Second, [reason 2] + [example].

That's why I believe [restate your view]."
:::

### قالب لـ Task 2

:::example
"The reading describes [topic]. The man/woman in the conversation [agrees/disagrees] with this for two main reasons.

First, he/she points out that [reason 1].

Second, he/she argues that [reason 2]."
:::

### نصائح للنطق

:::tip
- تحدث **بسرعة طبيعية** (ليست بطيئة جداً ولا سريعة جداً)
- استخدم **تنغيماً متنوعاً** — صوت رتيب يخفض درجتك
- لا تتوقف للبحث عن كلمة — استخدم بديلاً
- ابتسم أثناء الكلام (يجعل صوتك أكثر إيجابية)
:::

## القسم 4: Writing (50 دقيقة)

### مهمتان

**Task 1: Integrated Writing (20 دقيقة، 150-225 كلمة)**
- اقرأ نصاً (3 دقائق)، استمع لمحاضرة (2 دقيقة) تعارض النص، اكتب ملخصاً للتعارض.

**Task 2: Academic Discussion (10 دقائق، 100+ كلمة)**
- اقرأ سؤال أستاذ ومناقشة طالبين، أضف رأيك مع تبرير.

### قالب لـ Task 1

:::example
**Introduction:**
"The reading and the lecture both discuss [topic]. While the reading argues that [main point], the lecturer challenges this view by presenting counterarguments to each of the reading's claims."

**Body 1:**
"First, the reading states that [point 1]. However, the lecturer disputes this by explaining that [counterpoint 1]."

**Body 2:**
"Second, the reading claims [point 2]. The lecturer rejects this argument, pointing out that [counterpoint 2]."

**Body 3:**
"Finally, the reading argues [point 3]. The lecturer disagrees, noting that [counterpoint 3]."
:::

### قالب لـ Task 2

:::example
"In my opinion, [position]. While I see merit in [other view], I believe [your view] for two reasons.

First, [reason 1 + example].

Second, [reason 2 + example].

For these reasons, I support [your position]."
:::

### عبارات تحصل لك Band 25+

:::table
| استخدم | بدلاً من |
| --- | --- |
| Furthermore / Moreover | And |
| Nevertheless / Nonetheless | But |
| Consequently / Therefore | So |
| For instance / To illustrate | For example |
| In addition to | And also |
| Despite the fact that | Although |
| In light of | Because of |
:::

## خطة دراسة 60 يوماً

### الشهر 1: بناء الأساس

**الأسبوع 1-2: Reading + Vocabulary**
- 30 دقيقة قراءة أكاديمية يومياً (Scientific American, The Economist)
- 20 كلمة جديدة يومياً من قائمة TOEFL Vocabulary
- حل قسم Reading كامل أسبوعياً

**الأسبوع 3-4: Listening**
- 30 دقيقة TED Talks يومياً مع ملاحظات
- محاضرات Coursera مجانية
- حل قسم Listening كامل أسبوعياً

### الشهر 2: التطبيق والمحاكاة

**الأسبوع 5-6: Speaking**
- سجّل نفسك يومياً (5 دقائق)
- تدرّب على 3 templates يومياً
- استخدم BestMyTest أو مدرّس على Cambly

**الأسبوع 7-8: Writing + Mock Tests**
- اكتب مقالاً يومياً (Task 1 أو Task 2)
- خذ 4 امتحانات تجريبية كاملة
- راجع أخطاءك بدقة

## مصادر مجانية ممتازة

:::tip
- **TOEFL Official Website** — اختبارات مجانية
- **NoteFull (YouTube)** — أفضل قناة
- **Magoosh TOEFL** — تطبيق وكلمات
- **TST Prep** — استراتيجيات متقدمة
- **Reddit r/TOEFL** — تجارب وأسئلة
:::

## يوم الاختبار

:::warning
- نَم جيداً ليلة الاختبار (7-8 ساعات)
- اشرب قهوة خفيفة (ليس كثيراً)
- وصل قبل 30 دقيقة
- اشرب ماءً وتناول وجبة خفيفة
- أحضر جواز سفرك
- في الاختبار من المنزل: تأكد من بيئة هادئة + إنترنت مستقر + كاميرا تعمل
:::

## أخطاء شائعة

:::warning
1. **التركيز على الدرجة بدلاً من المهارة** — حسّن لغتك أولاً
2. **حفظ كلمات بدون سياق** — لن تفهمها في النص
3. **عدم أخذ Mock tests** — صدمة في الاختبار الحقيقي
4. **إهمال Speaking** — أصعب قسم ويحتاج وقتاً أطول
5. **تأجيل التحضير** — يحتاج 2-3 شهور على الأقل
:::

## الخلاصة

TOEFL ليس صعباً، إنه *منهجي*. مع خطة 60 يوماً منتظمة، مصادر صحيحة، وممارسة يومية، يمكنك الحصول على Band 100+. الانضباط أهم من الموهبة.
`,
  },
];

const cleaned = guides.filter(g => !existingSlugs.has(g.slug));
console.log(`Existing: ${existing.length}, new to add: ${cleaned.length} (skipped ${guides.length - cleaned.length} duplicates)`);

const out = [...existing, ...cleaned.map(g => ({
  ...g,
  excerpt_ar: g.excerpt_ar,
  excerpt_en: g.excerpt_en,
  content_en: null,
  views: 0,
  status: 'published',
}))];

writeFileSync(file, JSON.stringify(out, null, 2), 'utf8');
console.log(`Wrote ${out.length} total articles to ${file}`);
