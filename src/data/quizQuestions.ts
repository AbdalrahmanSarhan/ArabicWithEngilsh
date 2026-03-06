export type SkillCategory = 'grammar' | 'vocabulary' | 'reading' | 'expressions';
export type DifficultyLevel = 'beginner' | 'elementary' | 'intermediate' | 'advanced';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correct: number;
  category: SkillCategory;
  difficulty: DifficultyLevel;
  hint: string;
  explanation: string;
}

export interface QuizResult {
  determinedLevel: DifficultyLevel;
  overallScore: number;
  totalQuestions: number;
  categoryScores: Record<SkillCategory, { correct: number; total: number }>;
  strongAreas: SkillCategory[];
  weakAreas: SkillCategory[];
  confidence: number;
}

export interface QuizDetail {
  category: SkillCategory;
  difficulty: DifficultyLevel;
  isCorrect: boolean;
}

const categoryLabels: Record<SkillCategory, string> = {
  grammar: 'القواعد',
  vocabulary: 'المفردات',
  reading: 'القراءة',
  expressions: 'التعبيرات',
};

export { categoryLabels };

const questionBank: QuizQuestion[] = [
  // ============ GRAMMAR — BEGINNER ============
  { id: 'g-b-1', question: '"I ___ a student."', options: ['is', 'am', 'are', 'be'], correct: 1, category: 'grammar', difficulty: 'beginner', hint: 'مع I نستخدم فعل كون مختلف', explanation: 'نستخدم "am" مع الضمير I دائماً: I am' },
  { id: 'g-b-2', question: '"She ___ my sister."', options: ['am', 'are', 'is', 'be'], correct: 2, category: 'grammar', difficulty: 'beginner', hint: 'مع she نستخدم...', explanation: 'نستخدم "is" مع he, she, it: She is my sister' },
  { id: 'g-b-3', question: '"They ___ happy."', options: ['is', 'am', 'are', 'was'], correct: 2, category: 'grammar', difficulty: 'beginner', hint: 'مع they نستخدم...', explanation: 'نستخدم "are" مع they, we, you: They are happy' },
  { id: 'g-b-4', question: '"This is ___ apple."', options: ['a', 'an', 'the', 'is'], correct: 1, category: 'grammar', difficulty: 'beginner', hint: 'قبل حرف علة نستخدم...', explanation: 'نستخدم "an" قبل الكلمات التي تبدأ بحرف علة مثل a, e, i, o, u' },
  { id: 'g-b-5', question: '"I ___ not like coffee."', options: ['does', 'do', 'am', 'is'], correct: 1, category: 'grammar', difficulty: 'beginner', hint: 'مع I في النفي...', explanation: 'في المضارع البسيط نستخدم "do not" مع I, you, we, they' },

  // ============ GRAMMAR — ELEMENTARY ============
  { id: 'g-e-1', question: '"She ___ to school every day."', options: ['go', 'goes', 'going', 'gone'], correct: 1, category: 'grammar', difficulty: 'elementary', hint: 'مع she في المضارع البسيط', explanation: 'نضيف s أو es للفعل مع he/she/it في المضارع البسيط' },
  { id: 'g-e-2', question: '"There are five ___ on the table."', options: ['book', 'books', 'booking', 'booked'], correct: 1, category: 'grammar', difficulty: 'elementary', hint: 'بعد العدد five نحتاج جمع', explanation: 'مع الأعداد أكبر من واحد نستخدم صيغة الجمع: books' },
  { id: 'g-e-3', question: '"I ___ my homework yesterday."', options: ['do', 'does', 'did', 'doing'], correct: 2, category: 'grammar', difficulty: 'elementary', hint: 'yesterday تعني أمس — ماضي', explanation: 'yesterday تدل على الماضي، فنستخدم "did" كفعل مساعد ماضي' },
  { id: 'g-e-4', question: '"He ___ playing football now."', options: ['is', 'are', 'am', 'was'], correct: 0, category: 'grammar', difficulty: 'elementary', hint: 'المضارع المستمر مع he', explanation: 'المضارع المستمر: He is playing — نستخدم is مع he' },
  { id: 'g-e-5', question: '"We ___ to the park last week."', options: ['go', 'goes', 'went', 'going'], correct: 2, category: 'grammar', difficulty: 'elementary', hint: 'last week تعني الأسبوع الماضي', explanation: 'go في الماضي البسيط تصبح went: We went to the park' },

  // ============ GRAMMAR — INTERMEDIATE ============
  { id: 'g-i-1', question: '"If I ___ you, I would apologize."', options: ['am', 'was', 'were', 'be'], correct: 2, category: 'grammar', difficulty: 'intermediate', hint: 'الشرط غير الحقيقي', explanation: 'في الجملة الشرطية النوع الثاني نستخدم "were" مع جميع الضمائر' },
  { id: 'g-i-2', question: '"She has been working here ___ 2019."', options: ['for', 'since', 'from', 'at'], correct: 1, category: 'grammar', difficulty: 'intermediate', hint: 'نقطة زمنية محددة', explanation: 'since تُستخدم مع نقطة زمنية محددة (2019)، بينما for مع مدة (5 years)' },
  { id: 'g-i-3', question: '"The cake ___ by my mother yesterday."', options: ['baked', 'was baked', 'is baked', 'baking'], correct: 1, category: 'grammar', difficulty: 'intermediate', hint: 'المبني للمجهول في الماضي', explanation: 'المبني للمجهول في الماضي: was/were + past participle' },
  { id: 'g-i-4', question: '"I wish I ___ speak French."', options: ['can', 'could', 'will', 'may'], correct: 1, category: 'grammar', difficulty: 'intermediate', hint: 'بعد wish نستخدم...', explanation: 'بعد I wish نستخدم الماضي البسيط: could للقدرة' },
  { id: 'g-i-5', question: '"Neither the teacher ___ the students were late."', options: ['or', 'and', 'nor', 'but'], correct: 2, category: 'grammar', difficulty: 'intermediate', hint: 'neither يأتي معها...', explanation: 'neither...nor هي أداة ربط ثابتة تعني لا...ولا' },

  // ============ GRAMMAR — ADVANCED ============
  { id: 'g-a-1', question: '"The report needs ___ before the deadline."', options: ['to finish', 'finishing', 'to be finished', 'finish'], correct: 2, category: 'grammar', difficulty: 'advanced', hint: 'المبني للمجهول مع need', explanation: '"needs to be finished" — المبني للمجهول مع need + to be + past participle' },
  { id: 'g-a-2', question: '"Had I known earlier, I ___ differently."', options: ['would act', 'would have acted', 'will act', 'acted'], correct: 1, category: 'grammar', difficulty: 'advanced', hint: 'الشرط النوع الثالث (الماضي غير الحقيقي)', explanation: 'الشرط النوع الثالث: Had + subject + V3, would have + V3' },
  { id: 'g-a-3', question: '"She\'s the one ___ helped me."', options: ['which', 'who', 'whom', 'whose'], correct: 1, category: 'grammar', difficulty: 'advanced', hint: 'ضمير وصل للشخص كفاعل', explanation: 'who يُستخدم كفاعل للأشخاص، whom كمفعول به' },
  { id: 'g-a-4', question: '"Not only ___ he pass, but he also got the highest mark."', options: ['does', 'did', 'has', 'was'], correct: 1, category: 'grammar', difficulty: 'advanced', hint: 'Inversion بعد Not only', explanation: 'عند بدء الجملة بـ Not only يحدث قلب: Not only did he...' },
  { id: 'g-a-5', question: '"By this time next year, I ___ my degree."', options: ['finish', 'will finish', 'will have finished', 'am finishing'], correct: 2, category: 'grammar', difficulty: 'advanced', hint: 'المستقبل التام', explanation: 'By + future time → Future Perfect: will have + V3' },

  // ============ VOCABULARY — BEGINNER ============
  { id: 'v-b-1', question: 'What color is the sky on a clear day?', options: ['Red', 'Blue', 'Green', 'Yellow'], correct: 1, category: 'vocabulary', difficulty: 'beginner', hint: 'لون السماء الصافية', explanation: 'السماء الصافية لونها blue (أزرق)' },
  { id: 'v-b-2', question: 'How do you say "كتاب" in English?', options: ['Pen', 'Book', 'Table', 'Chair'], correct: 1, category: 'vocabulary', difficulty: 'beginner', hint: 'الشيء الذي نقرأ منه', explanation: 'كتاب = Book' },
  { id: 'v-b-3', question: 'Which one is a fruit?', options: ['Carrot', 'Potato', 'Apple', 'Onion'], correct: 2, category: 'vocabulary', difficulty: 'beginner', hint: 'فاكهة حمراء أو خضراء', explanation: 'Apple (تفاحة) هي فاكهة، الباقي خضروات' },
  { id: 'v-b-4', question: 'What does "teacher" mean in Arabic?', options: ['طالب', 'معلم', 'طبيب', 'مهندس'], correct: 1, category: 'vocabulary', difficulty: 'beginner', hint: 'الشخص الذي يعلّم الطلاب', explanation: 'Teacher = معلم — الشخص الذي يدرّس' },
  { id: 'v-b-5', question: '"Brother" means...', options: ['أب', 'أم', 'أخ', 'عم'], correct: 2, category: 'vocabulary', difficulty: 'beginner', hint: 'فرد من العائلة — ذكر من نفس الأبوين', explanation: 'Brother = أخ' },

  // ============ VOCABULARY — ELEMENTARY ============
  { id: 'v-e-1', question: 'What is the opposite of "hot"?', options: ['Warm', 'Cold', 'Cool', 'Mild'], correct: 1, category: 'vocabulary', difficulty: 'elementary', hint: 'عكس حار تماماً', explanation: 'عكس hot (حار) هو cold (بارد)' },
  { id: 'v-e-2', question: '"Brave" means someone who is...', options: ['Scared', 'Courageous', 'Lazy', 'Quiet'], correct: 1, category: 'vocabulary', difficulty: 'elementary', hint: 'شخص لا يخاف', explanation: 'Brave = شجاع — شخص يواجه المخاطر بدون خوف' },
  { id: 'v-e-3', question: 'A "dentist" works with...', options: ['Animals', 'Cars', 'Teeth', 'Computers'], correct: 2, category: 'vocabulary', difficulty: 'elementary', hint: 'طبيب متخصص في...', explanation: 'Dentist = طبيب أسنان — يعمل مع الأسنان (teeth)' },
  { id: 'v-e-4', question: '"Purchase" is another word for...', options: ['Sell', 'Buy', 'Return', 'Borrow'], correct: 1, category: 'vocabulary', difficulty: 'elementary', hint: 'تعني اقتناء شيء بالمال', explanation: 'Purchase = Buy = يشتري' },
  { id: 'v-e-5', question: 'The opposite of "cheap" is...', options: ['Free', 'Expensive', 'Small', 'Light'], correct: 1, category: 'vocabulary', difficulty: 'elementary', hint: 'عكس رخيص', explanation: 'عكس cheap (رخيص) هو expensive (غالي)' },

  // ============ VOCABULARY — INTERMEDIATE ============
  { id: 'v-i-1', question: '"Reluctant" means...', options: ['Eager', 'Unwilling', 'Happy', 'Confused'], correct: 1, category: 'vocabulary', difficulty: 'intermediate', hint: 'شخص لا يريد فعل شيء ما', explanation: 'Reluctant = متردد/غير راغب — unwilling to do something' },
  { id: 'v-i-2', question: '"Approximately" means...', options: ['Exactly', 'Roughly', 'Never', 'Always'], correct: 1, category: 'vocabulary', difficulty: 'intermediate', hint: 'تقريباً وليس بالضبط', explanation: 'Approximately = تقريباً — not exactly but close' },
  { id: 'v-i-3', question: 'A "deadline" is...', options: ['A type of line', 'The last date to finish', 'A road sign', 'A warning'], correct: 1, category: 'vocabulary', difficulty: 'intermediate', hint: 'مرتبط بالوقت والمهام', explanation: 'Deadline = الموعد النهائي لإتمام مهمة أو عمل' },
  { id: 'v-i-4', question: '"Versatile" describes something that is...', options: ['Broken', 'Flexible and useful', 'Expensive', 'Heavy'], correct: 1, category: 'vocabulary', difficulty: 'intermediate', hint: 'شيء متعدد الاستخدامات', explanation: 'Versatile = متعدد الاستخدامات — يمكن استخدامه بطرق كثيرة' },
  { id: 'v-i-5', question: '"To postpone" means to...', options: ['Cancel', 'Delay', 'Start', 'Finish'], correct: 1, category: 'vocabulary', difficulty: 'intermediate', hint: 'تأجيل لوقت لاحق', explanation: 'Postpone = تأجيل — to delay something to a later time' },

  // ============ VOCABULARY — ADVANCED ============
  { id: 'v-a-1', question: '"Ubiquitous" means...', options: ['Rare', 'Found everywhere', 'Hidden', 'Ancient'], correct: 1, category: 'vocabulary', difficulty: 'advanced', hint: 'شيء موجود في كل مكان', explanation: 'Ubiquitous = منتشر في كل مكان — present everywhere' },
  { id: 'v-a-2', question: '"Pragmatic" describes someone who is...', options: ['Dreamy', 'Practical', 'Lazy', 'Emotional'], correct: 1, category: 'vocabulary', difficulty: 'advanced', hint: 'شخص واقعي وعملي', explanation: 'Pragmatic = عملي/واقعي — dealing with things in a practical way' },
  { id: 'v-a-3', question: '"Ambiguous" means...', options: ['Clear', 'Open to interpretation', 'Angry', 'Simple'], correct: 1, category: 'vocabulary', difficulty: 'advanced', hint: 'يحتمل أكثر من معنى', explanation: 'Ambiguous = غامض/ملتبس — having more than one meaning' },
  { id: 'v-a-4', question: '"To exacerbate" means to...', options: ['Improve', 'Make worse', 'Ignore', 'Celebrate'], correct: 1, category: 'vocabulary', difficulty: 'advanced', hint: 'تفاقم الوضع', explanation: 'Exacerbate = يفاقم/يزيد سوءاً — to make a problem worse' },
  { id: 'v-a-5', question: '"Meticulous" means...', options: ['Careless', 'Extremely careful', 'Fast', 'Brave'], correct: 1, category: 'vocabulary', difficulty: 'advanced', hint: 'دقيق جداً في التفاصيل', explanation: 'Meticulous = دقيق للغاية — showing great attention to detail' },

  // ============ READING — BEGINNER ============
  { id: 'r-b-1', question: '"The cat is on the table." — Where is the cat?', options: ['Under the table', 'On the table', 'Next to the door', 'In the garden'], correct: 1, category: 'reading', difficulty: 'beginner', hint: 'اقرأ الجملة — on تعني فوق', explanation: 'on the table = فوق الطاولة' },
  { id: 'r-b-2', question: '"My name is Sara. I am 10 years old." — How old is Sara?', options: ['5', '10', '15', '20'], correct: 1, category: 'reading', difficulty: 'beginner', hint: 'years old تعني عمرها', explanation: 'Sara is 10 years old — عمر سارة 10 سنوات' },
  { id: 'r-b-3', question: '"I go to school at 8 o\'clock." — When does this person go to school?', options: ['At 7', 'At 8', 'At 9', 'At 10'], correct: 1, category: 'reading', difficulty: 'beginner', hint: 'at تعني في الساعة', explanation: 'at 8 o\'clock = في الساعة الثامنة' },
  { id: 'r-b-4', question: '"It is raining. I need my umbrella." — What does this person need?', options: ['A coat', 'An umbrella', 'Sunglasses', 'A hat'], correct: 1, category: 'reading', difficulty: 'beginner', hint: 'umbrella = مظلة', explanation: 'umbrella = مظلة — يحتاجها لأن المطر ينزل' },
  { id: 'r-b-5', question: '"I have two brothers and one sister." — How many siblings?', options: ['Two', 'Three', 'Four', 'One'], correct: 1, category: 'reading', difficulty: 'beginner', hint: 'اجمع الأخوة والأخوات', explanation: '2 brothers + 1 sister = 3 siblings (إخوة)' },

  // ============ READING — ELEMENTARY ============
  { id: 'r-e-1', question: '"Tom wakes up at 6 AM. He eats breakfast, then walks to school." — How does Tom get to school?', options: ['By bus', 'By car', 'He walks', 'By bicycle'], correct: 2, category: 'reading', difficulty: 'elementary', hint: 'walks تعني...', explanation: 'walks to school = يمشي إلى المدرسة' },
  { id: 'r-e-2', question: '"The store closes at 9 PM. It is now 8:30 PM." — How much time is left?', options: ['30 minutes', '1 hour', '2 hours', '15 minutes'], correct: 0, category: 'reading', difficulty: 'elementary', hint: 'احسب الفرق بين 8:30 و 9:00', explanation: 'من 8:30 إلى 9:00 = 30 دقيقة' },
  { id: 'r-e-3', question: '"She was tired, so she went to bed early." — Why did she go to bed early?', options: ['She was hungry', 'She was tired', 'She was happy', 'She was bored'], correct: 1, category: 'reading', difficulty: 'elementary', hint: 'so تعني لذلك — السبب قبلها', explanation: 'السبب: She was tired (كانت متعبة) — لذلك نامت مبكراً' },
  { id: 'r-e-4', question: '"Please bring me a glass of water. I am very thirsty." — What does this person want?', options: ['Food', 'Water', 'Juice', 'Coffee'], correct: 1, category: 'reading', difficulty: 'elementary', hint: 'a glass of water', explanation: 'يطلب كوب ماء لأنه عطشان (thirsty)' },
  { id: 'r-e-5', question: '"The movie starts at 7. We should leave at 6:30." — When should they leave?', options: ['At 7', 'At 6:30', 'At 6', 'At 7:30'], correct: 1, category: 'reading', difficulty: 'elementary', hint: 'should leave at تعني يجب المغادرة في', explanation: 'يجب المغادرة في الساعة 6:30' },

  // ============ READING — INTERMEDIATE ============
  { id: 'r-i-1', question: '"Although the weather was bad, the event went ahead as planned." — Did the event happen?', options: ['No, it was cancelled', 'Yes, it happened', 'It was postponed', 'We don\'t know'], correct: 1, category: 'reading', difficulty: 'intermediate', hint: 'went ahead = استمر', explanation: '"went ahead as planned" تعني استمر كما هو مخطط — نعم الحدث وقع' },
  { id: 'r-i-2', question: '"The manager, who has 20 years of experience, announced his retirement." — What did the manager announce?', options: ['A promotion', 'A new project', 'His retirement', 'A meeting'], correct: 2, category: 'reading', difficulty: 'intermediate', hint: 'retirement = تقاعد', explanation: 'أعلن عن تقاعده (retirement) — وهو ذو خبرة 20 سنة' },
  { id: 'r-i-3', question: '"Due to the heavy traffic, she arrived 30 minutes late." — Why was she late?', options: ['She overslept', 'Heavy traffic', 'Car broke down', 'Wrong directions'], correct: 1, category: 'reading', difficulty: 'intermediate', hint: 'Due to = بسبب', explanation: 'Due to = بسبب — السبب هو الازدحام المروري (heavy traffic)' },
  { id: 'r-i-4', question: '"The study found that people who read daily tend to have better memory." — What improves memory?', options: ['Exercise', 'Reading daily', 'Sleeping more', 'Eating well'], correct: 1, category: 'reading', difficulty: 'intermediate', hint: 'ما الذي وجدته الدراسة؟', explanation: 'الدراسة وجدت أن القراءة اليومية تحسن الذاكرة' },
  { id: 'r-i-5', question: '"Despite having little experience, she impressed everyone at the interview." — Was the interview successful?', options: ['No, she failed', 'Yes, she impressed them', 'She didn\'t attend', 'It was average'], correct: 1, category: 'reading', difficulty: 'intermediate', hint: 'impressed = أعجبت/أبهرت', explanation: 'Despite = رغم — رغم قلة خبرتها، أبهرت الجميع في المقابلة' },

  // ============ READING — ADVANCED ============
  { id: 'r-a-1', question: '"The committee\'s decision, albeit controversial, was ultimately upheld by the board." — Was the decision maintained?', options: ['No, it was rejected', 'Yes, it was upheld', 'It was modified', 'It was delayed'], correct: 1, category: 'reading', difficulty: 'advanced', hint: 'upheld = أُيّد/حُفظ', explanation: 'upheld = تم تأييده — القرار حُفظ رغم الجدل (controversial)' },
  { id: 'r-a-2', question: '"Notwithstanding the economic downturn, the company posted record profits." — How did the company perform?', options: ['Poorly', 'Average', 'Very well', 'It went bankrupt'], correct: 2, category: 'reading', difficulty: 'advanced', hint: 'record profits = أرباح قياسية', explanation: 'Notwithstanding = على الرغم من — الشركة حققت أرباحاً قياسية رغم الانكماش' },
  { id: 'r-a-3', question: '"The author\'s nuanced perspective challenges conventional wisdom on the subject." — What does the author do?', options: ['Supports common views', 'Challenges common views', 'Ignores the topic', 'Summarizes others'], correct: 1, category: 'reading', difficulty: 'advanced', hint: 'challenges conventional wisdom', explanation: 'يتحدى الحكمة التقليدية — يقدم وجهة نظر مختلفة عن السائد' },
  { id: 'r-a-4', question: '"The correlation between sleep deprivation and cognitive decline has been well-documented." — What is the relationship?', options: ['Sleep helps decline', 'Lack of sleep hurts thinking', 'More sleep causes problems', 'No relationship'], correct: 1, category: 'reading', difficulty: 'advanced', hint: 'deprivation = حرمان، cognitive = إدراكي', explanation: 'قلة النوم (sleep deprivation) مرتبطة بتراجع القدرات الإدراكية (cognitive decline)' },
  { id: 'r-a-5', question: '"The policy, which was implemented in haste, has since been subject to intense scrutiny." — How is the policy being treated?', options: ['Praised', 'Closely examined', 'Ignored', 'Expanded'], correct: 1, category: 'reading', difficulty: 'advanced', hint: 'scrutiny = تدقيق/فحص', explanation: 'subject to intense scrutiny = يخضع لتدقيق شديد — السياسة تحت المجهر' },

  // ============ EXPRESSIONS — BEGINNER ============
  { id: 'e-b-1', question: 'Someone says "How are you?" — The best response is:', options: ['I am 20', 'I am fine, thank you', 'My name is Ali', 'Yes, please'], correct: 1, category: 'expressions', difficulty: 'beginner', hint: 'سؤال عن الحال', explanation: '"How are you?" = كيف حالك — الرد: "I am fine, thank you"' },
  { id: 'e-b-2', question: '"Nice to meet you" is said when you...', options: ['Leave a place', 'Meet someone new', 'Eat food', 'Go to sleep'], correct: 1, category: 'expressions', difficulty: 'beginner', hint: 'عند مقابلة شخص لأول مرة', explanation: '"Nice to meet you" = تشرفت بمعرفتك — تقال عند التعارف' },
  { id: 'e-b-3', question: 'When you want something, you say...', options: ['Give me!', 'I want now', 'Please', 'Hey you'], correct: 2, category: 'expressions', difficulty: 'beginner', hint: 'كلمة أدب مهمة', explanation: '"Please" = من فضلك — كلمة أدب أساسية عند الطلب' },
  { id: 'e-b-4', question: '"Goodbye" means...', options: ['مرحبا', 'شكرا', 'مع السلامة', 'عفوا'], correct: 2, category: 'expressions', difficulty: 'beginner', hint: 'عند مغادرة شخص', explanation: 'Goodbye = مع السلامة — تقال عند الوداع' },
  { id: 'e-b-5', question: '"Thank you" is the same as...', options: ['Please', 'Sorry', 'Thanks', 'Hello'], correct: 2, category: 'expressions', difficulty: 'beginner', hint: 'تعبير عن الامتنان', explanation: 'Thank you = Thanks = شكراً' },

  // ============ EXPRESSIONS — ELEMENTARY ============
  { id: 'e-e-1', question: '"Could you help me?" is a polite way to...', options: ['Give an order', 'Ask for help', 'Say goodbye', 'Introduce yourself'], correct: 1, category: 'expressions', difficulty: 'elementary', hint: 'طلب مهذب', explanation: '"Could you help me?" = هل يمكنك مساعدتي — طريقة مهذبة لطلب المساعدة' },
  { id: 'e-e-2', question: '"I\'m sorry, I didn\'t catch that" means...', options: ['I dropped something', 'I didn\'t understand', 'I\'m not interested', 'I disagree'], correct: 1, category: 'expressions', difficulty: 'elementary', hint: 'catch هنا ليست بمعنى يمسك', explanation: '"didn\'t catch that" = لم أفهم/لم أسمع جيداً' },
  { id: 'e-e-3', question: '"Take care!" is said when you...', options: ['Are angry', 'Say goodbye', 'Order food', 'Start a meeting'], correct: 1, category: 'expressions', difficulty: 'elementary', hint: 'عبارة ودية عند الفراق', explanation: '"Take care!" = اعتني بنفسك — تقال عند الوداع بلطف' },
  { id: 'e-e-4', question: '"What do you do for a living?" asks about your...', options: ['Hobbies', 'Age', 'Job', 'Family'], correct: 2, category: 'expressions', difficulty: 'elementary', hint: 'for a living = لكسب العيش', explanation: '"What do you do for a living?" = ما عملك — سؤال عن المهنة' },
  { id: 'e-e-5', question: '"Never mind" means...', options: ['Always remember', 'Don\'t worry about it', 'Pay attention', 'Be careful'], correct: 1, category: 'expressions', difficulty: 'elementary', hint: 'عندما تريد أن يتجاهل الشخص الموضوع', explanation: '"Never mind" = لا بأس/لا تهتم — تعني تجاهل الأمر' },

  // ============ EXPRESSIONS — INTERMEDIATE ============
  { id: 'e-i-1', question: '"I ran into my old friend at the mall" means...', options: ['I hit my friend', 'I met my friend by chance', 'I ran with my friend', 'I avoided my friend'], correct: 1, category: 'expressions', difficulty: 'intermediate', hint: 'ran into = phrasal verb', explanation: '"ran into" = صادف/التقى صدفة — phrasal verb' },
  { id: 'e-i-2', question: '"It\'s on the tip of my tongue" means...', options: ['I\'m eating', 'I almost remember', 'I don\'t care', 'I\'m lying'], correct: 1, category: 'expressions', difficulty: 'intermediate', hint: 'عندما تحاول تذكر شيء', explanation: 'تعبير يعني "على طرف لساني" — أكاد أتذكر لكن لا أستطيع' },
  { id: 'e-i-3', question: '"Let\'s call it a day" means...', options: ['Make a phone call', 'Stop working for now', 'Start a new project', 'Rename something'], correct: 1, category: 'expressions', difficulty: 'intermediate', hint: 'في نهاية يوم العمل', explanation: '"call it a day" = نكتفي بهذا اليوم — لنتوقف عن العمل الآن' },
  { id: 'e-i-4', question: '"I\'m on the fence about it" means...', options: ['I\'m against it', 'I can\'t decide', 'I fully support it', 'I don\'t understand'], correct: 1, category: 'expressions', difficulty: 'intermediate', hint: 'الجلوس على السياج — بين خيارين', explanation: '"on the fence" = متردد — لم أتخذ قراراً بعد' },
  { id: 'e-i-5', question: '"Break the ice" means to...', options: ['Destroy something', 'Start a conversation in an awkward situation', 'Cool down', 'Be very cold'], correct: 1, category: 'expressions', difficulty: 'intermediate', hint: 'كسر الجليد في موقف اجتماعي', explanation: '"Break the ice" = كسر الجمود — بدء محادثة في موقف محرج' },

  // ============ EXPRESSIONS — ADVANCED ============
  { id: 'e-a-1', question: '"It\'s raining cats and dogs" means...', options: ['Animals are falling', 'It\'s raining heavily', 'Pets are outside', 'The weather is nice'], correct: 1, category: 'expressions', difficulty: 'advanced', hint: 'تعبير اصطلاحي عن المطر', explanation: 'تعبير مجازي = المطر غزير جداً — it\'s raining very heavily' },
  { id: 'e-a-2', question: '"The ball is in your court" means...', options: ['You should play sports', 'It\'s your decision now', 'The game is over', 'You lost'], correct: 1, category: 'expressions', difficulty: 'advanced', hint: 'من عالم التنس — الكرة في ملعبك', explanation: '"The ball is in your court" = الكرة في ملعبك — القرار بيدك الآن' },
  { id: 'e-a-3', question: '"To turn a blind eye" means to...', options: ['Become blind', 'Pretend not to see', 'Look carefully', 'Close your eyes'], correct: 1, category: 'expressions', difficulty: 'advanced', hint: 'يغض الطرف عن شيء', explanation: '"Turn a blind eye" = يغض الطرف — يتجاهل شيئاً عمداً' },
  { id: 'e-a-4', question: '"A blessing in disguise" refers to...', options: ['A hidden curse', 'Something bad that turns out good', 'A costume party', 'A religious event'], correct: 1, category: 'expressions', difficulty: 'advanced', hint: 'نعمة مخفية', explanation: '"A blessing in disguise" = نعمة متنكرة — شيء يبدو سيئاً لكنه خير في النهاية' },
  { id: 'e-a-5', question: '"To bite off more than you can chew" means to...', options: ['Eat too much', 'Take on more than you can handle', 'Be greedy', 'Chew slowly'], correct: 1, category: 'expressions', difficulty: 'advanced', hint: 'عض أكثر مما تستطيع مضغه', explanation: 'تحمّل مسؤولية أكثر من طاقتك — taking on too much responsibility' },
];

