import React, { useState, useEffect } from 'react';
import {
  Plane, BarChart3, Users, TrendingUp, Trophy, Edit, Trash2, Plus,
  Save, X, Eye, EyeOff, Loader2, RefreshCw, Settings,
  CheckCircle, AlertTriangle, UserPlus, BookOpen, ChevronRight,
  Star, Image as ImageIcon, Globe, MessageSquare, ArrowRight
} from 'lucide-react';

interface OptionForm { textEn: string; textAr: string; isCorrect: boolean; feedbackEn: string; feedbackAr: string; }
interface PhraseForm { phraseEn: string; meaningAr: string; example: string; }

type SkillCategory = "grammar" | "vocabulary" | "conversation" | "politeness" | "negotiation" | "emergency";

const SKILL_OPTIONS: { value: SkillCategory; label: string }[] = [
  { value: "grammar", label: "القواعد" },
  { value: "vocabulary", label: "المفردات" },
  { value: "conversation", label: "المحادثة" },
  { value: "politeness", label: "الأدب واللباقة" },
  { value: "negotiation", label: "التفاوض" },
  { value: "emergency", label: "حالات الطوارئ" },
];

interface Scenario {
  id: string;
  adventureId: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  icon: string;
  skillCategories: SkillCategory[];
  options: OptionForm[];
  learnedPhrases: PhraseForm[];
  sortOrder: number;
  isActive: boolean;
  imageUrl?: string;
  timeLabel?: string;
}

interface AdventureItem {
  id: string;
  slug: string;
  titleAr: string;
  titleEn: string;
  heroBadgeAr: string;
  heroTitleAr: string;
  heroSubtitleAr: string;
  heroImage: string;
  heroImageAlt: string;
  fromCode: string;
  fromCity: string;
  toCode: string;
  toCity: string;
  stationsLabelAr: string;
  stampLocationLabel: string;
  passportTitleAr: string;
  passportSubtitleAr: string;
  ctaButtonAr: string;
  loadingTextAr: string;
  completionTitleAr: string;
  guideName: string;
  guideRoleAr: string;
  guideAvatar: string;
  introDialogue: string;
  scenarioDialogues: string[];
  correctReactions: string[];
  wrongReactions: string[];
  leadCaptureDialogue: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string[];
  durationMinutes: number;
  crmTags: string[];
  recommendedCourseIds: string[];
  recommendedEbookIds: string[];
  relatedArticleIds: string[];
  weakSkillCourseMap: Record<string, string>;
  discountPercent: number;
  isActive: boolean;
  isDefault: boolean;
  sortOrder: number;
  scenariosCount?: number;
}

interface PickerCourse { id: string; nameAr: string; courseType?: string; }
interface PickerEbook { id: string; titleAr: string; slug: string; }
interface PickerArticle { id: string; titleAr: string; slug: string; }

interface Stats {
  totalStarted: number;
  totalCompleted: number;
  completionRate: number;
  avgScore: number;
  registrationConversions: number;
  conversionRate: number;
  scenarioErrors: { id: string; title: string; errors: number }[];
  recentResults: { id: string; name: string; email: string; score: number; completedAt: string }[];
}

interface ScenarioEditForm {
  titleAr: string; titleEn: string; descriptionAr: string; descriptionEn: string;
  icon: string; skillCategories: SkillCategory[]; options: OptionForm[];
  learnedPhrases: PhraseForm[]; sortOrder: number;
  imageUrl: string; timeLabel: string;
}

const emptyOption = (): OptionForm => ({ textEn: '', textAr: '', isCorrect: false, feedbackEn: '', feedbackAr: '' });
const emptyPhrase = (): PhraseForm => ({ phraseEn: '', meaningAr: '', example: '' });

const emptyAdventure = (): Partial<AdventureItem> => ({
  slug: '', titleAr: '', titleEn: '',
  heroBadgeAr: 'مغامرة تعلم تفاعلية',
  heroTitleAr: '', heroSubtitleAr: '', heroImage: '', heroImageAlt: '',
  fromCode: 'AMM', fromCity: 'عَمّان', toCode: '', toCity: '',
  stationsLabelAr: 'محطات الرحلة',
  stampLocationLabel: 'ADVENTURE',
  passportTitleAr: 'جواز سفر المغامرة',
  passportSubtitleAr: 'أختام رحلتك',
  ctaButtonAr: 'ابدأ المغامرة الآن',
  loadingTextAr: 'جارٍ تحميل رحلتك...',
  completionTitleAr: 'أحسنت! أتممت المغامرة',
  guideName: 'سارة', guideRoleAr: 'مرافقتك',
  guideAvatar: '/images/adventure/guide-sarah.png',
  introDialogue: '', scenarioDialogues: [],
  correctReactions: [], wrongReactions: [],
  leadCaptureDialogue: '', seoTitle: '', seoDescription: '',
  seoKeywords: [], durationMinutes: 5, crmTags: [],
  recommendedCourseIds: [], recommendedEbookIds: [], relatedArticleIds: [],
  weakSkillCourseMap: {}, discountPercent: 0,
  isActive: true, isDefault: false, sortOrder: 0,
});

const SKILL_LABELS_AR: Record<string, string> = {
  grammar: 'القواعد',
  vocabulary: 'المفردات',
  conversation: 'المحادثة',
  politeness: 'الأدب واللباقة',
  negotiation: 'التفاوض',
  emergency: 'حالات الطوارئ',
};

