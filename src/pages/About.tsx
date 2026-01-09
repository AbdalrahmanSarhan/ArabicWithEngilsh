import React from 'react';
import { motion } from 'framer-motion';
import { 
  BookOpen, Users, Target, Award, Star, MessageCircle, 
  ChevronDown, ChevronUp, Clock, ArrowLeft, Moon, Sun,
  Sparkles, Heart, Rocket
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useState } from 'react';

const About: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const teamMembers = [
    { role: 'مدربون معتمدون', desc: 'شهادات عالمية CELTA, DELTA, TEFL وخبرة 5+ سنوات', icon: Award },
    { role: 'تخصصات متنوعة', desc: 'العمل، الدراسة، IELTS, TOEFL', icon: Target },
    { role: 'نتائج مثبتة', desc: '+6,100 طالب حققوا أهدافهم اللغوية', icon: Star }
  ];

  const leadershipQuotes = [
    { 
      name: 'المدير التنفيذي', 
      role: 'المؤسس والرئيس التنفيذي', 
      text: 'هدفنا ليس فقط أن تتحدث الإنجليزية، بل أن تفكر وتبدع بها. ابدأ الآن مع مدربينا، وكن من الأوائل الذين سيختبرون منصتنا المتكاملة عند إطلاقها.',
      emoji: '👔'
    },
    { 
      name: 'المعلمة الأولى', 
      role: 'رئيسة قسم التدريب', 
      text: 'كل طالب فريد، ولذلك نصمم رحلة تعليمية مخصصة لكل شخص. نجاحك هو نجاحنا، ونحن ملتزمون بمرافقتك في كل خطوة.',
      emoji: '👩‍🏫'
    },
    { 
      name: 'مديرة التسويق', 
      role: 'مديرة التسويق والعلاقات العامة', 
      text: 'نؤمن بأن التعليم الجيد يستحق أن يصل للجميع. رسالتنا هي جعل تعلم الإنجليزية متاحاً وممتعاً للناطقين بالعربية.',
      emoji: '📢'
    }
  ];

  const faqs = [
    {
      q: 'هل المنصة الرقمية متاحة الآن؟',
      a: 'نحن حالياً في مرحلة ما قبل الإطلاق الرسمي للمنصة. في هذه الأثناء، نقدم جميع خدماتنا التعليمية بشكل مباشر وتفاعلي عبر الإنترنت مع مدربينا المحترفين. المشتركون الأوائل سيحصلون على وصول حصري ومميزات خاصة عند إطلاق المنصة.'
    },
    {
      q: 'كيف تتم الدروس حالياً؟',
      a: 'تتم الدروس بشكل مباشر (Live) عبر برامج مؤتمرات الفيديو مثل Zoom أو Google Meet. ستتلقى مواد تعليمية تفاعلية مصممة خصيصاً لدرسك، وستكون في تواصل مباشر مع مدربك.'
    },
    {
      q: 'ما الذي يميزكم طالما أن المنصة لم تنطلق بعد؟',
      a: 'تميزنا يكمن في جودة مدربينا ومنهجنا المخصص. نحن لا نبيعك تطبيقاً، بل نوفر لك مدرباً وخبيراً لغوياً يرافقك خطوة بخطوة. هذا التركيز البشري هو ما يضمن تحقيق نتائج حقيقية وسريعة.'
    },
    {
      q: 'هل يمكنني تجربة الخدمة مجاناً؟',
      a: 'بالتأكيد. نحن نقدم جلسة استشارية مجانية في حال قمت بتسجيل بأحد دوراتنا مع أحد خبرائنا لتقييم مستواك ومناقشة أهدافك، وتصميم خطة مبدئية لك.'
    },
    {
      q: 'هل أحصل على شهادة؟',
      a: 'نعم، بعد إكمال كل مستوى بنجاح، ستحصل على شهادة معتمدة من أكاديمية "عربي مع إنجليزي".'
    }
  ];

  const steps = [
    { 
      num: 1, 
      title: 'تواصل معنا وحدد أهدافك', 
      desc: 'املأ نموذج الاهتمام على موقعنا أو تواصل معنا مباشرة. أخبرنا عن مستواك الحالي، وما الذي تطمح لتحقيقه.',
      time: '5 دقائق',
      icon: MessageCircle
    },
    { 
      num: 2, 
      title: 'احصل على استشارة مجانية', 
      desc: 'سيقوم أحد خبرائنا بالتواصل معك لجدولة جلسة استشارية مجانية. خلال هذه الجلسة، سنقوم بتقييم دقيق لمستواك ونصمم لك خطة تعلم مخصصة.',
      time: '30 دقيقة',
      icon: Users
    },
    { 
      num: 3, 
      title: 'ابدأ دروسك التفاعلية المباشرة', 
      desc: 'ابدأ فوراً في حضور جلساتك المباشرة مع مدربك المخصص. استمتع بمرونة كاملة في تحديد المواعيد وابدأ في تحقيق تقدم ملموس.',
      time: 'حسب جدولك',
      icon: Rocket
    }
  ];

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen doodle-bg relative" dir="rtl">
        <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-30" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="sketch-dots" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill="#3498db" opacity="0.3"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#sketch-dots)"/>
        </svg>

        <div className="relative z-10 container mx-auto px-4 py-8">
          {/* Header */}
          <header className="flex items-center justify-between mb-12">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-primary-500 sketch-border flex items-center justify-center shadow-sketch group-hover:shadow-sketch-lg transition-all">
                <BookOpen className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
              </div>
              <div>
                <h1 className="font-cairo font-bold text-xl text-sketch-ink dark:text-white">عربي مع إنجليزي</h1>
                <p className="text-xs text-sketch-pencil dark:text-gray-400">منصة تعلم اللغة الإنجليزية</p>
              </div>
            </Link>
            <div className="flex items-center gap-3">
              <button
                onClick={toggleTheme}
                className="w-10 h-10 sketch-border-sm bg-white dark:bg-dark-800 flex items-center justify-center hover:shadow-sketch transition-all"
              >
                {theme === 'dark' ? <Sun className="w-5 h-5 text-gold-500" /> : <Moon className="w-5 h-5 text-sketch-ink" />}
              </button>
              <Link to="/register" className="sketch-button text-sm py-2 px-4">
                سجل الآن
                <ArrowLeft className="w-4 h-4" />
              </Link>
            </div>
          </header>

          {/* Hero Section */}
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <span className="inline-block sketch-badge-gold text-sm mb-4">من نحن</span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-sketch-ink dark:text-white mb-4">
              كسر حواجز اللغة، وبناء جسور المستقبل
            </h2>
            <p className="text-lg text-sketch-pencil dark:text-gray-300 max-w-3xl mx-auto leading-relaxed">
              في "عربي مع إنجليزي"، نحن لا نُعلّم لغة فحسب، بل نفتح أبواباً لفرص لا حدود لها. 
              انطلقنا من إيمان عميق بأن اللغة الإنجليزية هي مفتاح للنمو الشخصي والمهني.
            </p>
          </motion.section>

          {/* Vision Cards */}
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid md:grid-cols-2 gap-6 mb-16"
          >
            <div className="sketch-card p-6 bg-gradient-to-br from-primary-50 to-secondary-50 border-primary-400">
              <div className="w-14 h-14 bg-primary-100 sketch-border-sm border-primary-400 flex items-center justify-center mb-4">
                <Heart className="w-7 h-7 text-primary-600" />
              </div>
              <h3 className="text-xl font-bold text-sketch-ink dark:text-white mb-3">رسالتنا</h3>
              <p className="text-sketch-pencil dark:text-gray-300 leading-relaxed">
                قبل إطلاق منصتنا الرقمية المتكاملة، نركز اليوم على تقديم جوهر خدمتنا: 
                <span className="font-bold text-primary-600"> تعليم حقيقي وتفاعلي</span> من خلال مدربين محترفين 
                ودروس مصممة خصيصاً لتلبية احتياجاتك.
              </p>
            </div>
            <div className="sketch-card p-6 bg-gradient-to-br from-gold-50 to-secondary-50 border-gold-400">
              <div className="w-14 h-14 bg-gold-100 sketch-border-sm border-gold-400 flex items-center justify-center mb-4">
                <Target className="w-7 h-7 text-gold-600" />
              </div>
              <h3 className="text-xl font-bold text-sketch-ink dark:text-white mb-3">رؤيتنا</h3>
              <p className="text-sketch-pencil dark:text-gray-300 leading-relaxed">
                نسعى لنكون الأكاديمية الرائدة في تعليم اللغة الإنجليزية للناطقين بالعربية، 
                من خلال تقديم تجربة تعليمية شخصية ومركزة. 
                <span className="font-bold text-gold-600"> يمكنك البدء في رحلتك التعليمية معنا اليوم!</span>
              </p>
            </div>
          </motion.section>

          {/* Quote */}
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="sketch-card p-8 bg-gradient-to-r from-accent-50 to-primary-50 border-accent-400 text-center mb-16"
          >
            <Sparkles className="w-10 h-10 text-accent-500 mx-auto mb-4" />
            <blockquote className="text-xl sm:text-2xl font-bold text-sketch-ink dark:text-white mb-4 leading-relaxed">
              "هدفنا ليس فقط أن تتحدث الإنجليزية، بل أن تفكر وتبدع بها. 
              ابدأ الآن مع مدربينا، وكن من الأوائل الذين سيختبرون منصتنا المتكاملة عند إطلاقها."
            </blockquote>
            <p className="text-sketch-pencil dark:text-gray-400">— فريق عربي مع إنجليزي</p>
          </motion.section>

          {/* Team Section */}
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-16"
          >
            <div className="text-center mb-8">
              <span className="inline-block sketch-badge text-sm mb-3">فريقنا</span>
              <h3 className="text-2xl sm:text-3xl font-bold text-sketch-ink dark:text-white">
                نخبة من المدربين المحترفين في خدمتك
              </h3>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {teamMembers.map((member, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  className="card-tilted p-6 sm:p-8 text-center"
                >
                  <div className="w-20 h-20 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-lg transform -rotate-3">
                    <member.icon className="w-10 h-10 text-white" />
                  </div>
                  <h4 className="font-bold text-lg text-sketch-ink dark:text-white mb-2">{member.role}</h4>
                  <p className="text-sm text-sketch-pencil dark:text-gray-400 leading-relaxed">{member.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* Leadership Quotes Section */}
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="mb-16"
          >
            <div className="text-center mb-8">
              <span className="inline-block sketch-badge-gold text-sm mb-3">كلمة فريق القيادة</span>
              <h3 className="text-2xl sm:text-3xl font-bold text-sketch-ink dark:text-white">
                رسائل ملهمة من قادة "عربي مع إنجليزي" 💬
              </h3>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {leadershipQuotes.map((leader, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35 + i * 0.1 }}
                  className="card-floating p-6 sm:p-8 text-center"
                >
                  <div className="w-20 h-20 mx-auto mb-5 bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900 dark:to-primary-800 rounded-full flex items-center justify-center text-4xl shadow-lg">
                    {leader.emoji}
                  </div>
                  <p className="text-sketch-ink dark:text-gray-200 mb-5 leading-relaxed italic">
                    "{leader.text}"
                  </p>
                  <div className="pt-4 border-t border-primary-100 dark:border-primary-800">
                    <h4 className="font-bold text-lg text-sketch-ink dark:text-white">{leader.name}</h4>
                    <p className="text-sm text-primary-500 font-medium">{leader.role}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* How to Start */}
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-16"
          >
            <div className="text-center mb-8">
              <span className="inline-block sketch-badge-gold text-sm mb-3">كيف تبدأ</span>
              <h3 className="text-2xl sm:text-3xl font-bold text-sketch-ink dark:text-white">
                رحلتك نحو الإتقان في 3 خطوات بسيطة
              </h3>
              <p className="text-sketch-pencil dark:text-gray-400 mt-2">ابدأ رحلتك التعليمية اليوم. لا داعي لانتظار إطلاق المنصة!</p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {steps.map((step, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + i * 0.1 }}
                  className="card-ribbon p-6 sm:p-8 relative"
                >
                  <div className="absolute top-5 left-5 w-12 h-12 bg-gradient-to-br from-gold-400 to-gold-600 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg">
                    {step.num}
                  </div>
                  <div className="w-16 h-16 bg-gradient-to-br from-gold-100 to-gold-200 dark:from-gold-900 dark:to-gold-800 rounded-2xl flex items-center justify-center mb-5 mr-auto shadow-md">
                    <step.icon className="w-8 h-8 text-gold-600" />
                  </div>
                  <h4 className="font-bold text-lg text-sketch-ink dark:text-white mb-3">{step.title}</h4>
                  <p className="text-sm text-sketch-pencil dark:text-gray-400 mb-4 leading-relaxed">{step.desc}</p>
                  <div className="inline-flex items-center gap-2 text-xs bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 px-4 py-2 rounded-full">
                    <Clock className="w-4 h-4" />
                    <span className="font-medium">{step.time}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* FAQ Section */}
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mb-16"
          >
            <div className="text-center mb-8">
              <span className="inline-block sketch-badge text-sm mb-3">أسئلة شائعة</span>
              <h3 className="text-2xl sm:text-3xl font-bold text-sketch-ink dark:text-white">
                إجابات على أسئلتك
              </h3>
            </div>
            <div className="max-w-3xl mx-auto space-y-4">
              {faqs.map((faq, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + i * 0.05 }}
                  className="sketch-card overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full p-5 flex items-center justify-between text-right hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors"
                  >
                    <span className="font-bold text-sketch-ink dark:text-white">{faq.q}</span>
                    {openFaq === i ? (
                      <ChevronUp className="w-5 h-5 text-primary-500 flex-shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-sketch-pencil flex-shrink-0" />
                    )}
                  </button>
                  {openFaq === i && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      className="px-5 pb-5"
                    >
                      <p className="text-sketch-pencil dark:text-gray-400 leading-relaxed">{faq.a}</p>
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* CTA Section */}
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="sketch-card p-8 bg-gradient-to-r from-primary-500 to-primary-600 text-white text-center"
          >
            <h3 className="text-2xl sm:text-3xl font-bold mb-4">جاهز لبدء الخطوة الأولى؟</h3>
            <p className="text-primary-100 mb-6">انضم لأكثر من 6,100 طالب حققوا أهدافهم معنا</p>
            <Link 
              to="/register" 
              className="inline-flex items-center gap-2 bg-white text-primary-600 font-bold py-3 px-8 sketch-border hover:shadow-sketch-lg transition-all"
            >
              سجل اهتمامك الآن
              <ArrowLeft className="w-5 h-5" />
            </Link>
          </motion.section>

          {/* Footer */}
          <footer className="mt-16 pt-8 border-t-2 border-dashed border-sketch-border">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-sm text-sketch-pencil dark:text-gray-400">
                © 2026 عربي مع إنجليزي. جميع الحقوق محفوظة.
              </p>
              <div className="flex items-center gap-4">
                <Link to="/terms" className="text-sm text-sketch-pencil hover:text-primary-500 transition-colors">الشروط والأحكام</Link>
                <Link to="/privacy" className="text-sm text-sketch-pencil hover:text-primary-500 transition-colors">سياسة الخصوصية</Link>
                <Link to="/contact" className="text-sm text-sketch-pencil hover:text-primary-500 transition-colors">تواصل معنا</Link>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
};

export default About;