function shuffle<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

const levelOrder: DifficultyLevel[] = ['beginner', 'elementary', 'intermediate', 'advanced'];

function getAdjacentLevels(level: DifficultyLevel): DifficultyLevel[] {
  const idx = levelOrder.indexOf(level);
  const levels: DifficultyLevel[] = [level];
  if (idx > 0) levels.push(levelOrder[idx - 1]);
  if (idx < levelOrder.length - 1) levels.push(levelOrder[idx + 1]);
  return levels;
}

export function getAdaptiveQuiz(startingLevel: DifficultyLevel): QuizQuestion[] {
  const categories: SkillCategory[] = ['grammar', 'vocabulary', 'reading', 'expressions'];
  const adjacentLevels = getAdjacentLevels(startingLevel);
  const selectedQuestions: QuizQuestion[] = [];

  for (const cat of categories) {
    const primaryPool = questionBank.filter(q => q.category === cat && q.difficulty === startingLevel);
    const adjacentPool = questionBank.filter(q => q.category === cat && adjacentLevels.includes(q.difficulty) && q.difficulty !== startingLevel);

    const shuffledPrimary = shuffle(primaryPool);
    const shuffledAdjacent = shuffle(adjacentPool);

    if (shuffledPrimary.length >= 1) selectedQuestions.push(shuffledPrimary[0]);
    if (shuffledAdjacent.length >= 1) selectedQuestions.push(shuffledAdjacent[0]);
    else if (shuffledPrimary.length >= 2) selectedQuestions.push(shuffledPrimary[1]);
  }

  return shuffle(selectedQuestions);
}

