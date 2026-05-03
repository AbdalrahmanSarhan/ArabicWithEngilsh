#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

const file = join(process.cwd(), 'server/data/seoArticles.json');
const existing = JSON.parse(readFileSync(file, 'utf8'));
const existingSlugs = new Set(existing.map(a => a.slug));
const D = (d) => `2026-${d}T09:00:00Z`;

const guides = [
  {
    title_ar: 'تعلم الإنجليزية للمرحلة الابتدائية - دليل الأهل والطلاب',
    title_en: 'English for Elementary School Students - Parent and Student Guide',
    slug: 'english-elementary-school-students',
    excerpt_ar: 'دليل شامل لتعليم الإنجليزية لطلاب المرحلة الابتدائية بطريقة ممتعة وفعّالة، مع نصائح للأهل وأنشطة منزلية تطور لغة الطفل.',
    excerpt_en: 'Comprehensive guide for teaching English to elementary school students.',
    category_slug: 'tips',
    level: 'beginner',
    tags: ['kids-learning'],
    reading_time_minutes: 8,
    is_featured: true,
    seo_title: 'تعلم الإنجليزية للمرحلة الابتدائية - دليل الأهل 2026',
    seo_description: 'دليل عملي لتعليم الإنجليزية لأطفال المرحلة الابتدائية: مفردات، قواعد مبسطة، أنشطة منزلية، ونصائح للأهل لمتابعة الطفل.',
    seo_keywords: ['تعلم الإنجليزية للابتدائية','إنجليزي للأطفال','الصف الأول إنجليزي','تعليم إنجليزي للابتدائي','المنهج الإنجليزي ابتدائي'],
    published_at: D('05-03'),
    content_ar: `# تعلم الإنجليزية للمرحلة الابتدائية

المرحلة الابتدائية (6-12 سنة) هي العمر الذهبي لاكتساب لغة جديدة. الدماغ في هذه المرحلة يتعلم الإنجليزية كلغة *ثانية طبيعية*، وليس كمادة دراسية.

:::tip
الطفل في الابتدائي لا يحتاج "دروس قواعد" بقدر ما يحتاج *تعرّضاً يومياً* للغة من خلال اللعب والقصص والأغاني.
:::

## ما يتعلمه الطفل في كل صف

### الصف الأول والثاني (6-7 سنوات)
- الحروف الأبجدية وأصواتها (Phonics)
- 100-150 كلمة أساسية (ألوان، أرقام، حيوانات)
- جمل قصيرة جداً: "I am happy", "I see a cat"
- الأغاني والقصص البسيطة

### الصف الثالث والرابع (8-9 سنوات)
- المضارع البسيط
- بناء جمل من 5-7 كلمات
- 300-500 كلمة
- قراءة قصص قصيرة وفهم 70% منها

### الصف الخامس والسادس (10-12 سنوات)
- المضارع المستمر، الماضي البسيط
- المستقبل البسيط
- 700-1000 كلمة
- كتابة فقرة من 5-7 جمل

## أنشطة فعّالة في البيت

:::example
**الأنشطة اليومية (10-15 دقيقة):**
- **قراءة قصة قبل النوم** بالإنجليزية
- **مشاهدة كرتون** مع ترجمة إنجليزية
- **أغاني** بسيطة (Wheels on the Bus, ABC Song)
- **ألعاب**: Memory Cards, Word Search, Bingo
:::

## أفضل الموارد للأطفال

:::table
| المورد | الفئة العمرية |
| --- | --- |
| Peppa Pig | 5-8 |
| Bluey | 6-10 |
| Phonics Song (YouTube) | 5-7 |
| Khan Academy Kids | 6-10 |
| Reading Eggs | 5-12 |
| Duolingo Kids | 7-12 |
| ABCmouse | 5-10 |
:::

## نصائح للأهل

:::warning
- لا تترجم كل كلمة فوراً — دع الطفل يخمّن من السياق
- لا تصحح كل خطأ — يقتل ثقة الطفل
- لا تقارنه بأخوته أو أصدقائه
- لا تجبره على الجلوس ساعة لتعلم الإنجليزية
:::

:::tip
- **اجعلها متعة وليس واجباً**
- **كرر الكلمات في مواقف مختلفة** (الكلمة في 5 سياقات = ثبتت)
- **شجّع المحاولة** حتى الخاطئة
- **استخدم الإنجليزية في الحياة**: ألعاب، طعام، أنشطة
:::

## خطة أسبوعية مقترحة

:::example
**السبت/الأحد**: قراءة قصة + 5 كلمات جديدة
**الاثنين**: مشاهدة حلقة كرتون
**الثلاثاء**: غناء أغنية ورقص
**الأربعاء**: لعبة بطاقات كلمات
**الخميس**: مراجعة كلمات الأسبوع
**الجمعة**: محادثة بسيطة 10 دقائق
:::

## إشارات تطور إيجابية

- يبدأ يردد كلمات إنجليزية تلقائياً
- يفهم تعليمات بسيطة بدون ترجمة
- يطلب مشاهدة الكرتون بدون ترجمة عربية
- يحاول قراءة لافتات إنجليزية في الشارع

## الخلاصة

الابتدائية ليست عن إتقان القواعد، بل عن *حب اللغة*. اجعل الإنجليزية لعبة يومية، وستفاجأ بسرعة تطور طفلك خلال سنوات قليلة.
`,
  },
  {
    title_ar: 'الإنجليزية للمرحلة الإعدادية - شرح شامل للطالب',
    title_en: 'English for Middle School Students - Complete Student Guide',
    slug: 'english-middle-school-guide',
    excerpt_ar: 'دليل شامل لطلاب المرحلة الإعدادية في الإنجليزية: القواعد الأساسية، المفردات، طرق المذاكرة، وحل الامتحانات بثقة.',
    excerpt_en: 'Complete guide for middle school English students.',
    category_slug: 'tips',
    level: 'beginner',
    tags: ['grammar-basics','vocabulary-building'],
    reading_time_minutes: 9,
    is_featured: false,
    seo_title: 'الإنجليزية للمرحلة الإعدادية - دليل الطالب الشامل 2026',
    seo_description: 'دليل عملي للإنجليزية في المرحلة الإعدادية: شرح القواعد، المفردات، طرق المذاكرة، نماذج امتحانات، ونصائح للتفوق.',
    seo_keywords: ['الإنجليزية للإعدادية','إنجليزي الصف الأول إعدادي','إنجليزي الصف الثاني إعدادي','إنجليزي الصف الثالث إعدادي','منهج إنجليزي إعدادي'],
    published_at: D('05-04'),
    content_ar: `# الإنجليزية للمرحلة الإعدادية - دليل الطالب

المرحلة الإعدادية (12-15 سنة) هي *أساس* مستقبلك في الإنجليزية. ما تتعلمه الآن سيحدد أداءك في الثانوية والجامعة.

:::tip
الإنجليزية في الإعدادية ليست "حفظ" بل *فهم*. اقرأ القاعدة، طبّقها بأمثلة، ثم احفظها بعد فهمها.
:::

## ما تحتاج إتقانه في الإعدادية

### القواعد الأساسية

:::table
| القاعدة | الصف |
| --- | --- |
| Verb to be (am, is, are) | الأول |
| Present Simple | الأول |
| Present Continuous | الأول |
| Past Simple | الثاني |
| Past Continuous | الثاني |
| Future (will, going to) | الثاني |
| Present Perfect | الثالث |
| Comparative & Superlative | الثاني |
| Modal verbs (can, must, should) | الثالث |
| Passive Voice | الثالث |
| Conditionals (Type 1, 2) | الثالث |
:::

### المفردات
- **الصف الأول**: 800-1200 كلمة
- **الصف الثاني**: 1200-1800 كلمة
- **الصف الثالث**: 1800-2500 كلمة

## شرح القواعد الأهم

### Present Simple

:::rule
**الاستخدام**: العادات والحقائق الثابتة.
**التركيب**: Subject + V (مع الضمير الثالث: V + s)
**كلمات دالة**: always, usually, every day, sometimes, never
:::

:::example
- I **play** football every day.
- He **plays** football every day. (مع he/she/it: + s)
- They **don't play** football. (للنفي: don't / doesn't + V)
- Do you **play** football? (للسؤال: Do/Does + Subject + V)
:::

### Present Continuous

:::rule
**الاستخدام**: ما يحدث الآن أو هذه الأيام.
**التركيب**: Subject + (am/is/are) + V-ing
**كلمات دالة**: now, at the moment, today, this week
:::

:::example
- I **am studying** now.
- She **is reading** a book.
- They **are playing** in the garden.
:::

### Past Simple

:::rule
**الاستخدام**: حدث وانتهى في الماضي.
**التركيب**: Subject + V2 (الفعل في الماضي)
**كلمات دالة**: yesterday, last week, ago, in 2020
:::

:::example
- I **visited** my grandmother yesterday.
- She **went** to school last week. (الأفعال الشاذة)
- They **didn't watch** TV. (للنفي: didn't + V1)
:::

## أهم المفردات حسب الموضوع

### المدرسة
:::table
| الكلمة | المعنى |
| --- | --- |
| Classroom | فصل |
| Teacher | مدرس |
| Student | طالب |
| Subject | مادة |
| Lesson | درس |
| Homework | واجب |
| Exam | امتحان |
| Notebook | دفتر |
| Library | مكتبة |
| Playground | ملعب |
:::

### العائلة والمنزل
:::table
| الكلمة | المعنى |
| --- | --- |
| Father / Mother | أب / أم |
| Brother / Sister | أخ / أخت |
| Grandfather / Grandmother | جد / جدة |
| Uncle / Aunt | عم / خال |
| Cousin | ابن عم/خال |
| Living room | غرفة المعيشة |
| Kitchen | مطبخ |
| Bedroom | غرفة نوم |
:::

## كيف تذاكر الإنجليزية بفعالية

:::tip
**خطة المذاكرة اليومية (45 دقيقة):**
1. **15 دقيقة**: مراجعة القاعدة الجديدة + أمثلة
2. **15 دقيقة**: حفظ 10 كلمات جديدة في جمل
3. **15 دقيقة**: قراءة قطعة + الإجابة عن أسئلتها
:::

## كيف تجيب أسئلة الامتحان

### قواعد (Grammar)
- اقرأ الجملة كاملة قبل الاختيار
- ابحث عن *الكلمة الدالة* (yesterday → ماضي)
- إذا كنت غير متأكد، اقرأ الجملة مع كل خيار

### مفردات (Vocabulary)
- استخدم *السياق* لفهم الكلمة الجديدة
- إذا لم تعرف الكلمة، احذف الإجابات الواضحة الخاطئة

### قطعة فهم (Reading)
- اقرأ الأسئلة *قبل* القطعة
- ضع خطاً تحت الكلمات المهمة في الأسئلة
- ابحث عن الإجابة في القطعة (لا تخمّن من رأسك)

### كتابة (Writing)
- اقرأ الموضوع جيداً
- اكتب 3-4 أفكار قبل البدء
- استخدم Linking Words (and, but, because, so, also)
- راجع الجملة بعد كتابتها

## أخطاء شائعة في الإعدادية

:::warning
- ❌ He go to school → ✅ He **goes** to school
- ❌ I am have a book → ✅ I **have** a book
- ❌ I am go to school → ✅ I **am going** to school
- ❌ Yesterday I go → ✅ Yesterday I **went**
:::

## نصائح ذهبية

:::tip
1. **اقرأ بصوت عالٍ** — يحسّن النطق والثقة
2. **اكتب يومياتك بالإنجليزية** (3 جمل فقط يومياً)
3. **شاهد كرتون أو فيديوهات قصيرة** بالإنجليزية
4. **استخدم تطبيق Duolingo** 10 دقائق يومياً
5. **شارك في الفصل** — حتى لو أخطأت
:::

## الخلاصة

الإعدادية أساس الإنجليزية للأبد. خصص 30-45 دقيقة يومياً، التزم بالقواعد، احفظ الكلمات في سياق، وستجد نفسك في الثانوية متفوقاً بدون جهد إضافي.
`,
  },
  {
    title_ar: 'الإنجليزية للثانوية العامة - دليل شامل للتفوق',
    title_en: 'English for Secondary/High School - Complete Guide',
    slug: 'english-high-school-secondary-guide',
    excerpt_ar: 'دليل متكامل لطالب الثانوية العامة في الإنجليزية: القواعد، المفردات، الترجمة، التعبير، الفهم، والاستعداد للامتحان النهائي.',
    excerpt_en: 'Complete guide for high school English students preparing for final exams.',
    category_slug: 'tips',
    level: 'intermediate',
    tags: ['grammar-advanced','vocabulary-building'],
    reading_time_minutes: 10,
    is_featured: true,
    seo_title: 'الإنجليزية للثانوية العامة - دليل التفوق 2026',
    seo_description: 'دليل شامل لطلاب الثانوية العامة في الإنجليزية: قواعد، مفردات، ترجمة، تعبير، نماذج امتحانات، ونصائح للحصول على الدرجة النهائية.',
    seo_keywords: ['الإنجليزية للثانوية العامة','إنجليزي ثانوية عامة','مراجعة إنجليزي ثانوية','نماذج إنجليزي ثانوية','تفوق ثانوية إنجليزي'],
    published_at: D('05-05'),
    content_ar: `# الإنجليزية للثانوية العامة - دليل شامل

الإنجليزية في الثانوية العامة (أو الـ A-Level أو الـ High School) من أكثر المواد تأثيراً على مجموعك. هذا الدليل يجمع كل ما تحتاجه.

:::tip
سر التفوق في الإنجليزية ليس "حفظ كل شيء"، بل **فهم النظام**: القواعد لها أنماط، الكلمات لها عائلات، والامتحان له نموذج ثابت.
:::

## أقسام امتحان الثانوية العامة

:::table
| القسم | الدرجة التقريبية |
| --- | --- |
| Reading Comprehension | 25-30% |
| Vocabulary | 15-20% |
| Grammar / Use of English | 20-25% |
| Translation | 10-15% |
| Writing (Essay/Paragraph) | 15-20% |
:::

## القواعد الأساسية للثانوية

### الأزمنة الـ 12

:::table
| الزمن | المعنى | مثال |
| --- | --- | --- |
| Present Simple | عادة | I work every day |
| Present Continuous | الآن | I am working now |
| Present Perfect | بدأ في الماضي ومستمر | I have worked here for 5 years |
| Present Perfect Continuous | استمرارية مع التركيز على المدة | I have been working since 8 AM |
| Past Simple | حدث وانتهى | I worked yesterday |
| Past Continuous | كان مستمراً | I was working at 8 PM |
| Past Perfect | حدث قبل ماضٍ آخر | I had worked before he came |
| Past Perfect Continuous | استمرارية في الماضي | I had been working for 2 hours |
| Future Simple (will) | قرار لحظي/توقع | I will help you |
| Future (going to) | خطة مسبقة | I am going to travel |
| Future Continuous | سيكون مستمراً | I will be working at 8 PM |
| Future Perfect | سيكون قد حدث | I will have finished by 10 PM |
:::

### Conditionals (الجمل الشرطية)

:::rule
**Type 0**: حقيقة عامة → If + Present, Present
"If you heat ice, it melts."

**Type 1**: شرط واقعي مستقبلي → If + Present, will + V
"If you study, you will pass."

**Type 2**: شرط خيالي للحاضر → If + Past, would + V
"If I had money, I would travel."

**Type 3**: شرط مستحيل في الماضي → If + Past Perfect, would have + V3
"If I had studied, I would have passed."
:::

### Reported Speech (الكلام المنقول)

:::rule
عند نقل الكلام، نُرجع الفعل خطوة للوراء:
- Present Simple → Past Simple
- Present Continuous → Past Continuous
- Past Simple → Past Perfect
- Will → Would
- Can → Could
:::

:::example
- He said, "I am tired." → He said (that) **he was tired**.
- She said, "I will come." → She said **she would come**.
- "Do you live here?" → He asked **if I lived there**.
:::

### Passive Voice

:::rule
**التركيب**: Object + (be) + V3 + (by Subject)
:::

:::example
- Active: They build houses. → Passive: Houses **are built**.
- Active: He wrote a letter. → Passive: A letter **was written** by him.
- Active: They will finish it. → Passive: It **will be finished**.
:::

## أهم المفردات للثانوية

### بادئات (Prefixes) ولاحقات (Suffixes)

:::table
| البادئة | المعنى | مثال |
| --- | --- | --- |
| un- | نفي | unhappy, unable |
| in- / im- | نفي | invisible, impossible |
| dis- | نفي | disagree, dislike |
| re- | إعادة | rewrite, return |
| pre- | قبل | prepare, preview |
| over- | فوق/مفرط | overeat, overwork |
| under- | تحت/أقل | underestimate, underline |
:::

:::table
| اللاحقة | المعنى | مثال |
| --- | --- | --- |
| -tion / -sion | اسم | education, decision |
| -ness | اسم (صفة → اسم) | happiness, kindness |
| -ity | اسم | activity, ability |
| -ful | صفة (إيجابية) | beautiful, useful |
| -less | صفة (سلبية) | useless, hopeless |
| -able / -ible | يمكن أن | possible, comfortable |
| -ly | ظرف | quickly, slowly |
:::

## استراتيجية حل القراءة (Reading Comprehension)

:::tip
**خطوات الحل (10 دقائق للقطعة):**
1. **2 دقيقة**: اقرأ الأسئلة أولاً
2. **3 دقائق**: اقرأ القطعة بسرعة (skimming)
3. **5 دقائق**: ارجع للقطعة وحدد إجابة كل سؤال
:::

أنواع الأسئلة:
- **مباشر**: الإجابة موجودة حرفياً → ابحث عن الكلمات المفتاحية
- **استنتاج**: الإجابة مدعومة لكن ليست حرفية → استبعد الخيارات المتناقضة
- **معنى كلمة**: استخدم السياق → اقرأ الجملة قبل وبعد
- **العنوان الرئيسي**: ابحث عن الفكرة المتكررة في القطعة

## كتابة Essay / Paragraph

### بنية Paragraph (5-7 جمل)

:::example
**Topic Sentence** (الجملة الافتتاحية): الفكرة الرئيسية
**Supporting Sentences** (3-4 جمل): تفاصيل + أمثلة
**Concluding Sentence** (الجملة الختامية): تلخيص

**مثال:**
"Reading is one of the most beneficial habits a student can develop. First, it improves vocabulary by introducing new words in context. Second, it enhances critical thinking and imagination. Third, reading regularly improves writing skills. Therefore, every student should make reading a daily habit."
:::

### Linking Words الأساسية

:::table
| الفئة | الكلمات |
| --- | --- |
| إضافة | also, in addition, moreover, furthermore |
| تباين | however, on the other hand, but, although |
| سبب | because, since, due to |
| نتيجة | therefore, so, consequently, thus |
| مثال | for example, for instance, such as |
| ترتيب | first, second, finally, in conclusion |
:::

## الترجمة

### من الإنجليزية للعربية

:::tip
- اقرأ الجملة كاملة قبل الترجمة
- ترجم *المعنى* وليس الكلمات حرفياً
- استخدم العربية الفصحى السليمة
- لا تترك جملة بدون ترجمة
:::

### من العربية للإنجليزية

:::warning
- لا تترجم حرفياً ("I have 18 years" خطأ)
- استخدم الزمن الصحيح
- انتبه لترتيب الصفات
- استخدم حروف الجر الصحيحة
:::

## خطة المراجعة النهائية (30 يوماً)

:::example
**الأسبوع 1**: مراجعة كل القواعد + حل تمارين
**الأسبوع 2**: المفردات + Word Forms + Reading
**الأسبوع 3**: نماذج امتحانات كاملة (محاكاة الوقت)
**الأسبوع 4**: مراجعة الأخطاء + Writing + Translation
:::

## يوم الامتحان

:::tip
1. **ابدأ بالأسهل**: القواعد ثم المفردات
2. **القراءة آخراً** (تستهلك الوقت)
3. **اقرأ التعليمات بدقة**
4. **لا تترك سؤالاً فارغاً** (حتى لو خمّنت)
5. **خصص 5 دقائق للمراجعة** قبل التسليم
:::

## أخطاء شائعة في الثانوية

:::warning
- إهمال Word Forms (تحويل صفة إلى اسم...)
- نسيان تطابق الفاعل مع الفعل (Subject-Verb Agreement)
- استخدام الزمن الخاطئ مع Reported Speech
- ترجمة حرفية تجعل الجملة العربية ركيكة
- كتابة Essay قصير جداً أو طويل جداً
:::

## الخلاصة

التفوق في إنجليزية الثانوية = فهم منظم + ممارسة يومية + نماذج امتحانات. لا تترك المراجعة لآخر شهر. ابدأ من الآن، 1 ساعة يومياً، وستحصل على الدرجة النهائية بثقة.
`,
  },
  {
    title_ar: 'ملخص قواعد الإنجليزية للثانوية العامة - مرجع شامل',
    title_en: 'English Grammar Summary for High School - Complete Reference',
    slug: 'grammar-summary-thanawya-amma',
    excerpt_ar: 'ملخص شامل ومركّز لكل قواعد اللغة الإنجليزية المطلوبة في الثانوية العامة، في مكان واحد للمراجعة السريعة قبل الامتحان.',
    excerpt_en: 'Complete and concise English grammar summary for high school students.',
    category_slug: 'grammar',
    level: 'intermediate',
    tags: ['grammar-basics','grammar-advanced'],
    reading_time_minutes: 10,
    is_featured: false,
    seo_title: 'ملخص قواعد الإنجليزية للثانوية العامة - مراجعة سريعة',
    seo_description: 'ملخص مركز لكل قواعد الإنجليزية المطلوبة في الثانوية العامة: الأزمنة، الشرط، المبني للمجهول، الكلام المنقول، والـ Modals.',
    seo_keywords: ['ملخص قواعد إنجليزي ثانوية','مراجعة قواعد ثانوية','grammar summary ثانوية','قواعد ثانوية عامة'],
    published_at: D('05-06'),
    content_ar: `# ملخص قواعد الإنجليزية للثانوية العامة

هذا ملخص مكثف لكل القواعد المطلوبة في الثانوية. اطبعه أو احفظه في هاتفك للمراجعة السريعة.

:::tip
استخدم هذا الملخص في الأسبوع الأخير قبل الامتحان لتثبيت كل شيء في ذهنك دفعة واحدة.
:::

## 1. Verb Tenses (الأزمنة)

### Present Tenses

:::rule
**Present Simple**: S + V (s) — للحقائق والعادات
- **كلمات دالة**: always, usually, every day, sometimes
- **مثال**: She **works** at a hospital.

**Present Continuous**: S + (am/is/are) + V-ing — لما يحدث الآن
- **كلمات دالة**: now, at the moment, today
- **مثال**: I **am studying** now.

**Present Perfect**: S + (have/has) + V3 — حدث في الماضي وله أثر
- **كلمات دالة**: just, already, yet, ever, never, since, for
- **مثال**: I **have finished** my homework.

**Present Perfect Continuous**: S + (have/has) been + V-ing
- **مثال**: I **have been studying** for 3 hours.
:::

### Past Tenses

:::rule
**Past Simple**: S + V2 — حدث وانتهى
- **كلمات دالة**: yesterday, last week, in 2020, ago
- **مثال**: He **visited** Paris last summer.

**Past Continuous**: S + (was/were) + V-ing
- **مثال**: I **was reading** when she called.

**Past Perfect**: S + had + V3 — قبل ماضٍ آخر
- **مثال**: I **had eaten** before he came.

**Past Perfect Continuous**: S + had been + V-ing
- **مثال**: I **had been waiting** for an hour.
:::

### Future Tenses

:::rule
**Will + V**: قرار لحظي/توقع
- **مثال**: I **will help** you.

**Be going to + V**: خطة مسبقة
- **مثال**: I **am going to travel** next month.

**Future Continuous**: will be + V-ing
- **مثال**: I **will be working** tomorrow at 5.

**Future Perfect**: will have + V3
- **مثال**: I **will have finished** by Friday.
:::

## 2. Conditionals (الجمل الشرطية)

:::table
| النوع | If clause | Main clause | الاستخدام |
| --- | --- | --- | --- |
| Type 0 | Present Simple | Present Simple | حقائق عامة |
| Type 1 | Present Simple | Will + V | شرط واقعي |
| Type 2 | Past Simple | Would + V | شرط خيالي للحاضر |
| Type 3 | Past Perfect | Would have + V3 | شرط مستحيل في الماضي |
| Mixed | Past Perfect | Would + V | تأثير الماضي على الحاضر |
:::

:::example
- **Type 0**: If you boil water, it evaporates.
- **Type 1**: If it rains, I will stay home.
- **Type 2**: If I were rich, I would travel the world.
- **Type 3**: If I had studied, I would have passed.
- **Mixed**: If I had taken the medicine, I wouldn't be sick now.
:::

## 3. Passive Voice (المبني للمجهول)

:::rule
**التحويل**: Object + (be) + V3 + (by Subject)
:::

:::table
| Tense | Active | Passive |
| --- | --- | --- |
| Present Simple | He writes a letter | A letter is written |
| Present Continuous | He is writing | A letter is being written |
| Present Perfect | He has written | A letter has been written |
| Past Simple | He wrote | A letter was written |
| Past Continuous | He was writing | A letter was being written |
| Future Simple | He will write | A letter will be written |
| Modals | He can write | A letter can be written |
:::

## 4. Reported Speech (الكلام المنقول)

:::rule
**القاعدة**: نُرجع الفعل خطوة للوراء
:::

:::table
| Direct | Reported |
| --- | --- |
| am/is/are | was/were |
| do/does | did |
| have/has | had |
| will | would |
| can | could |
| may | might |
| must | had to |
| Present Simple | Past Simple |
| Present Continuous | Past Continuous |
| Past Simple | Past Perfect |
| Present Perfect | Past Perfect |
:::

### تغييرات أخرى:
- **today** → that day
- **tomorrow** → the next day
- **yesterday** → the day before
- **here** → there
- **this** → that
- **now** → then

## 5. Modal Verbs (الأفعال المساعدة)

:::table
| Modal | الاستخدام | مثال |
| --- | --- | --- |
| can | قدرة (الحاضر) | I can swim |
| could | قدرة (الماضي) / طلب مهذب | She could read at 4 |
| may | إمكانية / إذن | It may rain |
| might | إمكانية ضعيفة | He might come |
| must | إجبار قوي / استنتاج | You must study |
| have to | إجبار خارجي | I have to wake up early |
| should | نصيحة | You should rest |
| ought to | نصيحة قوية | We ought to help |
| would | تمنّي / عادة في الماضي | I would travel if rich |
| shall | اقتراح (رسمي) | Shall we go? |
:::

## 6. Gerund vs Infinitive

:::rule
**أفعال يتبعها Gerund (V-ing)**: enjoy, finish, mind, suggest, avoid, deny, miss, practice
**أفعال يتبعها Infinitive (to + V)**: want, decide, hope, plan, agree, refuse, promise
**يقبلان كلاهما** (بمعنى مختلف): remember, forget, stop, try
:::

:::example
- I enjoy **swimming**. (gerund)
- I want **to swim**. (infinitive)
- I stopped **smoking**. (gerund — توقفت عن التدخين)
- I stopped **to smoke**. (infinitive — توقفت لأدخن)
:::

## 7. Comparative & Superlative

:::rule
- **صفة قصيرة (1 مقطع)**: + er / + est → big → bigger → biggest
- **صفة طويلة (2+ مقاطع)**: more / most + adj → beautiful → more beautiful → most beautiful
- **شاذة**: good/well → better → best | bad/badly → worse → worst | far → farther/further → farthest/furthest
:::

## 8. Question Tags

:::rule
- جملة مثبتة → tag منفي: He is happy, **isn't he**?
- جملة منفية → tag مثبت: She isn't here, **is she**?
- مع I am → **aren't I**? : I am right, **aren't I**?
:::

## 9. Articles (a / an / the)

:::rule
- **a/an**: لشيء غير محدد، أول ذكر
- **the**: لشيء محدد ومعروف، أو فريد (the sun, the moon)
- **بدون أداة**: للجموع العامة، أسماء الدول، الوجبات، الرياضات
:::

## 10. Linking Words

:::table
| الفئة | كلمات |
| --- | --- |
| إضافة | and, also, in addition, moreover, furthermore |
| تباين | but, however, on the other hand, although, despite |
| سبب | because, since, as, due to, owing to |
| نتيجة | so, therefore, thus, consequently, as a result |
| تتابع | first, then, next, finally, in conclusion |
| أمثلة | for example, for instance, such as |
:::

## 11. Word Forms

:::table
| Verb | Noun | Adjective | Adverb |
| --- | --- | --- | --- |
| beautify | beauty | beautiful | beautifully |
| decide | decision | decisive | decisively |
| differ | difference | different | differently |
| educate | education | educational | — |
| explain | explanation | explanatory | — |
| imagine | imagination | imaginative | imaginatively |
| improve | improvement | improved | — |
| succeed | success | successful | successfully |
:::

## 12. Common Phrasal Verbs

:::table
| Phrasal Verb | المعنى |
| --- | --- |
| look up | يبحث في القاموس |
| look after | يعتني |
| give up | يستسلم |
| put off | يؤجل |
| turn on/off | يشغّل/يطفئ |
| take off | يقلع/يخلع |
| break down | يتعطّل |
| run out of | ينفد |
| get along with | ينسجم مع |
| come up with | يبتكر |
:::

## كيف تستخدم هذا الملخص

:::tip
1. **اطبعه** على ورقة واحدة (8 صفحات)
2. **راجعه يومياً** لمدة 7 أيام قبل الامتحان
3. **اختبر نفسك** بإغلاقه والمحاولة
4. **حل تمارين** على كل قسم بعد قراءته
:::

## الخلاصة

كل قواعد الثانوية في صفحات معدودة. الفهم أهم من الحفظ، والتطبيق أهم من الاثنين. اقرأ، طبّق، ثم احفظ بعد الفهم.
`,
  },
  {
    title_ar: 'أهم 500 كلمة في الإنجليزية للثانوية العامة',
    title_en: 'Top 500 English Words for High School Exam',
    slug: 'top-500-words-thanawya-amma',
    excerpt_ar: 'قائمة منظمة لأهم 500 كلمة إنجليزية مطلوبة في امتحان الثانوية العامة، مقسمة حسب الموضوع لسهولة الحفظ والمراجعة.',
    excerpt_en: 'Organized list of the top 500 English words for high school exams.',
    category_slug: 'vocabulary',
    level: 'intermediate',
    tags: ['vocabulary-building'],
    reading_time_minutes: 10,
    is_featured: false,
    seo_title: 'أهم 500 كلمة إنجليزية للثانوية العامة - حسب الموضوع',
    seo_description: 'قائمة منظمة لأهم 500 كلمة إنجليزية للثانوية العامة، مقسمة حسب الموضوع: التعليم، الصحة، البيئة، التكنولوجيا، السفر، وغيرها.',
    seo_keywords: ['كلمات إنجليزي ثانوية عامة','مفردات الثانوية العامة','vocabulary ثانوية','500 كلمة إنجليزية','حفظ كلمات ثانوية'],
    published_at: D('05-07'),
    content_ar: `# أهم 500 كلمة في الإنجليزية للثانوية العامة

هذه القائمة مرتبة حسب *الموضوع* (Topic) وليس أبجدياً، لأن الدماغ يحفظ الكلمات في *عائلات* أسهل بكثير.

:::tip
خصص يوماً لكل موضوع. احفظ 50 كلمة، استخدم كل واحدة في جملة، ثم انتقل للموضوع التالي.
:::

## 1. التعليم (Education) — 50 كلمة

:::table
| Word | Meaning |
| --- | --- |
| Education | تعليم |
| Knowledge | معرفة |
| Skill | مهارة |
| Subject | مادة |
| Curriculum | منهج |
| Lecture | محاضرة |
| Research | بحث |
| Scholarship | منحة |
| Degree | شهادة |
| Graduate | يتخرج |
| University | جامعة |
| College | كلية |
| Faculty | كلية / هيئة تدريس |
| Lecturer | محاضر |
| Tuition | رسوم دراسية |
| Discipline | تخصص |
| Achievement | إنجاز |
| Examination | امتحان |
| Assignment | واجب |
| Literacy | إلمام بالقراءة |
| Illiteracy | أمية |
| Compulsory | إجباري |
| Optional | اختياري |
| Encourage | يشجع |
| Develop | يطوّر |
:::

## 2. الصحة (Health) — 50 كلمة

:::table
| Word | Meaning |
| --- | --- |
| Health | صحة |
| Disease | مرض |
| Illness | علة |
| Symptom | عرض |
| Diagnosis | تشخيص |
| Treatment | علاج |
| Medicine | دواء |
| Vaccine | لقاح |
| Surgery | جراحة |
| Hospital | مستشفى |
| Patient | مريض |
| Doctor | طبيب |
| Nurse | ممرضة |
| Pharmacy | صيدلية |
| Pharmacist | صيدلي |
| Prevent | يمنع |
| Cure | يشفي |
| Recover | يتعافى |
| Suffer | يعاني |
| Diet | نظام غذائي |
| Nutrition | تغذية |
| Vitamin | فيتامين |
| Exercise | تمرين |
| Fitness | لياقة |
| Wellbeing | رفاهية |
:::

## 3. البيئة (Environment) — 50 كلمة

:::table
| Word | Meaning |
| --- | --- |
| Environment | بيئة |
| Pollution | تلوث |
| Climate | مناخ |
| Climate change | تغير مناخي |
| Global warming | احترار عالمي |
| Greenhouse | دفيئة |
| Recycle | يعيد التدوير |
| Renewable | متجدد |
| Sustainable | مستدام |
| Conservation | حفظ |
| Ecosystem | نظام بيئي |
| Biodiversity | تنوع حيوي |
| Endangered | مهدد بالانقراض |
| Extinct | منقرض |
| Wildlife | حياة برية |
| Deforestation | إزالة الغابات |
| Reforestation | إعادة تحريج |
| Carbon | كربون |
| Emissions | انبعاثات |
| Solar | شمسي |
| Wind power | طاقة الرياح |
| Fossil fuel | وقود أحفوري |
| Waste | نفايات |
| Recycling | إعادة تدوير |
| Plastic | بلاستيك |
:::

## 4. التكنولوجيا (Technology) — 50 كلمة

:::table
| Word | Meaning |
| --- | --- |
| Technology | تكنولوجيا |
| Computer | حاسوب |
| Software | برنامج |
| Hardware | معدّات |
| Internet | إنترنت |
| Website | موقع إلكتروني |
| Application | تطبيق |
| Network | شبكة |
| Wireless | لاسلكي |
| Device | جهاز |
| Smartphone | هاتف ذكي |
| Tablet | لوح |
| Browser | متصفح |
| Search engine | محرك بحث |
| Cybercrime | جريمة إلكترونية |
| Hacker | مخترق |
| Virus | فيروس |
| Update | تحديث |
| Download | يحمّل |
| Upload | يرفع |
| Innovation | ابتكار |
| Invention | اختراع |
| Scientist | عالم |
| Engineer | مهندس |
| Discover | يكتشف |
:::

## 5. السفر (Travel) — 50 كلمة

:::table
| Word | Meaning |
| --- | --- |
| Travel | سفر |
| Journey | رحلة |
| Trip | رحلة قصيرة |
| Voyage | رحلة بحرية |
| Tour | جولة |
| Tourist | سائح |
| Tourism | سياحة |
| Destination | وجهة |
| Itinerary | جدول رحلة |
| Reservation | حجز |
| Accommodation | إقامة |
| Hotel | فندق |
| Hostel | نزل |
| Flight | رحلة جوية |
| Airport | مطار |
| Passport | جواز سفر |
| Visa | تأشيرة |
| Customs | جمارك |
| Luggage | أمتعة |
| Suitcase | حقيبة |
| Boarding | صعود |
| Departure | مغادرة |
| Arrival | وصول |
| Sightseeing | مشاهدة المعالم |
| Souvenir | تذكار |
:::

## 6. العمل (Work / Business) — 50 كلمة

:::table
| Word | Meaning |
| --- | --- |
| Work | عمل |
| Job | وظيفة |
| Career | مهنة |
| Profession | حرفة |
| Employer | صاحب عمل |
| Employee | موظف |
| Salary | راتب |
| Wage | أجر |
| Income | دخل |
| Promotion | ترقية |
| Interview | مقابلة |
| Resume / CV | سيرة ذاتية |
| Apply | يقدّم |
| Hire | يوظّف |
| Fire | يطرد |
| Resign | يستقيل |
| Retire | يتقاعد |
| Manager | مدير |
| Colleague | زميل |
| Department | قسم |
| Meeting | اجتماع |
| Deadline | موعد نهائي |
| Project | مشروع |
| Task | مهمة |
| Achievement | إنجاز |
:::

## 7. الإعلام والمجتمع (Media & Society) — 50 كلمة

:::table
| Word | Meaning |
| --- | --- |
| Media | إعلام |
| Newspaper | جريدة |
| Magazine | مجلة |
| Broadcast | بث |
| Channel | قناة |
| News | أخبار |
| Article | مقال |
| Editor | محرر |
| Journalist | صحفي |
| Audience | جمهور |
| Society | مجتمع |
| Culture | ثقافة |
| Tradition | تقليد |
| Custom | عرف |
| Religion | دين |
| Ceremony | احتفال |
| Festival | مهرجان |
| Celebration | احتفال |
| Generation | جيل |
| Community | مجتمع محلي |
| Population | سكان |
| Government | حكومة |
| Politician | سياسي |
| Election | انتخاب |
| Vote | يصوّت |
:::

## 8. المشاعر والشخصية (Emotions & Personality) — 50 كلمة

:::table
| Word | Meaning |
| --- | --- |
| Happiness | سعادة |
| Sadness | حزن |
| Anger | غضب |
| Fear | خوف |
| Hope | أمل |
| Dream | حلم |
| Confidence | ثقة |
| Anxiety | قلق |
| Stress | ضغط نفسي |
| Pride | فخر |
| Shame | عار |
| Guilt | شعور بالذنب |
| Loyal | مخلص |
| Honest | صادق |
| Brave | شجاع |
| Patient | صبور |
| Generous | كريم |
| Kind | لطيف |
| Selfish | أناني |
| Stubborn | عنيد |
| Polite | مهذب |
| Rude | وقح |
| Reliable | يُعتمد عليه |
| Ambitious | طموح |
| Creative | مبدع |
:::

## 9. الاقتصاد (Economy) — 50 كلمة

:::table
| Word | Meaning |
| --- | --- |
| Economy | اقتصاد |
| Money | مال |
| Currency | عملة |
| Bank | بنك |
| Account | حساب |
| Loan | قرض |
| Debt | دين |
| Profit | ربح |
| Loss | خسارة |
| Investment | استثمار |
| Stock | سهم |
| Trade | تجارة |
| Import | استيراد |
| Export | تصدير |
| Tax | ضريبة |
| Budget | ميزانية |
| Income | دخل |
| Expense | نفقة |
| Savings | مدخرات |
| Wealth | ثروة |
| Poverty | فقر |
| Inflation | تضخم |
| Recession | ركود |
| Growth | نمو |
| Develop | يطوّر |
:::

## 10. أفعال شائعة قوية — 50 كلمة

:::table
| Verb | Meaning | Verb | Meaning |
| --- | --- | --- | --- |
| achieve | يحقق | maintain | يحافظ |
| acquire | يكتسب | observe | يلاحظ |
| analyze | يحلّل | obtain | يحصل |
| apply | يطبّق | participate | يشارك |
| attempt | يحاول | perceive | يدرك |
| benefit | يستفيد | persuade | يقنع |
| communicate | يتواصل | predict | يتنبأ |
| compare | يقارن | preserve | يحفظ |
| conclude | يستنتج | provide | يوفّر |
| consider | يعتبر | reduce | يقلّل |
| contribute | يساهم | reflect | يعكس |
| convince | يقنع | reject | يرفض |
| demonstrate | يبرهن | replace | يستبدل |
| describe | يصف | represent | يمثّل |
| determine | يحدّد | require | يتطلب |
| develop | يطوّر | resolve | يحل |
| discuss | يناقش | reveal | يكشف |
| emphasize | يؤكد | seek | يبحث |
| encourage | يشجع | suggest | يقترح |
| ensure | يضمن | support | يدعم |
| establish | يؤسس | survive | ينجو |
| estimate | يقدّر | tend | يميل |
| evaluate | يقيّم | tolerate | يتحمل |
| examine | يفحص | transform | يحوّل |
| expand | يوسّع | utilize | يستخدم |
:::

## كيف تحفظها كلها في 30 يوماً

:::example
- **أسبوع 1**: التعليم + الصحة (100 كلمة)
- **أسبوع 2**: البيئة + التكنولوجيا (100 كلمة)
- **أسبوع 3**: السفر + العمل + الإعلام (150 كلمة)
- **أسبوع 4**: المشاعر + الاقتصاد + الأفعال (150 كلمة)
:::

:::tip
**يومياً:**
- صباحاً: تعلّم 17-20 كلمة جديدة
- ظهراً: استخدمها في جمل
- مساءً: راجع الكلمات السابقة
:::

## الخلاصة

500 كلمة قد تبدو كثيرة، لكنها مقسمة إلى 10 موضوعات سهلة الإدارة. تذكر: الكلمة في *سياق* تعادل 5 كلمات منفردة في القاموس.
`,
  },
  {
    title_ar: 'كيف تكتب موضوع تعبير (Essay) بالإنجليزية للمدرسة',
    title_en: 'How to Write an English Essay for School',
    slug: 'english-essay-writing-students',
    excerpt_ar: 'دليل خطوة بخطوة لكتابة موضوع تعبير ممتاز بالإنجليزية لطلاب المدارس، مع قوالب جاهزة وعبارات قوية وأخطاء يجب تجنبها.',
    excerpt_en: 'Step-by-step guide to writing an excellent English essay for school students.',
    category_slug: 'writing',
    level: 'intermediate',
    tags: ['professional-writing'],
    reading_time_minutes: 9,
    is_featured: true,
    seo_title: 'كيف تكتب موضوع تعبير بالإنجليزية للمدرسة - قالب جاهز',
    seo_description: 'دليل عملي لكتابة Essay بالإنجليزية لطلاب المدارس: المقدمة، الفقرات، الخاتمة، عبارات قوية، وقالب جاهز للتعديل.',
    seo_keywords: ['كتابة موضوع تعبير بالإنجليزية','كيف أكتب essay','english essay للمدرسة','تعبير إنجليزي ثانوية','قالب essay'],
    published_at: D('05-08'),
    content_ar: `# كيف تكتب موضوع تعبير (Essay) بالإنجليزية للمدرسة

كتابة Essay مهارة يحتاجها كل طالب في المدرسة والجامعة. هذا الدليل يعلمك كتابة موضوع ممتاز خطوة بخطوة.

:::tip
الفرق بين تعبير "عادي" وتعبير "ممتاز" ليس عدد الكلمات، بل **التنظيم والترابط واستخدام مفردات قوية**.
:::

## بنية Essay الأساسية

كل Essay يتكون من 3 أجزاء:

:::rule
1. **Introduction** (المقدمة) — 1 فقرة (4-5 أسطر)
2. **Body** (المتن) — 2-3 فقرات (5-7 أسطر لكل فقرة)
3. **Conclusion** (الخاتمة) — 1 فقرة (3-4 أسطر)
:::

## 1. كيف تكتب Introduction

المقدمة تجذب القارئ وتقدّم الموضوع.

### بنية المقدمة:
1. **Hook** (جملة جاذبة) — حقيقة، سؤال، اقتباس
2. **Background** (خلفية مختصرة)
3. **Thesis Statement** (الفكرة الرئيسية للموضوع)

:::example
**موضوع: The Importance of Reading**

"In a world dominated by screens, reading books has become a rare habit *(hook)*. Yet, reading remains one of the most powerful activities for personal growth *(background)*. This essay will discuss three main reasons why every student should make reading a daily habit *(thesis)*."
:::

### عبارات افتتاحية قوية:
- "In today's modern world…"
- "It is widely known that…"
- "There is no doubt that…"
- "One of the most important issues nowadays is…"

## 2. كيف تكتب Body Paragraphs

كل فقرة في المتن تتناول فكرة واحدة فقط.

### بنية الفقرة (PEEL):

:::rule
- **P** = Point (الفكرة الرئيسية)
- **E** = Explain (الشرح)
- **E** = Example (المثال)
- **L** = Link (الربط بالفكرة التالية)
:::

:::example
**Paragraph 1: Reading improves vocabulary.**

*(Point)* "Firstly, reading is one of the best ways to expand vocabulary."

*(Explain)* "When students read regularly, they encounter new words in context, which helps them remember and use these words correctly."

*(Example)* "For instance, a student who reads one novel per month learns approximately 500 new words a year — far more than what is taught in textbooks."

*(Link)* "In addition to vocabulary, reading offers another major benefit…"
:::

### عبارات الانتقال بين الفقرات:

:::table
| للبدء | للإضافة | للتباين | للنتيجة |
| --- | --- | --- | --- |
| Firstly | Moreover | However | Therefore |
| To begin with | Furthermore | On the other hand | Thus |
| The first reason | In addition | Despite this | Consequently |
| To start | Also | Although | As a result |
:::

## 3. كيف تكتب Conclusion

الخاتمة تلخّص بدون تكرار وتترك انطباعاً قوياً.

### بنية الخاتمة:
1. **إعادة صياغة Thesis** (بكلمات مختلفة)
2. **تلخيص الأفكار الرئيسية**
3. **رأي ختامي / دعوة للعمل**

:::example
"In conclusion, reading is far more than a pastime — it is a tool for self-development. By improving vocabulary, enhancing critical thinking, and providing knowledge about the world, reading shapes successful students. Therefore, every learner should dedicate at least 30 minutes daily to reading. The investment will pay off for a lifetime."
:::

### عبارات ختامية قوية:
- "In conclusion…"
- "To sum up…"
- "All things considered…"
- "Overall…"
- "In light of the above…"

## قالب جاهز يمكنك تعديله

\`\`\`
=== INTRODUCTION ===
[Hook sentence about the topic.]
[Background about why this topic matters.]
This essay will discuss [number] main [reasons/aspects/effects] of [topic].

=== BODY PARAGRAPH 1 ===
Firstly, [main idea].
[Explanation of the idea in 1-2 sentences.]
For example, [specific example].
This shows that [conclusion of the paragraph].

=== BODY PARAGRAPH 2 ===
Secondly, [second main idea].
[Explanation.]
For instance, [example].
Therefore, [mini-conclusion].

=== BODY PARAGRAPH 3 (optional) ===
Finally, [third main idea].
[Explanation.]
A clear example is [example].
This proves that [mini-conclusion].

=== CONCLUSION ===
In conclusion, [restate thesis differently].
The three main [reasons/aspects] discussed above show that [overall message].
Therefore, [recommendation or final thought].
\`\`\`

## مفردات تحصل لك علامة كاملة

### بدلاً من "Good"
- Excellent, outstanding, remarkable, exceptional

### بدلاً من "Bad"
- Negative, harmful, undesirable, problematic

### بدلاً من "Important"
- Crucial, vital, essential, paramount, significant

### بدلاً من "I think"
- In my opinion, From my perspective, I believe, I am of the view that

### بدلاً من "Many"
- Numerous, a great deal of, a vast number of, countless

### بدلاً من "Big"
- Significant, considerable, substantial, immense

## أنواع شائعة من الـ Essays

### 1. Opinion Essay (موضوع رأي)
"Should students wear uniforms?"
- اذكر رأيك بوضوح
- ادعمه بـ 2-3 أسباب

### 2. Discussion Essay (مناقشة الرأيين)
"Discuss the advantages and disadvantages of social media."
- فقرة للإيجابيات
- فقرة للسلبيات
- رأيك في الخاتمة

### 3. Cause and Effect (سبب ونتيجة)
"What are the causes and effects of pollution?"
- فقرة للأسباب
- فقرة للنتائج

### 4. Problem and Solution (مشكلة وحل)
"What problems do students face? How to solve them?"
- فقرة للمشكلة
- فقرة للحل

## أخطاء شائعة يجب تجنبها

:::warning
1. **عدم التخطيط قبل الكتابة** — اكتب 3 أفكار في رؤوس أقلام أولاً
2. **الانتقال بين الأفكار بدون رابط** — استخدم Linking Words
3. **التكرار** — لا تكرر نفس الكلمات
4. **الجمل الطويلة جداً** — اكتب جملاً متوسطة واضحة
5. **النسيان مراجعة الإملاء والقواعد** — راجع 5 دقائق قبل التسليم
6. **استخدام كلمات لا تعرف معناها** — استخدم ما تتقنه فقط
:::

## نصائح ذهبية للامتحان

:::tip
1. **اقرأ الموضوع جيداً** — حدد الكلمة المفتاحية
2. **خصص 5 دقائق للتخطيط** — اكتب الأفكار الرئيسية
3. **خصص 25 دقيقة للكتابة** — التزم بالقالب
4. **خصص 5 دقائق للمراجعة** — صحح الأخطاء
5. **عدد الكلمات**: لا تقل عن 120 ولا تزيد عن 200
:::

## مثال كامل (Reading is Important)

:::example
**Reading: A Habit That Changes Lives**

In an age of constant digital distraction, the simple habit of reading has become surprisingly rare. However, reading remains one of the most powerful activities a student can pursue. This essay will discuss three main reasons why reading should be a daily habit for every learner.

Firstly, reading dramatically expands vocabulary. When students read regularly, they encounter words in their natural context, which makes them easier to remember and use correctly. For example, a student who reads one short story a week may learn over 200 new words within a single month.

Secondly, reading enhances critical thinking. By following complex stories or analyzing arguments in articles, students develop the ability to evaluate ideas and form their own opinions. As a result, they become better problem-solvers in school and in life.

Finally, reading opens windows to other cultures and times. Through books, students can travel to ancient Egypt, modern Japan, or imaginary worlds — all from their own room.

In conclusion, reading is far more than a pastime; it is a tool for personal growth. The benefits to vocabulary, critical thinking, and cultural awareness make it indispensable for every student. Therefore, dedicating just 30 minutes daily to reading is one of the smartest investments a young learner can make.
:::

## الخلاصة

كتابة Essay ممتاز = قالب واضح + مفردات قوية + ربط جيد + مراجعة. اتبع هذا الدليل، تدرّب على 5 موضوعات مختلفة، وستحصل على الدرجة النهائية في التعبير.
`,
  },
  {
    title_ar: 'كيف تكتب فقرة Paragraph بالإنجليزية - دليل الطالب',
    title_en: 'How to Write a Paragraph in English - Student Guide',
    slug: 'english-paragraph-writing-guide',
    excerpt_ar: 'دليل عملي لكتابة فقرة إنجليزية ممتازة لطلاب المدرسة، مع شرح بنية الفقرة، وأمثلة واقعية، ونصائح للحصول على الدرجة الكاملة.',
    excerpt_en: 'Practical guide to writing an excellent English paragraph for school students.',
    category_slug: 'writing',
    level: 'beginner',
    tags: ['professional-writing'],
    reading_time_minutes: 7,
    is_featured: false,
    seo_title: 'كيف أكتب فقرة Paragraph بالإنجليزية - مع 10 أمثلة',
    seo_description: 'دليل خطوة بخطوة لكتابة فقرة إنجليزية ممتازة لطلاب المدارس، مع بنية الفقرة، 10 أمثلة، وقالب جاهز للاستخدام.',
    seo_keywords: ['كتابة paragraph إنجليزي','كيف أكتب فقرة بالإنجليزية','english paragraph للمدرسة','تعبير قصير بالإنجليزية'],
    published_at: D('05-09'),
    content_ar: `# كيف تكتب فقرة Paragraph بالإنجليزية

الفقرة (Paragraph) هي وحدة الكتابة الأساسية. إذا أتقنتها، أتقنت كل أنواع الكتابة من Essay إلى Email إلى Article.

:::tip
الفقرة الجيدة تشبه الجملة الكبيرة: لها بداية واضحة، وسط منطقي، ونهاية مرتبة.
:::

## ما هي الـ Paragraph؟

:::rule
الـ Paragraph هي مجموعة جمل (5-8 جمل عادة) تتناول **فكرة رئيسية واحدة**.
:::

## بنية الفقرة المثالية

كل فقرة جيدة تحتوي 3 عناصر:

### 1. Topic Sentence (جملة الفكرة)
هي الجملة الأولى، تعلن الفكرة الرئيسية.

:::example
"Reading is one of the most beneficial habits a student can develop."
:::

### 2. Supporting Sentences (جمل الدعم)
3-5 جمل توضح الفكرة بالأسباب والأمثلة.

:::example
"First, it improves vocabulary by introducing new words in context. Second, it enhances imagination and critical thinking. For example, students who read regularly perform better in writing exams."
:::

### 3. Concluding Sentence (الجملة الختامية)
تلخّص الفقرة وتربطها بمعنى عام.

:::example
"Therefore, every student should make reading a daily habit."
:::

## القالب الجاهز

\`\`\`
[Topic sentence — تقديم الفكرة الرئيسية في جملة واحدة]

First, [أول دعم للفكرة].
Second, [ثاني دعم للفكرة].
For example, [مثال محدد].
[تفصيل أو دعم إضافي].

[Concluding sentence — تلخيص الفكرة]
\`\`\`

## 10 أمثلة على فقرات ممتازة

### مثال 1: My Favorite Hobby

:::example
"My favorite hobby is reading novels. Reading allows me to escape into different worlds and meet interesting characters. For example, I recently read a mystery novel that kept me thinking for days. Reading also improves my vocabulary and helps me write better in school. In short, reading is the most rewarding way I spend my free time."
:::

### مثال 2: The Importance of Sports

:::example
"Practicing sports is essential for a healthy life. First, sports keep the body strong and reduce the risk of disease. Second, they teach important values like teamwork and discipline. For instance, students who play football regularly often perform better in their studies because they learn time management. Therefore, schools should encourage every student to participate in sports."
:::

### مثال 3: My Best Friend

:::example
"My best friend is Ahmed. He is kind, honest, and always there when I need him. We have known each other since primary school, and we have shared many memories together. What I admire most about Ahmed is his loyalty — he never speaks badly about anyone behind their back. He is the kind of friend everyone wishes to have."
:::

### مثال 4: Why Education Matters

:::example
"Education is the foundation of a successful society. Through education, individuals gain knowledge, skills, and the ability to think critically. For example, an educated population can make better decisions about their health, finances, and future. Moreover, education opens doors to better careers and a higher quality of life. For these reasons, every government should invest heavily in providing quality education to all citizens."
:::

### مثال 5: A Memorable Trip

:::example
"My most memorable trip was to Sharm El-Sheikh last summer. I went with my family for a week, and we stayed at a beautiful resort by the Red Sea. We spent our days swimming, snorkeling, and exploring the colorful coral reefs. The food was delicious, and the people were friendly. I will never forget the breathtaking sunsets we watched every evening from our balcony."
:::

### مثال 6: Pollution

:::example
"Pollution is one of the biggest challenges facing our planet today. There are many forms of pollution, including air, water, and noise pollution. For example, factories release harmful gases that damage the atmosphere, while plastic waste fills our oceans. To solve this problem, we must reduce, reuse, and recycle. Each individual can make a difference by adopting eco-friendly habits."
:::

### مثال 7: Technology in Education

:::example
"Technology has transformed the way students learn. Today, learners can access millions of educational videos, e-books, and interactive lessons online. For instance, websites like Khan Academy and YouTube allow students to study any subject for free. However, technology should complement traditional learning, not replace it. The best approach is a balance between digital tools and human teachers."
:::

### مثال 8: Healthy Diet

:::example
"Eating a healthy diet is crucial for a strong body and a sharp mind. A balanced diet includes fruits, vegetables, lean proteins, and whole grains. For example, eating fish twice a week provides omega-3 fatty acids that support brain function. On the other hand, processed foods and sugary drinks lead to obesity and chronic diseases. Therefore, we should plan our meals carefully and avoid junk food."
:::

### مثال 9: My Country

:::example
"I am proud to be from Egypt, a country rich in history and culture. Egypt is famous for its ancient pyramids, the longest river in the world, and a warm, welcoming people. Walking through the streets of Cairo, you can hear the call to prayer mixed with the sound of busy markets. Despite its challenges, Egypt remains a treasure of civilization that has inspired the world for thousands of years."
:::

### مثال 10: Social Media

:::example
"Social media has become an essential part of modern life. It connects people across the globe and allows them to share ideas instantly. However, excessive use of social media can lead to addiction, anxiety, and decreased focus. For instance, many students spend hours scrolling instead of studying. To benefit from social media, we should use it wisely and set time limits."
:::

## مفردات قوية للفقرة

### للبداية:
- Firstly, To begin with, The first reason

### للإضافة:
- Moreover, In addition, Furthermore, Also

### للأمثلة:
- For example, For instance, Such as, To illustrate

### للتباين:
- However, On the other hand, Although, Despite

### للنتيجة:
- Therefore, As a result, Thus, Consequently

### للخاتمة:
- In conclusion, To sum up, Overall, In short

## أخطاء شائعة

:::warning
1. **فكرتان في نفس الفقرة** — كل فقرة لفكرة واحدة فقط
2. **بداية بدون Topic Sentence** — يضيع القارئ
3. **عدم وجود أمثلة** — الفقرة تبدو نظرية وضعيفة
4. **جمل قصيرة جداً ومتقطعة** — استخدم Linking Words
5. **عدم وجود خاتمة** — تترك الفقرة "معلّقة"
:::

## نصائح للحصول على الدرجة الكاملة

:::tip
1. **خطط قبل الكتابة**: اكتب 3 جمل دعم في رؤوس أقلام
2. **استخدم Linking Words في كل جملة تقريباً**
3. **نوّع طول الجمل** (قصيرة + متوسطة + طويلة)
4. **اقرأ الفقرة بصوت عالٍ** قبل التسليم
5. **راجع الأخطاء النحوية والإملائية**
:::

## تمرين

اكتب فقرة عن أحد المواضيع:
- My family
- My dream job
- A memorable day
- Importance of friendship
- Modern technology

التزم بالقالب: Topic Sentence + 4 Supporting + Concluding.

## الخلاصة

الفقرة الممتازة = فكرة واحدة + بنية واضحة + أمثلة + لغة قوية + خاتمة. تدرّب على فقرة يومياً لمدة شهر، وستلاحظ تطوراً ملحوظاً في كتابتك.
`,
  },
  {
    title_ar: 'كيف تذاكر الإنجليزية للامتحان - خطة الطالب الذكي',
    title_en: 'How to Study English for Exams - Smart Student Plan',
    slug: 'study-english-for-exams-guide',
    excerpt_ar: 'دليل عملي لطلاب المدارس والجامعات لمذاكرة مادة الإنجليزية بفعالية والحصول على درجات عالية، مع جدول مذاكرة وطرق تذكر مجربة.',
    excerpt_en: 'Practical guide for school and university students on how to study English effectively for exams.',
    category_slug: 'tips',
    level: 'all',
    tags: ['grammar-basics','vocabulary-building'],
    reading_time_minutes: 8,
    is_featured: true,
    seo_title: 'كيف أذاكر الإنجليزية للامتحان؟ خطة كاملة + جدول',
    seo_description: 'دليل عملي للطلاب لمذاكرة الإنجليزية بفعالية: جدول مذاكرة، طرق حفظ، استراتيجيات حل الامتحان، ونصائح للتفوق.',
    seo_keywords: ['كيف أذاكر إنجليزي','مذاكرة الإنجليزية للامتحان','طرق مذاكرة إنجليزي','تفوق في الإنجليزية','نصائح مذاكرة'],
    published_at: D('05-10'),
    content_ar: `# كيف تذاكر الإنجليزية للامتحان - خطة الطالب الذكي

الفرق بين الطالب المتفوق والطالب العادي ليس الذكاء، بل **طريقة المذاكرة**. هذا الدليل يعلّمك كيف تذاكر الإنجليزية بطريقة تحصد بها أعلى الدرجات.

:::tip
الذاكرة الفعالة ليست عن "ساعات مذاكرة طويلة"، بل عن "30 دقيقة مركّزة يومياً" مع تطبيق فوري.
:::

## القاعدة الذهبية: التراكم اليومي

:::rule
**3 ساعات يومياً لمدة شهر** أفضل من **30 ساعة في أسبوع قبل الامتحان**.
سبب علمي: الدماغ يثبّت المعلومات أثناء النوم.
:::

## الخطة الشاملة (4 مكونات)

### 1. القواعد (Grammar) — 30%

:::example
**كل أسبوع: درس قواعد واحد كامل**
- اليوم 1: اقرأ الشرح من الكتاب
- اليوم 2: حلّ التمارين البسيطة
- اليوم 3: حلّ التمارين الصعبة
- اليوم 4: اكتب 5 جمل أصلية بالقاعدة
- اليوم 5: راجع وحلّ امتحاناً قصيراً
:::

### 2. المفردات (Vocabulary) — 25%

:::tip
**قاعدة 5×5×5:**
- 5 كلمات جديدة يومياً
- استخدم كل كلمة في 5 جمل
- راجعها بعد 5 أيام
:::

### 3. القراءة (Reading) — 25%

تدرّب يومياً على:
- قطعة فهم قصيرة (10 دقائق)
- مقال إنجليزي بسيط (BBC Learning English)
- قصة قصيرة من مكتبة المدرسة

### 4. الكتابة (Writing) — 20%

كل أسبوع:
- اكتب فقرة قصيرة (Paragraph)
- اكتب موضوع تعبير (Essay)
- صحح بنفسك ثم اطلب مراجعة من مدرّس

## جدول مذاكرة يومي (60 دقيقة)

:::example
**القسم 1: القواعد (15 دقيقة)**
- 5 د: قراءة شرح القاعدة
- 10 د: حل تمارين عليها

**القسم 2: المفردات (15 دقيقة)**
- 5 د: حفظ 5 كلمات جديدة
- 10 د: استخدامها في جمل

**القسم 3: القراءة (15 دقيقة)**
- قطعة فهم + الإجابة على أسئلتها

**القسم 4: المراجعة (15 دقيقة)**
- مراجعة كلمات وقواعد الأمس
:::

## طرق علمية للحفظ والتذكر

### 1. التكرار المتباعد (Spaced Repetition)
راجع الكلمة بعد:
- 1 يوم
- 3 أيام
- أسبوع
- شهر

استخدم تطبيق **Anki** أو **Quizlet**.

### 2. التعلّم الفعّال (Active Learning)
- ❌ قراءة سلبية للكتاب
- ✅ شرح القاعدة لنفسك بصوت عالٍ
- ✅ كتابة الكلمات بيدك (ليس فقط القراءة)
- ✅ تعليم القاعدة لزميلك

### 3. الربط (Association)
كل قاعدة جديدة، اربطها بقاعدة تعرفها:
- "Past Continuous مثل Present Continuous لكن was/were بدلاً من am/is/are"

### 4. تقنية Feynman
1. اختر موضوعاً
2. اشرحه بكلماتك البسيطة (كأنك تشرحه لطفل)
3. اكتشف الفجوات في فهمك
4. عُد للكتاب وأكمل ما نقص

## استراتيجية حل الامتحان

### قبل الامتحان (آخر 3 أيام)

:::tip
- **اليوم -3**: مراجعة القواعد كلها
- **اليوم -2**: مراجعة المفردات + كتابة موضوع
- **اليوم -1**: حل امتحان كامل بمحاكاة الوقت
:::

### يوم الامتحان

:::warning
- نَم جيداً (7-8 ساعات)
- فطور خفيف (لا تأكل بكثرة)
- اشرب ماءً (تجنب الكافيين الكثير)
- وصل قبل 15 دقيقة
:::

### أثناء الامتحان

:::tip
1. **اقرأ الورقة كاملة** قبل البدء (2 دقيقة)
2. **خصص الوقت** لكل قسم (إذا الامتحان 3 ساعات و4 أقسام، 45 دقيقة لكل واحد)
3. **ابدأ بما تعرفه** أولاً
4. **لا تترك سؤالاً فارغاً** (حتى لو خمّنت)
5. **خصص 10 دقائق للمراجعة** قبل التسليم
:::

## ترتيب حل أقسام الامتحان

:::example
1. **القواعد (Grammar)** — أسرع جزء، يبني الثقة
2. **المفردات (Vocabulary)** — أيضاً سريع
3. **الكتابة (Writing)** — يحتاج تركيزاً كاملاً، حلّه قبل الإرهاق
4. **القراءة (Reading)** — أخيراً (يستهلك وقتاً ويصرف الانتباه)
:::

## كيف تتعامل مع كل نوع من الأسئلة

### Multiple Choice (اختيار من متعدد)
- اقرأ السؤال كاملاً قبل النظر للخيارات
- استبعد الإجابات الواضحة الخاطئة
- إذا كنت غير متأكد، اختر أكثر إجابة منطقية

### Fill in the Blanks (إكمال الفراغ)
- ابحث عن *الكلمة الدالة* قبل وبعد الفراغ
- اقرأ الجملة بصوت داخلي مع كل خيار

### Reading Comprehension (الفهم)
- اقرأ الأسئلة *قبل* القطعة
- ضع خطاً تحت الكلمات المفتاحية في الأسئلة
- ابحث عن الإجابة في القطعة (لا تخمّن)

### Translation (الترجمة)
- ترجم *المعنى* وليس الكلمات
- اقرأ الجملة كاملة قبل الترجمة
- تأكد من الزمن الصحيح

### Writing (الكتابة)
- خصص 5 دقائق لتخطيط الأفكار
- استخدم Linking Words
- راجع 5 دقائق قبل التسليم

## أخطاء يقع فيها الطلاب

:::warning
1. **مذاكرة كل شيء قبل أسبوع** — يسبب نسيان وقلق
2. **التركيز على القواعد فقط** وإهمال الكتابة
3. **حفظ الإجابات النموذجية** (يكشفها المصحح)
4. **عدم حل امتحانات سابقة**
5. **السهر ليلة الامتحان** (يقلل التركيز 40%!)
6. **عدم مراجعة الورقة** قبل التسليم
:::

## نصائح للطلاب الضعاف

:::tip
إذا كنت تجد الإنجليزية صعبة:
1. **عُد للأساسيات** — لا تبني على فهم ضعيف
2. **استعن بمدرس خصوصي** ولو لشهرين
3. **استخدم فيديوهات يوتيوب** لشرح القواعد بالعربي
4. **شارك في مجموعة دراسة** مع زملاء أفضل منك
5. **لا تتأخر في طلب المساعدة** من المدرس في المدرسة
:::

## نصائح للطلاب المتفوقين

:::tip
إذا كنت تستهدف الدرجة الكاملة:
1. **حلّ كل امتحانات السنوات السابقة** (10 سنوات على الأقل)
2. **اقرأ روايات إنجليزية** خفيفة (تطور لغتك تلقائياً)
3. **شاهد الأفلام بترجمة إنجليزية**
4. **شارك في نوادي اللغة** بالمدرسة
5. **كن "مدرّس الزملاء"** — التعليم يثبّت معرفتك
:::

## مصادر مجانية ممتازة

- **British Council** (موقع وتطبيق)
- **BBC Learning English** (يوتيوب وموقع)
- **Khan Academy** (شرح قواعد)
- **Duolingo** (يومياً 15 دقيقة)
- **Cambridge Dictionary** (قاموس + أمثلة)

## الخلاصة

التفوق في الإنجليزية = خطة + التزام + ممارسة فعّالة + ثقة. ابدأ من اليوم، 60 دقيقة يومياً، وخلال 30 يوماً ستلاحظ فرقاً كبيراً. تذكر: الذي يستمر يفوز، لا الذي يبدأ قوياً ثم يتوقف.
`,
  },
  {
    title_ar: 'كيف تتفوق في مادة الإنجليزية بالمدرسة - 10 أسرار',
    title_en: 'How to Excel in English at School - 10 Secrets',
    slug: 'excel-english-school-subject',
    excerpt_ar: 'اكتشف 10 أسرار يستخدمها الطلاب الأوائل للتفوق في مادة اللغة الإنجليزية بالمدرسة، من المذاكرة الذكية إلى التميز في الامتحانات.',
    excerpt_en: 'Discover 10 secrets top students use to excel in English at school.',
    category_slug: 'tips',
    level: 'all',
    tags: ['grammar-basics','vocabulary-building'],
    reading_time_minutes: 7,
    is_featured: false,
    seo_title: 'كيف أتفوق في مادة الإنجليزية - 10 أسرار من الأوائل',
    seo_description: 'اكتشف 10 طرق سرية للتفوق في الإنجليزية بالمدرسة: من المذاكرة الذكية، إلى المشاركة، إلى التحضير الذكي للامتحانات.',
    seo_keywords: ['التفوق في الإنجليزية','كيف أتفوق في الإنجليزي','أسرار الأوائل','الإنجليزي للمدرسة'],
    published_at: D('05-11'),
    content_ar: `# كيف تتفوق في مادة الإنجليزية بالمدرسة - 10 أسرار

كل صف فيه طالب أو طالبتان يحصلون على الدرجة النهائية في الإنجليزية كل عام. ليس لأنهم أذكى، بل لأنهم يتبعون **عادات سرية** سيكشفها هذا الدليل.

:::tip
السر الأكبر: الإنجليزية ليست مادة تُحفظ، بل مهارة تُكتسب. الفرق بينهما هائل.
:::

## السر 1: لا تنتظر اقتراب الامتحان

الطلاب الأوائل يبدؤون من اليوم الأول للسنة الدراسية:
- **يومياً**: 30-45 دقيقة إنجليزية
- **أسبوعياً**: مراجعة الدرس كاملاً
- **شهرياً**: حل امتحان قصير

:::warning
الذي يبدأ قبل الامتحان بأسبوعين، يحاول حشو 6 شهور دراسة في 14 يوماً. مستحيل.
:::

## السر 2: شارك في الفصل بكل قوة

:::rule
الكلمة التي تستخدمها بفمك تترسخ 10 أضعاف الكلمة التي تقرأها بعينك.
:::

في كل حصة:
- ✅ ارفع يدك للإجابة (حتى لو لست متأكداً)
- ✅ اطرح أسئلة عن أي شيء غامض
- ✅ تطوّع لقراءة بصوت عالٍ
- ✅ شارك في الحوارات الجماعية

:::tip
المعلم يلاحظ الطالب المشارك ويعطيه فرصاً أكثر للتعلم.
:::

## السر 3: حضّر الدرس قبل الحصة

قبل كل حصة بـ 10 دقائق:
1. اقرأ عنوان الدرس
2. اقرأ الكلمات الجديدة وحاول تخمين معانيها
3. اكتب 3 أسئلة تريد الإجابة عنها

النتيجة: ستفهم الحصة بنسبة 80% من البداية، ولن تشعر بالملل.

## السر 4: اكتب ملخصاتك بنفسك

:::warning
الملخصات الجاهزة *ضارة*. ملخصك أنت = فهمك أنت.
:::

بعد كل درس:
- لخّص القاعدة في 3 أسطر بكلماتك
- ارسم خريطة ذهنية (Mind Map) للموضوع
- اكتب 5 أمثلة من تأليفك (وليس من الكتاب)

## السر 5: استخدم تطبيقاً يومياً

:::table
| التطبيق | الفائدة |
| --- | --- |
| Duolingo | 15 دقيقة يومياً للقواعد والمفردات |
| Anki | حفظ الكلمات بنظام التكرار المتباعد |
| BBC Learning English | فيديوهات قصيرة احترافية |
| Cambridge Dictionary | قاموس بالأمثلة والنطق |
| Quizlet | بطاقات ذكية للحفظ |
:::

## السر 6: اقرأ خارج المنهج

الطلاب الأوائل يقرؤون **30 دقيقة يومياً** خارج المقرر:
- روايات إنجليزية مبسطة (Penguin Readers)
- مجلات للأطفال (National Geographic Kids)
- مدونات إنجليزية بمستواك
- مقالات BBC Learning English

:::tip
ستلاحظ كلمات منهجك في الكتب والمقالات بشكل طبيعي → ترسخ تلقائياً.
:::

## السر 7: استمع كل يوم

أُذنك تحتاج تدريباً يومياً:
- بودكاست في الصباح (ESL Podcast, BBC 6 Minute English)
- أغاني إنجليزية (مع كلمات مكتوبة)
- يوتيوب (اقرأ ترجمة إنجليزية)
- مسلسلات بترجمة إنجليزية

## السر 8: اكتشف نقاط ضعفك بدقة

:::tip
بعد كل امتحان قصير:
1. اكتب الأسئلة التي أخطأت فيها
2. صنّفها: قواعد؟ مفردات؟ فهم؟ كتابة؟
3. ركّز على فئة الأخطاء الأكبر
:::

أمثلة على نقاط ضعف شائعة:
- ❌ خلط بين Past Simple و Present Perfect
- ❌ ضعف في Reading
- ❌ نسيان "s" في المضارع البسيط
- ❌ ضعف في Word Forms

## السر 9: حل امتحانات سنوات سابقة

الكنز الذي يهمله 90% من الطلاب:
- **الأشهر 6 الأخيرة**: حل امتحان واحد على الأقل أسبوعياً
- **الشهر الأخير**: امتحان كل 3 أيام
- **الأسبوع الأخير**: 2-3 امتحانات كاملة بتوقيت

:::tip
ستفاجأ كم يكرر الامتحان نفس أنواع الأسئلة سنوياً.
:::

## السر 10: علّم زميلك

:::rule
أقوى طريقة لإتقان شيء = شرحه لشخص آخر.
:::

في كل أسبوع:
- شارح لزميل ضعيف قاعدة جديدة
- نظّموا مجموعة دراسة (3-4 أشخاص)
- اطرحوا أسئلة على بعضكم
- صحّحوا أخطاء بعض

:::warning
عندما تشرح، تكتشف فجوات في فهمك أنت لم تكن تعلم بها.
:::

## جدول الطالب المتفوق (60 دقيقة يومياً)

:::example
**الصباح (15 دقيقة)**:
- Duolingo + 5 كلمات جديدة

**بعد المدرسة (30 دقيقة)**:
- مراجعة درس اليوم
- حل تمارين عليه
- كتابة 3 جمل أصلية

**قبل النوم (15 دقيقة)**:
- قراءة 3 صفحات من رواية مبسطة
- استماع لبودكاست قصير
:::

## شهادات نجاح

:::example
**سارة، خريجة ثانوية، حصلت على 100/100:**
"البداية المبكرة هي السر. كنت أذاكر 30 دقيقة يومياً من سبتمبر، فلما جاء الامتحان كنت مرتاحة تماماً."

**أحمد، طالب جامعي، اجتاز IELTS بـ 8.0:**
"لم أحفظ كلمات بشكل عشوائي. كنت أقرأ روايات إنجليزية مبسطة، فكانت الكلمات تأتي لوحدها."
:::

## أخطاء قاتلة يجب تجنبها

:::warning
1. **انتظار الدراسة لآخر شهر**
2. **الاعتماد على الترجمة العربية فقط**
3. **حفظ بدون فهم**
4. **عدم المشاركة في الفصل**
5. **تجاهل القواعد لأنها "صعبة"**
6. **عدم سؤال المدرس عند الغموض**
:::

## نصيحة الختام

:::tip
الإنجليزية ليست عقبة، بل **بوابة**. كل دقيقة تستثمرها فيها تفتح لك مستقبلاً أوسع: جامعة أفضل، عمل أفضل، حياة أوسع.

ابدأ من اليوم، التزم بـ 60 دقيقة يومياً، وستتحول من طالب عادي إلى طالب متفوق في 3 شهور.
:::

## الخلاصة

التفوق في الإنجليزية ليس موهبة، بل عادات. اتبع هذه الـ 10 أسرار، التزم لمدة 90 يوماً، وستجد نفسك بين الأوائل في فصلك.
`,
  },
  {
    title_ar: 'حل أسئلة الفهم القرائي (Reading Comprehension) - دليل الطالب',
    title_en: 'How to Solve Reading Comprehension Questions - Student Guide',
    slug: 'reading-comprehension-tips-students',
    excerpt_ar: 'دليل شامل لحل أسئلة الفهم القرائي بالإنجليزية للطلاب: استراتيجيات قراءة سريعة، أنواع الأسئلة، وأخطاء يجب تجنبها.',
    excerpt_en: 'Comprehensive guide to solving English reading comprehension questions for students.',
    category_slug: 'tips',
    level: 'intermediate',
    tags: ['reading-skills'],
    reading_time_minutes: 8,
    is_featured: false,
    seo_title: 'حل أسئلة الفهم القرائي بالإنجليزية - استراتيجيات للطلاب',
    seo_description: 'دليل عملي لحل أسئلة الفهم القرائي Reading Comprehension في امتحانات المدرسة والجامعة، مع استراتيجيات وأمثلة.',
    seo_keywords: ['الفهم القرائي بالإنجليزية','reading comprehension','حل قطعة فهم إنجليزي','استراتيجيات القراءة'],
    published_at: D('05-12'),
    content_ar: `# حل أسئلة الفهم القرائي بالإنجليزية - دليل الطالب

قسم Reading Comprehension يفقد فيه كثير من الطلاب درجات ثمينة، ليس لضعف لغتهم، بل لعدم اتباع *استراتيجية* صحيحة.

:::tip
السر ليس قراءة القطعة 3 مرات، بل **قراءة الأسئلة قبل القطعة**.
:::

## استراتيجية الحل المثالية (10 دقائق للقطعة)

### الخطوة 1: اقرأ الأسئلة أولاً (1 دقيقة)
- ضع علامة بجانب كل سؤال
- ضع خطاً تحت الكلمات المفتاحية فيه

### الخطوة 2: اقرأ القطعة بسرعة (3 دقائق)
- لا تتوقف عند الكلمات الصعبة
- ركّز على *الفكرة العامة* لكل فقرة
- ضع رقم بجانب كل فقرة

### الخطوة 3: ارجع للأسئلة (5 دقائق)
- ابحث عن إجابة كل سؤال في القطعة
- ضع خطاً تحت الجملة التي تحتوي الإجابة

### الخطوة 4: راجع (1 دقيقة)
- تأكد من إجابة كل الأسئلة
- إذا تركت سؤالاً، خمّن أفضل إجابة

## أنواع أسئلة Reading Comprehension

### 1. الأسئلة المباشرة (Factual Questions)

:::example
"According to the passage, when did the event happen?"
:::

**كيف تحلها:**
- الإجابة موجودة *حرفياً* في القطعة
- ابحث عن الكلمات المفتاحية من السؤال
- اقرأ الجملة المحيطة جيداً

### 2. أسئلة الاستنتاج (Inference Questions)

:::example
"What can be inferred from the passage?"
"The author probably believes that…"
:::

**كيف تحلها:**
- الإجابة *ليست حرفية* لكن مدعومة بالنص
- استبعد الإجابات المتطرفة (always, never)
- اختر الإجابة الأقرب لروح النص

### 3. أسئلة المفردات (Vocabulary in Context)

:::example
"The word 'enormous' in line 5 is closest in meaning to:"
:::

**كيف تحلها:**
- اقرأ الجملة قبل وبعد الكلمة
- خمّن المعنى من السياق *قبل* النظر للخيارات
- اختر الكلمة الأقرب لتخمينك

### 4. أسئلة الفكرة الرئيسية (Main Idea)

:::example
"What is the main idea of the passage?"
"The best title for this passage would be:"
:::

**كيف تحلها:**
- ابحث عن الفكرة المتكررة في القطعة
- ركّز على الجملة الأولى والأخيرة من كل فقرة
- استبعد الإجابات الجزئية (تذكر تفصيلاً واحداً فقط)

### 5. أسئلة الترتيب (Sequencing)

:::example
"Which event happened first?"
"Put the following events in order…"
:::

**كيف تحلها:**
- ابحث عن كلمات الزمن: first, then, after, finally
- لاحظ التواريخ في النص

### 6. أسئلة المؤلف ونيّته (Author's Purpose / Tone)

:::example
"What is the tone of the passage?"
"Why did the author write this article?"
:::

**كيف تحلها:**
- لاحظ نوع المعلومات: علمية → informative
- لاحظ الكلمات الإيجابية/السلبية
- اسأل نفسك: هل الكاتب موافق أم رافض؟

## كلمات تكشف لك نية المؤلف

:::table
| للموافقة | للمعارضة | للحياد |
| --- | --- | --- |
| support, advocate, praise | criticize, oppose, reject | observe, note, describe |
| beneficial, useful, vital | harmful, damaging, problematic | report, present, examine |
:::

## مفردات شائعة في امتحانات الفهم

:::table
| Word | Meaning |
| --- | --- |
| According to | حسب / وفقاً لـ |
| Refer to | يشير إلى |
| Imply | يُفهم ضمنياً |
| Suggest | يدل على |
| State | يذكر / يقول |
| Mention | يذكر |
| Conclude | يستنتج |
| Compare | يقارن |
| Contrast | يقارن بالاختلاف |
| Emphasize | يؤكد |
| Argue | يجادل |
| Describe | يصف |
| Examine | يفحص |
:::

## أخطاء شائعة في الحل

:::warning
1. **قراءة القطعة قبل الأسئلة** — يضيع وقتك
2. **التوقف عند كل كلمة صعبة** — تخسر التركيز
3. **اختيار الإجابة "الأكثر صحة"** بدون رجوع للنص
4. **الاعتماد على الذاكرة** — ارجع للنص دائماً
5. **اختيار الإجابة الأطول** — ليست بالضرورة الصحيحة
6. **تخمين الإجابة من الثقافة العامة** — اعتمد على النص فقط
:::

## نصائح متقدمة

### للقطع الطويلة:
- اكتب اختصاراً (1-2 كلمة) بجانب كل فقرة لتلخيصها
- ضع علامة (*) عند المعلومات المهمة
- استخدم أصبعك للقراءة (يمنع تشتت العين)

### عند الحيرة بين خيارين:
- ارجع للنص واقرأ الجملة كاملة
- ابحث عن دليل قاطع لإجابة على الأخرى
- إذا لم تجد، اختر الإجابة الأكثر "محايدة" وأقل "تطرفاً"

### إدارة الوقت:
- إذا قطعة 10 دقائق وتأخذ منك 15، انتقل
- ارجع لها في النهاية إذا توفر وقت

## تمرين: قطعة قصيرة

:::example
**Passage:**
"Reading is one of the most beneficial habits a student can develop. Studies show that students who read for at least 30 minutes daily perform 25% better in writing exams. Furthermore, regular reading improves vocabulary, critical thinking, and even empathy. Despite these benefits, modern students spend less than 10 minutes a day reading books, mostly because of social media distractions."

**Questions:**
1. According to the passage, what is the main benefit of reading mentioned first?
2. What can be inferred about modern students?
3. The word "Despite" in line 4 is closest in meaning to:
   a) Because of
   b) In spite of
   c) Thanks to
   d) Due to

**Answers:**
1. Better performance in writing exams (25% improvement)
2. They are distracted by social media and don't read enough
3. b) In spite of
:::

## كيف تطوّر مهارتك يومياً

:::tip
**كل يوم: 15 دقيقة**
- اقرأ مقالاً قصيراً من BBC Learning English
- لخّصه في 3 جمل
- اكتب 5 أسئلة عنه (عن نفسك)
- أجب عنها بدون النظر للمقال

في 30 يوماً ستلاحظ تحسناً جذرياً في سرعة القراءة والفهم.
:::

## الخلاصة

الفهم القرائي ليس عن "ذكاء"، بل عن **استراتيجية واضحة + ممارسة يومية**. اتبع الخطوات الـ 4، تدرّب على قطعة يومياً، وستجد نفسك تحل القطع بسرعة وثقة.
`,
  },
  {
    title_ar: 'الإنجليزية الأكاديمية للجامعة - دليل الطالب الجامعي',
    title_en: 'Academic English for University - University Student Guide',
    slug: 'academic-english-university-guide',
    excerpt_ar: 'دليل شامل للإنجليزية الأكاديمية لطلاب الجامعات: المفردات الرسمية، أسلوب الكتابة، فهم المحاضرات، والتفاعل في الفصل الجامعي.',
    excerpt_en: 'Comprehensive guide to Academic English for university students.',
    category_slug: 'tips',
    level: 'advanced',
    tags: ['study-abroad','professional-writing'],
    reading_time_minutes: 9,
    is_featured: true,
    seo_title: 'الإنجليزية الأكاديمية للجامعة - دليل الطالب الشامل',
    seo_description: 'دليل عملي للإنجليزية الأكاديمية لطلاب الجامعات: مفردات رسمية، كتابة بحوث، فهم محاضرات، وعرض تقديمي.',
    seo_keywords: ['الإنجليزية الأكاديمية','academic english','إنجليزي للجامعة','إنجليزي للطلاب الجامعيين','english for university'],
    published_at: D('05-13'),
    content_ar: `# الإنجليزية الأكاديمية للجامعة - دليل الطالب الجامعي

الإنجليزية الأكاديمية تختلف عن الإنجليزية اليومية. هي *أكثر رسمية، أكثر دقة، وأكثر تنظيماً*. هذا الدليل يساعدك على إتقانها.

:::tip
الفرق بين طالب جامعي عادي وطالب متفوق غالباً ليس في فهم المادة، بل في *قدرته على التعبير الأكاديمي بثقة*.
:::

## ما هي الإنجليزية الأكاديمية؟

:::rule
إنجليزية أكاديمية = إنجليزية رسمية + مفردات متخصصة + تنظيم دقيق + أدلة وأمثلة + استشهادات.
:::

استخداماتها:
- كتابة بحوث (Research Papers)
- كتابة مقالات (Essays / Articles)
- العروض التقديمية (Presentations)
- المناقشات الصفية (Seminars)
- التقارير المخبرية (Lab Reports)
- الرسائل العلمية (Theses / Dissertations)

## الفرق بين الإنجليزية اليومية والأكاديمية

:::table
| اليومية | الأكاديمية |
| --- | --- |
| I think | It can be argued that |
| A lot of | A significant number of |
| Big problem | Major issue |
| Show | Demonstrate / Indicate |
| Find out | Determine / Discover |
| Help | Facilitate / Assist |
| Use | Utilize / Employ |
| Get | Obtain / Acquire |
| Look at | Examine / Investigate |
| Talk about | Discuss / Address |
| Begin | Commence / Initiate |
| End | Conclude / Terminate |
:::

## مفردات أكاديمية أساسية

### للتقديم والمقدمات
- **The aim of this paper is to…**
- **This study seeks to investigate…**
- **The present research explores…**
- **It is widely acknowledged that…**

### للحجج والمقارنات
- **In contrast to…**
- **In line with…**
- **Conversely…**
- **Notwithstanding…**
- **In light of recent findings…**

### للأمثلة والأدلة
- **As evidenced by…**
- **A case in point is…**
- **This is exemplified by…**
- **According to (Smith, 2020)…**

### للنتائج والاستنتاجات
- **The findings suggest that…**
- **It can be concluded that…**
- **The data indicate that…**
- **These results imply…**

### للتحفظات
- **It should be noted that…**
- **However, it must be acknowledged…**
- **One limitation of this study is…**
- **Further research is needed to…**

## كتابة البحث الأكاديمي

### بنية البحث القياسية (IMRAD):

:::rule
- **I**ntroduction (المقدمة)
- **M**ethods (المنهجية)
- **R**esults (النتائج)
- **A**nd
- **D**iscussion (المناقشة)
:::

### Introduction
- معلومات خلفية
- مراجعة الأدبيات (Literature Review)
- فجوة البحث (Research Gap)
- أسئلة/فرضيات البحث

### Methods
- عينة الدراسة (Sample)
- أدوات البحث (Instruments)
- إجراءات (Procedures)
- التحليل (Analysis)

### Results
- عرض البيانات بدون تفسير
- جداول، رسومات، إحصاءات

### Discussion
- تفسير النتائج
- مقارنة بدراسات سابقة
- التداعيات (Implications)
- الحدود والتوصيات

## فهم المحاضرات الجامعية

### قبل المحاضرة:
- اقرأ العناوين والملخصات
- ابحث عن كلمات صعبة
- جهّز أسئلة

### أثناء المحاضرة:
- خذ ملاحظات بطريقة Cornell:
  - عمود يسار: مفاهيم رئيسية
  - عمود يمين: تفاصيل
  - أسفل: ملخص

### بعد المحاضرة:
- راجع الملاحظات في نفس اليوم
- أعد كتابتها بكلماتك
- ابحث عما لم تفهمه

## كلمات إشارة في المحاضرات

:::table
| الإشارة | المعنى |
| --- | --- |
| First and foremost… | الأهم |
| Moving on to… | الانتقال إلى |
| To summarize… | للتلخيص |
| In other words… | بمعنى آخر |
| For instance… | مثلاً |
| As I mentioned earlier… | كما ذكرت سابقاً |
| The key point here is… | النقطة الأساسية |
| Pay attention to… | انتبهوا إلى |
| This will be on the exam | هذا سيكون في الامتحان! |
:::

## المشاركة في المناقشات الصفية

### للموافقة بأدب
- "I agree with what you said about…"
- "You make a valid point that…"
- "Building on what X said…"

### للمعارضة بأدب
- "I see your point, but…"
- "I'd like to offer a different perspective…"
- "While I understand your view, I think…"

### لطرح سؤال
- "Could you elaborate on…?"
- "What did you mean by…?"
- "How does this relate to…?"

### لتقديم رأي
- "From my perspective…"
- "I would argue that…"
- "In my view…"

## كتابة Email لأستاذ جامعي

:::example
**Subject**: Question about Assignment 3 — ENGL 101

Dear Professor Smith,

I hope this email finds you well. My name is [Your Name], and I am a student in your ENGL 101 class on Mondays and Wednesdays.

I am writing to ask for clarification on Assignment 3. Specifically, I am unsure whether [your specific question].

I would greatly appreciate any guidance you could provide.

Thank you for your time.

Best regards,
[Your Name]
[Student ID]
:::

:::warning
- لا تستخدم "Hi" أو "Hey"
- لا تكتب بالإيموجي
- لا تختصر الكلمات (don't بدلاً من do not)
- اذكر اسمك ورقمك في النهاية
:::

## كتابة الاستشهادات (Citations)

### APA Style (الأكثر شيوعاً)
:::example
**في النص**: (Smith, 2020) أو Smith (2020) found that…

**في القائمة**:
Smith, J. (2020). *The Title of the Book*. Publisher Name.
:::

### MLA Style
:::example
**في النص**: (Smith 45)

**في القائمة**:
Smith, John. *The Title of the Book*. Publisher, 2020.
:::

## كيف تحضّر للامتحانات الجامعية

:::tip
1. **ابدأ قبل أسبوعين** على الأقل
2. **لخّص كل محاضرة** في صفحة واحدة
3. **اعمل خرائط ذهنية** للمواضيع الكبيرة
4. **حلّ امتحانات سابقة** (إذا متاحة)
5. **ادرس مع زملاء** — اشرحوا لبعض
:::

## مواقع وأدوات للطالب الجامعي

:::table
| الأداة | الفائدة |
| --- | --- |
| Grammarly | تصحيح الأخطاء |
| Google Scholar | بحث أكاديمي |
| Mendeley / Zotero | إدارة المراجع |
| Purdue OWL | دليل الكتابة الأكاديمية |
| Khan Academy | شرح مفاهيم |
| Coursera / edX | محاضرات إضافية |
| Anki | حفظ مصطلحات |
:::

## أخطاء يقع فيها الطلاب الجدد

:::warning
1. **استخدام إنجليزية محادثة** في الكتابة الأكاديمية
2. **كتابة فقرات بدون استشهادات** → سرقة أدبية!
3. **عدم سؤال الأستاذ** عند الغموض
4. **الترجمة الحرفية** من العربية
5. **التأخر في تسليم البحوث**
6. **عدم استخدام Spell Checker**
7. **النسخ من الإنترنت بدون تعديل** → فصل من الجامعة!
:::

## نصائح للطلاب الذين يدرسون بالخارج

:::tip
1. **سجّل في خدمات Writing Center** بجامعتك
2. **انضم لمجموعات دراسة دولية**
3. **شارك في الأنشطة الجامعية**
4. **اطلب ملاحظات الأستاذ** بعد كل بحث
5. **استمع لمحاضرات Coursera** بنفس اللغة
:::

## الخلاصة

الإنجليزية الأكاديمية ليست أصعب، بل *أكثر تنظيماً*. تعلّم المفردات الرسمية، احفظ القوالب، تدرّب على الكتابة، وستلاحظ تحسناً ملحوظاً في درجاتك في كل المواد.
`,
  },
  {
    title_ar: 'كيف تكتب Research Paper / بحث جامعي بالإنجليزية',
    title_en: 'How to Write a Research Paper in English',
    slug: 'research-paper-writing-english',
    excerpt_ar: 'دليل خطوة بخطوة لكتابة بحث جامعي احترافي بالإنجليزية، من اختيار الموضوع إلى التنسيق النهائي وتجنب السرقة الأدبية.',
    excerpt_en: 'Step-by-step guide to writing a professional academic research paper in English.',
    category_slug: 'writing',
    level: 'advanced',
    tags: ['professional-writing','study-abroad'],
    reading_time_minutes: 10,
    is_featured: false,
    seo_title: 'كتابة Research Paper بالإنجليزية - دليل الطالب الجامعي',
    seo_description: 'دليل شامل لكتابة بحث جامعي بالإنجليزية: اختيار الموضوع، البحث، الكتابة، التنسيق، التوثيق، وتجنب السرقة الأدبية.',
    seo_keywords: ['كتابة research paper','بحث جامعي بالإنجليزية','كتابة بحث أكاديمي','academic paper writing','بحث تخرج بالإنجليزية'],
    published_at: D('05-14'),
    content_ar: `# كيف تكتب Research Paper بالإنجليزية

البحث الجامعي يُرعب كثيراً من الطلاب لأنه يبدو "ضخماً". الحقيقة: البحث = خطوات صغيرة منظمة، لا أكثر.

:::tip
بحث جامعي ممتاز = موضوع جيد + خطة واضحة + بحث منظم + كتابة دقيقة + توثيق صحيح.
:::

## المراحل الـ 7 لكتابة بحث

### المرحلة 1: اختيار الموضوع

:::rule
**الموضوع الجيد**:
- محدد (ليس "Education" بل "The Effect of Online Learning on University Students' Performance")
- مهم وله أسئلة بحثية واضحة
- متوفر له مراجع
- تحبه (ستقضي معه أسابيع!)
:::

أمثلة:
- ❌ "Climate Change" (واسع جداً)
- ✅ "The Impact of Carbon Taxes on Industrial Emissions in Europe (2015-2025)"

### المرحلة 2: البحث في الأدبيات

:::tip
**أين تبحث:**
- Google Scholar (الأهم)
- المكتبة الجامعية
- ResearchGate
- JSTOR
- ScienceDirect
- مراجع المراجع (سلسلة الأبحاث)
:::

**لكل مرجع، احفظ:**
- اسم المؤلف
- السنة
- العنوان
- الناشر / المجلة
- الصفحات

استخدم **Mendeley** أو **Zotero** لإدارة المراجع.

### المرحلة 3: تكوين سؤال البحث

:::rule
سؤال البحث يجب أن يكون:
- **محدداً** (specific)
- **قابلاً للإجابة** (answerable)
- **مهماً** (significant)
:::

:::example
- ❌ "Is technology good?" (واسع، ذاتي)
- ✅ "How does the use of smartphone applications affect academic performance among first-year university students?"
:::

### المرحلة 4: كتابة الهيكل (Outline)

البنية الكلاسيكية:

\`\`\`
1. Title Page
2. Abstract (250 كلمة)
3. Introduction
   3.1. Background
   3.2. Problem Statement
   3.3. Research Questions
   3.4. Significance of the Study
4. Literature Review
5. Methodology
   5.1. Research Design
   5.2. Sample
   5.3. Data Collection
   5.4. Analysis
6. Results / Findings
7. Discussion
8. Conclusion
9. References
10. Appendices
\`\`\`

### المرحلة 5: الكتابة

#### Abstract (الملخص)

:::example
"This study investigates [topic]. Using [method], data was collected from [sample]. Findings indicate that [main result]. These results suggest [implication]. The study contributes to [field] by [contribution]."
:::

ابقَ بين 200-300 كلمة. اكتب الـ Abstract *آخراً* بعد إنهاء البحث.

#### Introduction

3-4 فقرات:
1. خلفية عامة عن الموضوع
2. المشكلة وسبب أهميتها
3. أسئلة البحث
4. ما سيقدمه البحث

#### Literature Review

ليس مجرد سرد للمراجع، بل **تحليل**:
- ما الذي تم اكتشافه؟
- أين الفجوات؟
- كيف يتصل بحثك؟

:::example
"Smith (2020) found that X, while Jones (2021) argued that Y. However, both studies overlooked Z, which the present research aims to address."
:::

#### Methodology

اشرح **بدقة** بحيث يستطيع باحث آخر تكرار البحث:
- نوع البحث (Quantitative / Qualitative / Mixed)
- العينة (Sample size, characteristics)
- الأدوات (Surveys, interviews, observations)
- التحليل (Statistical methods, coding)

#### Results

**اعرض البيانات فقط** بدون تفسير:
- جداول، رسوم بيانية، إحصاءات
- "Table 1 shows…", "Figure 2 illustrates…"

#### Discussion

**هنا تفسّر** النتائج:
- ماذا تعني؟
- كيف ترتبط بالأدبيات السابقة؟
- ما تداعياتها؟

#### Conclusion

3 فقرات:
1. تلخيص الإجابات على أسئلة البحث
2. التداعيات والتوصيات
3. حدود البحث ومقترحات لأبحاث مستقبلية

### المرحلة 6: التوثيق (Citations)

:::warning
**السرقة الأدبية (Plagiarism) = الفصل من الجامعة**

كل فكرة ليست لك يجب توثيقها.
:::

#### APA Style (الأكثر شيوعاً)

**في النص:**
- (Smith, 2020) للإشارة العامة
- (Smith, 2020, p. 45) للاقتباس المباشر

**في القائمة:**
Smith, J. (2020). *Title of the book*. Publisher.

#### الاقتباس المباشر vs إعادة الصياغة

:::example
**النص الأصلي**: "Online learning has transformed higher education in unprecedented ways."

**اقتباس مباشر**: According to Smith (2020), "Online learning has transformed higher education in unprecedented ways" (p. 12).

**إعادة صياغة**: Smith (2020) argues that the impact of online learning on higher education has been unparalleled.
:::

### المرحلة 7: المراجعة والتدقيق

:::tip
**مراجعة على 3 مستويات:**

1. **المحتوى** (Content):
   - هل أجبت على سؤال البحث؟
   - هل الحجج مدعومة بأدلة؟
   - هل المنطق متسلسل؟

2. **اللغة** (Language):
   - أسلوب أكاديمي رسمي
   - لا أخطاء نحوية
   - مفردات دقيقة

3. **التنسيق** (Format):
   - الخط (Times New Roman 12)
   - تباعد الأسطر (Double-spaced)
   - الهوامش (1 inch)
   - ترقيم الصفحات
:::

## أدوات لا غنى عنها

:::table
| الأداة | الاستخدام |
| --- | --- |
| Google Scholar | البحث الأكاديمي |
| Zotero / Mendeley | إدارة المراجع |
| Grammarly | تصحيح الأخطاء |
| Turnitin / Plagscan | فحص السرقة الأدبية |
| Hemingway Editor | تبسيط الجمل |
| OWL Purdue | دليل APA/MLA |
| Microsoft Word / LaTeX | الكتابة والتنسيق |
:::

## مفردات أكاديمية للبحث

### للمقدمات
- This study seeks to investigate…
- The aim of this paper is to…
- The present research addresses the question…

### للمراجعة
- Previous studies have shown…
- Smith (2020) argues that…
- Research suggests that…
- According to recent findings…

### للنتائج
- The results indicate that…
- The data demonstrate…
- A statistically significant relationship was found between…

### للمناقشة
- These findings are consistent with…
- This finding contradicts the work of…
- One possible explanation is…
- The implications of these findings are…

### للحدود
- A limitation of this study is…
- Further research is needed to…
- Future studies should consider…

## أخطاء قاتلة يجب تجنبها

:::warning
1. **السرقة الأدبية** — حتى لو غير مقصودة!
2. **عدم الاستشهاد** بمصدر كل فكرة
3. **استخدام إنجليزية محادثة** ("I think", "stuff", "things")
4. **Abstract طويل جداً** (>300 كلمة) أو قصير جداً (<150)
5. **Introduction بدون research question واضح**
6. **Methodology غامضة** (لا يستطيع أحد تكرار البحث)
7. **عدم إعادة قراءة البحث 3 مرات** قبل التسليم
8. **التأخر** والاضطرار للكتابة في يوم واحد
:::

## جدول زمني لبحث 6 أسابيع

:::example
**الأسبوع 1**: اختيار الموضوع + قراءة أولية
**الأسبوع 2**: البحث المعمّق + جمع المراجع (15-20 مرجع)
**الأسبوع 3**: كتابة Outline + Introduction + Literature Review
**الأسبوع 4**: كتابة Methodology + Results
**الأسبوع 5**: كتابة Discussion + Conclusion + Abstract
**الأسبوع 6**: المراجعة + فحص السرقة + التنسيق + التسليم
:::

## نصائح من خبراء

:::tip
1. **اكتب يومياً** — حتى لو 200 كلمة فقط
2. **لا تنتظر "الإلهام"** — اجلس واكتب
3. **اطلب رأي زملاء** قبل التسليم
4. **استشر مشرفك** أسبوعياً (لا تختفِ ثم تظهر بآخر النسخة!)
5. **احفظ نسخاً متعددة** (Google Drive + USB)
6. **خذ استراحات** — لا تكتب 5 ساعات متواصلة
:::

## الخلاصة

البحث الجامعي ليس "كابوس"، بل مشروع منظم. اتبع المراحل السبع، التزم بالجدول، وثّق كل شيء، واعتنِ بالتفاصيل. ستفاجأ بقدرتك على إنتاج بحث احترافي.
`,
  },
  {
    title_ar: 'كيف تكتب Thesis / Dissertation بالإنجليزية',
    title_en: 'How to Write a Thesis / Dissertation in English',
    slug: 'thesis-dissertation-writing-english',
    excerpt_ar: 'دليل شامل لكتابة رسالة الماجستير أو الدكتوراه بالإنجليزية: التخطيط، الفصول، المنهجية، والمناقشة بنجاح.',
    excerpt_en: 'Comprehensive guide to writing a Master\'s or PhD thesis/dissertation in English.',
    category_slug: 'writing',
    level: 'advanced',
    tags: ['professional-writing','study-abroad'],
    reading_time_minutes: 11,
    is_featured: false,
    seo_title: 'كتابة Thesis / Dissertation بالإنجليزية - دليل ماجستير ودكتوراه',
    seo_description: 'دليل عملي لكتابة رسالة ماجستير ودكتوراه بالإنجليزية: الفصول، المنهجية، النتائج، المناقشة، والاستعداد للمناقشة (Defense).',
    seo_keywords: ['كتابة thesis بالإنجليزية','رسالة ماجستير بالإنجليزية','dissertation writing','رسالة دكتوراه إنجليزي','بحث تخرج جامعي'],
    published_at: D('05-15'),
    content_ar: `# كيف تكتب Thesis / Dissertation بالإنجليزية

كتابة رسالة الماجستير أو الدكتوراه (Thesis / Dissertation) أحد أكبر التحديات الأكاديمية. هذا الدليل يساعدك على إنجازها بثقة.

:::tip
الفرق بين Thesis و Dissertation: في أمريكا، Thesis للماجستير و Dissertation للدكتوراه. في بريطانيا، العكس.
:::

## الفرق بين Research Paper و Thesis

:::table
| Research Paper | Thesis / Dissertation |
| --- | --- |
| 10-30 صفحة | 80-300 صفحة |
| 4-6 شهور | 1-4 سنوات |
| موضوع محدد | إسهام أصلي للمعرفة |
| مشرف واحد | لجنة كاملة |
| لا توجد مناقشة | مناقشة (Defense) |
:::

## بنية الـ Thesis الكلاسيكية

\`\`\`
1. Title Page
2. Abstract (300-500 words)
3. Acknowledgments
4. Table of Contents
5. List of Tables / Figures / Abbreviations

CHAPTER 1: INTRODUCTION
   1.1 Background
   1.2 Statement of the Problem
   1.3 Purpose of the Study
   1.4 Research Questions / Hypotheses
   1.5 Significance of the Study
   1.6 Limitations
   1.7 Definition of Terms
   1.8 Organization of the Thesis

CHAPTER 2: LITERATURE REVIEW
   2.1 Theoretical Framework
   2.2 Review of Related Literature
   2.3 Research Gaps
   2.4 Summary

CHAPTER 3: METHODOLOGY
   3.1 Research Design
   3.2 Population and Sample
   3.3 Data Collection Instruments
   3.4 Data Collection Procedures
   3.5 Data Analysis
   3.6 Ethical Considerations

CHAPTER 4: RESULTS / FINDINGS
   4.1 Demographic Information
   4.2 Findings by Research Question
   4.3 Summary of Findings

CHAPTER 5: DISCUSSION, CONCLUSIONS, RECOMMENDATIONS
   5.1 Summary of the Study
   5.2 Discussion of Findings
   5.3 Conclusions
   5.4 Implications
   5.5 Recommendations for Practice
   5.6 Recommendations for Future Research

REFERENCES

APPENDICES
\`\`\`

## كل فصل بالتفصيل

### Chapter 1: Introduction (10-15 صفحة)

#### Background
ابدأ من العام إلى الخاص (Funnel approach):
- الموضوع العام
- المشكلة المحددة
- ما يدفعك للبحث

#### Statement of the Problem
:::example
"Despite the widespread adoption of online learning in universities, there is limited research on its long-term impact on student academic performance, particularly in the Middle East context."
:::

#### Research Questions
:::example
"This study seeks to answer the following questions:
1. What is the impact of online learning on students' academic performance in Egyptian universities?
2. How do students perceive the effectiveness of online vs. traditional learning?
3. What factors mediate the relationship between online learning and academic outcomes?"
:::

### Chapter 2: Literature Review (25-40 صفحة)

ليس مجرد ملخصات، بل **تحليل ناقد**:

:::tip
هيكل قوي:
- ابدأ بالنظريات (Theoretical Framework)
- ثم انتقل للدراسات السابقة
- صنّفها بالموضوع أو الزمن
- في النهاية، حدد الفجوات (Research Gaps)
:::

عبارات مفيدة:
- "Several studies have examined…"
- "This finding is consistent with…"
- "However, contradictory results were reported by…"
- "While much has been written about X, less is known about Y…"

### Chapter 3: Methodology (15-25 صفحة)

أكثر فصل **تفصيلي**. اشرح كل قرار:

#### Research Design
- Quantitative / Qualitative / Mixed Methods
- لماذا اخترته؟

#### Sample
- العدد
- الخصائص
- طريقة الاختيار (Random, Convenience, Purposive)

#### Instruments
- إذا استبيان: عدد الأسئلة، التحقق من الصدق والثبات
- إذا مقابلات: شبه مهيكلة؟ معمّقة؟

#### Procedures
- خطوة بخطوة، يستطيع باحث آخر تكرارها

#### Data Analysis
- البرامج المستخدمة (SPSS, NVivo, R)
- الأساليب الإحصائية / التحليلية

#### Ethical Considerations
- موافقة لجنة الأخلاق
- موافقة المشاركين
- السرية

### Chapter 4: Results (20-40 صفحة)

**اعرض البيانات فقط** بدون تفسير:

:::example
"Table 4.1 presents the demographic characteristics of the participants. As shown, 60% of the sample were female (n=120) and 40% were male (n=80)."

"As displayed in Figure 4.2, students who used online learning tools regularly scored significantly higher (M=85, SD=7) than those who didn't (M=72, SD=9), t(198)=10.3, p<.001."
:::

استخدم:
- جداول لـ النتائج العددية
- رسوم بيانية للمقارنات
- اقتباسات للنتائج النوعية

### Chapter 5: Discussion (20-35 صفحة)

**هنا تفسّر** كل شيء:

:::example
"The finding that online learning improved performance contradicts Brown's (2018) study, which reported negative effects. This discrepancy may be attributed to differences in the technology used and student preparedness levels."
:::

عناصر:
- تفسير كل نتيجة رئيسية
- مقارنة بالأدبيات
- تفسير النتائج غير المتوقعة
- التداعيات النظرية والعملية
- الحدود والتوصيات

## مفردات الـ Thesis الأساسية

### للوصف
- demonstrate, indicate, reveal, illustrate, exhibit

### للتحليل
- analyze, examine, investigate, explore, evaluate

### للحجج
- argue, contend, propose, posit, assert

### للنتائج
- significant, notable, considerable, substantial

### للحدود
- limited, constrained, restricted, bounded

## إدارة وقت المشروع (تايم لاين)

### Master's Thesis (1-2 سنوات)

:::example
**الشهر 1-3**: اختيار الموضوع + Proposal
**الشهر 4-6**: Literature Review
**الشهر 7-9**: Methodology + جمع البيانات
**الشهر 10-12**: تحليل البيانات + Results
**الشهر 13-15**: Discussion + Conclusion
**الشهر 16-18**: المراجعة + التسليم + الـ Defense
:::

### PhD Dissertation (3-5 سنوات)

:::example
**السنة 1**: Coursework + اختيار الموضوع
**السنة 2**: Literature Review + Proposal Defense
**السنة 3**: Methodology + جمع البيانات
**السنة 4**: تحليل + كتابة الفصول
**السنة 5**: المراجعة + Defense
:::

## نصائح ذهبية للبحث الكبير

:::tip
1. **اكتب يومياً** — 500-1000 كلمة على الأقل
2. **لا تنتظر "الكمال"** — اكتب ثم حسّن
3. **احفظ نسخاً متعددة** (cloud + USB + email)
4. **استخدم Reference Manager** من اليوم الأول
5. **اقرأ Theses سابقة** بقسمك لتعرف المعيار
6. **اطلب ملاحظات مشرفك** بانتظام (لا تخفي عمله)
7. **خذ إجازات قصيرة** — تجنب الاحتراق
:::

## أخطاء قاتلة يجب تجنبها

:::warning
1. **عدم الالتزام بالجدول** → تأخير سنة!
2. **اختيار موضوع واسع جداً** → عدم القدرة على الإكمال
3. **عدم التواصل المنتظم** مع المشرف
4. **تأجيل الكتابة** لما بعد جمع البيانات (اكتب بالتوازي!)
5. **السرقة الأدبية** غير المقصودة
6. **عدم احترام تنسيق الجامعة** → رفض الرسالة
7. **عدم الاستعداد للـ Defense** كافياً
:::

## التحضير لـ Defense (المناقشة)

:::tip
**قبل أسبوعين:**
- اقرأ كل فصل بصوت عالٍ
- جهّز ملخصاً 15-20 دقيقة
- جهّز إجابات لأسئلة محتملة
- مارس مع زملاء

**يوم الـ Defense:**
- ارتدِ ملابس رسمية
- وصل قبل نصف ساعة
- ابدأ بشكر اللجنة
- استمع جيداً للأسئلة
- لا تخف من قول "I don't know, but I will look into it"
:::

## الخلاصة

كتابة Thesis / Dissertation رحلة طويلة لكنها قابلة للإدارة. خطط جيداً، اكتب يومياً، تواصل مع مشرفك، ولا تستسلم. عند التسليم ستشعر بإنجاز يستحق كل دقيقة استثمرتها.
`,
  },
  {
    title_ar: 'مرجع التوثيق APA و MLA و Chicago للطلاب الجامعيين',
    title_en: 'APA, MLA, and Chicago Citation Guide for University Students',
    slug: 'apa-mla-citation-guide',
    excerpt_ar: 'دليل شامل لأنظمة التوثيق الأكاديمي APA و MLA و Chicago للطلاب الجامعيين، مع أمثلة لكل نوع من المراجع.',
    excerpt_en: 'Comprehensive guide to APA, MLA, and Chicago citation styles for university students.',
    category_slug: 'writing',
    level: 'advanced',
    tags: ['professional-writing','study-abroad'],
    reading_time_minutes: 9,
    is_featured: false,
    seo_title: 'دليل التوثيق APA و MLA و Chicago - مرجع الطالب الجامعي',
    seo_description: 'دليل عملي لأنظمة التوثيق الأكاديمي APA, MLA, Chicago مع أمثلة لكتب، مقالات، مواقع، وتجنب السرقة الأدبية.',
    seo_keywords: ['التوثيق APA','MLA citation','chicago style','citation guide','توثيق المراجع','academic citation'],
    published_at: D('05-16'),
    content_ar: `# مرجع التوثيق APA و MLA و Chicago للطلاب الجامعيين

التوثيق ليس "روتين أكاديمي مزعج"، بل **حماية لك** من تهمة السرقة الأدبية وإثبات لمصداقية بحثك.

:::warning
السرقة الأدبية (Plagiarism) قد تؤدي إلى:
- رسوب في المادة
- شطب الرسالة
- فصل من الجامعة
- إلغاء الشهادة بعد التخرج
:::

## متى تستخدم كل نظام؟

:::table
| النظام | الاستخدام |
| --- | --- |
| **APA** (American Psychological Association) | علم النفس، التربية، العلوم الاجتماعية، الصحة |
| **MLA** (Modern Language Association) | الأدب، اللغات، الفنون، الإنسانيات |
| **Chicago** | التاريخ، بعض العلوم الاجتماعية |
| **Harvard** | شائع في بريطانيا، علوم اجتماعية وإدارة |
| **IEEE** | الهندسة والحاسبات |
| **Vancouver** | الطب والعلوم الصحية |
:::

## نظام APA (الإصدار 7)

### في النص (In-text Citation)

#### للإشارة العامة:
:::example
- Smith (2020) argues that…
- Recent studies (Smith, 2020) have shown…
- (Smith, 2020, p. 45) — للاقتباس المباشر
:::

#### مع مؤلفين متعددين:
:::example
- مؤلفان: Smith and Jones (2020) / (Smith & Jones, 2020)
- 3+: Smith et al. (2020) — منذ الإصدار 7
:::

### في قائمة المراجع

#### كتاب
:::example
Smith, J. A. (2020). *The art of writing*. Oxford University Press.
:::

#### فصل في كتاب
:::example
Brown, K. (2019). Modern teaching methods. In J. Smith (Ed.), *Education today* (pp. 45-67). Routledge.
:::

#### مقال في مجلة علمية
:::example
Jones, M. (2021). Online learning effectiveness. *Journal of Education*, 25(3), 100-120. https://doi.org/10.1234/abcd
:::

#### موقع إلكتروني
:::example
World Health Organization. (2022, June 15). *Mental health statistics*. https://www.who.int/mental-health
:::

#### فيديو يوتيوب
:::example
Khan Academy. (2020, March 5). *Introduction to statistics* [Video]. YouTube. https://youtube.com/watch?v=abc
:::

### تنسيق صفحة References (APA)

:::tip
- العنوان: **References** (في المنتصف، Bold)
- ترتيب أبجدي حسب اسم العائلة
- Hanging indent (السطر الأول لليسار، الباقي مزاح)
- تباعد مزدوج (Double-spaced)
:::

## نظام MLA (الإصدار 9)

### في النص

:::example
- Smith argues that "online learning has revolutionized education" (45).
- Online learning has changed education forever (Smith 45).
:::

**الفرق عن APA**: لا توجد سنة في النص، فقط اسم العائلة + رقم الصفحة.

### في قائمة Works Cited

#### كتاب
:::example
Smith, John. *The Art of Writing*. Oxford UP, 2020.
:::

#### مقال في مجلة
:::example
Jones, Mary. "Online Learning Effectiveness." *Journal of Education*, vol. 25, no. 3, 2021, pp. 100-20.
:::

#### موقع إلكتروني
:::example
"Mental Health Statistics." *World Health Organization*, 15 June 2022, www.who.int/mental-health.
:::

#### فيديو يوتيوب
:::example
"Introduction to Statistics." *YouTube*, uploaded by Khan Academy, 5 Mar. 2020, www.youtube.com/watch?v=abc.
:::

### تنسيق صفحة Works Cited (MLA)

:::tip
- العنوان: **Works Cited** (في المنتصف، بدون Bold)
- ترتيب أبجدي
- Hanging indent
- تباعد مزدوج
:::

## نظام Chicago

نظامان:
1. **Notes-Bibliography** (للإنسانيات) — يستخدم footnotes
2. **Author-Date** (للعلوم) — يشبه APA

### Notes-Bibliography

#### في النص (Footnote):
:::example
1. John Smith, *The Art of Writing* (Oxford: Oxford University Press, 2020), 45.
:::

#### في Bibliography:
:::example
Smith, John. *The Art of Writing*. Oxford: Oxford University Press, 2020.
:::

#### مقال في مجلة (Footnote):
:::example
2. Mary Jones, "Online Learning Effectiveness," *Journal of Education* 25, no. 3 (2021): 100-120.
:::

## مقارنة سريعة بين الأنظمة

:::table
| النوع | APA | MLA | Chicago |
| --- | --- | --- | --- |
| كتاب في النص | (Smith, 2020) | (Smith 45) | Footnote |
| اسم المؤلف | Smith, J. A. | Smith, John | Smith, John |
| السنة | بعد المؤلف (2020) | في النهاية, 2020 | في النهاية, 2020 |
| عنوان كتاب | *Italics* | *Italics* | *Italics* |
| عنوان مقال | بدون علامات | "بين علامات" | "بين علامات" |
| اسم القائمة | References | Works Cited | Bibliography |
:::

## أمثلة شاملة لمختلف المصادر (APA)

### كتاب من مؤلف واحد
Smith, J. (2020). *Title of book*. Publisher.

### كتاب من مؤلفين
Smith, J., & Jones, M. (2020). *Title of book*. Publisher.

### كتاب مع محرر
Smith, J. (Ed.). (2020). *Title of book*. Publisher.

### كتاب مترجم
Author, A. (2020). *Title of book* (T. Translator, Trans.). Publisher. (Original work published 2010)

### مقال بدون مؤلف
Title of article. (2020). *Magazine name*, 25(3), 45-50.

### تقرير حكومي
U.S. Department of Education. (2021). *Annual report*. Government Printing Office.

### رسالة جامعية (PhD/MA)
Brown, K. (2019). *Title of dissertation* [Doctoral dissertation, Harvard University]. ProQuest.

### مؤتمر
Smith, J. (2020, March 15-17). *Title of presentation* [Conference session]. Annual Conference of XYZ, City, Country.

### بريد إلكتروني (في النص فقط)
:::example
"Online learning is effective" (J. Smith, personal communication, March 5, 2020).
:::
*ملاحظة*: لا تُذكر في قائمة References

### وسائل التواصل
Smith, J. [@johnsmith]. (2020, June 15). *Tweet content* [Tweet]. Twitter. https://twitter.com/johnsmith/status/123

## أدوات التوثيق التلقائي

:::tip
لا تكتب التوثيق يدوياً. استخدم:
- **Zotero** (مجاني، الأقوى)
- **Mendeley** (مجاني)
- **EndNote** (مدفوع)
- **Word Citations** (مدمج)
- **Cite This For Me** (موقع)
:::

### كيفية استخدام Zotero
1. حمّل من zotero.org
2. ثبّت إضافة المتصفح
3. عند زيارة مرجع، اضغط أيقونة Zotero
4. سيُحفظ المرجع تلقائياً
5. في Word، اختر "Add Citation"

## الاقتباس المباشر vs إعادة الصياغة

### الاقتباس المباشر (Direct Quote)
:::example
**النص**: According to Smith (2020), "online learning has transformed higher education in unprecedented ways" (p. 45).
:::

استخدم بحذر — أقل من 10% من بحثك.

### إعادة الصياغة (Paraphrase)
:::example
**النص**: Smith (2020) argues that the impact of online learning on universities has been historically significant.
:::

#### قواعد إعادة الصياغة الصحيحة:
- **غيّر** الكلمات (استخدم مرادفات)
- **غيّر** بنية الجملة
- **حافظ** على المعنى الأصلي
- **اذكر** المصدر دائماً

:::warning
**مجرد تغيير كلمة أو كلمتين = سرقة أدبية!**
:::

### الاقتباسات الطويلة (40+ كلمة في APA)

:::example
Smith (2020) provides a comprehensive analysis:

> Online learning has transformed higher education in unprecedented ways. Universities that adopted hybrid models early on saw significant improvements in student engagement, retention rates, and overall academic performance. (p. 45)
:::

(تُكتب بدون علامات اقتباس، مع إزاحة 1.27 سم)

## أخطاء توثيق شائعة

:::warning
1. **عدم ذكر السنة** في APA
2. **استخدام MLA في بحث APA** (والعكس)
3. **عدم اتباع Hanging Indent**
4. **ترتيب المراجع بترتيب الذكر** (الصحيح: أبجدياً)
5. **نسيان نقاط/فواصل** في التنسيق
6. **عدم التحقق من قواعد الجامعة** (قد يكون لهم تعديل خاص)
7. **استخدام Wikipedia كمرجع** (غير مقبول أكاديمياً)
:::

## مصادر للتعلم العميق

- **Purdue OWL**: owl.purdue.edu (الأشمل لكل الأنظمة)
- **APA Style**: apastyle.apa.org
- **MLA Style Center**: style.mla.org
- **Chicago Manual of Style**: chicagomanualofstyle.org

## الخلاصة

التوثيق الصحيح يفصل البحث الجامعي الجاد عن التقرير المدرسي. تعلّم النظام المطلوب في تخصصك، استخدم أداة آلية، وتحقق دائماً من قواعد جامعتك. ساعتان من تعلّم التوثيق توفر عليك سنوات من المتاعب.
`,
  },
  {
    title_ar: 'كيف تلخص محاضرة جامعية بالإنجليزية - فن أخذ الملاحظات',
    title_en: 'How to Summarize a University Lecture in English - The Art of Note-Taking',
    slug: 'lecture-note-taking-english',
    excerpt_ar: 'دليل عملي للطلاب لأخذ ملاحظات احترافية من المحاضرات الجامعية بالإنجليزية، باستخدام طرق Cornell، Mind Mapping، والاختصارات الذكية.',
    excerpt_en: 'Practical guide for students on taking professional lecture notes in English.',
    category_slug: 'tips',
    level: 'intermediate',
    tags: ['study-abroad','reading-skills'],
    reading_time_minutes: 8,
    is_featured: false,
    seo_title: 'كيف تلخص محاضرة جامعية بالإنجليزية - أفضل طرق Note-Taking',
    seo_description: 'دليل شامل لأخذ ملاحظات احترافية من المحاضرات الجامعية بالإنجليزية: طريقة Cornell، Mind Mapping، اختصارات، وتنظيم الملاحظات.',
    seo_keywords: ['تلخيص محاضرة بالإنجليزية','note taking للطلاب','cornell method','mind mapping','أخذ ملاحظات جامعة'],
    published_at: D('05-17'),
    content_ar: `# كيف تلخص محاضرة جامعية بالإنجليزية - فن أخذ الملاحظات

أخذ ملاحظات جيدة في المحاضرات الجامعية بالإنجليزية مهارة تفصل بين الطالب المتفوق والعادي. هذا الدليل يعلّمك أهم الطرق المجربة.

:::tip
80% من الطلاب يأخذون ملاحظات بطريقة *سيئة* (نسخ كل كلمة). الطلاب المتفوقون يأخذون ملاحظات *ذكية* (مفاهيم + روابط).
:::

## لماذا أخذ الملاحظات مهم؟

:::rule
**فوائد علمية:**
- تنشّط التفكير أثناء المحاضرة
- تحسّن الذاكرة بنسبة 40%
- توفّر مرجعاً للمراجعة
- تساعدك على تحديد ما لم تفهمه
:::

## طريقة Cornell (الأشهر)

ابتكرها أستاذ في جامعة Cornell عام 1950 وما زالت الأفضل.

### كيف تنظّم الصفحة:

\`\`\`
+-----------------+--------------------------------+
|                 |                                |
|   CUE COLUMN    |      NOTE-TAKING AREA          |
|   (2.5 inch)    |        (6 inch)                |
|                 |                                |
|   Keywords,     |    Main notes during           |
|   Questions,    |    the lecture                 |
|   Connections   |                                |
|                 |                                |
+-----------------+--------------------------------+
|                                                  |
|              SUMMARY                             |
|         (2-3 sentences)                          |
|                                                  |
+--------------------------------------------------+
\`\`\`

### كيف تستخدمها:

1. **أثناء المحاضرة**: اكتب في عمود الملاحظات (يمين) فقط
2. **بعد المحاضرة (10 دقائق)**: املأ عمود الكلمات المفتاحية (يسار)
3. **في المساء**: اكتب الملخص في الأسفل
4. **للمراجعة**: غطِّ عمود الملاحظات وحاول تذكرها من الكلمات المفتاحية

## طريقة Mind Mapping (الخريطة الذهنية)

مناسبة للمحاضرات الإبداعية والمواضيع المترابطة.

:::example
**الموضوع المركزي** (في الوسط)
- فرع 1
  - تفصيل 1.1
  - تفصيل 1.2
- فرع 2
  - تفصيل 2.1
- فرع 3
  - تفصيل 3.1
  - تفصيل 3.2
:::

استخدم:
- ألواناً مختلفة لكل فرع
- صوراً ورسومات بسيطة
- أسهماً للروابط

## طريقة Outline (التنظيم الهرمي)

مناسبة للمحاضرات المنظمة (تاريخ، أدب، علوم اجتماعية).

:::example
I. Main Topic
   A. Subtopic
      1. Detail
      2. Detail
   B. Subtopic
II. Main Topic
   A. Subtopic
:::

## طريقة Charting (الجدولة)

مناسبة للمقارنات والمعلومات المتشابهة.

:::table
| Theory | Founder | Year | Main Idea |
| --- | --- | --- | --- |
| Behaviorism | Skinner | 1950 | Learning through reinforcement |
| Cognitivism | Piaget | 1960 | Mental processes shape learning |
| Constructivism | Vygotsky | 1970 | Knowledge built socially |
:::

## الاختصارات الذكية لتسريع الكتابة

### رموز عامة:
:::table
| الرمز | المعنى |
| --- | --- |
| → | يؤدي إلى / ينتج |
| ↑ | زيادة / ارتفاع |
| ↓ | نقصان / انخفاض |
| ≈ | تقريباً |
| ∵ | لأن (because) |
| ∴ | لذلك (therefore) |
| ≠ | لا يساوي |
| > / < | أكبر من / أصغر من |
| & | و |
| @ | في / عند |
| # | رقم / عدد |
| % | نسبة مئوية |
:::

### اختصارات للكلمات الشائعة:
:::table
| الاختصار | الكلمة الكاملة |
| --- | --- |
| w/ | with |
| w/o | without |
| b/c | because |
| b/w | between |
| e.g. | for example |
| i.e. | in other words |
| etc. | and so on |
| vs. | versus |
| approx. | approximately |
| info | information |
| def | definition |
| imp | important |
| sim | similar |
| diff | different |
:::

### اختصارات شخصية:
أنشئ اختصاراتك الخاصة لمصطلحات تخصصك:
- إذا تدرس الطب: HTN = Hypertension, DM = Diabetes
- إذا تدرس الأدب: char = character, theme = T

## ما يجب كتابته (وما يجب تجاهله)

### ✅ اكتب:
- **التعريفات الجديدة**
- **الأسئلة التي يطرحها الأستاذ**
- **الأمثلة المهمة**
- **الأرقام والإحصاءات**
- **الأسماء والتواريخ**
- **النقاط التي يكررها الأستاذ**
- **ما يكتبه على السبورة**
- **الجداول والمخططات**

### ❌ تجاهل:
- **القصص الجانبية**
- **المعلومات في الكتاب** (موجودة بالفعل)
- **التفاصيل غير المهمة**
- **التكرار**

## كلمات إشارة من الأستاذ

انتبه عندما يقول:

:::table
| العبارة | المعنى |
| --- | --- |
| The most important thing is… | اكتب هذا! |
| Pay attention to… | مهم! |
| This will be on the exam | اكتب وضع علامة ⭐ |
| In summary… | تلخيص للنقطة |
| For example… | مثال يستحق الكتابة |
| There are three main reasons… | اكتبهم بالأرقام (1،2،3) |
| In contrast / On the other hand… | مقارنة مهمة |
| As I mentioned earlier… | مراجعة لشيء سابق |
:::

## نصائح للمحاضرات بالإنجليزية

### قبل المحاضرة:
- **اقرأ العنوان والملخص** المرسلين سابقاً
- **اكتشف الكلمات الجديدة** وعرّف نفسك بمعانيها
- **جهّز أسئلة** عما لم تفهمه من القراءة

:::tip
الطالب الذي يحضّر للمحاضرة يفهم 80% منها. الذي لا يحضّر يفهم 30% فقط.
:::

### أثناء المحاضرة:
- **اجلس في الأمام** (تركيز أفضل)
- **لا تتشتت بالهاتف**
- **اطرح أسئلة** عند عدم الفهم (لا تخجل!)
- **استخدم لغة مختصرة** + اختصارات

### بعد المحاضرة (في نفس اليوم):
- **راجع ملاحظاتك** لمدة 10 دقائق
- **املأ الفجوات** بالرجوع للكتاب
- **حدد ما لم تفهمه** للسؤال عنه لاحقاً
- **حضّر سؤالاً ذكياً** للحصة القادمة

## أدوات رقمية ممتازة

:::table
| الأداة | المميزات |
| --- | --- |
| Notion | تنظيم مرن + قواعد بيانات |
| OneNote | قسم رقمي يشبه الدفتر |
| Evernote | مزامنة عبر الأجهزة |
| Notability (iPad) | كتابة بالقلم + تسجيل صوتي |
| GoodNotes (iPad) | كتابة بخط اليد رقمياً |
| Otter.ai | تسجيل + تفريغ صوتي |
:::

## كتابة بخط اليد vs الكمبيوتر

:::tip
**أبحاث جامعة برينستون**:
الطلاب الذين يكتبون بخط اليد يتذكرون المحتوى أفضل بنسبة 30% من الذين يستخدمون الكمبيوتر.

السبب: الكتابة باليد أبطأ → يجبرك على *تلخيص* بدلاً من النسخ الحرفي.
:::

**ولكن**: الكمبيوتر أفضل للمحاضرات السريعة وللتنظيم اللاحق.

**الحل الأمثل**: iPad + Apple Pencil = خط اليد + التنظيم الرقمي.

## كيف تلخص محاضرة بعد سماعها

### في 5 خطوات:

:::example
1. **العنوان** والمحاضر
2. **3-5 نقاط رئيسية** تم تغطيتها
3. **التعريفات الجديدة** بكلماتك
4. **الأمثلة المهمة**
5. **سؤال أو سؤالان** للنقاش/المراجعة
:::

### مثال على ملخص محاضرة:

:::example
**Lecture: Introduction to Cognitive Psychology**
**Professor**: Dr. Smith | **Date**: Sept 15, 2026

**Main Points:**
1. Cognitive psychology studies mental processes (perception, memory, learning).
2. Key difference from behaviorism: focus on internal processes, not just behavior.
3. Three main areas: attention, memory, and language.

**Key Definitions:**
- **Cognition**: All mental processes involved in acquiring knowledge.
- **Working memory**: Temporary storage of information for immediate use (capacity: ~7 items).

**Important Examples:**
- Stroop Test: Demonstrates conflict in attention (color names vs. ink colors).

**Questions for Review:**
- How do attention and memory interact?
- What are the limitations of working memory?
:::

## أخطاء شائعة في أخذ الملاحظات

:::warning
1. **محاولة كتابة كل كلمة** يقولها الأستاذ
2. **عدم استخدام اختصارات** → كتابة بطيئة
3. **عدم مراجعة الملاحظات** بعد المحاضرة
4. **خط رديء** → ستعاني عند المراجعة
5. **عدم تنظيم الملاحظات** بمواضيع/تواريخ
6. **الاعتماد على ملاحظات زميل** بدلاً من نفسك
:::

## الخلاصة

ملاحظات جيدة = نصف الدراسة. اختر الطريقة المناسبة لك (Cornell هي الأفضل للمبتدئين)، طوّر اختصاراتك، راجع في نفس اليوم، وستلاحظ قفزة في فهمك ودرجاتك.
`,
  },
  {
    title_ar: 'كيف تقدّم Presentation عرض تقديمي بالإنجليزية بثقة',
    title_en: 'How to Deliver an English Presentation with Confidence',
    slug: 'english-presentation-students',
    excerpt_ar: 'دليل عملي لطلاب المدارس والجامعات لتقديم عرض تقديمي ممتاز بالإنجليزية، من التحضير إلى التقديم بثقة وإبهار الحضور.',
    excerpt_en: 'Practical guide for students on delivering an excellent English presentation with confidence.',
    category_slug: 'conversation',
    level: 'intermediate',
    tags: ['speaking-pronunciation','professional-writing'],
    reading_time_minutes: 8,
    is_featured: true,
    seo_title: 'كيف تقدّم Presentation بالإنجليزية - دليل العرض الناجح',
    seo_description: 'دليل شامل لتقديم عرض تقديمي ممتاز بالإنجليزية: التحضير، تصميم الشرائح، عبارات قوية، التغلب على الخوف، والإجابة على الأسئلة.',
    seo_keywords: ['تقديم presentation بالإنجليزية','عرض تقديمي إنجليزي','english presentation','تقديم عرض جامعي','كيف أقدم عرض'],
    published_at: D('05-18'),
    content_ar: `# كيف تقدّم Presentation عرض تقديمي بالإنجليزية بثقة

تقديم Presentation بالإنجليزية مهارة لا غنى عنها في المدرسة والجامعة والعمل. الخوف منها طبيعي، لكنه قابل للقهر بالتحضير الصحيح.

:::tip
80% من نجاح أي عرض = **التحضير**. 20% فقط = الأداء يوم العرض. ركّز على التحضير وستفاجأ بمدى راحتك يوم العرض.
:::

## مراحل التحضير (5 مراحل)

### المرحلة 1: فهم المتطلبات

اسأل نفسك:
- ما هو موضوع العرض؟
- ما هي مدة العرض؟ (5، 10، 20 دقيقة؟)
- من الجمهور؟ (أساتذة، زملاء، عام؟)
- ما هو هدف العرض؟ (إخبار، إقناع، تعليم؟)

### المرحلة 2: تنظيم المحتوى

استخدم قاعدة ذهبية:

:::rule
**Rule of 3**: العقل البشري يتذكر 3 أشياء بسهولة.
- مقدمة (3 جمل)
- 3 نقاط رئيسية
- خاتمة (3 جمل)
:::

### المرحلة 3: تصميم الشرائح

:::tip
**قواعد الشرائح الناجحة:**
- **6×6**: لا أكثر من 6 نقاط لكل شريحة، 6 كلمات لكل نقطة
- **خط كبير**: 24pt على الأقل
- **صور أكثر من نص**: الصور تحكي ألف كلمة
- **خلفية بسيطة**: لا تشتت الانتباه
- **ألوان متناسقة**: 2-3 ألوان فقط
:::

:::warning
**أكبر خطأ**: شرائح مليئة بالنصوص يقرؤها المقدّم! لا أحد يستمع لشخص يقرأ.
:::

### المرحلة 4: التدرب

:::rule
**التدرب 5 مرات على الأقل:**
1. اقرأها بصوت عالٍ
2. سجّل نفسك واستمع
3. تدرّب أمام المرآة
4. تدرّب أمام صديق
5. تدرّب بالكامل بتوقيت
:::

### المرحلة 5: التحضير العملي

ليلة العرض:
- اطبع الشرائح كنسخة احتياطية
- احفظ الملف على USB + Cloud + بريدك
- اختبر التقنيات (الإسقاط، الصوت)
- نَم 7-8 ساعات

## بنية العرض المثالية

### 1. المقدمة (10% من الوقت)

#### Greeting & Introduction
:::example
"Good morning, everyone. My name is [Your Name], and today I'd like to talk to you about [Topic]."
:::

#### Hook (جذب الانتباه)
:::example
- **حقيقة مذهلة**: "Did you know that 95% of students struggle with…?"
- **سؤال**: "Have you ever wondered why…?"
- **اقتباس**: "As Steve Jobs once said…"
- **قصة قصيرة**: "Last week, I had an interesting experience…"
:::

#### Roadmap (خريطة العرض)
:::example
"In this presentation, I'll cover three main points:
First, [Point 1]
Second, [Point 2]
And finally, [Point 3]
At the end, I'll be happy to answer any questions."
:::

### 2. المتن (70% من الوقت)

#### الانتقال بين النقاط:

:::table
| العبارة | الاستخدام |
| --- | --- |
| Let me start by… | للبداية |
| Now, let's move on to… | للانتقال |
| This brings me to… | للانتقال |
| Building on that point… | للبناء |
| In addition to… | للإضافة |
| On the other hand… | للتباين |
| For example… | للمثال |
| As you can see in this slide… | للإشارة |
:::

#### كيف تشرح فكرة:
:::example
1. **اعرض الفكرة**: "The first key point is..."
2. **اشرحها**: "What this means is..."
3. **أعطِ مثالاً**: "For instance..."
4. **اربطها بالجمهور**: "This is important for you because..."
:::

### 3. الخاتمة (15% من الوقت)

#### التلخيص:
:::example
"To summarize what we've covered today:
- First, we discussed…
- Second, we examined…
- And finally, we explored…"
:::

#### الرسالة الختامية (Take-away):
:::example
"The key message I want you to remember is…"
:::

#### الشكر ودعوة للأسئلة:
:::example
"Thank you for your attention. I'd be happy to answer any questions you may have."
:::

### 4. أسئلة وأجوبة (5% من الوقت)

#### عبارات للتعامل مع الأسئلة:

**فهم السؤال:**
- "That's a great question, thank you."
- "Let me make sure I understood correctly. Are you asking about…?"

**عند معرفة الإجابة:**
- "Excellent point. The answer is…"
- "As I mentioned earlier…"

**عند عدم معرفة الإجابة (مهم!):**
- "That's an interesting question. I don't have the exact answer, but I'd be happy to research it and get back to you."
- "I'm not entirely sure about that, but my best guess would be…"

:::warning
**لا تخترع إجابة!** الصدق أفضل بكثير من إجابة خاطئة.
:::

## التغلب على الخوف من العرض

### قبل العرض (يوم وأسبوع قبل):

:::tip
1. **تنفّس عميقاً**: 4 ثواني شهيق، 7 ثواني احتباس، 8 ثواني زفير
2. **تخيّل النجاح**: تخيّل نفسك تقدّم بثقة
3. **مارس الرياضة**: تقلل التوتر بشكل علمي
4. **تذكّر**: الجمهور يدعمك، لا يحاكمك!
:::

### يوم العرض:

:::example
**صباحاً:**
- استيقظ مبكراً، لا تتسرع
- فطور خفيف (تجنب الكافيين الزائد)
- ارتدِ ملابس مريحة وأنيقة

**قبل العرض بـ 30 دقيقة:**
- اذهب إلى الحمام
- اشرب ماءً
- تنفّس عميقاً 5 مرات
- ابتسم في المرآة!
:::

### أثناء العرض:

:::tip
1. **ابدأ ببطء**: لا تتسرع في الكلام في أول 30 ثانية
2. **انظر للجمهور**: ركّز على وجوه ودودة
3. **استخدم يديك**: حركات طبيعية تساعدك
4. **تنقّل**: لا تقف ثابتاً كالتمثال
5. **تنفّس**: استخدم النقاط بين الجمل لأخذ نفس
:::

## لغة الجسد القوية

:::table
| ✅ افعل | ❌ لا تفعل |
| --- | --- |
| ابتسم | تجمّد بوجه متوتر |
| اتصل بالعين | انظر للأرض/الشاشة |
| استخدم يديك | اجمعها أمامك |
| تنقّل بطبيعية | تحرّك بعصبية |
| قف منتصباً | انحنِ على المنصة |
| تكلم بصوت واضح | همس |
:::

## عبارات قوية للتميز

### للتأكيد على نقطة:
- "What I want to emphasize is…"
- "The most important point here is…"
- "I cannot stress this enough…"

### لإشراك الجمهور:
- "Have you ever experienced…?"
- "Imagine for a moment that…"
- "Raise your hand if you've…"

### لتقديم إحصاءات:
- "According to recent research…"
- "The data clearly show that…"
- "Studies indicate that 70% of…"

### للانتقال للشريحة التالية:
- "If we look at this next slide…"
- "Moving on to my next point…"
- "This brings us to…"

## أخطاء شائعة عند الطلاب

:::warning
1. **القراءة من الشرائح** بدلاً من الشرح
2. **شرائح كثيفة بالنصوص**
3. **التحدث بسرعة بسبب التوتر**
4. **عدم النظر للجمهور**
5. **استخدام كلمات حشو**: "umm", "ahh", "like"
6. **تجاوز الوقت المحدد**
7. **إنهاء العرض بـ "OK, that's it" بدون خاتمة**
8. **عدم تجهيز إجابات للأسئلة المتوقعة**
:::

## أدوات تصميم الشرائح

:::table
| الأداة | المميزات |
| --- | --- |
| PowerPoint | الكلاسيكي، ميزات قوية |
| Google Slides | مجاني، تعاوني |
| Canva | قوالب جاهزة جميلة |
| Prezi | عرض تفاعلي ديناميكي |
| Keynote (Mac) | تصميم أنيق |
| Pitch | حديث، جميل |
:::

## مثال عملي: عرض 5 دقائق

### **Topic**: The Importance of Reading

:::example
**Slide 1 (30s)**: Title + your name
"Good morning! My name is [X]. Today, I want to talk about a habit that can change your life: reading."

**Slide 2 (30s)**: Roadmap
"I'll cover three points: why reading matters, its benefits, and how to start a reading habit."

**Slide 3 (1m)**: Why Reading Matters
"In our digital age, deep reading is becoming rare. But studies show that reading just 30 minutes a day can dramatically improve your brain function."

**Slide 4 (1m)**: Benefits
"Reading offers three major benefits: vocabulary expansion, better critical thinking, and reduced stress."

**Slide 5 (1m)**: How to Start
"To build a reading habit, start small: 10 minutes a day, choose books you enjoy, and read at the same time daily."

**Slide 6 (30s)**: Conclusion
"To sum up: reading is a powerful tool. Start today with just 10 minutes — your future self will thank you."

**Slide 7 (30s)**: Q&A
"Thank you for your attention. I'd be happy to answer any questions."
:::

## الخلاصة

العرض التقديمي الناجح = تحضير قوي + هيكل واضح + شرائح بسيطة + لغة جسد واثقة + ممارسة. اتبع هذا الدليل، تدرّب 5 مرات، وستذهل الجمهور بثقتك وأدائك.
`,
  },
  {
    title_ar: 'الإنجليزية لطلاب الطب والصيدلة - دليل المصطلحات الأساسية',
    title_en: 'English for Medical and Pharmacy Students - Essential Terminology Guide',
    slug: 'english-medical-pharmacy-students',
    excerpt_ar: 'دليل شامل لطلاب كليات الطب والصيدلة لتعلم الإنجليزية الطبية: المصطلحات، أنظمة الجسم، الأدوية، والتواصل المهني.',
    excerpt_en: 'Comprehensive English guide for medical and pharmacy students.',
    category_slug: 'vocabulary',
    level: 'advanced',
    tags: ['career-english','vocabulary-building','study-abroad'],
    reading_time_minutes: 10,
    is_featured: false,
    seo_title: 'الإنجليزية لطلاب الطب والصيدلة - مصطلحات ودليل شامل',
    seo_description: 'دليل عملي لطلاب كليات الطب والصيدلة في الإنجليزية: المصطلحات الطبية، أجهزة الجسم، الأدوية، التشخيص، والتواصل المهني.',
    seo_keywords: ['الإنجليزية لطلاب الطب','إنجليزي طب وصيدلة','مصطلحات طبية','medical english students','dictionary medical terms'],
    published_at: D('05-19'),
    content_ar: `# الإنجليزية لطلاب الطب والصيدلة - دليل المصطلحات الأساسية

كليات الطب والصيدلة تعتمد كلياً على الإنجليزية. المصطلحات اللاتينية، الكتب، المقالات العلمية، كلها بالإنجليزية. هذا الدليل يساعدك على إتقانها.

:::tip
المصطلحات الطبية تبدو معقدة، لكنها مبنية على *جذور* محددة. تعلّم 30 جذراً = فهم آلاف المصطلحات.
:::

## الجذور الطبية الأساسية

### جذور الأعضاء:
:::table
| الجذر | المعنى | مثال |
| --- | --- | --- |
| Cardio- | قلب | Cardiology (طب قلب) |
| Hepato- | كبد | Hepatitis (التهاب كبد) |
| Nephro- | كلية | Nephritis (التهاب كلية) |
| Neuro- | عصب | Neurology (طب أعصاب) |
| Gastro- | معدة | Gastritis (التهاب معدة) |
| Pulmo-/Pneumo- | رئة | Pneumonia (الالتهاب الرئوي) |
| Dermato- | جلد | Dermatology (طب جلدية) |
| Osteo- | عظم | Osteoporosis (هشاشة العظام) |
| Hema-/Hemo- | دم | Hematology (أمراض الدم) |
| Oto- | أذن | Otitis (التهاب أذن) |
| Ophthalmo- | عين | Ophthalmology (طب عيون) |
| Uro- | جهاز بولي | Urology (طب مسالك بولية) |
:::

### اللواحق المهمة:
:::table
| اللاحقة | المعنى | مثال |
| --- | --- | --- |
| -itis | التهاب | Bronchitis (التهاب شعب) |
| -ology | علم | Cardiology (طب قلب) |
| -ectomy | استئصال | Appendectomy (استئصال زائدة) |
| -otomy | شق | Tracheotomy (شق قصبة هوائية) |
| -plasty | إصلاح جراحي | Rhinoplasty (إصلاح أنف) |
| -emia | حالة في الدم | Anemia (فقر دم) |
| -uria | حالة في البول | Hematuria (دم في البول) |
| -algia | ألم | Neuralgia (ألم عصبي) |
| -pathy | مرض | Neuropathy (اعتلال عصبي) |
| -osis | حالة (غالباً مرضية) | Osteoporosis (هشاشة عظام) |
| -gram | صورة/تسجيل | Electrocardiogram (تخطيط قلب) |
| -scopy | فحص بصري | Endoscopy (تنظير) |
:::

## أنظمة الجسم (Body Systems)

### Cardiovascular System
:::table
| Term | Meaning |
| --- | --- |
| Heart | قلب |
| Atrium | أذين |
| Ventricle | بطين |
| Artery | شريان |
| Vein | وريد |
| Capillary | شعيرة دموية |
| Aorta | الأبهر |
| Blood pressure | ضغط الدم |
| Heart rate | معدل ضربات القلب |
| Hypertension | ارتفاع ضغط |
| Hypotension | انخفاض ضغط |
| Arrhythmia | اضطراب نظم القلب |
| Myocardial infarction | احتشاء عضلة قلبية |
:::

### Respiratory System
:::table
| Term | Meaning |
| --- | --- |
| Lungs | رئتان |
| Trachea | قصبة هوائية |
| Bronchi | شعب هوائية |
| Alveoli | حويصلات هوائية |
| Diaphragm | حجاب حاجز |
| Inhalation | شهيق |
| Exhalation | زفير |
| Asthma | ربو |
| Pneumonia | التهاب رئوي |
| Tuberculosis | سل |
| COPD | انسداد رئوي مزمن |
:::

### Digestive System
:::table
| Term | Meaning |
| --- | --- |
| Esophagus | مريء |
| Stomach | معدة |
| Liver | كبد |
| Gallbladder | مرارة |
| Pancreas | بنكرياس |
| Small intestine | أمعاء دقيقة |
| Large intestine | أمعاء غليظة |
| Colon | قولون |
| Rectum | مستقيم |
| Ulcer | قرحة |
| Diarrhea | إسهال |
| Constipation | إمساك |
:::

### Nervous System
:::table
| Term | Meaning |
| --- | --- |
| Brain | دماغ |
| Spinal cord | نخاع شوكي |
| Neuron | عصبون |
| Cerebrum | مخ |
| Cerebellum | مخيخ |
| Synapse | تشابك عصبي |
| Stroke | جلطة دماغية |
| Migraine | شقيقة |
| Epilepsy | صرع |
| Parkinson's disease | باركنسون |
| Alzheimer's | الزهايمر |
:::

### Musculoskeletal System
:::table
| Term | Meaning |
| --- | --- |
| Bone | عظم |
| Skeleton | هيكل |
| Joint | مفصل |
| Cartilage | غضروف |
| Tendon | وتر |
| Ligament | رباط |
| Muscle | عضلة |
| Fracture | كسر |
| Sprain | التواء |
| Arthritis | التهاب مفاصل |
| Osteoporosis | هشاشة عظام |
:::

## المصطلحات السريرية

### الأعراض (Symptoms):
:::table
| Term | Meaning |
| --- | --- |
| Pain | ألم |
| Fever | حمى |
| Chills | قشعريرة |
| Fatigue | إرهاق |
| Dizziness | دوخة |
| Headache | صداع |
| Nausea | غثيان |
| Vomiting | قيء |
| Cough | سعال |
| Sneeze | عطس |
| Rash | طفح جلدي |
| Swelling (Edema) | تورم |
| Itching | حكة |
| Bleeding | نزيف |
| Shortness of breath | ضيق التنفس |
| Palpitations | خفقان |
:::

### التشخيص والعلاج:
:::table
| Term | Meaning |
| --- | --- |
| Diagnosis | تشخيص |
| Prognosis | مآل |
| Treatment | علاج |
| Therapy | علاج |
| Medication | دواء |
| Prescription | وصفة |
| Surgery | جراحة |
| Injection | حقنة |
| Vaccination | تطعيم |
| Recovery | تعافي |
| Relapse | انتكاس |
| Side effect | أثر جانبي |
:::

## المصطلحات الصيدلانية

### أشكال الأدوية:
:::table
| Term | Meaning |
| --- | --- |
| Tablet | قرص |
| Capsule | كبسولة |
| Syrup | شراب |
| Suspension | معلّق |
| Injection | حقنة |
| Cream / Ointment | كريم / مرهم |
| Drops | قطرات |
| Inhaler | بخاخ |
| Suppository | تحميلة |
| Patch | لصقة |
:::

### مسميات الأدوية:
:::table
| Term | Meaning |
| --- | --- |
| Antibiotic | مضاد حيوي |
| Antiviral | مضاد فيروسي |
| Antifungal | مضاد فطريات |
| Analgesic | مسكّن |
| Antipyretic | خافض حرارة |
| Anti-inflammatory | مضاد التهاب |
| Antihistamine | مضاد حساسية |
| Antidepressant | مضاد اكتئاب |
| Anxiolytic | مضاد قلق |
| Sedative | مهدّئ |
| Diuretic | مدرّ بول |
| Laxative | مليّن |
| Antacid | مضاد حموضة |
| Anticoagulant | مضاد تخثر |
| Beta-blocker | حاصرات بيتا |
:::

### تعليمات صرف الأدوية:
:::table
| الاختصار | المعنى |
| --- | --- |
| OD (omni die) | مرة يومياً |
| BID (bis in die) | مرتين يومياً |
| TID (ter in die) | 3 مرات يومياً |
| QID (quater in die) | 4 مرات يومياً |
| Q4H | كل 4 ساعات |
| PRN | عند الحاجة |
| AC (ante cibum) | قبل الطعام |
| PC (post cibum) | بعد الطعام |
| HS (hora somni) | عند النوم |
| PO (per os) | بالفم |
| IV (intravenous) | وريدي |
| IM (intramuscular) | عضلي |
| SC (subcutaneous) | تحت الجلد |
| NPO | لا شيء بالفم |
:::

## التواصل مع المرضى (للأطباء)

### أخذ التاريخ المرضي:
:::example
- "What brings you in today?"
- "Can you describe the pain?"
- "When did this start?"
- "Have you had this before?"
- "Are you taking any medications?"
- "Any allergies?"
:::

### الفحص:
:::example
- "Please lie down on the bed."
- "Take a deep breath."
- "Open your mouth and say 'ah'."
- "Does this hurt?"
- "I'm going to listen to your heart."
:::

### إعطاء التشخيص:
:::example
- "Based on your symptoms, you have..."
- "I'd like to run some tests."
- "I'm going to prescribe you..."
- "Take this medication twice a day with food."
- "Come back in two weeks for a follow-up."
:::

## المصطلحات الأكاديمية

### في الكتب:
:::table
| Term | Meaning |
| --- | --- |
| Anatomy | تشريح |
| Physiology | فسيولوجيا |
| Pathology | علم الأمراض |
| Pharmacology | علم الأدوية |
| Microbiology | علم الأحياء الدقيقة |
| Biochemistry | كيمياء حيوية |
| Histology | علم الأنسجة |
| Embryology | علم الأجنّة |
| Epidemiology | علم الأوبئة |
| Clinical | سريري |
| In vivo | في الجسم الحي |
| In vitro | في المختبر |
| Etiology | السببيات |
| Pathogenesis | آلية الإمراض |
:::

## نصائح لطلاب الطب والصيدلة

:::tip
1. **اقرأ الكتب الإنجليزية مباشرة** — لا تعتمد على الترجمات
2. **اربط المصطلحات بالجذور** — أسهل من الحفظ المنفصل
3. **استخدم Anki** — التكرار المتباعد للمصطلحات
4. **شاهد فيديوهات على YouTube**: Osmosis, Armando Hasudungan
5. **انضم لمنتديات طبية**: Student Doctor Network
6. **مارس مع زملاء**: تبادل أسئلة سريرية
:::

## كتب مرجعية مهمة

:::table
| الكتاب | التخصص |
| --- | --- |
| Gray's Anatomy | تشريح |
| Guyton's Physiology | فسيولوجيا |
| Robbins Basic Pathology | علم الأمراض |
| Goodman & Gilman's Pharmacology | علم الأدوية |
| Harrison's Internal Medicine | الباطنة |
| Schwartz's Surgery | جراحة |
:::

## امتحانات إنجليزية للأطباء

:::table
| الامتحان | لمن؟ |
| --- | --- |
| USMLE Step 1, 2 CK, 2 CS | أمريكا |
| PLAB | بريطانيا |
| OET | بريطانيا/أستراليا (يحل محل IELTS) |
| AMC | أستراليا |
| MCCQE | كندا |
:::

## الخلاصة

الإنجليزية الطبية مفتاح المهنة. ابدأ من الجذور والمصطلحات، اقرأ الكتب الإنجليزية مباشرة، شاهد المحاضرات الإنجليزية، وستجد نفسك في امتحانات الترخيص الدولية بدون عوائق.
`,
  },
  {
    title_ar: 'الإنجليزية لطلاب كليات الهندسة - مصطلحات ودليل عملي',
    title_en: 'English for Engineering Students - Terminology and Practical Guide',
    slug: 'english-engineering-students',
    excerpt_ar: 'دليل الإنجليزية لطلاب كليات الهندسة بكل تخصصاتها: المصطلحات، التقارير الفنية، فهم Datasheets، والتواصل في الفرق الهندسية.',
    excerpt_en: 'English guide for engineering students across all specializations.',
    category_slug: 'vocabulary',
    level: 'intermediate',
    tags: ['career-english','vocabulary-building'],
    reading_time_minutes: 10,
    is_featured: false,
    seo_title: 'الإنجليزية لطلاب الهندسة - مصطلحات وتقارير فنية',
    seo_description: 'دليل عملي للإنجليزية الهندسية لطلاب كليات الهندسة: المصطلحات، التقارير الفنية، فهم datasheets، والتواصل في الفرق الهندسية.',
    seo_keywords: ['الإنجليزية للهندسة','english for engineering','مصطلحات هندسية','تقرير هندسي بالإنجليزية','إنجليزي مهندسين'],
    published_at: D('05-20'),
    content_ar: `# الإنجليزية لطلاب كليات الهندسة

عالم الهندسة يدور بالإنجليزية: الكتب، البرامج، Datasheets، المعايير الدولية، حتى الكود. هذا الدليل يساعدك على إتقان الإنجليزية الهندسية.

:::tip
المهندس الذي يتقن الإنجليزية يكسب 2-3 أضعاف راتب نظيره الذي لا يتقنها. الفرص الدولية كلها تتطلبها.
:::

## مصطلحات هندسية أساسية (مشتركة)

:::table
| Term | Meaning |
| --- | --- |
| Engineering | هندسة |
| Engineer | مهندس |
| Design | تصميم |
| Specification (Spec) | مواصفة |
| Requirement | متطلب |
| Implementation | تنفيذ |
| Prototype | نموذج أولي |
| Testing | اختبار |
| Quality control | ضبط الجودة |
| Maintenance | صيانة |
| Calibration | معايرة |
| Optimization | تحسين |
| Efficiency | كفاءة |
| Reliability | موثوقية |
| Tolerance | تفاوت مسموح |
| Blueprint | مخطط |
| Schematic | رسم تخطيطي |
| Diagram | مخطط |
| Component | مكوّن |
| Assembly | تجميع |
:::

## الهندسة الميكانيكية

:::table
| Term | Meaning |
| --- | --- |
| Mechanical engineering | هندسة ميكانيكية |
| Thermodynamics | ديناميكا حرارية |
| Fluid mechanics | ميكانيكا الموائع |
| Heat transfer | انتقال الحرارة |
| Stress | إجهاد |
| Strain | انفعال |
| Friction | احتكاك |
| Torque | عزم |
| Velocity | سرعة |
| Acceleration | تسارع |
| Force | قوة |
| Pressure | ضغط |
| Bearings | محامل |
| Gears | تروس |
| Shaft | عمود |
| Engine | محرك |
| Combustion | احتراق |
| Cooling system | نظام تبريد |
| Lubrication | تشحيم |
| HVAC | تكييف وتدفئة |
:::

## الهندسة الكهربائية

:::table
| Term | Meaning |
| --- | --- |
| Electrical engineering | هندسة كهربائية |
| Voltage | جهد |
| Current | تيار |
| Resistance | مقاومة |
| Capacitance | سعة |
| Inductance | محاثة |
| Power | قدرة |
| Frequency | تردد |
| AC (Alternating Current) | تيار متردد |
| DC (Direct Current) | تيار مستمر |
| Circuit | دائرة |
| Wire / Cable | سلك / كابل |
| Transformer | محوّل |
| Generator | مولد |
| Motor | محرك كهربائي |
| Conductor | موصل |
| Insulator | عازل |
| Semiconductor | شبه موصل |
| Grounding | تأريض |
| Short circuit | دائرة قصر |
:::

## الهندسة المدنية

:::table
| Term | Meaning |
| --- | --- |
| Civil engineering | هندسة مدنية |
| Structural | إنشائي |
| Geotechnical | جيوتقني |
| Foundation | أساس |
| Beam | كمرة |
| Column | عمود |
| Slab | بلاطة |
| Reinforced concrete | خرسانة مسلحة |
| Steel | فولاذ |
| Load | حمل |
| Stress analysis | تحليل الإجهاد |
| Bridge | جسر |
| Tunnel | نفق |
| Highway | طريق سريع |
| Drainage | صرف |
| Surveying | مساحة |
| Excavation | حفر |
| Pavement | رصف |
:::

## الهندسة الكيميائية

:::table
| Term | Meaning |
| --- | --- |
| Chemical engineering | هندسة كيميائية |
| Reaction | تفاعل |
| Catalyst | عامل مساعد |
| Distillation | تقطير |
| Filtration | ترشيح |
| Crystallization | تبلور |
| Mixing | خلط |
| Heat exchanger | مبادل حراري |
| Reactor | مفاعل |
| Pipeline | أنابيب |
| Process | عملية |
| Yield | غلة / إنتاج |
| Purity | نقاء |
:::

## هندسة الحاسوب والبرمجيات

:::table
| Term | Meaning |
| --- | --- |
| Computer engineering | هندسة حاسوب |
| Software | برمجيات |
| Hardware | معدّات |
| Algorithm | خوارزمية |
| Data structure | بنية بيانات |
| Compiler | مترجم |
| Operating system | نظام تشغيل |
| Database | قاعدة بيانات |
| Network | شبكة |
| Cloud computing | حوسبة سحابية |
| Cybersecurity | أمن سيبراني |
| Encryption | تشفير |
| Bug | خطأ برمجي |
| Debug | تصحيح |
| Deploy | نشر |
| API | واجهة برمجية |
:::

## فهم Datasheets

Datasheet = ورقة المواصفات الفنية لمكوّن (شريحة، محرك، إلخ).

### الأقسام الشائعة:
:::table
| القسم | المعنى |
| --- | --- |
| Features | المميزات |
| Description | وصف عام |
| Pin Configuration | توزيع الأطراف |
| Absolute Maximum Ratings | الحدود القصوى المطلقة |
| Operating Conditions | شروط التشغيل |
| Electrical Characteristics | خصائص كهربائية |
| Timing Diagram | مخطط التوقيت |
| Block Diagram | مخطط كتل |
| Application Notes | ملاحظات الاستخدام |
| Package | شكل التغليف |
:::

### مصطلحات Datasheet شائعة:
- **Typical (Typ)**: نموذجي
- **Maximum (Max)**: أقصى
- **Minimum (Min)**: أدنى
- **Nominal**: اسمي
- **Tolerance**: السماح بالخطأ
- **Operating Range**: نطاق التشغيل
- **Power Consumption**: استهلاك الطاقة

## كتابة التقرير الفني (Technical Report)

### بنية التقرير الكلاسيكية:

\`\`\`
1. Title Page
2. Abstract / Executive Summary
3. Table of Contents
4. List of Figures / Tables
5. Introduction
   5.1 Background
   5.2 Objectives
   5.3 Scope
6. Methodology / Procedure
7. Results
8. Discussion / Analysis
9. Conclusion
10. Recommendations
11. References
12. Appendices (calculations, drawings, datasheets)
\`\`\`

### عبارات مفيدة:

#### للوصف:
- "The system consists of..."
- "The device operates at..."
- "The structure is composed of..."

#### للتحليل:
- "As shown in Figure 1..."
- "The data indicate that..."
- "Comparing the results, we observe..."

#### للنتائج:
- "It can be concluded that..."
- "The findings demonstrate..."
- "These results suggest..."

#### للتوصيات:
- "It is recommended that..."
- "Future work should focus on..."
- "The system could be improved by..."

## فهم المعادلات والوحدات

:::table
| Symbol | Quantity | Unit |
| --- | --- | --- |
| F | Force | Newton (N) |
| P | Power | Watt (W) |
| V | Voltage | Volt (V) |
| I | Current | Ampere (A) |
| R | Resistance | Ohm (Ω) |
| f | Frequency | Hertz (Hz) |
| T | Temperature | Kelvin (K) / Celsius (°C) |
| ρ | Density | kg/m³ |
| σ | Stress | Pascal (Pa) |
| ε | Strain | (dimensionless) |
:::

### كيف تنطق المعادلات:

:::example
- F = ma → "F equals m times a"
- E = mc² → "E equals m c squared"
- V = IR → "V equals I R"
- P = VI → "P equals V I"
- a² + b² = c² → "a squared plus b squared equals c squared"
:::

## التواصل في فريق هندسي

### في اجتماع المشروع:
:::example
- "What's the status of [task]?"
- "I've completed the design phase."
- "We're facing a delay due to..."
- "The deadline is [date]."
- "I need help with [issue]."
:::

### في مراجعة التصميم:
:::example
- "I'd like to propose a modification to..."
- "Have we considered alternative approaches?"
- "What about the impact on [aspect]?"
- "This design meets the specifications."
:::

### في تقرير المشكلة:
:::example
- "We've identified an issue with..."
- "The root cause appears to be..."
- "Our proposed solution is..."
- "The estimated time to fix is..."
:::

## مصادر تعلم ممتازة للمهندسين

:::table
| المصدر | الفائدة |
| --- | --- |
| Coursera / edX | كورسات هندسية مجانية |
| MIT OpenCourseWare | محاضرات MIT الكاملة |
| Khan Academy | شرح أساسيات |
| YouTube: The Engineering Mindset | شروحات بصرية ممتازة |
| YouTube: Practical Engineering | هندسة مدنية |
| YouTube: GreatScott! | إلكترونيات |
| Stack Exchange (Engineering) | أسئلة وأجوبة |
:::

## كتب مرجعية بالإنجليزية

:::table
| الكتاب | التخصص |
| --- | --- |
| Engineering Mechanics (Hibbeler) | ميكانيكا |
| Fundamentals of Electric Circuits | كهرباء |
| Materials Science (Callister) | مواد |
| Reinforced Concrete Design (McCormac) | مدني |
| Introduction to Algorithms (CLRS) | حاسوب |
:::

## امتحانات هندسية دولية

:::table
| الامتحان | لمن؟ |
| --- | --- |
| FE / PE Exam | أمريكا |
| Engineering Council UK | بريطانيا |
| Engineers Australia | أستراليا |
| PEO | كندا |
| GRE | للماجستير في الخارج |
:::

## نصائح للنجاح

:::tip
1. **اقرأ الكتب الإنجليزية مباشرة** — حتى لو بطيئاً
2. **شاهد محاضرات MIT/Stanford** على يوتيوب
3. **اقرأ مواقع Wikipedia الإنجليزية** للمفاهيم
4. **اتبع مهندسين على LinkedIn** بالإنجليزية
5. **شارك في GitHub / Stack Overflow** بالإنجليزية
6. **اكتب تقاريرك الجامعية بالإنجليزية** حتى لو الجامعة تقبل العربية
7. **انضم لـ Engineering Clubs** الدولية
:::

## أخطاء شائعة

:::warning
- ترجمة "Engineering" خاطئة (هي علم وفن وليست مجرد "هندسة")
- استخدام مصطلحات عربية ثم نسيان مقابلها الإنجليزي في الامتحانات الدولية
- عدم قراءة Datasheets كاملة (تجاوز التحذيرات!)
- كتابة تقرير بدون Units → خطأ كبير
:::

## الخلاصة

الإنجليزية الهندسية = مصطلحات + تقارير + فهم Datasheets + تواصل. ابدأ من تخصصك، تعلّم 50 مصطلحاً أسبوعياً، اقرأ الكتب الأصلية، وستفتح أبواب العمل الدولي والشركات الكبرى.
`,
  },
  {
    title_ar: 'الإنجليزية لطلاب إدارة الأعمال - مصطلحات الـ MBA',
    title_en: 'English for Business Students - MBA Vocabulary',
    slug: 'english-business-students',
    excerpt_ar: 'دليل الإنجليزية لطلاب كليات إدارة الأعمال: مصطلحات التسويق، المالية، المحاسبة، الإدارة، وبناء سيرة احترافية للسوق العالمي.',
    excerpt_en: 'English guide for business students covering MBA vocabulary and professional skills.',
    category_slug: 'vocabulary',
    level: 'intermediate',
    tags: ['career-english','vocabulary-building'],
    reading_time_minutes: 9,
    is_featured: false,
    seo_title: 'الإنجليزية لطلاب إدارة الأعمال - مصطلحات MBA الكاملة',
    seo_description: 'دليل عملي للإنجليزية لطلاب كليات إدارة الأعمال: تسويق، مالية، محاسبة، إدارة، إستراتيجية، وبناء كاريير عالمي.',
    seo_keywords: ['الإنجليزية لإدارة الأعمال','english for business','مصطلحات MBA','إنجليزي مالية ومحاسبة','business english students'],
    published_at: D('05-21'),
    content_ar: `# الإنجليزية لطلاب إدارة الأعمال - مصطلحات الـ MBA

عالم الأعمال هو الإنجليزية. الشركات الكبرى، البنوك، الاستشارات، كلها تتحدث الإنجليزية. هذا الدليل يجهّزك للسوق العالمي.

:::tip
مهندس + إنجليزية = راتب عادي. خريج إدارة + إنجليزية ممتازة = راتب 5-10 أضعاف. اللغة في إدارة الأعمال هي *كل شيء*.
:::

## المصطلحات الأساسية

### العمل والشركة:
:::table
| Term | Meaning |
| --- | --- |
| Business | عمل / تجارة |
| Company / Firm | شركة |
| Corporation | شركة كبرى |
| Startup | شركة ناشئة |
| Enterprise | مؤسسة |
| Industry | صناعة |
| Sector | قطاع |
| Headquarters (HQ) | مقر رئيسي |
| Branch | فرع |
| Subsidiary | شركة تابعة |
| Stakeholder | صاحب مصلحة |
| Shareholder | مساهم |
| Board of Directors | مجلس إدارة |
| CEO (Chief Executive Officer) | مدير تنفيذي |
| CFO (Chief Financial Officer) | مدير مالي |
| COO (Chief Operating Officer) | مدير عمليات |
| CMO (Chief Marketing Officer) | مدير تسويق |
| CTO (Chief Technology Officer) | مدير تقني |
:::

## التسويق (Marketing)

:::table
| Term | Meaning |
| --- | --- |
| Marketing | تسويق |
| Brand | علامة تجارية |
| Branding | بناء العلامة |
| Target audience | جمهور مستهدف |
| Market segment | شريحة سوق |
| Positioning | تموضع |
| Differentiation | تمييز |
| Value proposition | عرض القيمة |
| Customer | عميل |
| Consumer | مستهلك |
| Lead | عميل محتمل |
| Conversion | تحويل |
| Funnel | قمع المبيعات |
| Retention | الاحتفاظ بالعملاء |
| Loyalty | ولاء |
| Campaign | حملة |
| Advertisement (Ad) | إعلان |
| Promotion | ترويج |
| ROI (Return on Investment) | عائد الاستثمار |
| KPI (Key Performance Indicator) | مؤشر أداء رئيسي |
| Market research | بحث سوق |
| SWOT Analysis | تحليل سوات |
| Competitive advantage | ميزة تنافسية |
| Pricing strategy | استراتيجية تسعير |
| Distribution | توزيع |
:::

### الـ 4Ps في التسويق:
:::example
- **Product** (المنتج)
- **Price** (السعر)
- **Place** (المكان)
- **Promotion** (الترويج)
:::

## المالية (Finance)

:::table
| Term | Meaning |
| --- | --- |
| Finance | مالية |
| Capital | رأس مال |
| Equity | حقوق ملكية |
| Debt | دين |
| Asset | أصل |
| Liability | التزام / خصم |
| Revenue | إيراد |
| Income | دخل |
| Profit | ربح |
| Loss | خسارة |
| Cash flow | تدفق نقدي |
| Investment | استثمار |
| Return | عائد |
| Dividend | أرباح موزعة |
| Interest | فائدة |
| Loan | قرض |
| Mortgage | رهن عقاري |
| Bond | سند |
| Stock / Share | سهم |
| Portfolio | محفظة |
| Hedging | تحوط |
| Risk management | إدارة المخاطر |
| Budget | ميزانية |
| Forecast | توقع |
| Valuation | تقييم |
| IPO (Initial Public Offering) | الطرح العام الأولي |
| M&A (Mergers and Acquisitions) | اندماج واستحواذ |
| ROI / ROE / ROA | عائد على الاستثمار/الملكية/الأصول |
| EBITDA | الأرباح قبل الفوائد والضرائب والإهلاك |
:::

## المحاسبة (Accounting)

:::table
| Term | Meaning |
| --- | --- |
| Accounting | محاسبة |
| Bookkeeping | مسك دفاتر |
| Balance Sheet | الميزانية العمومية |
| Income Statement | قائمة الدخل |
| Cash Flow Statement | قائمة التدفقات النقدية |
| Journal | يومية |
| Ledger | دفتر أستاذ |
| Debit | مدين |
| Credit | دائن |
| Account receivable | ذمم مدينة |
| Account payable | ذمم دائنة |
| Inventory | مخزون |
| Depreciation | إهلاك |
| Amortization | استهلاك |
| Audit | تدقيق |
| Tax | ضريبة |
| GAAP | المبادئ المحاسبية المقبولة عموماً |
| IFRS | المعايير الدولية لإعداد التقارير المالية |
:::

## الإدارة (Management)

:::table
| Term | Meaning |
| --- | --- |
| Management | إدارة |
| Leadership | قيادة |
| Strategy | استراتيجية |
| Vision | رؤية |
| Mission | رسالة |
| Goal / Objective | هدف |
| Plan | خطة |
| Implementation | تنفيذ |
| Execution | تنفيذ |
| Monitoring | مراقبة |
| Evaluation | تقييم |
| Decision-making | اتخاذ قرار |
| Delegation | تفويض |
| Empowerment | تمكين |
| Team building | بناء الفريق |
| Conflict resolution | حل النزاعات |
| Change management | إدارة التغيير |
| Performance review | تقييم الأداء |
| Appraisal | تقدير |
| Promotion | ترقية |
| Hierarchy | تسلسل هرمي |
| Culture | ثقافة (تنظيمية) |
:::

## العمليات (Operations)

:::table
| Term | Meaning |
| --- | --- |
| Operations | عمليات |
| Supply chain | سلسلة التوريد |
| Logistics | لوجستيات |
| Procurement | مشتريات |
| Inventory management | إدارة المخزون |
| Quality control | ضبط الجودة |
| Lean | رشاقة |
| Six Sigma | ستة سيغما |
| Just-in-time (JIT) | في الوقت المناسب |
| Outsourcing | إسناد خارجي |
| Vendor | مورّد |
| Distributor | موزّع |
| Warehouse | مستودع |
:::

## الموارد البشرية (HR)

:::table
| Term | Meaning |
| --- | --- |
| Human Resources (HR) | موارد بشرية |
| Recruitment | توظيف |
| Hiring | تعيين |
| Onboarding | إدماج |
| Training | تدريب |
| Development | تطوير |
| Compensation | تعويضات |
| Benefits | مزايا |
| Salary | راتب |
| Bonus | علاوة |
| Promotion | ترقية |
| Termination | إنهاء خدمة |
| Resignation | استقالة |
| Retention | الاحتفاظ |
| Diversity | تنوع |
| Inclusion | شمولية |
| Workplace culture | ثقافة مكان العمل |
:::

## المصطلحات الاستراتيجية

### تحليلات شائعة:
:::table
| التحليل | المعنى |
| --- | --- |
| SWOT (Strengths, Weaknesses, Opportunities, Threats) | تحليل سوات |
| PESTEL (Political, Economic, Social, Technological, Environmental, Legal) | بستل |
| Porter's Five Forces | قوى بورتر الخمسة |
| BCG Matrix | مصفوفة بوسطن |
| Value Chain | سلسلة القيمة |
| Blue Ocean Strategy | استراتيجية المحيط الأزرق |
| Lean Startup | شركة رشيقة |
| MVP (Minimum Viable Product) | منتج قابل للتطبيق الأدنى |
| Agile | مرن |
:::

## كتابة الـ Business Plan

### بنية الخطة:

\`\`\`
1. Executive Summary
2. Company Description
3. Market Analysis
   - Industry overview
   - Target market
   - Competitive analysis
4. Organization & Management
5. Products / Services
6. Marketing & Sales Strategy
7. Funding Request
8. Financial Projections
9. Appendix
\`\`\`

### عبارات أساسية:

#### للوصف:
- "Our company specializes in..."
- "We provide [products/services] to..."
- "Our target market consists of..."

#### للحجج:
- "The market is projected to grow at..."
- "Our competitive advantage lies in..."
- "We address the unmet need of..."

#### للأرقام:
- "We project revenues of $X million by year 3."
- "Our gross margin is expected to reach 40%."
- "Break-even is anticipated in month 18."

## التواصل المهني

### في اجتماع العمل:
:::example
- "Let's get started."
- "Could you walk us through the data?"
- "I'd like to add to that point."
- "Let's circle back to this."
- "We need to align on this."
- "What are the next steps?"
- "Let me follow up with you offline."
:::

### في عرض تقديمي للعملاء:
:::example
- "Thank you for the opportunity to present."
- "Our solution addresses three key pain points..."
- "The ROI is projected at 30% within the first year."
- "We're confident we can deliver on time and on budget."
:::

### في كتابة Email احترافي:
:::example
**Subject**: Quarterly Sales Review — Q3 2026

Dear Mr. Smith,

I hope this email finds you well. I'm writing to follow up on our discussion about the Q3 sales review.

As requested, I've attached the detailed report. The key highlights are:
- Revenue grew 18% YoY
- New customer acquisition up 25%
- Customer retention improved to 92%

Please let me know if you'd like to schedule a call to discuss.

Best regards,
[Your Name]
[Title]
:::

## مصطلحات الشركات الناشئة (Startups)

:::table
| Term | Meaning |
| --- | --- |
| Startup | شركة ناشئة |
| Founder | مؤسس |
| Co-founder | شريك مؤسس |
| Bootstrapping | تمويل ذاتي |
| Seed funding | تمويل أولي |
| Series A/B/C | جولات تمويل |
| VC (Venture Capital) | رأس مال مخاطر |
| Angel investor | مستثمر ملاك |
| Pitch deck | عرض تقديمي للمستثمرين |
| Burn rate | معدل الاستهلاك النقدي |
| Runway | المدة الزمنية المتاحة |
| Pivot | تحول |
| Scale | توسع |
| Unicorn | شركة بقيمة مليار+ |
| Exit | خروج |
| Acquisition | استحواذ |
| IPO | طرح عام |
:::

## امتحانات إنجليزية للأعمال

:::table
| الامتحان | لمن؟ |
| --- | --- |
| GMAT | للقبول في MBA |
| GRE | بديل للـ MBA في بعض الجامعات |
| BEC (Business English Certificate) | شهادة كامبريدج |
| TOEIC | يقيس الإنجليزية المهنية |
| IELTS | للدراسة في الخارج |
| TOEFL | للدراسة في أمريكا |
:::

## شركات وقادة يجب معرفتهم

:::table
| الشركة | القائد المعروف |
| --- | --- |
| Apple | Tim Cook (CEO) |
| Microsoft | Satya Nadella |
| Google (Alphabet) | Sundar Pichai |
| Amazon | Andy Jassy (Jeff Bezos founder) |
| Tesla | Elon Musk |
| Meta | Mark Zuckerberg |
| Berkshire Hathaway | Warren Buffett |
:::

## كتب مرجعية ممتازة

:::table
| الكتاب | الموضوع |
| --- | --- |
| The Lean Startup (Eric Ries) | الشركات الناشئة |
| Good to Great (Jim Collins) | القيادة |
| The 7 Habits (Stephen Covey) | التطوير الشخصي |
| Principles (Ray Dalio) | الإدارة |
| Zero to One (Peter Thiel) | الابتكار |
| Thinking, Fast and Slow | اتخاذ القرار |
:::

## مصادر ممتازة

- **Harvard Business Review** (المجلة الأشهر)
- **The Economist**
- **Bloomberg**
- **Wall Street Journal**
- **Coursera**: كورسات Wharton, Yale
- **YouTube**: TED Talks (Business)

## نصائح للطالب الطموح

:::tip
1. **اقرأ HBR أسبوعياً** — تتعلم اللغة والإدارة معاً
2. **استمع لبودكاست عمل**: How I Built This, The Tim Ferriss Show
3. **شارك في Case Competitions** بالإنجليزية
4. **بناء LinkedIn احترافي** بالإنجليزية
5. **انضم لنوادي الأعمال** بجامعتك
6. **تدرّب في شركات دولية** ولو في الصيف
:::

## الخلاصة

الإنجليزية في عالم الأعمال = جواز سفرك للوظائف الكبرى. تعلّم المصطلحات بالموضوع، اقرأ الكتب الإنجليزية الأصلية، تدرّب على الكتابة الاحترافية، وستفتح لنفسك أبواب الشركات العالمية والرواتب الأعلى.
`,
  },
  {
    title_ar: 'كيف تستعد لامتحان نهاية الفصل الجامعي بالإنجليزية',
    title_en: 'How to Prepare for University Final Exams in English',
    slug: 'prepare-university-final-exams-english',
    excerpt_ar: 'دليل عملي للطلاب الجامعيين للاستعداد لامتحانات نهاية الفصل بالإنجليزية: خطة مذاكرة، تقنيات تذكر، إدارة الوقت، والتعامل مع التوتر.',
    excerpt_en: 'Practical guide for university students preparing for final exams in English.',
    category_slug: 'tips',
    level: 'advanced',
    tags: ['study-abroad'],
    reading_time_minutes: 9,
    is_featured: false,
    seo_title: 'كيف تستعد لامتحان نهاية الفصل الجامعي - دليل التفوق',
    seo_description: 'دليل شامل للطلاب الجامعيين للاستعداد لامتحانات نهاية الفصل بالإنجليزية: خطة، تقنيات، إدارة وقت، وتعامل مع التوتر.',
    seo_keywords: ['الاستعداد لامتحان نهاية الفصل','مذاكرة جامعية','final exams university','نصائح امتحانات الجامعة','تفوق جامعي'],
    published_at: D('05-22'),
    content_ar: `# كيف تستعد لامتحان نهاية الفصل الجامعي بالإنجليزية

امتحانات نهاية الفصل الجامعي تختلف عن امتحانات المدرسة. المنهج أكبر، المسؤولية أكبر، والوقت أقل. هذا الدليل يساعدك على النجاح بثقة.

:::tip
الفرق بين طالب جامعي يحصل على A+ وطالب يحصل على C ليس الذكاء، بل **التخطيط واستراتيجية المذاكرة**.
:::

## ابدأ من الأسبوع الأول

:::warning
الخطأ الأكبر للطلاب: انتظار آخر أسبوعين من الفصل ثم محاولة دراسة 4 شهور!
:::

### من اليوم الأول:
- احضر كل المحاضرات
- خذ ملاحظات منظمة
- راجع ملاحظات اليوم في المساء (10 دقائق فقط)
- اقرأ الفصل القادم قبل المحاضرة

## خطة 4 أسابيع للاستعداد

### الأسبوع 1: التخطيط

:::tip
1. **اجمع كل المواد**: ملاحظات + كتب + شرائح + امتحانات سابقة
2. **اعمل جدولاً زمنياً**: متى كل امتحان؟ كم وقت لكل مادة؟
3. **حدد أولوياتك**: ابدأ بالأصعب والأكثر درجة
4. **حدد أهدافك**: A+ لكل مادة؟ A للمواد الأهم؟
:::

### الأسبوع 2: الفهم العميق

- اقرأ كل فصل بتركيز
- اكتب ملخصاً لكل فصل (1-2 صفحة)
- ارسم خرائط ذهنية للمفاهيم الكبرى
- اشرح المفاهيم الصعبة لزميل (تقنية Feynman)

### الأسبوع 3: التطبيق

- حلّ كل التمارين في الكتاب
- حلّ امتحانات السنوات السابقة (5 سنوات)
- صحّح أخطاءك بدقة
- اكتشف نقاط ضعفك وركّز عليها

### الأسبوع 4: المراجعة المكثفة

- راجع الملخصات يومياً
- اختبر نفسك بأسئلة عشوائية
- ادرس مع مجموعة (تكتشف ما لم تفهمه)
- نَم جيداً قبل كل امتحان

## تقنيات مذاكرة علمية

### 1. التكرار المتباعد (Spaced Repetition)
:::rule
بدلاً من دراسة موضوع 5 ساعات في يوم، ادرسه 1 ساعة في 5 أيام مختلفة.
:::

### 2. التعلم النشط (Active Recall)
- ❌ قراءة الفصل عدة مرات (سلبي)
- ✅ إغلاق الكتاب وحاول تذكر ما قرأته
- ✅ اكتب ما تتذكره ثم قارن بالكتاب

### 3. تقنية Pomodoro
- ادرس **25 دقيقة بتركيز كامل**
- خذ **5 دقائق راحة**
- بعد 4 دورات، خذ راحة **15-30 دقيقة**

### 4. تقنية Feynman
- اختر مفهوماً صعباً
- اشرحه بكلمات بسيطة (كأنك تشرحه لطفل)
- اكتشف الفجوات
- عُد للكتاب وأكمل

### 5. الخرائط الذهنية (Mind Maps)
- ضع المفهوم الرئيسي في الوسط
- ارسم فروعاً للمفاهيم الفرعية
- استخدم ألواناً وصوراً
- ممتازة للمواد الكبيرة (تاريخ، إدارة، طب)

## كيف تذاكر حسب نوع الامتحان

### Multiple Choice (اختيار من متعدد)
:::tip
- اقرأ السؤال *كاملاً* قبل النظر للخيارات
- استبعد الإجابات الواضحة الخاطئة
- إذا حائر بين خيارين، اختر الأقرب لما درست
- **تخمين** أفضل من ترك السؤال فارغاً (إلا إذا كان فيه خصم)
:::

### Essay (مقالي)
:::tip
- اقرأ السؤال جيداً وحدد *الكلمة المفتاحية* (Discuss, Compare, Analyze, Evaluate)
- خصص 5 دقائق للتخطيط
- اتبع بنية: Introduction + 3 Body + Conclusion
- استخدم Linking Words
- اقتبس من المراجع التي درستها
:::

### Short Answer (إجابة قصيرة)
:::tip
- أجب مباشرة بدون مقدمات طويلة
- استخدم *الكلمات المفتاحية* في إجابتك
- 3-5 جمل عادة كافية
:::

### Calculations (مسائل حسابية)
:::tip
- اكتب القانون أولاً
- اكتب الوحدات
- اشرح خطواتك (للحصول على Partial Credit)
- راجع الإجابة منطقياً (هل القيمة معقولة؟)
:::

### Open Book (الكتاب مفتوح)
:::warning
لا تعتقد أنه أسهل! يكون **أصعب** عادة.
- جهّز الفصول بإشارات (sticky notes)
- اعمل فهرساً سريعاً
- لا تضيع الوقت في البحث — اعرف *أين* كل معلومة
:::

## إدارة الوقت يوم الامتحان

### قبل الامتحان (15 دقيقة):
- اقرأ ملخصك سريعاً
- لا تتعلم شيئاً جديداً (يسبب توتراً)
- اشرب ماءً
- تنفّس عميقاً 5 مرات

### أثناء الامتحان (مثال 3 ساعات):
:::example
- **أول 5 دقائق**: اقرأ كل الأسئلة
- **التالي 10 دقائق**: حدد ترتيب الحل والوقت لكل سؤال
- **ثم**: ابدأ بالأسهل والأعلى درجة
- **آخر 10 دقائق**: راجع الإجابات
- **آخر 5 دقائق**: تأكد من الاسم والرقم وأسئلة لم تجاوب
:::

### قاعدة الوقت:
:::rule
إذا الامتحان 3 ساعات و4 أسئلة بدرجات متساوية:
- 40 دقيقة لكل سؤال
- 20 دقيقة احتياط للمراجعة والصعب
:::

## ماذا لو لم تعرف الإجابة؟

### استراتيجيات نجاة:
:::tip
1. **لا تتركها فارغة** (إلا في خصم)
2. **اكتب ما تعرفه** عن الموضوع المرتبط
3. **استخدم Common Sense** للتخمين الذكي
4. **انتقل للسؤال التالي** وعُد لاحقاً
5. **إذا اختيار من متعدد**: استبعد ما تعرفه أنه خطأ
:::

## إدارة التوتر

### قبل الامتحان:
:::tip
- **نَم 7-8 ساعات** — التعب يقلل الذاكرة 40%
- **تجنب الكافيين الزائد** — يزيد التوتر
- **مارس الرياضة** — تقلل القلق
- **تخيّل النجاح** — العقل يصدّق ما تتخيله
:::

### أثناء الامتحان:
:::tip
- **تنفّس عميقاً** عند الشعور بالتوتر
- **لا تنظر للزملاء** — قد يكونوا مخطئين
- **قسّم السؤال الكبير** إلى أجزاء صغيرة
- **تذكّر**: الامتحان ليس نهاية العالم
:::

## أخطاء قاتلة يجب تجنبها

:::warning
1. **السهر ليلة الامتحان** → قلة تركيز
2. **تخطي الفطور** → ضعف ذاكرة
3. **مذاكرة جماعية في يوم الامتحان** → ارتباك
4. **عدم قراءة السؤال جيداً** → إجابة خاطئة
5. **التركيز على سؤال واحد** → ضياع الوقت
6. **النسيان مراجعة** → أخطاء غبية
7. **عدم كتابة الاسم والرقم** → خسارة الورقة!
:::

## نصائح خاصة بالامتحانات الإنجليزية

### للأسئلة المقالية:
:::tip
- استخدم **Topic Sentences** واضحة
- اكتب بـ **Academic English** وليس Conversational
- استخدم **Linking Words** كثيراً
- اقتبس من المراجع: "According to Smith (2020)..."
:::

### للأسئلة التحليلية:
:::tip
- استخدم: "On one hand... On the other hand..."
- اعرض رأيك بوضوح
- ادعم كل نقطة بمثال
- لا تتردد في إظهار **التفكير النقدي**
:::

## بعد الامتحان

:::warning
**لا تناقش الإجابات مع الزملاء فوراً!** يسبب توتراً غير مفيد.
:::

### بدلاً من ذلك:
- استرح
- ركّز على الامتحان التالي
- لا تفكر في الدرجات حتى تظهر

### بعد ظهور الدرجات:
- إذا نجاحاً: احتفل بسيط ثم ركّز على الفصل التالي
- إذا رسوب: تعلّم من الأخطاء، استشر الأستاذ، خطّط أفضل

## جدول مذاكرة نموذجي (شهر قبل الامتحانات)

:::example
**يومياً:**
- 7:00 - 8:00: مراجعة المادة 1
- 9:00 - 11:00: مذاكرة جديدة المادة 2
- 11:30 - 13:00: تطبيق + تمارين المادة 2
- 15:00 - 17:00: مذاكرة المادة 3
- 17:30 - 19:00: حل امتحانات سابقة
- 21:00 - 22:00: مراجعة سريعة لكل المواد

**أسبوعياً:**
- يوم الجمعة: راحة كاملة! (تجنب الاحتراق)
:::

## مصادر مساعدة

:::table
| الأداة | الفائدة |
| --- | --- |
| Anki | بطاقات للحفظ |
| Notion | تنظيم الملاحظات |
| Forest | تركيز (يحجب الهاتف) |
| Quizlet | اختبارات سريعة |
| YouTube | شرح ما لم تفهمه |
| Khan Academy | شرح إضافي |
| Coursera | محاضرات تكميلية |
:::

## كلمة أخيرة

:::tip
امتحانات الجامعة ليست نهاية العالم، لكنها مهمة. ادرس بذكاء، خطّط جيداً، نَم كفاية، ثق بنفسك. الذي يستحضر بانتظام لا يقلق يوم الامتحان.
:::

## الخلاصة

النجاح في الامتحانات الجامعية = خطة مبكرة + مذاكرة ذكية + إدارة وقت + ثقة. اتبع هذا الدليل، التزم بالخطة، وستحصل على درجات تفخر بها.
`,
  },
];

const cleaned = guides.filter(g => !existingSlugs.has(g.slug));
console.log(`Existing: ${existing.length}, new to add: ${cleaned.length} (skipped ${guides.length - cleaned.length} duplicates)`);

const out = [...existing, ...cleaned.map(g => ({
  ...g,
  content_en: null,
  views: 0,
  status: 'published',
}))];

writeFileSync(file, JSON.stringify(out, null, 2), 'utf8');
console.log(`Wrote ${out.length} total articles to ${file}`);
