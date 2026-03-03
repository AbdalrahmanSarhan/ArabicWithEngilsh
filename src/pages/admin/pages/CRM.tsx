import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "../../../components/ui/ToastContainer";
import {
  Users, UserPlus, Mail, MessageSquare, Search, Plus, Edit2, Trash2,
  X, Save, Loader2, BarChart3, Clock, Bell, AlertTriangle, CheckCircle2,
  ChevronDown, Calendar, StickyNote, Filter, Eye, PhoneCall, Video
} from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

type TabKey = "dashboard" | "contacts" | "interactions" | "reminders";

const TABS: { key: TabKey; label: string; icon: React.ElementType }[] = [
  { key: "dashboard", label: "لوحة المعلومات", icon: BarChart3 },
  { key: "contacts", label: "جهات الاتصال", icon: Users },
  { key: "interactions", label: "سجل التواصل", icon: MessageSquare },
  { key: "reminders", label: "التذكيرات", icon: Bell },
];

const STAGES = [
  { value: "lead", label: "عميل محتمل" },
  { value: "contacted", label: "تم التواصل" },
  { value: "interested", label: "مهتم" },
  { value: "trial", label: "تجربة" },
  { value: "student", label: "طالب" },
  { value: "inactive", label: "غير نشط" },
];

const SOURCES = [
  { value: "manual", label: "إدخال يدوي" },
  { value: "website", label: "الموقع" },
  { value: "whatsapp", label: "واتساب" },
  { value: "social_media", label: "وسائل التواصل" },
  { value: "referral", label: "إحالة" },
  { value: "ad", label: "إعلان" },
];

const INTERACTION_TYPES = [
  { value: "call", label: "مكالمة", icon: PhoneCall },
  { value: "whatsapp", label: "واتساب", icon: MessageSquare },
  { value: "email", label: "بريد", icon: Mail },
  { value: "meeting", label: "اجتماع", icon: Video },
  { value: "note", label: "ملاحظة", icon: StickyNote },
];

const PRIORITIES = [
  { value: "low", label: "منخفض" },
  { value: "medium", label: "متوسط" },
  { value: "high", label: "عالي" },
  { value: "urgent", label: "عاجل" },
];

const REMINDER_STATUSES = [
  { value: "pending", label: "معلّق" },
  { value: "completed", label: "مكتمل" },
  { value: "cancelled", label: "ملغي" },
];

const getStageBadge = (stage: string) => {
  switch (stage) {
    case "lead": return "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400";
    case "contacted": return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400";
    case "interested": return "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400";
    case "trial": return "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-400";
    case "student": return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
    case "inactive": return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400";
    default: return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400";
  }
};

const getPriorityBadge = (priority: string) => {
  switch (priority) {
    case "low": return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400";
    case "medium": return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400";
    case "high": return "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400";
    case "urgent": return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
    default: return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400";
  }
};

const getReminderStatusBadge = (status: string) => {
  switch (status) {
    case "pending": return "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400";
    case "completed": return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
    case "cancelled": return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400";
    default: return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400";
  }
};

const getStageLabel = (v: string) => STAGES.find(s => s.value === v)?.label || v;
const getSourceLabel = (v: string) => SOURCES.find(s => s.value === v)?.label || v;
const getInteractionLabel = (v: string) => INTERACTION_TYPES.find(t => t.value === v)?.label || v;
const getPriorityLabel = (v: string) => PRIORITIES.find(p => p.value === v)?.label || v;
const getReminderStatusLabel = (v: string) => REMINDER_STATUSES.find(s => s.value === v)?.label || v;

const formatDate = (d: string | null | undefined) => {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("ar-EG", { year: "numeric", month: "short", day: "numeric" });
};