export function getAdaptiveNextQuestion(
  category: SkillCategory,
  currentLevel: DifficultyLevel,
  performanceSoFar: { correct: number; total: number },
  usedIds: string[]
): QuizQuestion | null {
  let targetLevel = currentLevel;
  if (performanceSoFar.total >= 2) {
    const ratio = performanceSoFar.correct / performanceSoFar.total;
    const idx = levelOrder.indexOf(currentLevel);
    if (ratio >= 0.75 && idx < levelOrder.length - 1) {
      targetLevel = levelOrder[idx + 1];
    } else if (ratio <= 0.25 && idx > 0) {
      targetLevel = levelOrder[idx - 1];
    }
  }

  const pool = questionBank.filter(q =>
    q.category === category &&
    q.difficulty === targetLevel &&
    !usedIds.includes(q.id)
  );

  if (pool.length === 0) {
    const fallback = questionBank.filter(q =>
      q.category === category &&
      !usedIds.includes(q.id)
    );
    return fallback.length > 0 ? shuffle(fallback)[0] : null;
  }

  return shuffle(pool)[0];
}

export function calculateDetailedScore(
  questions: QuizQuestion[],
  answers: (number | null)[]
): QuizResult {
  const categoryScores: Record<SkillCategory, { correct: number; total: number }> = {
    grammar: { correct: 0, total: 0 },
    vocabulary: { correct: 0, total: 0 },
    reading: { correct: 0, total: 0 },
    expressions: { correct: 0, total: 0 },
  };

  let overallCorrect = 0;
  const levelScores: Record<DifficultyLevel, { correct: number; total: number }> = {
    beginner: { correct: 0, total: 0 },
    elementary: { correct: 0, total: 0 },
    intermediate: { correct: 0, total: 0 },
    advanced: { correct: 0, total: 0 },
  };

  questions.forEach((q, i) => {
    const isCorrect = answers[i] === q.correct;
    categoryScores[q.category].total += 1;
    levelScores[q.difficulty].total += 1;
    if (isCorrect) {
      categoryScores[q.category].correct += 1;
      levelScores[q.difficulty].correct += 1;
      overallCorrect += 1;
    }
  });

  let determinedLevel: DifficultyLevel = 'beginner';
  const ratio = overallCorrect / questions.length;

  if (ratio >= 0.85) {
    determinedLevel = 'advanced';
  } else if (ratio >= 0.625) {
    determinedLevel = 'intermediate';
  } else if (ratio >= 0.375) {
    determinedLevel = 'elementary';
  } else {
    determinedLevel = 'beginner';
  }

  for (const lvl of [...levelOrder].reverse()) {
    const ls = levelScores[lvl];
    if (ls.total > 0 && ls.correct / ls.total >= 0.5) {
      const lvlIdx = levelOrder.indexOf(lvl);
      const detIdx = levelOrder.indexOf(determinedLevel);
      if (lvlIdx > detIdx) {
        determinedLevel = lvl;
      }
      break;
    }
  }

  const strongAreas: SkillCategory[] = [];
  const weakAreas: SkillCategory[] = [];
  const allCategories: SkillCategory[] = ['grammar', 'vocabulary', 'reading', 'expressions'];

  for (const cat of allCategories) {
    const cs = categoryScores[cat];
    if (cs.total === 0) continue;
    const catRatio = cs.correct / cs.total;
    if (catRatio >= 0.75) strongAreas.push(cat);
    else if (catRatio < 0.5) weakAreas.push(cat);
  }

  const answeredCount = answers.filter(a => a !== null).length;
  let confidence = Math.round((answeredCount / questions.length) * 100);
  if (questions.length >= 8) confidence = Math.min(confidence, 95);
  if (overallCorrect === 0 || overallCorrect === questions.length) confidence = Math.max(confidence - 10, 60);

  return {
    determinedLevel,
    overallScore: overallCorrect,
    totalQuestions: questions.length,
    categoryScores,
    strongAreas,
    weakAreas,
    confidence,
  };
}
