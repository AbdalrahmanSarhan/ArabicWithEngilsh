import React, { useState, useEffect } from 'react';
import {
  Plane, BarChart3, Users, TrendingUp, Trophy, Edit, Trash2, Plus,
  Save, X, Eye, EyeOff, Loader2, RefreshCw,
  CheckCircle, AlertTriangle, UserPlus, Check, BookOpen
} from 'lucide-react';

interface OptionForm {
  textEn: string;
  textAr: string;
  isCorrect: boolean;
  feedbackEn: string;
  feedbackAr: string;
}

interface PhraseForm {
  phraseEn: string;
  meaningAr: string;
  example: string;
}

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
}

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

interface EditFormData {
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  icon: string;
  skillCategories: SkillCategory[];
  options: OptionForm[];
  learnedPhrases: PhraseForm[];
  sortOrder: number;
}

const emptyOption = (): OptionForm => ({ textEn: '', textAr: '', isCorrect: false, feedbackEn: '', feedbackAr: '' });
const emptyPhrase = (): PhraseForm => ({ phraseEn: '', meaningAr: '', example: '' });

const Adventure: React.FC = () => {
  const [tab, setTab] = useState<'stats' | 'scenarios' | 'results'>('stats');
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [results, setResults] = useState<{ id: string; name: string; email: string; phone?: string; survivalScore: number; createdAt: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<EditFormData | null>(null);
  const [creatingNew, setCreatingNew] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [scenariosRes, statsRes, resultsRes] = await Promise.all([
        fetch('/api/admin/adventure/scenarios', { credentials: 'include' }),
        fetch('/api/admin/adventure/stats', { credentials: 'include' }),
        fetch('/api/admin/adventure/results', { credentials: 'include' }),
      ]);
      if (scenariosRes.ok) setScenarios(await scenariosRes.json());
      if (statsRes.ok) setStats(await statsRes.json());
      if (resultsRes.ok) setResults(await resultsRes.json());
    } catch (error) {
      console.error('Error fetching adventure data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleToggleActive = async (id: string, isActive: boolean) => {
    try {
      await fetch(`/api/admin/adventure/scenarios/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ isActive: !isActive }),
      });
      fetchData();
    } catch (error) {
      console.error('Error toggling scenario:', error);
    }
  };

  const startEditing = (scenario: Scenario) => {
    setEditingId(scenario.id);
    setEditForm({
      titleAr: scenario.titleAr,
      titleEn: scenario.titleEn,
      descriptionAr: scenario.descriptionAr,
      descriptionEn: scenario.descriptionEn,
      icon: scenario.icon,
      skillCategories: scenario.skillCategories || ["grammar"],
      options: scenario.options.map(o => ({ ...o })),
      learnedPhrases: scenario.learnedPhrases.map(p => ({ phraseEn: p.phraseEn, meaningAr: p.meaningAr, example: p.example || '' })),
      sortOrder: scenario.sortOrder,
    });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditForm(null);
    setCreatingNew(false);
  };

  const handleSave = async (id: string) => {
    if (!editForm) return;
    try {
      await fetch(`/api/admin/adventure/scenarios/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(editForm),
      });
      cancelEditing();
      fetchData();
    } catch (error) {
      console.error('Error saving scenario:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا السيناريو؟')) return;
    try {
      await fetch(`/api/admin/adventure/scenarios/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      fetchData();
    } catch (error) {
      console.error('Error deleting scenario:', error);
    }
  };

  const startCreating = () => {
    setCreatingNew(true);
    setEditingId(null);
    setEditForm({
      titleAr: '',
      titleEn: '',
      descriptionAr: '',
      descriptionEn: '',
      icon: 'MapPin',
      skillCategories: ['grammar'],
      options: [emptyOption(), emptyOption(), emptyOption()],
      learnedPhrases: [emptyPhrase()],
      sortOrder: scenarios.length + 1,
    });
  };

  const handleCreateSave = async () => {
    if (!editForm) return;
    try {
      await fetch('/api/admin/adventure/scenarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(editForm),
      });
      setCreatingNew(false);
      cancelEditing();
      fetchData();
    } catch (error) {
      console.error('Error creating scenario:', error);
    }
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

  const addOption = () => {
    if (!editForm) return;
    setEditForm({ ...editForm, options: [...editForm.options, emptyOption()] });
  };

  const removeOption = (idx: number) => {
    if (!editForm || editForm.options.length <= 2) return;
    setEditForm({ ...editForm, options: editForm.options.filter((_, i) => i !== idx) });
  };

  const updatePhrase = (idx: number, field: keyof PhraseForm, value: string) => {
    if (!editForm) return;
    const newPhrases = [...editForm.learnedPhrases];
    newPhrases[idx][field] = value;
    setEditForm({ ...editForm, learnedPhrases: newPhrases });
  };

  const addPhrase = () => {
    if (!editForm) return;
    setEditForm({ ...editForm, learnedPhrases: [...editForm.learnedPhrases, emptyPhrase()] });
  };

  const removePhrase = (idx: number) => {
    if (!editForm || editForm.learnedPhrases.length <= 1) return;
    setEditForm({ ...editForm, learnedPhrases: editForm.learnedPhrases.filter((_, i) => i !== idx) });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-cairo text-sketch-ink dark:text-white flex items-center gap-2">
            <Plane className="w-6 h-6 text-primary-500" />
            مغامرة 72 ساعة في لندن
          </h1>
          <p className="text-sm text-sketch-pencil dark:text-gray-400 mt-1">إدارة سيناريوهات المغامرة والإحصائيات</p>
        </div>
        <button onClick={fetchData} className="sketch-border-sm p-2 hover:bg-gray-50 dark:hover:bg-dark-700 rounded-lg">
          <RefreshCw className="w-4 h-4 text-sketch-pencil dark:text-gray-400" />
        </button>
      </div>

      <div className="flex gap-2">
        {[
          { id: 'stats' as const, label: 'إحصائيات', icon: BarChart3 },
          { id: 'scenarios' as const, label: 'السيناريوهات', icon: Plane },
          { id: 'results' as const, label: 'النتائج', icon: Users },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 px-4 py-2 text-sm font-bold rounded-lg transition-colors ${
              tab === t.id
                ? 'bg-primary-500 text-white'
                : 'bg-gray-100 dark:bg-dark-700 text-sketch-pencil dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-dark-600'
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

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
            ].map((stat, i) => (
              <div key={i} className="sketch-card p-4">
                <div className="flex items-center gap-2 mb-2">
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                  <span className="text-xs text-sketch-pencil dark:text-gray-400">{stat.label}</span>
                </div>
                <p className="text-2xl font-bold text-sketch-ink dark:text-white">{stat.value}</p>
              </div>
            ))}
          </div>

          {stats.scenarioErrors.length > 0 && (
            <div className="sketch-card p-5">
              <h3 className="font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                أكثر المواقف التي يخطئ فيها المشاركون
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

          {stats.recentResults.length > 0 && (
            <div className="sketch-card p-5">
              <h3 className="font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-primary-500" />
                آخر المشاركين
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b-2 border-dashed border-gray-200 dark:border-dark-600">
                      <th className="text-right py-2 text-sketch-pencil dark:text-gray-400 font-medium">الاسم</th>
                      <th className="text-right py-2 text-sketch-pencil dark:text-gray-400 font-medium">البريد</th>
                      <th className="text-right py-2 text-sketch-pencil dark:text-gray-400 font-medium">الدرجة</th>
                      <th className="text-right py-2 text-sketch-pencil dark:text-gray-400 font-medium">التاريخ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recentResults.map(r => (
                      <tr key={r.id} className="border-b border-dashed border-gray-100 dark:border-dark-700">
                        <td className="py-2 text-sketch-ink dark:text-white">{r.name}</td>
                        <td className="py-2 text-sketch-pencil dark:text-gray-400">{r.email}</td>
                        <td className="py-2">
                          <span className={`font-bold ${r.score >= 70 ? 'text-green-500' : r.score >= 50 ? 'text-amber-500' : 'text-red-500'}`}>
                            {r.score}%
                          </span>
                        </td>
                        <td className="py-2 text-sketch-pencil dark:text-gray-400 text-xs">
                          {r.completedAt ? new Date(r.completedAt).toLocaleDateString('ar') : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'scenarios' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={startCreating}
              disabled={creatingNew}
              className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-xl text-sm font-bold hover:bg-primary-600 transition-colors disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              إضافة سيناريو جديد
            </button>
          </div>

          {creatingNew && editForm && (
            <div className="sketch-card p-5 border-2 border-primary-300 dark:border-primary-600">
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2">
                    <Plus className="w-4 h-4 text-primary-500" />
                    سيناريو جديد
                  </h3>
                  <div className="flex gap-2">
                    <button onClick={handleCreateSave} className="flex items-center gap-1 px-3 py-1.5 bg-primary-500 text-white rounded-lg text-xs font-bold">
                      <Save className="w-3.5 h-3.5" />
                      حفظ
                    </button>
                    <button onClick={cancelEditing} className="flex items-center gap-1 px-3 py-1.5 bg-gray-200 dark:bg-dark-600 text-sketch-ink dark:text-white rounded-lg text-xs font-bold">
                      <X className="w-3.5 h-3.5" />
                      إلغاء
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-sketch-pencil dark:text-gray-400 mb-1 block">العنوان بالعربي</label>
                    <input value={editForm.titleAr} onChange={e => setEditForm({ ...editForm, titleAr: e.target.value })} className="sketch-input w-full text-sm" dir="rtl" />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-sketch-pencil dark:text-gray-400 mb-1 block">Title (English)</label>
                    <input value={editForm.titleEn} onChange={e => setEditForm({ ...editForm, titleEn: e.target.value })} className="sketch-input w-full text-sm" />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-sketch-pencil dark:text-gray-400 mb-1 block">الوصف بالعربي</label>
                    <textarea value={editForm.descriptionAr} onChange={e => setEditForm({ ...editForm, descriptionAr: e.target.value })} className="sketch-input w-full text-sm" rows={2} dir="rtl" />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-sketch-pencil dark:text-gray-400 mb-1 block">Description (English)</label>
                    <textarea value={editForm.descriptionEn} onChange={e => setEditForm({ ...editForm, descriptionEn: e.target.value })} className="sketch-input w-full text-sm" rows={2} />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-sketch-pencil dark:text-gray-400 mb-1 block">الأيقونة</label>
                    <input value={editForm.icon} onChange={e => setEditForm({ ...editForm, icon: e.target.value })} className="sketch-input w-full text-sm" />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-sketch-pencil dark:text-gray-400 mb-1 block">الترتيب</label>
                    <input type="number" value={editForm.sortOrder} onChange={e => setEditForm({ ...editForm, sortOrder: parseInt(e.target.value) || 0 })} className="sketch-input w-full text-sm" />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-sketch-pencil dark:text-gray-400 mb-2 block">التصنيفات المهارية</label>
                  <div className="flex flex-wrap gap-2">
                    {(['grammar', 'vocabulary', 'conversation', 'politeness', 'negotiation', 'emergency'] as SkillCategory[]).map(cat => (
                      <button
                        key={cat}
                        onClick={() => {
                          const has = editForm.skillCategories.includes(cat);
                          setEditForm({ ...editForm, skillCategories: has ? editForm.skillCategories.filter(c => c !== cat) : [...editForm.skillCategories, cat] });
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${editForm.skillCategories.includes(cat) ? 'bg-primary-100 dark:bg-primary-900/30 border-primary-300 dark:border-primary-700 text-primary-700 dark:text-primary-300' : 'border-gray-200 dark:border-dark-600 text-sketch-pencil dark:text-gray-400'}`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-[11px] font-bold text-sketch-pencil dark:text-gray-400">الخيارات</label>
                    <button onClick={addOption} className="text-[10px] text-primary-500 font-bold flex items-center gap-1">
                      <Plus className="w-3 h-3" /> إضافة خيار
                    </button>
                  </div>
                  {editForm.options.map((opt, idx) => (
                    <div key={idx} className="p-3 rounded-lg bg-gray-50 dark:bg-dark-700 mb-2 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-sketch-pencil">خيار {idx + 1}</span>
                        <div className="flex items-center gap-2">
                          <label className="flex items-center gap-1 text-[10px]">
                            <input type="checkbox" checked={opt.isCorrect} onChange={() => updateOption(idx, 'isCorrect', true)} className="rounded" />
                            <span className="text-green-600 font-bold">صحيح</span>
                          </label>
                          {editForm.options.length > 2 && (
                            <button onClick={() => removeOption(idx)} className="text-red-400 hover:text-red-600"><Trash2 className="w-3 h-3" /></button>
                          )}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input placeholder="English text" value={opt.textEn} onChange={e => updateOption(idx, 'textEn', e.target.value)} className="sketch-input text-[11px] w-full" />
                        <input placeholder="النص بالعربي" value={opt.textAr} onChange={e => updateOption(idx, 'textAr', e.target.value)} className="sketch-input text-[11px] w-full" dir="rtl" />
                        <input placeholder="Feedback (EN)" value={opt.feedbackEn} onChange={e => updateOption(idx, 'feedbackEn', e.target.value)} className="sketch-input text-[11px] w-full" />
                        <input placeholder="التعليق (عربي)" value={opt.feedbackAr} onChange={e => updateOption(idx, 'feedbackAr', e.target.value)} className="sketch-input text-[11px] w-full" dir="rtl" />
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-[11px] font-bold text-sketch-pencil dark:text-gray-400">العبارات المكتسبة</label>
                    <button onClick={addPhrase} className="text-[10px] text-primary-500 font-bold flex items-center gap-1">
                      <Plus className="w-3 h-3" /> إضافة عبارة
                    </button>
                  </div>
                  {editForm.learnedPhrases.map((phrase, idx) => (
                    <div key={idx} className="p-3 rounded-lg bg-gray-50 dark:bg-dark-700 mb-2">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold text-sketch-pencil">عبارة {idx + 1}</span>
                        {editForm.learnedPhrases.length > 1 && (
                          <button onClick={() => removePhrase(idx)} className="text-red-400 hover:text-red-600"><Trash2 className="w-3 h-3" /></button>
                        )}
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <input placeholder="Phrase (EN)" value={phrase.phraseEn} onChange={e => updatePhrase(idx, 'phraseEn', e.target.value)} className="sketch-input text-[11px] w-full" />
                        <input placeholder="المعنى (عربي)" value={phrase.meaningAr} onChange={e => updatePhrase(idx, 'meaningAr', e.target.value)} className="sketch-input text-[11px] w-full" dir="rtl" />
                        <input placeholder="Example" value={phrase.example} onChange={e => updatePhrase(idx, 'example', e.target.value)} className="sketch-input text-[11px] w-full" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {scenarios.map(scenario => (
            <div key={scenario.id} className={`sketch-card p-5 ${!scenario.isActive ? 'opacity-60' : ''}`}>
              {editingId === scenario.id && editForm ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2">
                      <Edit className="w-4 h-4 text-primary-500" />
                      تعديل السيناريو
                    </h3>
                    <div className="flex gap-2">
                      <button onClick={() => handleSave(scenario.id)} className="flex items-center gap-1 px-3 py-1.5 bg-primary-500 text-white rounded-lg text-xs font-bold">
                        <Save className="w-3.5 h-3.5" />
                        حفظ
                      </button>
                      <button onClick={cancelEditing} className="flex items-center gap-1 px-3 py-1.5 bg-gray-200 dark:bg-dark-600 text-sketch-ink dark:text-white rounded-lg text-xs font-bold">
                        <X className="w-3.5 h-3.5" />
                        إلغاء
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-sketch-pencil dark:text-gray-400 mb-1 block">العنوان بالعربي</label>
                      <input type="text" value={editForm.titleAr} onChange={e => setEditForm({ ...editForm, titleAr: e.target.value })} className="sketch-input w-full text-sm" />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-sketch-pencil dark:text-gray-400 mb-1 block">Title in English</label>
                      <input type="text" value={editForm.titleEn} onChange={e => setEditForm({ ...editForm, titleEn: e.target.value })} className="sketch-input w-full text-sm" dir="ltr" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-sketch-pencil dark:text-gray-400 mb-1 block">الوصف بالعربي</label>
                      <textarea value={editForm.descriptionAr} onChange={e => setEditForm({ ...editForm, descriptionAr: e.target.value })} className="sketch-input w-full text-sm" rows={2} />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-sketch-pencil dark:text-gray-400 mb-1 block">Description in English</label>
                      <textarea value={editForm.descriptionEn} onChange={e => setEditForm({ ...editForm, descriptionEn: e.target.value })} className="sketch-input w-full text-sm" rows={2} dir="ltr" />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-sketch-pencil dark:text-gray-400 mb-1.5 block">المهارات المستهدفة</label>
                    <div className="flex flex-wrap gap-2">
                      {SKILL_OPTIONS.map(skill => {
                        const isSelected = editForm.skillCategories.includes(skill.value);
                        return (
                          <button
                            key={skill.value}
                            type="button"
                            onClick={() => {
                              const updated = isSelected
                                ? editForm.skillCategories.filter(s => s !== skill.value)
                                : [...editForm.skillCategories, skill.value];
                              if (updated.length > 0) setEditForm({ ...editForm, skillCategories: updated });
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${isSelected ? 'bg-primary-500 text-white' : 'bg-gray-100 dark:bg-dark-600 text-sketch-pencil dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-dark-500'}`}
                          >
                            {skill.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm font-bold text-sketch-ink dark:text-white flex items-center gap-1.5">
                        <CheckCircle className="w-4 h-4 text-primary-500" />
                        الخيارات ({editForm.options.length})
                      </label>
                      <button onClick={addOption} className="flex items-center gap-1 text-[11px] text-primary-500 font-bold hover:text-primary-600">
                        <Plus className="w-3.5 h-3.5" />
                        إضافة خيار
                      </button>
                    </div>
                    <div className="space-y-3">
                      {editForm.options.map((opt, i) => (
                        <div key={i} className={`p-3 rounded-lg border-2 ${opt.isCorrect ? 'border-green-300 dark:border-green-700 bg-green-50/50 dark:bg-green-900/10' : 'border-gray-200 dark:border-dark-600 bg-gray-50/50 dark:bg-dark-800/50'}`}>
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-sketch-pencil dark:text-gray-400">خيار {String.fromCharCode(65 + i)}</span>
                              <label className="flex items-center gap-1 cursor-pointer">
                                <input type="radio" name={`correct-${scenario.id}`} checked={opt.isCorrect} onChange={() => updateOption(i, 'isCorrect', true)} className="accent-green-500" />
                                <span className="text-[10px] text-green-600 dark:text-green-400 font-bold">صحيح</span>
                              </label>
                            </div>
                            {editForm.options.length > 2 && (
                              <button onClick={() => removeOption(i)} className="text-red-400 hover:text-red-500">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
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
                        <BookOpen className="w-4 h-4 text-primary-500" />
                        العبارات المستفادة ({editForm.learnedPhrases.length})
                      </label>
                      <button onClick={addPhrase} className="flex items-center gap-1 text-[11px] text-primary-500 font-bold hover:text-primary-600">
                        <Plus className="w-3.5 h-3.5" />
                        إضافة عبارة
                      </button>
                    </div>
                    <div className="space-y-2">
                      {editForm.learnedPhrases.map((phrase, i) => (
                        <div key={i} className="p-3 rounded-lg border border-gray-200 dark:border-dark-600 bg-gray-50/50 dark:bg-dark-800/50">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold text-sketch-pencil dark:text-gray-400">عبارة {i + 1}</span>
                            {editForm.learnedPhrases.length > 1 && (
                              <button onClick={() => removePhrase(i)} className="text-red-400 hover:text-red-500">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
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
              ) : (
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center shrink-0">
                      <Plane className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-sketch-ink dark:text-white">{scenario.titleAr}</h3>
                      <p className="text-xs text-primary-500 font-medium" dir="ltr">{scenario.titleEn}</p>
                      <p className="text-xs text-sketch-pencil dark:text-gray-400 mt-1 line-clamp-2">{scenario.descriptionAr}</p>
                      <div className="flex items-center gap-3 mt-2 text-[10px] text-sketch-pencil dark:text-gray-400">
                        <span>{scenario.options.length} خيارات</span>
                        <span>{scenario.learnedPhrases.length} عبارات</span>
                        <span>ترتيب: {scenario.sortOrder}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 mr-2">
                    <button onClick={() => handleToggleActive(scenario.id, scenario.isActive)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-dark-700 rounded-lg" title={scenario.isActive ? 'إخفاء' : 'إظهار'}>
                      {scenario.isActive ? <Eye className="w-4 h-4 text-green-500" /> : <EyeOff className="w-4 h-4 text-gray-400" />}
                    </button>
                    <button onClick={() => startEditing(scenario)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-dark-700 rounded-lg" title="تعديل">
                      <Edit className="w-4 h-4 text-primary-500" />
                    </button>
                    <button onClick={() => handleDelete(scenario.id)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-dark-700 rounded-lg" title="حذف">
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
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

export default Adventure;