const Adventure: React.FC = () => {
  const [adventures, setAdventures] = useState<AdventureItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tab, setTab] = useState<'overview' | 'scenarios' | 'stats' | 'results'>('overview');
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [results, setResults] = useState<{ id: string; name: string; email: string; phone?: string; survivalScore: number; createdAt: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingScenarioId, setEditingScenarioId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<ScenarioEditForm | null>(null);
  const [creatingNewScenario, setCreatingNewScenario] = useState(false);
  const [advForm, setAdvForm] = useState<Partial<AdventureItem> | null>(null);
  const [advFormError, setAdvFormError] = useState<string>('');
  const [advFormSaving, setAdvFormSaving] = useState(false);
  const [creatingAdventure, setCreatingAdventure] = useState(false);
  const [pickerCourses, setPickerCourses] = useState<PickerCourse[]>([]);
  const [pickerEbooks, setPickerEbooks] = useState<PickerEbook[]>([]);
  const [pickerArticles, setPickerArticles] = useState<PickerArticle[]>([]);

  const selected = adventures.find(a => a.id === selectedId) || null;

  useEffect(() => {
    (async () => {
      try {
        const [cRes, eRes, aRes] = await Promise.all([
          fetch('/api/courses'), fetch('/api/ebooks'), fetch('/api/articles'),
        ]);
        if (cRes.ok) {
          const data = await cRes.json();
          const list = Array.isArray(data) ? data : (data.courses || []);
          setPickerCourses(list.map((c: any) => ({ id: c.id, nameAr: c.nameAr, courseType: c.courseType })));
        }
        if (eRes.ok) {
          const data = await eRes.json();
          const list = Array.isArray(data) ? data : (data.ebooks || []);
          setPickerEbooks(list.map((e: any) => ({ id: e.id, titleAr: e.titleAr, slug: e.slug })));
        }
        if (aRes.ok) {
          const data = await aRes.json();
          const list = Array.isArray(data) ? data : (data.articles || []);
          setPickerArticles(list.map((row: any) => {
            const a = row?.article ? row.article : row;
            return { id: a.id, titleAr: a.titleAr, slug: a.slug };
          }).filter((a: any) => a.id && a.titleAr));
        }
      } catch (e) { console.error('picker load failed', e); }
    })();
  }, []);

  const fetchAdventures = async () => {
    try {
      const res = await fetch('/api/admin/adventures', { credentials: 'include' });
      if (res.ok) setAdventures(await res.json());
    } catch (e) { console.error(e); }
  };

  const fetchScopedData = async (advId: string) => {
    try {
      const [scenariosRes, statsRes, resultsRes] = await Promise.all([
        fetch(`/api/admin/adventure/scenarios?adventureId=${advId}`, { credentials: 'include' }),
        fetch(`/api/admin/adventure/stats?adventureId=${advId}`, { credentials: 'include' }),
        fetch(`/api/admin/adventure/results?adventureId=${advId}`, { credentials: 'include' }),
      ]);
      if (scenariosRes.ok) setScenarios(await scenariosRes.json());
      if (statsRes.ok) setStats(await statsRes.json());
      if (resultsRes.ok) setResults(await resultsRes.json());
    } catch (e) { console.error(e); }
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      await fetchAdventures();
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (selectedId) {
      fetchScopedData(selectedId);
      const adv = adventures.find(a => a.id === selectedId);
      if (adv) setAdvForm({ ...adv });
    } else {
      setScenarios([]); setStats(null); setResults([]);
      setAdvForm(null); setEditingScenarioId(null); setEditForm(null);
      setCreatingNewScenario(false);
    }
  }, [selectedId, adventures]);

  const refreshAll = async () => {
    setLoading(true);
    await fetchAdventures();
    if (selectedId) await fetchScopedData(selectedId);
    setLoading(false);
  };

  const handleSelectAdventure = (id: string) => {
    setSelectedId(id);
    setTab('overview');
  };

  const handleBackToList = () => {
    setSelectedId(null);
    setCreatingAdventure(false);
  };

  const handleStartCreateAdventure = () => {
    setCreatingAdventure(true);
    setSelectedId(null);
    setAdvForm(emptyAdventure());
    setAdvFormError('');
  };

  const handleSaveAdventure = async () => {
    if (!advForm) return;
    setAdvFormError('');
    setAdvFormSaving(true);
    try {
      const isNew = creatingAdventure;
      const url = isNew ? '/api/admin/adventures' : `/api/admin/adventures/${selectedId}`;
      const method = isNew ? 'POST' : 'PUT';
      const res = await fetch(url, {
        method, headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(advForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setAdvFormError(data.message || 'حدث خطأ');
        return;
      }
      await fetchAdventures();
      if (isNew) {
        setCreatingAdventure(false);
        setSelectedId(data.id);
      }
    } catch (e) {
      setAdvFormError('فشل الاتصال بالخادم');
    } finally {
      setAdvFormSaving(false);
    }
  };

  const handleDeleteAdventure = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذه المغامرة؟ سيتم حذف جميع السيناريوهات والنتائج المرتبطة.')) return;
    try {
      const res = await fetch(`/api/admin/adventures/${id}`, { method: 'DELETE', credentials: 'include' });
      const data = await res.json();
      if (!res.ok) {
        alert(data.message || 'فشل الحذف');
        return;
      }
      if (selectedId === id) setSelectedId(null);
      await fetchAdventures();
    } catch (e) { console.error(e); }
  };

  const handleToggleScenarioActive = async (id: string, isActive: boolean) => {
    try {
      await fetch(`/api/admin/adventure/scenarios/${id}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ isActive: !isActive }),
      });
      if (selectedId) fetchScopedData(selectedId);
    } catch (e) { console.error(e); }
  };

  const startEditingScenario = (s: Scenario) => {
    setEditingScenarioId(s.id);
    setCreatingNewScenario(false);
    setEditForm({
      titleAr: s.titleAr, titleEn: s.titleEn,
      descriptionAr: s.descriptionAr, descriptionEn: s.descriptionEn,
      icon: s.icon,
      skillCategories: s.skillCategories || ['grammar'],
      options: s.options.map(o => ({ ...o })),
      learnedPhrases: s.learnedPhrases.map(p => ({ phraseEn: p.phraseEn, meaningAr: p.meaningAr, example: p.example || '' })),
      sortOrder: s.sortOrder,
      imageUrl: s.imageUrl || '',
      timeLabel: s.timeLabel || '',
    });
  };

  const cancelEditingScenario = () => {
    setEditingScenarioId(null);
    setEditForm(null);
    setCreatingNewScenario(false);
  };

  const saveScenario = async (id: string) => {
    if (!editForm) return;
    try {
      await fetch(`/api/admin/adventure/scenarios/${id}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        credentials: 'include', body: JSON.stringify(editForm),
      });
      cancelEditingScenario();
      if (selectedId) fetchScopedData(selectedId);
    } catch (e) { console.error(e); }
  };

  const deleteScenario = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا السيناريو؟')) return;
    try {
      await fetch(`/api/admin/adventure/scenarios/${id}`, { method: 'DELETE', credentials: 'include' });
      if (selectedId) fetchScopedData(selectedId);
    } catch (e) { console.error(e); }
  };

  const startCreatingScenario = () => {
    setCreatingNewScenario(true);
    setEditingScenarioId(null);
    setEditForm({
      titleAr: '', titleEn: '', descriptionAr: '', descriptionEn: '',
      icon: 'MapPin', skillCategories: ['grammar'],
      options: [emptyOption(), emptyOption(), emptyOption()],
      learnedPhrases: [emptyPhrase()],
      sortOrder: scenarios.length + 1,
      imageUrl: '', timeLabel: '',
    });
  };

  const handleCreateScenarioSave = async () => {
    if (!editForm || !selectedId) return;
    try {
      await fetch('/api/admin/adventure/scenarios', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ ...editForm, adventureId: selectedId }),
      });
      cancelEditingScenario();
      if (selectedId) fetchScopedData(selectedId);
    } catch (e) { console.error(e); }
  };

  const updateOption = (idx: number, field: keyof OptionForm, value: string | boolean) => {
    if (!editForm) return;
    const newOptions = [...editForm.options];
    if (field === 'isCorrect' && value === true) {
      newOptions.forEach((o, i) => { o.isCorrect = i === idx; });
    } else {
      newOptions[idx] = { ...newOptions[idx], [field]: value };
    }
    setEditForm({ ...editForm, options: newOptions });
  };

  const addOption = () => { if (editForm) setEditForm({ ...editForm, options: [...editForm.options, emptyOption()] }); };
  const removeOption = (idx: number) => { if (editForm && editForm.options.length > 2) setEditForm({ ...editForm, options: editForm.options.filter((_, i) => i !== idx) }); };
  const updatePhrase = (idx: number, field: keyof PhraseForm, value: string) => {
    if (!editForm) return;
    const newPhrases = [...editForm.learnedPhrases];
    newPhrases[idx][field] = value;
    setEditForm({ ...editForm, learnedPhrases: newPhrases });
  };
  const addPhrase = () => { if (editForm) setEditForm({ ...editForm, learnedPhrases: [...editForm.learnedPhrases, emptyPhrase()] }); };
  const removePhrase = (idx: number) => { if (editForm && editForm.learnedPhrases.length > 1) setEditForm({ ...editForm, learnedPhrases: editForm.learnedPhrases.filter((_, i) => i !== idx) }); };

  const updateAdvField = <K extends keyof AdventureItem>(field: K, value: AdventureItem[K]) => {
    if (!advForm) return;
    setAdvForm({ ...advForm, [field]: value });
  };

  const updateAdvArrayField = (field: 'scenarioDialogues' | 'correctReactions' | 'wrongReactions' | 'seoKeywords' | 'crmTags', value: string) => {
    if (!advForm) return;
    const arr = value.split('\n').map(s => s.trim()).filter(Boolean);
    setAdvForm({ ...advForm, [field]: arr });
  };

  if (loading && !selected && !creatingAdventure) {
    return (<div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-500" /></div>);
  }

  if (!selected && !creatingAdventure) {
    return (
      <div className="space-y-6" dir="rtl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold font-cairo text-sketch-ink dark:text-white flex items-center gap-2">
              <Plane className="w-6 h-6 text-primary-500" />
              المغامرات التفاعلية
            </h1>
            <p className="text-sm text-sketch-pencil dark:text-gray-400 mt-1">إدارة جميع المغامرات: المحتوى، السيناريوهات، الإحصائيات</p>
          </div>
          <div className="flex gap-2">
            <button onClick={refreshAll} className="sketch-border-sm p-2 hover:bg-gray-50 dark:hover:bg-dark-700 rounded-lg" title="تحديث">
              <RefreshCw className="w-4 h-4 text-sketch-pencil dark:text-gray-400" />
            </button>
            <button onClick={handleStartCreateAdventure} className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-xl text-sm font-bold hover:bg-primary-600">
              <Plus className="w-4 h-4" />
              مغامرة جديدة
            </button>
          </div>
        </div>

        {adventures.length === 0 ? (
          <div className="sketch-card p-10 text-center">
            <Plane className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-sketch-pencil dark:text-gray-400 mb-4">لا توجد مغامرات بعد</p>
            <button onClick={handleStartCreateAdventure} className="px-5 py-2 bg-primary-500 text-white rounded-xl text-sm font-bold hover:bg-primary-600">إنشاء أول مغامرة</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {adventures.map(adv => (
              <div key={adv.id} className={`sketch-card overflow-hidden transition-all hover:shadow-lg ${!adv.isActive ? 'opacity-60' : ''}`}>
                <div className="relative h-32 bg-gray-100 dark:bg-dark-700 overflow-hidden">
                  {adv.heroImage ? (
                    <img src={adv.heroImage} alt={adv.titleAr} className="w-full h-full object-cover" />
                  ) : (<div className="w-full h-full flex items-center justify-center text-gray-300"><ImageIcon className="w-10 h-10" /></div>)}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-2 right-2 left-2 flex items-center justify-between">
                    <h3 className="text-white font-bold text-base drop-shadow-md">{adv.titleAr}</h3>
                    <div className="flex gap-1">
                      {adv.isDefault && (<span className="px-2 py-0.5 bg-amber-500 text-white text-[10px] font-bold rounded-full flex items-center gap-1"><Star className="w-2.5 h-2.5" />افتراضية</span>)}
                      {!adv.isActive && (<span className="px-2 py-0.5 bg-gray-500 text-white text-[10px] font-bold rounded-full">معطلة</span>)}
                    </div>
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-3 text-xs text-sketch-pencil dark:text-gray-400 mb-3">
                    <span className="flex items-center gap-1"><Globe className="w-3 h-3" />{adv.slug}</span>
                    <span className="flex items-center gap-1"><BookOpen className="w-3 h-3" />{adv.scenariosCount || 0} سيناريو</span>
                    <span className="flex items-center gap-1">{adv.fromCode} ← {adv.toCode}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => handleSelectAdventure(adv.id)} className="flex-1 px-3 py-2 bg-primary-500 text-white rounded-lg text-xs font-bold hover:bg-primary-600 flex items-center justify-center gap-1">
                      <Settings className="w-3.5 h-3.5" />إدارة
                      <ChevronRight className="w-3 h-3 rtl:rotate-180" />
                    </button>
                    <a href={adv.isDefault ? '/adventure' : `/adventure/${adv.slug}`} target="_blank" rel="noreferrer" className="px-3 py-2 bg-gray-100 dark:bg-dark-700 text-sketch-pencil dark:text-gray-400 rounded-lg text-xs font-bold hover:bg-gray-200 dark:hover:bg-dark-600">
                      <Eye className="w-3.5 h-3.5" />
                    </a>
                    {!adv.isDefault && (
                      <button onClick={() => handleDeleteAdventure(adv.id)} className="px-3 py-2 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-lg text-xs font-bold hover:bg-red-100 dark:hover:bg-red-900/40">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (creatingAdventure && advForm) {
    return (
      <div className="space-y-6" dir="rtl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={handleBackToList} className="p-2 hover:bg-gray-100 dark:hover:bg-dark-700 rounded-lg">
              <ArrowRight className="w-4 h-4 text-sketch-pencil dark:text-gray-400" />
            </button>
            <div>
              <h1 className="text-2xl font-bold font-cairo text-sketch-ink dark:text-white">مغامرة جديدة</h1>
              <p className="text-sm text-sketch-pencil dark:text-gray-400 mt-1">أدخل تفاصيل المغامرة الجديدة</p>
            </div>
          </div>
        </div>
        <AdventureFormCard form={advForm} updateField={updateAdvField} updateArrayField={updateAdvArrayField} onSave={handleSaveAdventure} saving={advFormSaving} error={advFormError} isNew pickerCourses={pickerCourses} pickerEbooks={pickerEbooks} pickerArticles={pickerArticles} />
      </div>
    );
  }

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <button onClick={handleBackToList} className="p-2 hover:bg-gray-100 dark:hover:bg-dark-700 rounded-lg" title="رجوع">
            <ArrowRight className="w-4 h-4 text-sketch-pencil dark:text-gray-400" />
          </button>
          <div>
            <h1 className="text-2xl font-bold font-cairo text-sketch-ink dark:text-white flex items-center gap-2">
              <Plane className="w-6 h-6 text-primary-500" />
              {selected!.titleAr}
              {selected!.isDefault && (<span className="px-2 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-600 text-[10px] font-bold rounded-full flex items-center gap-1"><Star className="w-2.5 h-2.5" />افتراضية</span>)}
            </h1>
            <p className="text-sm text-sketch-pencil dark:text-gray-400 mt-1">/{selected!.slug}</p>
          </div>
        </div>
        <button onClick={refreshAll} className="sketch-border-sm p-2 hover:bg-gray-50 dark:hover:bg-dark-700 rounded-lg" title="تحديث">
          <RefreshCw className="w-4 h-4 text-sketch-pencil dark:text-gray-400" />
        </button>
      </div>

      <div className="flex gap-2 flex-wrap">
        {[
          { id: 'overview' as const, label: 'المحتوى والإعدادات', icon: Settings },
          { id: 'scenarios' as const, label: `السيناريوهات (${scenarios.length})`, icon: BookOpen },
          { id: 'stats' as const, label: 'الإحصائيات', icon: BarChart3 },
          { id: 'results' as const, label: 'النتائج', icon: Users },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`flex items-center gap-1.5 px-4 py-2 text-sm font-bold rounded-lg transition-colors ${tab === t.id ? 'bg-primary-500 text-white' : 'bg-gray-100 dark:bg-dark-700 text-sketch-pencil dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-dark-600'}`}>
            <t.icon className="w-4 h-4" />{t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && advForm && (
        <AdventureFormCard form={advForm} updateField={updateAdvField} updateArrayField={updateAdvArrayField} onSave={handleSaveAdventure} saving={advFormSaving} error={advFormError} isNew={false} pickerCourses={pickerCourses} pickerEbooks={pickerEbooks} pickerArticles={pickerArticles} />
      )}

      {tab === 'stats' && stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: 'بدأوا المغامرة', value: stats.totalStarted, icon: Users, color: 'text-primary-500' },
              { label: 'أكملوا المغامرة', value: stats.totalCompleted, icon: CheckCircle, color: 'text-green-500' },
              { label: 'نسبة الإكمال', value: `${stats.completionRate}%`, icon: TrendingUp, color: 'text-amber-500' },
              { label: 'متوسط الدرجة', value: `${stats.avgScore}%`, icon: Trophy, color: 'text-purple-500' },
              { label: 'سجّلوا بالكورس', value: stats.registrationConversions, icon: UserPlus, color: 'text-emerald-500' },
              { label: 'نسبة التحويل', value: `${stats.conversionRate}%`, icon: TrendingUp, color: 'text-blue-500' },
            ].map((s, i) => (
              <div key={i} className="sketch-card p-4">
                <div className="flex items-center gap-2 mb-2">
                  <s.icon className={`w-5 h-5 ${s.color}`} />
                  <span className="text-xs text-sketch-pencil dark:text-gray-400">{s.label}</span>
                </div>
                <p className="text-2xl font-bold text-sketch-ink dark:text-white">{s.value}</p>
              </div>
            ))}
          </div>

          {stats.scenarioErrors.filter(s => s.errors > 0).length > 0 && (
            <div className="sketch-card p-5">
              <h3 className="font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-500" />أكثر المواقف التي يخطئ فيها المشاركون
              </h3>
              <div className="space-y-3">
                {stats.scenarioErrors.filter(s => s.errors > 0).map((s, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <span className="text-sm text-sketch-ink dark:text-white">{s.title}</span>
                    <span className="text-sm font-bold text-red-500">{s.errors} خطأ</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'scenarios' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button onClick={startCreatingScenario} disabled={creatingNewScenario} className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-xl text-sm font-bold hover:bg-primary-600 disabled:opacity-50">
              <Plus className="w-4 h-4" />إضافة سيناريو جديد
            </button>
          </div>

          {creatingNewScenario && editForm && (
            <ScenarioFormCard
              form={editForm} setForm={setEditForm} onSave={handleCreateScenarioSave} onCancel={cancelEditingScenario}
              isNew updateOption={updateOption} addOption={addOption} removeOption={removeOption}
              updatePhrase={updatePhrase} addPhrase={addPhrase} removePhrase={removePhrase}
            />
          )}

          {scenarios.map(scenario => (
            <div key={scenario.id} className={`sketch-card p-5 ${!scenario.isActive ? 'opacity-60' : ''}`}>
              {editingScenarioId === scenario.id && editForm ? (
                <ScenarioFormCard
                  form={editForm} setForm={setEditForm} onSave={() => saveScenario(scenario.id)} onCancel={cancelEditingScenario}
                  isNew={false} updateOption={updateOption} addOption={addOption} removeOption={removeOption}
                  updatePhrase={updatePhrase} addPhrase={addPhrase} removePhrase={removePhrase}
                />
              ) : (
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="w-12 h-12 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center shrink-0 overflow-hidden">
                      {scenario.imageUrl ? (
                        <img src={scenario.imageUrl} alt={scenario.titleAr} className="w-full h-full object-cover" />
                      ) : (<Plane className="w-5 h-5 text-primary-600 dark:text-primary-400" />)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-sketch-ink dark:text-white">{scenario.titleAr}</h3>
                      <p className="text-xs text-primary-500 font-medium" dir="ltr">{scenario.titleEn}</p>
                      <p className="text-xs text-sketch-pencil dark:text-gray-400 mt-1 line-clamp-2">{scenario.descriptionAr}</p>
                      <div className="flex items-center gap-3 mt-2 text-[10px] text-sketch-pencil dark:text-gray-400">
                        <span>{scenario.options.length} خيارات</span>
                        <span>{scenario.learnedPhrases.length} عبارات</span>
                        <span>ترتيب: {scenario.sortOrder}</span>
                        {scenario.timeLabel && <span>⏰ {scenario.timeLabel}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 mr-2">
                    <button onClick={() => handleToggleScenarioActive(scenario.id, scenario.isActive)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-dark-700 rounded-lg" title={scenario.isActive ? 'إخفاء' : 'إظهار'}>
                      {scenario.isActive ? <Eye className="w-4 h-4 text-green-500" /> : <EyeOff className="w-4 h-4 text-gray-400" />}
                    </button>
                    <button onClick={() => startEditingScenario(scenario)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-dark-700 rounded-lg" title="تعديل">
                      <Edit className="w-4 h-4 text-primary-500" />
                    </button>
                    <button onClick={() => deleteScenario(scenario.id)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-dark-700 rounded-lg" title="حذف">
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}

          {scenarios.length === 0 && !creatingNewScenario && (
            <div className="sketch-card p-10 text-center">
              <BookOpen className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-sketch-pencil dark:text-gray-400">لا توجد سيناريوهات بعد</p>
            </div>
          )}
        </div>
      )}

      {tab === 'results' && (
        <div className="sketch-card p-5">
          {results.length === 0 ? (
            <div className="text-center py-10">
              <Trophy className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-sketch-pencil dark:text-gray-400">لا توجد نتائج بعد</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-dashed border-gray-200 dark:border-dark-600">
                    <th className="text-right py-2 text-sketch-pencil dark:text-gray-400 font-medium">الاسم</th>
                    <th className="text-right py-2 text-sketch-pencil dark:text-gray-400 font-medium">البريد</th>
                    <th className="text-right py-2 text-sketch-pencil dark:text-gray-400 font-medium">الهاتف</th>
                    <th className="text-right py-2 text-sketch-pencil dark:text-gray-400 font-medium">الدرجة</th>
                    <th className="text-right py-2 text-sketch-pencil dark:text-gray-400 font-medium">التاريخ</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map(r => (
                    <tr key={r.id} className="border-b border-dashed border-gray-100 dark:border-dark-700">
                      <td className="py-2 text-sketch-ink dark:text-white font-medium">{r.name}</td>
                      <td className="py-2 text-sketch-pencil dark:text-gray-400">{r.email}</td>
                      <td className="py-2 text-sketch-pencil dark:text-gray-400">{r.phone || '-'}</td>
                      <td className="py-2">
                        <span className={`font-bold ${r.survivalScore >= 70 ? 'text-green-500' : r.survivalScore >= 50 ? 'text-amber-500' : 'text-red-500'}`}>
                          {r.survivalScore}%
                        </span>
                      </td>
                      <td className="py-2 text-sketch-pencil dark:text-gray-400 text-xs">
                        {r.createdAt ? new Date(r.createdAt).toLocaleDateString('ar') : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const TextField: React.FC<{ label: string; value: string; onChange: (v: string) => void; ltr?: boolean; placeholder?: string; rows?: number; helper?: string }> = ({ label, value, onChange, ltr, placeholder, rows, helper }) => (
  <div>
    <label className="text-[11px] font-bold text-sketch-pencil dark:text-gray-400 mb-1 block">{label}</label>
    {rows ? (
      <textarea value={value} onChange={e => onChange(e.target.value)} className="sketch-input w-full text-sm" rows={rows} placeholder={placeholder} dir={ltr ? 'ltr' : undefined} />
    ) : (
      <input type="text" value={value} onChange={e => onChange(e.target.value)} className="sketch-input w-full text-sm" placeholder={placeholder} dir={ltr ? 'ltr' : undefined} />
    )}
    {helper && <p className="text-[10px] text-gray-400 mt-1">{helper}</p>}
  </div>
);

const AdventureFormCard: React.FC<{
  form: Partial<AdventureItem>;
  updateField: <K extends keyof AdventureItem>(f: K, v: AdventureItem[K]) => void;
  updateArrayField: (f: 'scenarioDialogues' | 'correctReactions' | 'wrongReactions' | 'seoKeywords' | 'crmTags', v: string) => void;
  onSave: () => void; saving: boolean; error: string; isNew: boolean;
  pickerCourses: PickerCourse[]; pickerEbooks: PickerEbook[]; pickerArticles: PickerArticle[];
}> = ({ form, updateField, updateArrayField, onSave, saving, error, isNew, pickerCourses, pickerEbooks, pickerArticles }) => {
  const toggleId = (field: 'recommendedCourseIds' | 'recommendedEbookIds' | 'relatedArticleIds', id: string) => {
    const current = (form[field] as string[] | undefined) || [];
    const next = current.includes(id) ? current.filter(x => x !== id) : [...current, id];
    updateField(field, next as any);
  };
  const updateSkillMap = (skill: string, courseId: string) => {
    const map = { ...(form.weakSkillCourseMap || {}) };
    if (!courseId) delete map[skill]; else map[skill] = courseId;
    updateField('weakSkillCourseMap', map as any);
  };
  return (
    <div className="space-y-6">
      <div className="sketch-card p-5">
        <h3 className="font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
          <Settings className="w-5 h-5 text-primary-500" />الإعدادات الأساسية
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextField label="Slug (رابط فريد)" value={form.slug || ''} onChange={v => updateField('slug', v as any)} ltr placeholder="london-72h" helper="حروف صغيرة، أرقام وشرطات فقط" />
          <TextField label="مدة المغامرة (دقيقة)" value={String(form.durationMinutes || 5)} onChange={v => updateField('durationMinutes', (parseInt(v) || 5) as any)} />
          <TextField label="العنوان بالعربي" value={form.titleAr || ''} onChange={v => updateField('titleAr', v as any)} placeholder="72 ساعة في لندن" />
          <TextField label="Title (English)" value={form.titleEn || ''} onChange={v => updateField('titleEn', v as any)} ltr placeholder="72 Hours in London" />
        </div>
        <div className="flex items-center gap-6 mt-4">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={form.isActive !== false} onChange={e => updateField('isActive', e.target.checked as any)} className="rounded" />
            <span className="text-sketch-ink dark:text-white">نشطة</span>
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={form.isDefault === true} onChange={e => updateField('isDefault', e.target.checked as any)} className="rounded" />
            <span className="text-sketch-ink dark:text-white">المغامرة الافتراضية</span>
            <span className="text-[10px] text-gray-400">(تظهر على /adventure)</span>
          </label>
          <div>
            <label className="text-[11px] font-bold text-sketch-pencil dark:text-gray-400">الترتيب</label>
            <input type="number" value={form.sortOrder || 0} onChange={e => updateField('sortOrder', (parseInt(e.target.value) || 0) as any)} className="sketch-input w-20 text-sm mr-2" />
          </div>
        </div>
      </div>

      <div className="sketch-card p-5">
        <h3 className="font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-primary-500" />صورة الـ Hero والشارة
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextField label="نص الشارة" value={form.heroBadgeAr || ''} onChange={v => updateField('heroBadgeAr', v as any)} placeholder="مغامرة تعلم تفاعلية" />
          <TextField label="رابط صورة الـ Hero" value={form.heroImage || ''} onChange={v => updateField('heroImage', v as any)} ltr placeholder="/images/adventure/london-hero.png" />
          <TextField label="عنوان الـ Hero بالعربي" value={form.heroTitleAr || ''} onChange={v => updateField('heroTitleAr', v as any)} placeholder="72 ساعة في لندن" />
          <TextField label="نص بديل للصورة" value={form.heroImageAlt || ''} onChange={v => updateField('heroImageAlt', v as any)} ltr placeholder="London skyline" />
          <div className="sm:col-span-2">
            <TextField label="العنوان الفرعي بالعربي" value={form.heroSubtitleAr || ''} onChange={v => updateField('heroSubtitleAr', v as any)} placeholder="هل يمكنك النجاة بلغتك الإنجليزية؟" />
          </div>
        </div>
      </div>

      <div className="sketch-card p-5">
        <h3 className="font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
          <Plane className="w-5 h-5 text-primary-500" />بطاقة الصعود (Boarding Pass)
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <TextField label="رمز المنشأ" value={form.fromCode || ''} onChange={v => updateField('fromCode', v as any)} ltr placeholder="AMM" />
          <TextField label="مدينة المنشأ" value={form.fromCity || ''} onChange={v => updateField('fromCity', v as any)} placeholder="عَمّان" />
          <TextField label="رمز الوجهة" value={form.toCode || ''} onChange={v => updateField('toCode', v as any)} ltr placeholder="LHR" />
          <TextField label="مدينة الوجهة" value={form.toCity || ''} onChange={v => updateField('toCity', v as any)} placeholder="لندن" />
        </div>
      </div>

      <div className="sketch-card p-5">
        <h3 className="font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
          <Users className="w-5 h-5 text-primary-500" />المرشد/المرافق
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <TextField label="اسم المرشد" value={form.guideName || ''} onChange={v => updateField('guideName', v as any)} placeholder="سارة" />
          <TextField label="الوصف بالعربي" value={form.guideRoleAr || ''} onChange={v => updateField('guideRoleAr', v as any)} placeholder="مرافقتك" />
          <TextField label="رابط صورة المرشد" value={form.guideAvatar || ''} onChange={v => updateField('guideAvatar', v as any)} ltr placeholder="/images/adventure/guide-sarah.png" />
        </div>
      </div>

      <div className="sketch-card p-5">
        <h3 className="font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-primary-500" />الحوارات
        </h3>
        <div className="space-y-4">
          <TextField label="حوار المقدمة" value={form.introDialogue || ''} onChange={v => updateField('introDialogue', v as any)} rows={3} placeholder="أهلاً! أنا سارة، مرافقتك في رحلة لندن..." />
          <TextField label="حوار التقاط البيانات (نهاية المغامرة)" value={form.leadCaptureDialogue || ''} onChange={v => updateField('leadCaptureDialogue', v as any)} rows={2} placeholder="أتممت الرحلة! أدخل بياناتك..." />
          <TextField label={`حوارات السيناريوهات (سطر لكل حوار — حالياً ${(form.scenarioDialogues || []).length} حوار)`} value={(form.scenarioDialogues || []).join('\n')} onChange={v => updateArrayField('scenarioDialogues', v)} rows={6} placeholder="حوار للسيناريو الأول&#10;حوار للسيناريو الثاني&#10;..." helper="ترتيب الحوارات يطابق ترتيب السيناريوهات" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField label={`ردود الإجابة الصحيحة (${(form.correctReactions || []).length})`} value={(form.correctReactions || []).join('\n')} onChange={v => updateArrayField('correctReactions', v)} rows={4} placeholder="ممتاز!&#10;أحسنت!" helper="يتم اختيار رد عشوائي من القائمة" />
            <TextField label={`ردود الإجابة الخاطئة (${(form.wrongReactions || []).length})`} value={(form.wrongReactions || []).join('\n')} onChange={v => updateArrayField('wrongReactions', v)} rows={4} placeholder="لا بأس...&#10;لا تقلق..." helper="يتم اختيار رد عشوائي من القائمة" />
          </div>
        </div>
      </div>

      <div className="sketch-card p-5">
        <h3 className="font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-primary-500" />نصوص الواجهة
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextField label="عنوان قسم المحطات" value={form.stationsLabelAr || ''} onChange={v => updateField('stationsLabelAr', v as any)} />
          <TextField label="ملصق ختم الموقع" value={form.stampLocationLabel || ''} onChange={v => updateField('stampLocationLabel', v as any)} ltr placeholder="LONDON 2024" />
          <TextField label="عنوان جواز السفر" value={form.passportTitleAr || ''} onChange={v => updateField('passportTitleAr', v as any)} />
          <TextField label="العنوان الفرعي لجواز السفر" value={form.passportSubtitleAr || ''} onChange={v => updateField('passportSubtitleAr', v as any)} />
          <TextField label="نص زر بدء المغامرة" value={form.ctaButtonAr || ''} onChange={v => updateField('ctaButtonAr', v as any)} />
          <TextField label="نص شاشة التحميل" value={form.loadingTextAr || ''} onChange={v => updateField('loadingTextAr', v as any)} />
          <TextField label="عنوان شاشة الإكمال" value={form.completionTitleAr || ''} onChange={v => updateField('completionTitleAr', v as any)} />
        </div>
      </div>

      <div className="sketch-card p-5">
        <h3 className="font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
          <Globe className="w-5 h-5 text-primary-500" />SEO و CRM
        </h3>
        <div className="space-y-4">
          <TextField label="SEO Title" value={form.seoTitle || ''} onChange={v => updateField('seoTitle', v as any)} placeholder="72 ساعة في لندن — مغامرة تعلم..." />
          <TextField label="SEO Description" value={form.seoDescription || ''} onChange={v => updateField('seoDescription', v as any)} rows={2} />
          <TextField label={`SEO Keywords (${(form.seoKeywords || []).length})`} value={(form.seoKeywords || []).join('\n')} onChange={v => updateArrayField('seoKeywords', v)} rows={3} placeholder="كلمة في كل سطر" helper="كلمة في كل سطر" />
          <TextField label={`CRM Tags (${(form.crmTags || []).length})`} value={(form.crmTags || []).join('\n')} onChange={v => updateArrayField('crmTags', v)} rows={3} placeholder="tag في كل سطر" helper="يتم إضافة 'adventure' و slug تلقائياً" />
        </div>
      </div>

      <div className="sketch-card p-5">
        <h3 className="font-bold text-sketch-ink dark:text-white mb-2 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-primary-500" />التوصيات والروابط الذكية
        </h3>
        <p className="text-xs text-sketch-pencil dark:text-gray-400 mb-4">حدد ما الذي يظهر للمتعلم في صفحة النتيجة بعد المغامرة.</p>

        <div className="space-y-5">
          <div>
            <label className="text-[11px] font-bold text-sketch-pencil dark:text-gray-400 mb-2 block">
              الكورسات المرشحة ({(form.recommendedCourseIds || []).length} محدد)
            </label>
            <p className="text-[10px] text-gray-400 mb-2">تظهر للمتعلم كتوصيات في صفحة النتيجة. الترتيب: نقاط الضعف أولاً ثم هذه القائمة.</p>
            <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto p-2 bg-gray-50 dark:bg-dark-700 rounded-lg">
              {pickerCourses.length === 0 ? (
                <span className="text-xs text-gray-400">لا توجد كورسات</span>
              ) : pickerCourses.map(c => {
                const selected = (form.recommendedCourseIds || []).includes(c.id);
                return (
                  <button key={c.id} type="button" onClick={() => toggleId('recommendedCourseIds', c.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${selected ? 'bg-primary-500 text-white' : 'bg-white dark:bg-dark-800 text-sketch-ink dark:text-gray-200 border border-gray-200 dark:border-dark-600'}`}>
                    {selected ? '✓ ' : '+ '}{c.nameAr}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-sketch-pencil dark:text-gray-400 mb-2 block">
              ربط نقاط الضعف بكورس مخصص
            </label>
            <p className="text-[10px] text-gray-400 mb-2">عند ضعف المتعلم في مهارة معيّنة، يُرشَّح الكورس المرتبط بها أولاً.</p>
            <div className="space-y-2">
              {Object.entries(SKILL_LABELS_AR).map(([skill, label]) => (
                <div key={skill} className="grid grid-cols-2 gap-2 items-center">
                  <span className="text-xs font-bold text-sketch-ink dark:text-white">{label}</span>
                  <select value={(form.weakSkillCourseMap || {})[skill] || ''} onChange={e => updateSkillMap(skill, e.target.value)}
                    className="sketch-input text-xs">
                    <option value="">— لا شيء —</option>
                    {pickerCourses.map(c => (<option key={c.id} value={c.id}>{c.nameAr}</option>))}
                  </select>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-sketch-pencil dark:text-gray-400 mb-2 block">
              الكتب المرتبطة ({(form.recommendedEbookIds || []).length} محدد)
            </label>
            <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto p-2 bg-gray-50 dark:bg-dark-700 rounded-lg">
              {pickerEbooks.length === 0 ? (
                <span className="text-xs text-gray-400">لا توجد كتب</span>
              ) : pickerEbooks.map(e => {
                const selected = (form.recommendedEbookIds || []).includes(e.id);
                return (
                  <button key={e.id} type="button" onClick={() => toggleId('recommendedEbookIds', e.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${selected ? 'bg-primary-500 text-white' : 'bg-white dark:bg-dark-800 text-sketch-ink dark:text-gray-200 border border-gray-200 dark:border-dark-600'}`}>
                    {selected ? '✓ ' : '+ '}{e.titleAr}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-sketch-pencil dark:text-gray-400 mb-2 block">
              المقالات المرتبطة ({(form.relatedArticleIds || []).length} محدد)
            </label>
            <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto p-2 bg-gray-50 dark:bg-dark-700 rounded-lg">
              {pickerArticles.length === 0 ? (
                <span className="text-xs text-gray-400">لا توجد مقالات</span>
              ) : pickerArticles.map(a => {
                const selected = (form.relatedArticleIds || []).includes(a.id);
                return (
                  <button key={a.id} type="button" onClick={() => toggleId('relatedArticleIds', a.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${selected ? 'bg-primary-500 text-white' : 'bg-white dark:bg-dark-800 text-sketch-ink dark:text-gray-200 border border-gray-200 dark:border-dark-600'}`}>
                    {selected ? '✓ ' : '+ '}{a.titleAr}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] font-bold text-sketch-pencil dark:text-gray-400 mb-1 block">نسبة الخصم للمغامرين (%)</label>
              <input type="number" min={0} max={90} value={form.discountPercent || 0}
                onChange={e => updateField('discountPercent', (parseInt(e.target.value) || 0) as any)}
                className="sketch-input w-full text-sm" />
              <p className="text-[10px] text-gray-400 mt-1">يُحفظ مع كل نتيجة لاستخدامه لاحقاً في صفحة الكورس أو التسجيل.</p>
            </div>
          </div>
        </div>
      </div>

      {error && (<div className="p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 text-sm">{error}</div>)}

      <div className="sticky bottom-4 flex justify-end">
        <button onClick={onSave} disabled={saving} className="flex items-center gap-2 px-6 py-3 bg-primary-500 text-white rounded-xl text-sm font-bold hover:bg-primary-600 disabled:opacity-50 shadow-lg">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {isNew ? 'إنشاء المغامرة' : 'حفظ التغييرات'}
        </button>
      </div>
    </div>
  );
};

const ScenarioFormCard: React.FC<{
  form: ScenarioEditForm;
  setForm: (f: ScenarioEditForm) => void;
  onSave: () => void; onCancel: () => void; isNew: boolean;
  updateOption: (idx: number, field: keyof OptionForm, value: string | boolean) => void;
  addOption: () => void; removeOption: (idx: number) => void;
  updatePhrase: (idx: number, field: keyof PhraseForm, value: string) => void;
  addPhrase: () => void; removePhrase: (idx: number) => void;
}> = ({ form, setForm, onSave, onCancel, isNew, updateOption, addOption, removeOption, updatePhrase, addPhrase, removePhrase }) => (
  <div className="space-y-4">
    <div className="flex items-center justify-between mb-2">
      <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2">
        {isNew ? <Plus className="w-4 h-4 text-primary-500" /> : <Edit className="w-4 h-4 text-primary-500" />}
        {isNew ? 'سيناريو جديد' : 'تعديل السيناريو'}
      </h3>
      <div className="flex gap-2">
        <button onClick={onSave} className="flex items-center gap-1 px-3 py-1.5 bg-primary-500 text-white rounded-lg text-xs font-bold">
          <Save className="w-3.5 h-3.5" />حفظ
        </button>
        <button onClick={onCancel} className="flex items-center gap-1 px-3 py-1.5 bg-gray-200 dark:bg-dark-600 text-sketch-ink dark:text-white rounded-lg text-xs font-bold">
          <X className="w-3.5 h-3.5" />إلغاء
        </button>
      </div>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <TextField label="العنوان بالعربي" value={form.titleAr} onChange={v => setForm({ ...form, titleAr: v })} />
      <TextField label="Title (English)" value={form.titleEn} onChange={v => setForm({ ...form, titleEn: v })} ltr />
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <TextField label="الوصف بالعربي" value={form.descriptionAr} onChange={v => setForm({ ...form, descriptionAr: v })} rows={2} />
      <TextField label="Description (English)" value={form.descriptionEn} onChange={v => setForm({ ...form, descriptionEn: v })} rows={2} ltr />
    </div>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      <TextField label="الأيقونة" value={form.icon} onChange={v => setForm({ ...form, icon: v })} ltr placeholder="Plane" helper="Plane / Hotel / Coffee ..." />
      <TextField label="الترتيب" value={String(form.sortOrder)} onChange={v => setForm({ ...form, sortOrder: parseInt(v) || 0 })} />
      <TextField label="الوقت" value={form.timeLabel} onChange={v => setForm({ ...form, timeLabel: v })} placeholder="الساعة 08:00" />
      <TextField label="رابط الصورة" value={form.imageUrl} onChange={v => setForm({ ...form, imageUrl: v })} ltr placeholder="/images/..." />
    </div>

    <div>
      <label className="text-[11px] font-bold text-sketch-pencil dark:text-gray-400 mb-1.5 block">المهارات المستهدفة</label>
      <div className="flex flex-wrap gap-2">
        {SKILL_OPTIONS.map(skill => {
          const isSelected = form.skillCategories.includes(skill.value);
          return (
            <button key={skill.value} type="button"
              onClick={() => {
                const updated = isSelected ? form.skillCategories.filter(s => s !== skill.value) : [...form.skillCategories, skill.value];
                if (updated.length > 0) setForm({ ...form, skillCategories: updated });
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${isSelected ? 'bg-primary-500 text-white' : 'bg-gray-100 dark:bg-dark-600 text-sketch-pencil dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-dark-500'}`}>
              {skill.label}
            </button>
          );
        })}
      </div>
    </div>

    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-sm font-bold text-sketch-ink dark:text-white flex items-center gap-1.5">
          <CheckCircle className="w-4 h-4 text-primary-500" />الخيارات ({form.options.length})
        </label>
        <button onClick={addOption} className="flex items-center gap-1 text-[11px] text-primary-500 font-bold hover:text-primary-600">
          <Plus className="w-3.5 h-3.5" />إضافة خيار
        </button>
      </div>
      <div className="space-y-3">
        {form.options.map((opt, i) => (
          <div key={i} className={`p-3 rounded-lg border-2 ${opt.isCorrect ? 'border-green-300 dark:border-green-700 bg-green-50/50 dark:bg-green-900/10' : 'border-gray-200 dark:border-dark-600 bg-gray-50/50 dark:bg-dark-800/50'}`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-sketch-pencil dark:text-gray-400">خيار {String.fromCharCode(65 + i)}</span>
                <label className="flex items-center gap-1 cursor-pointer">
                  <input type="radio" name={`correct-${i}-${form.titleAr}`} checked={opt.isCorrect} onChange={() => updateOption(i, 'isCorrect', true)} className="accent-green-500" />
                  <span className="text-[10px] text-green-600 dark:text-green-400 font-bold">صحيح</span>
                </label>
              </div>
              {form.options.length > 2 && (<button onClick={() => removeOption(i)} className="text-red-400 hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>)}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-2">
              <input type="text" value={opt.textEn} onChange={e => updateOption(i, 'textEn', e.target.value)} className="sketch-input text-xs w-full" placeholder="Option text (English)" dir="ltr" />
              <input type="text" value={opt.textAr} onChange={e => updateOption(i, 'textAr', e.target.value)} className="sketch-input text-xs w-full" placeholder="نص الخيار (عربي)" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input type="text" value={opt.feedbackEn} onChange={e => updateOption(i, 'feedbackEn', e.target.value)} className="sketch-input text-xs w-full" placeholder="Feedback (English)" dir="ltr" />
              <input type="text" value={opt.feedbackAr} onChange={e => updateOption(i, 'feedbackAr', e.target.value)} className="sketch-input text-xs w-full" placeholder="التغذية الراجعة (عربي)" />
            </div>
          </div>
        ))}
      </div>
    </div>

    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-sm font-bold text-sketch-ink dark:text-white flex items-center gap-1.5">
          <BookOpen className="w-4 h-4 text-primary-500" />العبارات المستفادة ({form.learnedPhrases.length})
        </label>
        <button onClick={addPhrase} className="flex items-center gap-1 text-[11px] text-primary-500 font-bold hover:text-primary-600">
          <Plus className="w-3.5 h-3.5" />إضافة عبارة
        </button>
      </div>
      <div className="space-y-2">
        {form.learnedPhrases.map((phrase, i) => (
          <div key={i} className="p-3 rounded-lg border border-gray-200 dark:border-dark-600 bg-gray-50/50 dark:bg-dark-800/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-sketch-pencil dark:text-gray-400">عبارة {i + 1}</span>
              {form.learnedPhrases.length > 1 && (<button onClick={() => removePhrase(i)} className="text-red-400 hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>)}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input type="text" value={phrase.phraseEn} onChange={e => updatePhrase(i, 'phraseEn', e.target.value)} className="sketch-input text-xs w-full" placeholder="Phrase (English)" dir="ltr" />
              <input type="text" value={phrase.meaningAr} onChange={e => updatePhrase(i, 'meaningAr', e.target.value)} className="sketch-input text-xs w-full" placeholder="المعنى (عربي)" />
              <input type="text" value={phrase.example} onChange={e => updatePhrase(i, 'example', e.target.value)} className="sketch-input text-xs w-full" placeholder="Example sentence" dir="ltr" />
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default Adventure;