const formatDateTime = (d: string | null | undefined) => {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("ar-EG", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
};

const CRM = () => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<TabKey>("dashboard");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [stats, setStats] = useState<any>(null);
  const [contacts, setContacts] = useState<any[]>([]);
  const [reminders, setReminders] = useState<any[]>([]);
  const [interactions, setInteractions] = useState<any[]>([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [filterStage, setFilterStage] = useState("all");
  const [filterSource, setFilterSource] = useState("all");
  const [filterReminderStatus, setFilterReminderStatus] = useState("all");

  const [selectedContact, setSelectedContact] = useState<any>(null);
  const [showContactForm, setShowContactForm] = useState(false);
  const [editingContact, setEditingContact] = useState<any>(null);
  const [showInteractionForm, setShowInteractionForm] = useState(false);
  const [showReminderForm, setShowReminderForm] = useState(false);
  const [stageDropdown, setStageDropdown] = useState<string | null>(null);

  const [contactForm, setContactForm] = useState({
    name: "", email: "", phone: "", whatsapp: "", source: "manual", stage: "lead", tags: [] as string[], notes: "", assignedTo: ""
  });

  const [interactionForm, setInteractionForm] = useState({
    contactId: "", type: "call", subject: "", details: "", outcome: ""
  });

  const [reminderForm, setReminderForm] = useState({
    contactId: "", title: "", description: "", dueDate: "", priority: "medium", status: "pending"
  });

  const fetchStats = useCallback(async () => {
    try {
      const res = await axios.get("/api/crm/stats", { withCredentials: true });
      setStats(res.data);
    } catch (err) {
      console.error("Error fetching stats:", err);
    }
  }, []);

  const fetchContacts = useCallback(async () => {
    try {
      const params: any = {};
      if (searchQuery) params.search = searchQuery;
      if (filterStage !== "all") params.stage = filterStage;
      if (filterSource !== "all") params.source = filterSource;
      const res = await axios.get("/api/crm/contacts", { params, withCredentials: true });
      setContacts(res.data);
    } catch (err) {
      console.error("Error fetching contacts:", err);
    }
  }, [searchQuery, filterStage, filterSource]);

  const fetchReminders = useCallback(async () => {
    try {
      const params: any = {};
      if (filterReminderStatus !== "all") params.status = filterReminderStatus;
      const res = await axios.get("/api/crm/reminders", { params, withCredentials: true });
      setReminders(res.data);
    } catch (err) {
      console.error("Error fetching reminders:", err);
    }
  }, [filterReminderStatus]);

  const fetchInteractions = useCallback(async (contactId: string) => {
    try {
      const res = await axios.get(`/api/crm/contacts/${contactId}/interactions`, { withCredentials: true });
      setInteractions(res.data);
    } catch (err) {
      console.error("Error fetching interactions:", err);
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        await Promise.all([fetchStats(), fetchContacts(), fetchReminders()]);
      } catch (err) {
        setError("حدث خطأ في تحميل البيانات");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (!loading) fetchContacts();
  }, [searchQuery, filterStage, filterSource]);

  useEffect(() => {
    if (!loading) fetchReminders();
  }, [filterReminderStatus]);

  useEffect(() => {
    if (selectedContact) {
      fetchInteractions(selectedContact.id);
    }
  }, [selectedContact]);

  const handleSaveContact = async () => {
    setSaving(true);
    try {
      if (editingContact) {
        await axios.put(`/api/crm/contacts/${editingContact.id}`, contactForm, { withCredentials: true });
      } else {
        await axios.post("/api/crm/contacts", contactForm, { withCredentials: true });
      }
      setShowContactForm(false);
      setEditingContact(null);
      setContactForm({ name: "", email: "", phone: "", whatsapp: "", source: "manual", stage: "lead", tags: [], notes: "", assignedTo: "" });
      await Promise.all([fetchContacts(), fetchStats()]);
    } catch (err) {
      console.error("Error saving contact:", err);
      showToast({ type: "error", title: "خطأ في حفظ جهة الاتصال", message: "حدث خطأ أثناء حفظ بيانات جهة الاتصال" });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteContact = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف جهة الاتصال هذه؟")) return;
    try {
      await axios.delete(`/api/crm/contacts/${id}`, { withCredentials: true });
      if (selectedContact?.id === id) {
        setSelectedContact(null);
        setInteractions([]);
      }
      await Promise.all([fetchContacts(), fetchStats()]);
    } catch (err) {
      console.error("Error deleting contact:", err);
      showToast({ type: "error", title: "خطأ في حذف جهة الاتصال", message: "حدث خطأ أثناء حذف جهة الاتصال" });
    }
  };

  const handleStageChange = async (id: string, stage: string) => {
    try {
      await axios.patch(`/api/crm/contacts/${id}/stage`, { stage }, { withCredentials: true });
      setStageDropdown(null);
      await Promise.all([fetchContacts(), fetchStats()]);
    } catch (err) {
      console.error("Error changing stage:", err);
      showToast({ type: "error", title: "خطأ في تغيير المرحلة", message: "حدث خطأ أثناء تحديث مرحلة جهة الاتصال" });
    }
  };

  const handleSaveInteraction = async () => {
    if (!selectedContact) return;
    setSaving(true);
    try {
      await axios.post("/api/crm/interactions", { ...interactionForm, contactId: selectedContact.id }, { withCredentials: true });
      setShowInteractionForm(false);
      setInteractionForm({ contactId: "", type: "call", subject: "", details: "", outcome: "" });
      await fetchInteractions(selectedContact.id);
      await fetchStats();
    } catch (err) {
      console.error("Error saving interaction:", err);
      showToast({ type: "error", title: "خطأ في حفظ التواصل", message: "حدث خطأ أثناء حفظ سجل التواصل" });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveReminder = async () => {
    setSaving(true);
    try {
      await axios.post("/api/crm/reminders", { ...reminderForm, dueDate: new Date(reminderForm.dueDate).toISOString() }, { withCredentials: true });
      setShowReminderForm(false);
      setReminderForm({ contactId: "", title: "", description: "", dueDate: "", priority: "medium", status: "pending" });
      await Promise.all([fetchReminders(), fetchStats()]);
    } catch (err) {
      console.error("Error saving reminder:", err);
      showToast({ type: "error", title: "خطأ في حفظ التذكير", message: "حدث خطأ أثناء حفظ التذكير" });
    } finally {
      setSaving(false);
    }
  };

  const handleReminderStatusChange = async (id: string, status: string) => {
    try {
      await axios.patch(`/api/crm/reminders/${id}/status`, { status }, { withCredentials: true });
      await Promise.all([fetchReminders(), fetchStats()]);
    } catch (err) {
      console.error("Error updating reminder:", err);
      showToast({ type: "error", title: "خطأ في تحديث التذكير", message: "حدث خطأ أثناء تحديث حالة التذكير" });
    }
  };

  const handleDeleteReminder = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف التذكير؟")) return;
    try {
      await axios.delete(`/api/crm/reminders/${id}`, { withCredentials: true });
      await Promise.all([fetchReminders(), fetchStats()]);
    } catch (err) {
      console.error("Error deleting reminder:", err);
      showToast({ type: "error", title: "خطأ في حذف التذكير", message: "حدث خطأ أثناء حذف التذكير" });
    }
  };

  const openEditContact = (contact: any) => {
    setEditingContact(contact);
    setContactForm({
      name: contact.name || "",
      email: contact.email || "",
      phone: contact.phone || "",
      whatsapp: contact.whatsapp || "",
      source: contact.source || "manual",
      stage: contact.stage || "lead",
      tags: contact.tags || [],
      notes: contact.notes || "",
      assignedTo: contact.assignedTo || "",
    });
    setShowContactForm(true);
  };

  const openNewContact = () => {
    setEditingContact(null);
    setContactForm({ name: "", email: "", phone: "", whatsapp: "", source: "manual", stage: "lead", tags: [], notes: "", assignedTo: "" });
    setShowContactForm(true);
  };

  const openViewInteractions = (contact: any) => {
    setSelectedContact(contact);
    setActiveTab("interactions");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 text-teal-500 animate-spin mx-auto" />
          <p className="text-sketch-pencil dark:text-gray-400 font-cairo">جاري تحميل بيانات CRM...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center space-y-4">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto" />
          <p className="text-red-600 dark:text-red-400 font-cairo">{error}</p>
          <button onClick={() => window.location.reload()} className="px-4 py-2 bg-teal-500 text-white rounded hover:bg-teal-600 transition-colors font-cairo">
            إعادة المحاولة
          </button>
        </div>
      </div>
    );
  }

  const renderDashboard = () => (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "إجمالي جهات الاتصال", value: stats?.totalContacts || 0, icon: Users, color: "text-teal-500", bg: "bg-teal-50 dark:bg-teal-900/20" },
          { label: "جهات نشطة", value: stats?.activeContacts || 0, icon: UserPlus, color: "text-green-500", bg: "bg-green-50 dark:bg-green-900/20" },
          { label: "إجمالي التواصل", value: stats?.totalInteractions || 0, icon: MessageSquare, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-900/20" },
          { label: "تذكيرات معلّقة", value: stats?.pendingReminders || 0, icon: Clock, color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-900/20" },
        ].map((card, i) => (
          <motion.div key={i} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}
            className="bg-white dark:bg-dark-800 sketch-border shadow-sketch p-4">
            <div className={`w-10 h-10 ${card.bg} rounded-lg flex items-center justify-center mb-3`}>
              <card.icon className={`w-5 h-5 ${card.color}`} />
            </div>
            <p className="text-2xl font-bold text-sketch-ink dark:text-white">{card.value}</p>
            <p className="text-xs text-sketch-pencil dark:text-gray-400 font-cairo mt-1">{card.label}</p>
          </motion.div>
        ))}
      </div>

      {stats?.overdueReminders > 0 && (
        <div className="bg-red-50 dark:bg-red-900/20 sketch-border border-red-200 dark:border-red-800 p-4 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
          <p className="text-red-700 dark:text-red-400 font-cairo text-sm">
            لديك <strong>{stats.overdueReminders}</strong> تذكير متأخر يحتاج إلى متابعة
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-dark-800 sketch-border shadow-sketch p-5">
          <h3 className="font-bold text-sketch-ink dark:text-white font-cairo mb-4 flex items-center gap-2">
            <Filter className="w-4 h-4 text-teal-500" />
            توزيع المراحل
          </h3>
          <div className="space-y-3">
            {STAGES.map(s => {
              const count = stats?.stages?.[s.value] || 0;
              const total = stats?.totalContacts || 1;
              const pct = Math.round((count / total) * 100);
              return (
                <div key={s.value} className="flex items-center gap-3">
                  <span className={`text-xs px-2 py-0.5 rounded font-cairo ${getStageBadge(s.value)}`}>{s.label}</span>
                  <div className="flex-1 bg-gray-100 dark:bg-dark-700 rounded-full h-2">
                    <div className={`h-2 rounded-full transition-all ${s.value === "lead" ? "bg-amber-500" : s.value === "contacted" ? "bg-blue-500" : s.value === "interested" ? "bg-purple-500" : s.value === "trial" ? "bg-cyan-500" : s.value === "student" ? "bg-green-500" : "bg-gray-400"}`}
                      style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-xs text-sketch-pencil dark:text-gray-400 w-8 text-left">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white dark:bg-dark-800 sketch-border shadow-sketch p-5">
          <h3 className="font-bold text-sketch-ink dark:text-white font-cairo mb-4 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-teal-500" />
            مصادر جهات الاتصال
          </h3>
          {(() => {
            const SOURCE_COLORS = ["#14b8a6", "#3b82f6", "#8b5cf6", "#f59e0b", "#ef4444", "#6b7280"];
            const pieData = SOURCES.map((s, i) => ({
              name: s.label,
              value: stats?.sources?.[s.value] || 0,
              fill: SOURCE_COLORS[i % SOURCE_COLORS.length],
            })).filter(d => d.value > 0);
            if (pieData.length === 0) {
              return <p className="text-sm text-sketch-pencil dark:text-gray-400 font-cairo text-center py-8">لا توجد بيانات بعد</p>;
            }
            return (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value" label={({ name, percent }: any) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}>
                    {pieData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                  </Pie>
                  <Tooltip formatter={(value: any) => [`${value} جهة اتصال`, ""]} contentStyle={{ fontFamily: "Cairo", direction: "rtl" }} />
                </PieChart>
              </ResponsiveContainer>
            );
          })()}
        </div>
      </div>
    </motion.div>
  );

  const renderContactForm = () => (
    <AnimatePresence>
      {showContactForm && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => { setShowContactForm(false); setEditingContact(null); }}>
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
            className="bg-white dark:bg-dark-800 sketch-border shadow-sketch w-full max-w-lg max-h-[90vh] overflow-y-auto p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-lg text-sketch-ink dark:text-white font-cairo">
                {editingContact ? "تعديل جهة اتصال" : "إضافة جهة اتصال جديدة"}
              </h3>
              <button onClick={() => { setShowContactForm(false); setEditingContact(null); }} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1 font-cairo">الاسم *</label>
                <input className="sketch-input w-full py-2 dark:bg-dark-700 dark:text-white dark:border-dark-600" value={contactForm.name} onChange={e => setContactForm(p => ({ ...p, name: e.target.value }))} placeholder="اسم جهة الاتصال" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1 font-cairo">البريد الإلكتروني</label>
                  <input className="sketch-input w-full py-2 dark:bg-dark-700 dark:text-white dark:border-dark-600" value={contactForm.email} onChange={e => setContactForm(p => ({ ...p, email: e.target.value }))} placeholder="email@example.com" dir="ltr" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1 font-cairo">الهاتف</label>
                  <input className="sketch-input w-full py-2 dark:bg-dark-700 dark:text-white dark:border-dark-600" value={contactForm.phone} onChange={e => setContactForm(p => ({ ...p, phone: e.target.value }))} placeholder="+966..." dir="ltr" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1 font-cairo">واتساب</label>
                <input className="sketch-input w-full py-2 dark:bg-dark-700 dark:text-white dark:border-dark-600" value={contactForm.whatsapp} onChange={e => setContactForm(p => ({ ...p, whatsapp: e.target.value }))} placeholder="+966..." dir="ltr" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1 font-cairo">المصدر</label>
                  <select className="sketch-input w-full py-2 dark:bg-dark-700 dark:text-white dark:border-dark-600" value={contactForm.source} onChange={e => setContactForm(p => ({ ...p, source: e.target.value }))}>
                    {SOURCES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1 font-cairo">المرحلة</label>
                  <select className="sketch-input w-full py-2 dark:bg-dark-700 dark:text-white dark:border-dark-600" value={contactForm.stage} onChange={e => setContactForm(p => ({ ...p, stage: e.target.value }))}>
                    {STAGES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1 font-cairo">مسؤول المتابعة</label>
                <input className="sketch-input w-full py-2 dark:bg-dark-700 dark:text-white dark:border-dark-600" value={contactForm.assignedTo} onChange={e => setContactForm(p => ({ ...p, assignedTo: e.target.value }))} placeholder="اسم المسؤول" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1 font-cairo">ملاحظات</label>
                <textarea className="sketch-input w-full py-2 dark:bg-dark-700 dark:text-white dark:border-dark-600" rows={3} value={contactForm.notes} onChange={e => setContactForm(p => ({ ...p, notes: e.target.value }))} placeholder="ملاحظات إضافية..." />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={handleSaveContact} disabled={saving || !contactForm.name}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-teal-500 hover:bg-teal-600 text-white sketch-border-sm transition-colors disabled:opacity-50 font-cairo">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {editingContact ? "تحديث" : "إضافة"}
                </button>
                <button onClick={() => { setShowContactForm(false); setEditingContact(null); }}
                  className="px-4 py-2.5 bg-gray-100 dark:bg-dark-700 text-gray-700 dark:text-gray-300 sketch-border-sm hover:bg-gray-200 dark:hover:bg-dark-600 transition-colors font-cairo">
                  إلغاء
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  const renderContacts = () => (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input className="sketch-input w-full py-2 pr-10 dark:bg-dark-700 dark:text-white dark:border-dark-600" placeholder="بحث بالاسم أو البريد أو الهاتف..."
            value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
        </div>
        <select className="sketch-input py-2 dark:bg-dark-700 dark:text-white dark:border-dark-600" value={filterStage} onChange={e => setFilterStage(e.target.value)}>
          <option value="all">كل المراحل</option>
          {STAGES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <select className="sketch-input py-2 dark:bg-dark-700 dark:text-white dark:border-dark-600" value={filterSource} onChange={e => setFilterSource(e.target.value)}>
          <option value="all">كل المصادر</option>
          {SOURCES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <button onClick={openNewContact} className="flex items-center gap-2 px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white sketch-border-sm transition-colors font-cairo">
          <Plus className="w-4 h-4" />
          إضافة
        </button>
      </div>

      {contacts.length === 0 ? (
        <div className="bg-white dark:bg-dark-800 sketch-border shadow-sketch p-10 text-center">
          <Users className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
          <p className="text-sketch-pencil dark:text-gray-400 font-cairo">لا توجد جهات اتصال</p>
          <button onClick={openNewContact} className="mt-3 text-teal-500 hover:text-teal-600 text-sm font-cairo">
            أضف جهة اتصال جديدة
          </button>
        </div>
      ) : (
        <div className="bg-white dark:bg-dark-800 sketch-border shadow-sketch overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-2 border-dashed border-sketch-border dark:border-dark-600">
                <th className="text-right p-3 text-xs font-bold text-sketch-pencil dark:text-gray-400 font-cairo">الاسم</th>
                <th className="text-right p-3 text-xs font-bold text-sketch-pencil dark:text-gray-400 font-cairo hidden md:table-cell">البريد</th>
                <th className="text-right p-3 text-xs font-bold text-sketch-pencil dark:text-gray-400 font-cairo hidden sm:table-cell">الهاتف</th>
                <th className="text-right p-3 text-xs font-bold text-sketch-pencil dark:text-gray-400 font-cairo">المرحلة</th>
                <th className="text-right p-3 text-xs font-bold text-sketch-pencil dark:text-gray-400 font-cairo hidden lg:table-cell">المصدر</th>
                <th className="text-right p-3 text-xs font-bold text-sketch-pencil dark:text-gray-400 font-cairo hidden lg:table-cell">آخر تواصل</th>
                <th className="text-right p-3 text-xs font-bold text-sketch-pencil dark:text-gray-400 font-cairo">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {contacts.map((c: any) => (
                <tr key={c.id} className="border-b border-dashed border-sketch-border/50 dark:border-dark-600/50 hover:bg-gray-50 dark:hover:bg-dark-700/50 transition-colors">
                  <td className="p-3 text-sketch-ink dark:text-white font-cairo font-medium">{c.name}</td>
                  <td className="p-3 text-sketch-pencil dark:text-gray-400 hidden md:table-cell" dir="ltr">{c.email || "—"}</td>
                  <td className="p-3 text-sketch-pencil dark:text-gray-400 hidden sm:table-cell" dir="ltr">{c.phone || "—"}</td>
                  <td className="p-3">
                    <div className="relative">
                      <button onClick={() => setStageDropdown(stageDropdown === c.id ? null : c.id)}
                        className={`text-xs px-2 py-1 rounded font-cairo flex items-center gap-1 ${getStageBadge(c.stage)}`}>
                        {getStageLabel(c.stage)}
                        <ChevronDown className="w-3 h-3" />
                      </button>
                      {stageDropdown === c.id && (
                        <div className="absolute top-full mt-1 right-0 z-20 bg-white dark:bg-dark-800 sketch-border shadow-sketch min-w-[140px]">
                          {STAGES.map(s => (
                            <button key={s.value} onClick={() => handleStageChange(c.id, s.value)}
                              className={`block w-full text-right px-3 py-2 text-xs font-cairo hover:bg-gray-50 dark:hover:bg-dark-700 ${c.stage === s.value ? "bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-400" : "text-gray-700 dark:text-gray-300"}`}>
                              {s.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="p-3 text-xs text-sketch-pencil dark:text-gray-400 font-cairo hidden lg:table-cell">{getSourceLabel(c.source)}</td>
                  <td className="p-3 text-xs text-sketch-pencil dark:text-gray-400 hidden lg:table-cell">{formatDate(c.lastContactDate)}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => openViewInteractions(c)} title="سجل التواصل"
                        className="w-7 h-7 sketch-border-sm flex items-center justify-center hover:bg-teal-50 dark:hover:bg-teal-900/20 transition-colors">
                        <Eye className="w-3.5 h-3.5 text-teal-500" />
                      </button>
                      <button onClick={() => openEditContact(c)} title="تعديل"
                        className="w-7 h-7 sketch-border-sm flex items-center justify-center hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors">
                        <Edit2 className="w-3.5 h-3.5 text-blue-500" />
                      </button>
                      <button onClick={() => handleDeleteContact(c.id)} title="حذف"
                        className="w-7 h-7 sketch-border-sm flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                        <Trash2 className="w-3.5 h-3.5 text-red-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </motion.div>
  );

  const renderInteractions = () => (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      {!selectedContact ? (
        <div className="bg-white dark:bg-dark-800 sketch-border shadow-sketch p-10 text-center">
          <MessageSquare className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
          <p className="text-sketch-pencil dark:text-gray-400 font-cairo">اختر جهة اتصال من تبويب "جهات الاتصال" لعرض سجل التواصل</p>
          <button onClick={() => setActiveTab("contacts")} className="mt-3 text-teal-500 hover:text-teal-600 text-sm font-cairo">
            الذهاب لجهات الاتصال
          </button>
        </div>
      ) : (
        <>
          <div className="bg-white dark:bg-dark-800 sketch-border shadow-sketch p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sketch-ink dark:text-white font-cairo">{selectedContact.name}</h3>
                <span className={`text-xs px-2 py-0.5 rounded font-cairo ${getStageBadge(selectedContact.stage)}`}>
                  {getStageLabel(selectedContact.stage)}
                </span>
              </div>
              <p className="text-xs text-sketch-pencil dark:text-gray-400 mt-1">
                {selectedContact.email && <span dir="ltr">{selectedContact.email}</span>}
                {selectedContact.email && selectedContact.phone && " • "}
                {selectedContact.phone && <span dir="ltr">{selectedContact.phone}</span>}
              </p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowInteractionForm(true)}
                className="flex items-center gap-2 px-3 py-2 bg-teal-500 hover:bg-teal-600 text-white sketch-border-sm transition-colors text-sm font-cairo">
                <Plus className="w-4 h-4" />
                إضافة تواصل
              </button>
              <button onClick={() => { setSelectedContact(null); setInteractions([]); setActiveTab("contacts"); }}
                className="px-3 py-2 bg-gray-100 dark:bg-dark-700 text-gray-700 dark:text-gray-300 sketch-border-sm hover:bg-gray-200 dark:hover:bg-dark-600 transition-colors text-sm font-cairo">
                رجوع
              </button>
            </div>
          </div>

          <AnimatePresence>
            {showInteractionForm && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                className="bg-white dark:bg-dark-800 sketch-border shadow-sketch p-5 space-y-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-sketch-ink dark:text-white font-cairo">تسجيل تواصل جديد</h4>
                  <button onClick={() => setShowInteractionForm(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1 font-cairo">نوع التواصل</label>
                    <select className="sketch-input w-full py-2 dark:bg-dark-700 dark:text-white dark:border-dark-600" value={interactionForm.type} onChange={e => setInteractionForm(p => ({ ...p, type: e.target.value }))}>
                      {INTERACTION_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1 font-cairo">الموضوع</label>
                    <input className="sketch-input w-full py-2 dark:bg-dark-700 dark:text-white dark:border-dark-600" value={interactionForm.subject} onChange={e => setInteractionForm(p => ({ ...p, subject: e.target.value }))} placeholder="موضوع التواصل" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1 font-cairo">التفاصيل</label>
                  <textarea className="sketch-input w-full py-2 dark:bg-dark-700 dark:text-white dark:border-dark-600" rows={3} value={interactionForm.details} onChange={e => setInteractionForm(p => ({ ...p, details: e.target.value }))} placeholder="تفاصيل التواصل..." />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1 font-cairo">النتيجة</label>
                  <input className="sketch-input w-full py-2 dark:bg-dark-700 dark:text-white dark:border-dark-600" value={interactionForm.outcome} onChange={e => setInteractionForm(p => ({ ...p, outcome: e.target.value }))} placeholder="نتيجة التواصل" />
                </div>
                <button onClick={handleSaveInteraction} disabled={saving}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 bg-teal-500 hover:bg-teal-600 text-white sketch-border-sm transition-colors disabled:opacity-50 font-cairo">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  حفظ
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {interactions.length === 0 ? (
            <div className="bg-white dark:bg-dark-800 sketch-border shadow-sketch p-10 text-center">
              <MessageSquare className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-sketch-pencil dark:text-gray-400 font-cairo text-sm">لا يوجد سجل تواصل لهذا الشخص</p>
            </div>
          ) : (
            <div className="space-y-3">
              {interactions.map((int: any) => {
                const typeInfo = INTERACTION_TYPES.find(t => t.value === int.type);
                const TypeIcon = typeInfo?.icon || StickyNote;
                return (
                  <motion.div key={int.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    className="bg-white dark:bg-dark-800 sketch-border shadow-sketch p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 bg-teal-50 dark:bg-teal-900/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                        <TypeIcon className="w-4 h-4 text-teal-500" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs px-2 py-0.5 rounded bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400 font-cairo">
                            {getInteractionLabel(int.type)}
                          </span>
                          <span className="text-xs text-sketch-pencil dark:text-gray-400">{formatDateTime(int.createdAt)}</span>
                        </div>
                        {int.subject && <p className="text-sm font-medium text-sketch-ink dark:text-white font-cairo">{int.subject}</p>}
                        {int.details && <p className="text-xs text-sketch-pencil dark:text-gray-400 mt-1">{int.details}</p>}
                        {int.outcome && (
                          <p className="text-xs text-teal-600 dark:text-teal-400 mt-1 font-cairo">
                            النتيجة: {int.outcome}
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </>
      )}
    </motion.div>
  );

  const renderReminderForm = () => (
    <AnimatePresence>
      {showReminderForm && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowReminderForm(false)}>
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
            className="bg-white dark:bg-dark-800 sketch-border shadow-sketch w-full max-w-lg p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-lg text-sketch-ink dark:text-white font-cairo">إضافة تذكير جديد</h3>
              <button onClick={() => setShowReminderForm(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1 font-cairo">جهة الاتصال *</label>
                <select className="sketch-input w-full py-2 dark:bg-dark-700 dark:text-white dark:border-dark-600" value={reminderForm.contactId} onChange={e => setReminderForm(p => ({ ...p, contactId: e.target.value }))}>
                  <option value="">اختر جهة اتصال</option>
                  {contacts.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1 font-cairo">العنوان *</label>
                <input className="sketch-input w-full py-2 dark:bg-dark-700 dark:text-white dark:border-dark-600" value={reminderForm.title} onChange={e => setReminderForm(p => ({ ...p, title: e.target.value }))} placeholder="عنوان التذكير" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1 font-cairo">الوصف</label>
                <textarea className="sketch-input w-full py-2 dark:bg-dark-700 dark:text-white dark:border-dark-600" rows={2} value={reminderForm.description} onChange={e => setReminderForm(p => ({ ...p, description: e.target.value }))} placeholder="وصف التذكير..." />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1 font-cairo">تاريخ الاستحقاق *</label>
                  <input type="datetime-local" className="sketch-input w-full py-2 dark:bg-dark-700 dark:text-white dark:border-dark-600" value={reminderForm.dueDate} onChange={e => setReminderForm(p => ({ ...p, dueDate: e.target.value }))} dir="ltr" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1 font-cairo">الأولوية</label>
                  <select className="sketch-input w-full py-2 dark:bg-dark-700 dark:text-white dark:border-dark-600" value={reminderForm.priority} onChange={e => setReminderForm(p => ({ ...p, priority: e.target.value }))}>
                    {PRIORITIES.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={handleSaveReminder} disabled={saving || !reminderForm.contactId || !reminderForm.title || !reminderForm.dueDate}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-teal-500 hover:bg-teal-600 text-white sketch-border-sm transition-colors disabled:opacity-50 font-cairo">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  إضافة التذكير
                </button>
                <button onClick={() => setShowReminderForm(false)}
                  className="px-4 py-2.5 bg-gray-100 dark:bg-dark-700 text-gray-700 dark:text-gray-300 sketch-border-sm hover:bg-gray-200 dark:hover:bg-dark-600 transition-colors font-cairo">
                  إلغاء
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  const renderReminders = () => {
    const isOverdue = (r: any) => r.status === "pending" && new Date(r.dueDate) < new Date();

    return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <select className="sketch-input py-2 dark:bg-dark-700 dark:text-white dark:border-dark-600" value={filterReminderStatus} onChange={e => setFilterReminderStatus(e.target.value)}>
            <option value="all">كل الحالات</option>
            {REMINDER_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <button onClick={() => setShowReminderForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white sketch-border-sm transition-colors font-cairo">
            <Plus className="w-4 h-4" />
            إضافة تذكير
          </button>
        </div>

        {reminders.length === 0 ? (
          <div className="bg-white dark:bg-dark-800 sketch-border shadow-sketch p-10 text-center">
            <Bell className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-sketch-pencil dark:text-gray-400 font-cairo">لا توجد تذكيرات</p>
          </div>
        ) : (
          <div className="space-y-3">
            {reminders.map((r: any) => {
              const overdue = isOverdue(r);
              const contactName = contacts.find((c: any) => c.id === r.contactId)?.name || "غير محدد";
              return (
                <motion.div key={r.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                  className={`bg-white dark:bg-dark-800 sketch-border shadow-sketch p-4 ${overdue ? "border-red-300 dark:border-red-700" : ""}`}>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h4 className="font-medium text-sketch-ink dark:text-white font-cairo">{r.title}</h4>
                        <span className={`text-xs px-2 py-0.5 rounded font-cairo ${getPriorityBadge(r.priority)}`}>
                          {getPriorityLabel(r.priority)}
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded font-cairo ${getReminderStatusBadge(r.status)}`}>
                          {getReminderStatusLabel(r.status)}
                        </span>
                        {overdue && (
                          <span className="text-xs px-2 py-0.5 rounded bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 font-cairo">
                            متأخر
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-sketch-pencil dark:text-gray-400 mt-1">
                        <span className="flex items-center gap-1 font-cairo">
                          <Users className="w-3 h-3" />
                          {contactName}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDateTime(r.dueDate)}
                        </span>
                      </div>
                      {r.description && <p className="text-xs text-sketch-pencil dark:text-gray-400 mt-2">{r.description}</p>}
                    </div>
                    <div className="flex items-center gap-1">
                      {r.status === "pending" && (
                        <button onClick={() => handleReminderStatusChange(r.id, "completed")} title="إكمال"
                          className="w-8 h-8 sketch-border-sm flex items-center justify-center hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors">
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                        </button>
                      )}
                      <button onClick={() => handleDeleteReminder(r.id)} title="حذف"
                        className="w-8 h-8 sketch-border-sm flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-sketch-ink dark:text-white font-cairo">إدارة علاقات العملاء (CRM)</h1>
      </div>

      <div className="flex flex-wrap gap-2 p-2 bg-white dark:bg-dark-800 sketch-border shadow-sketch">
        {TABS.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition-all sketch-border-sm font-cairo ${
              activeTab === tab.key
                ? "bg-teal-500 text-white border-teal-600"
                : "bg-gray-50 dark:bg-dark-700 text-sketch-pencil dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-600"
            }`}>
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "dashboard" && renderDashboard()}
      {activeTab === "contacts" && renderContacts()}
      {activeTab === "interactions" && renderInteractions()}
      {activeTab === "reminders" && renderReminders()}

      {renderContactForm()}
      {renderReminderForm()}
    </div>
  );
};

export default CRM;
