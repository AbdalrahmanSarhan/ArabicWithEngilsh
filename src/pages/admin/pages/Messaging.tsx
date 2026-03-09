import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare, Send, Search, Filter, Plus, Trash2, Edit3, Save, X,
  ToggleLeft, ToggleRight, ChevronLeft, BarChart3, Bot, FileText,
  Inbox, Clock, CheckCircle, AlertTriangle, Tag, Zap, TestTube,
  TrendingUp, Users, Mail, RefreshCw
} from 'lucide-react';

interface Contact {
  id: number;
  name: string;
  platform: string;
  platformId: string;
  avatar: string | null;
  lastMessageAt: string;
  totalMessages: number;
}

interface Conversation {
  id: number;
  contactId: number;
  status: string;
  category: string;
  assignedTo: string | null;
  priority: string;
  lastMessageAt: string;
  unreadCount: number;
}

interface Message {
  id: number;
  conversationId: number;
  direction: string;
  content: string;
  isAutoReply: boolean;
  readAt: string | null;
  createdAt: string;
}

interface AutoReply {
  id: number;
  name: string;
  keywords: string[];
  replyTemplate: string;
  category: string;
  isActive: boolean;
  priority: number;
  matchCount: number;
}

interface Template {
  id: number;
  name: string;
  content: string;
  category: string;
  usageCount: number;
}

interface Stats {
  totalConversations: number;
  totalMessages: number;
  todayMessages: number;
  newConversations: number;
  inProgressConversations: number;
  resolvedConversations: number;
  autoReplyRate: number;
  categoryBreakdown: Record<string, number>;
  statusBreakdown: Record<string, number>;
  dailyMessages: { date: string; inbound: number; outbound: number }[];
  topKeywords: { name: string; count: number }[];
}

const CATEGORY_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  course_inquiry: { label: 'استفسار كورس', color: 'text-blue-700 dark:text-blue-400', bg: 'bg-blue-100 dark:bg-blue-900/30' },
  registration: { label: 'طلب تسجيل', color: 'text-green-700 dark:text-green-400', bg: 'bg-green-100 dark:bg-green-900/30' },
  payment_issue: { label: 'مشكلة دفع', color: 'text-red-700 dark:text-red-400', bg: 'bg-red-100 dark:bg-red-900/30' },
  complaint: { label: 'شكوى', color: 'text-orange-700 dark:text-orange-400', bg: 'bg-orange-100 dark:bg-orange-900/30' },
  other: { label: 'أخرى', color: 'text-gray-700 dark:text-gray-400', bg: 'bg-gray-100 dark:bg-gray-900/30' },
};

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  new: { label: 'جديدة', color: 'text-red-500', icon: AlertTriangle },
  in_progress: { label: 'قيد المعالجة', color: 'text-yellow-500', icon: Clock },
  resolved: { label: 'محلولة', color: 'text-green-500', icon: CheckCircle },
};

export default function AdminMessaging() {
  const [activeTab, setActiveTab] = useState<'inbox' | 'auto-replies' | 'templates' | 'stats'>('inbox');

  const tabs = [
    { id: 'inbox' as const, label: 'صندوق الوارد', icon: Inbox },
    { id: 'auto-replies' as const, label: 'الردود التلقائية', icon: Bot },
    { id: 'templates' as const, label: 'القوالب', icon: FileText },
    { id: 'stats' as const, label: 'الإحصائيات', icon: BarChart3 },
  ];

  return (
    <div className="p-4 md:p-6">
      <div className="flex items-center gap-3 mb-6">
        <MessageSquare className="w-7 h-7 text-primary-500" />
        <h1 className="text-2xl font-bold text-sketch-ink dark:text-white font-cairo">
          نظام الرسائل التلقائي
        </h1>
      </div>

      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? 'bg-primary-500 text-white shadow-md'
                : 'bg-white dark:bg-dark-800 text-sketch-pencil dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-700 sketch-border'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'inbox' && <InboxTab key="inbox" />}
        {activeTab === 'auto-replies' && <AutoRepliesTab key="auto-replies" />}
        {activeTab === 'templates' && <TemplatesTab key="templates" />}
        {activeTab === 'stats' && <StatsTab key="stats" />}
      </AnimatePresence>
    </div>
  );
}

function InboxTab() {
  const [conversations, setConversations] = useState<{ conversation: Conversation; contact: Contact }[]>([]);
  const [selectedConv, setSelectedConv] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [selectedConvData, setSelectedConvData] = useState<Conversation | null>(null);
  const [replyText, setReplyText] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [showSimulate, setShowSimulate] = useState(false);
  const [simName, setSimName] = useState('');
  const [simMessage, setSimMessage] = useState('');
  const [simulating, setSimulating] = useState(false);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [showTemplates, setShowTemplates] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchConversations();
    fetchTemplates();
  }, [statusFilter, categoryFilter, search]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchConversations = async () => {
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.append('status', statusFilter);
      if (categoryFilter) params.append('category', categoryFilter);
      if (search) params.append('search', search);
      const res = await fetch(`/api/admin/messaging/conversations?${params}`, { credentials: 'include' });
      if (res.ok) setConversations(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTemplates = async () => {
    try {
      const res = await fetch('/api/admin/messaging/templates', { credentials: 'include' });
      if (res.ok) setTemplates(await res.json());
    } catch (err) { console.error(err); }
  };

  const selectConversation = async (id: number) => {
    setSelectedConv(id);
    try {
      const res = await fetch(`/api/admin/messaging/conversations/${id}`, { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
        setSelectedContact(data.contact);
        setSelectedConvData(data.conversation);
        fetchConversations();
      }
    } catch (err) { console.error(err); }
  };

  const sendReply = async () => {
    if (!replyText.trim() || !selectedConv) return;
    try {
      const res = await fetch(`/api/admin/messaging/conversations/${selectedConv}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ content: replyText }),
      });
      if (res.ok) {
        setReplyText('');
        selectConversation(selectedConv);
      }
    } catch (err) { console.error(err); }
  };

  const updateConversation = async (field: string, value: string) => {
    if (!selectedConv) return;
    try {
      await fetch(`/api/admin/messaging/conversations/${selectedConv}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ [field]: value }),
      });
      selectConversation(selectedConv);
      fetchConversations();
    } catch (err) { console.error(err); }
  };

  const simulateMessage = async () => {
    if (!simName.trim() || !simMessage.trim()) return;
    setSimulating(true);
    try {
      const res = await fetch('/api/admin/messaging/simulate-incoming', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ senderName: simName, message: simMessage }),
      });
      if (res.ok) {
        setSimName('');
        setSimMessage('');
        setShowSimulate(false);
        fetchConversations();
      }
    } catch (err) { console.error(err); }
    setSimulating(false);
  };

  const useTemplate = (template: Template) => {
    setReplyText(template.content);
    setShowTemplates(false);
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'الآن';
    if (mins < 60) return `منذ ${mins} دقيقة`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `منذ ${hours} ساعة`;
    return date.toLocaleDateString('ar');
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
      <div className="flex justify-between items-center mb-4">
        <div className="flex gap-2">
          <button
            onClick={() => setShowSimulate(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-xl text-sm hover:bg-primary-600 transition-colors"
          >
            <TestTube className="w-4 h-4" />
            محاكاة رسالة واردة
          </button>
          <button
            onClick={fetchConversations}
            className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-dark-800 sketch-border rounded-xl text-sm hover:bg-gray-50 dark:hover:bg-dark-700"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showSimulate && (
        <div className="mb-4 p-4 bg-white dark:bg-dark-800 rounded-2xl sketch-border">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-sketch-ink dark:text-white font-cairo">محاكاة رسالة واردة</h3>
            <button onClick={() => setShowSimulate(false)}>
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              value={simName}
              onChange={(e) => setSimName(e.target.value)}
              placeholder="اسم المرسل"
              className="px-4 py-2.5 rounded-xl sketch-border bg-gray-50 dark:bg-dark-700 text-sketch-ink dark:text-white text-sm"
            />
            <input
              value={simMessage}
              onChange={(e) => setSimMessage(e.target.value)}
              placeholder="محتوى الرسالة (مثال: كم سعر الكورس؟)"
              className="px-4 py-2.5 rounded-xl sketch-border bg-gray-50 dark:bg-dark-700 text-sketch-ink dark:text-white text-sm"
            />
          </div>
          <button
            onClick={simulateMessage}
            disabled={simulating}
            className="mt-3 flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-xl text-sm hover:bg-green-600 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            {simulating ? 'جاري الإرسال...' : 'إرسال'}
          </button>
        </div>
      )}

      <div className="flex gap-3 mb-4 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث بالاسم..."
            className="w-full pr-10 pl-4 py-2.5 rounded-xl sketch-border bg-white dark:bg-dark-800 text-sm text-sketch-ink dark:text-white"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl sketch-border bg-white dark:bg-dark-800 text-sm text-sketch-ink dark:text-white"
        >
          <option value="">كل الحالات</option>
          {Object.entries(STATUS_CONFIG).map(([key, val]) => (
            <option key={key} value={key}>{val.label}</option>
          ))}
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl sketch-border bg-white dark:bg-dark-800 text-sm text-sketch-ink dark:text-white"
        >
          <option value="">كل التصنيفات</option>
          {Object.entries(CATEGORY_CONFIG).map(([key, val]) => (
            <option key={key} value={key}>{val.label}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4" style={{ minHeight: '500px' }}>
        <div className="lg:col-span-1 bg-white dark:bg-dark-800 rounded-2xl sketch-border overflow-hidden">
          <div className="p-3 border-b border-gray-200 dark:border-gray-700">
            <h3 className="font-bold text-sm text-sketch-ink dark:text-white font-cairo">
              المحادثات ({conversations.length})
            </h3>
          </div>
          <div className="overflow-y-auto" style={{ maxHeight: '460px' }}>
            {loading ? (
              <div className="p-8 text-center text-gray-400">جاري التحميل...</div>
            ) : conversations.length === 0 ? (
              <div className="p-8 text-center text-gray-400">
                <MessageSquare className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p className="text-sm">لا توجد محادثات بعد</p>
                <p className="text-xs mt-1">استخدم زر المحاكاة لإنشاء رسالة تجريبية</p>
              </div>
            ) : (
              conversations.map(({ conversation: conv, contact }) => {
                const catConfig = CATEGORY_CONFIG[conv.category] || CATEGORY_CONFIG.other;
                const statusConfig = STATUS_CONFIG[conv.status] || STATUS_CONFIG.new;
                const StatusIcon = statusConfig.icon;
                return (
                  <button
                    key={conv.id}
                    onClick={() => selectConversation(conv.id)}
                    className={`w-full p-3 text-right border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors ${
                      selectedConv === conv.id ? 'bg-primary-50 dark:bg-primary-900/20' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center flex-shrink-0">
                        <span className="text-primary-600 dark:text-primary-400 font-bold text-sm">
                          {contact.name.charAt(0)}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-sm text-sketch-ink dark:text-white truncate">
                            {contact.name}
                          </span>
                          <div className="flex items-center gap-1">
                            {conv.unreadCount > 0 && (
                              <span className="w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">
                                {conv.unreadCount}
                              </span>
                            )}
                            <StatusIcon className={`w-3.5 h-3.5 ${statusConfig.color}`} />
                          </div>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`text-xs px-2 py-0.5 rounded-full ${catConfig.bg} ${catConfig.color}`}>
                            {catConfig.label}
                          </span>
                          <span className="text-xs text-gray-400">{formatTime(conv.lastMessageAt)}</span>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className="lg:col-span-2 bg-white dark:bg-dark-800 rounded-2xl sketch-border overflow-hidden flex flex-col">
          {selectedConv && selectedContact && selectedConvData ? (
            <>
              <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => { setSelectedConv(null); setMessages([]); setSelectedContact(null); setSelectedConvData(null); }}
                      className="lg:hidden"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                      <span className="text-primary-600 font-bold">{selectedContact.name.charAt(0)}</span>
                    </div>
                    <div>
                      <h3 className="font-bold text-sketch-ink dark:text-white text-sm">{selectedContact.name}</h3>
                      <p className="text-xs text-gray-400">{selectedContact.platform} • {selectedContact.totalMessages} رسالة</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <select
                      value={selectedConvData.status}
                      onChange={(e) => updateConversation('status', e.target.value)}
                      className="text-xs px-3 py-1.5 rounded-lg sketch-border bg-gray-50 dark:bg-dark-700 text-sketch-ink dark:text-white"
                    >
                      {Object.entries(STATUS_CONFIG).map(([k, v]) => (
                        <option key={k} value={k}>{v.label}</option>
                      ))}
                    </select>
                    <select
                      value={selectedConvData.category}
                      onChange={(e) => updateConversation('category', e.target.value)}
                      className="text-xs px-3 py-1.5 rounded-lg sketch-border bg-gray-50 dark:bg-dark-700 text-sketch-ink dark:text-white"
                    >
                      {Object.entries(CATEGORY_CONFIG).map(([k, v]) => (
                        <option key={k} value={k}>{v.label}</option>
                      ))}
                    </select>
                    <select
                      value={selectedConvData.priority}
                      onChange={(e) => updateConversation('priority', e.target.value)}
                      className="text-xs px-3 py-1.5 rounded-lg sketch-border bg-gray-50 dark:bg-dark-700 text-sketch-ink dark:text-white"
                    >
                      <option value="low">منخفض</option>
                      <option value="normal">عادي</option>
                      <option value="high">عالي</option>
                      <option value="urgent">عاجل</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ maxHeight: '350px' }}>
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.direction === 'outbound' ? 'justify-start' : 'justify-end'}`}
                  >
                    <div
                      className={`max-w-[75%] p-3 rounded-2xl text-sm ${
                        msg.direction === 'outbound'
                          ? msg.isAutoReply
                            ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-900 dark:text-purple-200'
                            : 'bg-primary-100 dark:bg-primary-900/30 text-primary-900 dark:text-primary-200'
                          : 'bg-gray-100 dark:bg-dark-700 text-sketch-ink dark:text-white'
                      }`}
                    >
                      {msg.isAutoReply && (
                        <div className="flex items-center gap-1 text-xs text-purple-600 dark:text-purple-400 mb-1">
                          <Bot className="w-3 h-3" />
                          رد تلقائي
                        </div>
                      )}
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                      <p className="text-xs opacity-60 mt-1">{formatTime(msg.createdAt)}</p>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <div className="p-3 border-t border-gray-200 dark:border-gray-700">
                <div className="flex gap-2">
                  <div className="flex-1 relative">
                    <input
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendReply(); } }}
                      placeholder="اكتب ردك..."
                      className="w-full px-4 py-2.5 rounded-xl sketch-border bg-gray-50 dark:bg-dark-700 text-sm text-sketch-ink dark:text-white pr-12"
                    />
                    <button
                      onClick={() => setShowTemplates(!showTemplates)}
                      className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary-500"
                      title="استخدام قالب"
                    >
                      <FileText className="w-4 h-4" />
                    </button>
                  </div>
                  <button
                    onClick={sendReply}
                    disabled={!replyText.trim()}
                    className="px-4 py-2.5 bg-primary-500 text-white rounded-xl hover:bg-primary-600 disabled:opacity-50 transition-colors"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
                {showTemplates && templates.length > 0 && (
                  <div className="mt-2 p-2 bg-gray-50 dark:bg-dark-700 rounded-xl max-h-40 overflow-y-auto">
                    {templates.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => useTemplate(t)}
                        className="w-full text-right p-2 hover:bg-white dark:hover:bg-dark-600 rounded-lg text-sm transition-colors"
                      >
                        <span className="font-medium text-sketch-ink dark:text-white">{t.name}</span>
                        <p className="text-xs text-gray-400 mt-0.5 truncate">{t.content}</p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-400">
              <div className="text-center">
                <MessageSquare className="w-16 h-16 mx-auto mb-3 opacity-20" />
                <p className="text-sm">اختر محادثة لعرض الرسائل</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function AutoRepliesTab() {
  const [rules, setRules] = useState<AutoReply[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', keywords: '', replyTemplate: '', category: 'other', priority: 0, isActive: true });
  const [testMessage, setTestMessage] = useState('');
  const [testResult, setTestResult] = useState<any>(null);

  useEffect(() => { fetchRules(); }, []);

  const fetchRules = async () => {
    try {
      const res = await fetch('/api/admin/messaging/auto-replies', { credentials: 'include' });
      if (res.ok) setRules(await res.json());
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const seedDefaults = async () => {
    try {
      await fetch('/api/admin/messaging/seed-defaults', { method: 'POST', credentials: 'include' });
      fetchRules();
    } catch (err) { console.error(err); }
  };

  const saveRule = async () => {
    const keywords = form.keywords.split('،').map(k => k.trim()).filter(Boolean);
    if (keywords.length === 0) {
      const altKeywords = form.keywords.split(',').map(k => k.trim()).filter(Boolean);
      keywords.push(...altKeywords);
    }
    if (!form.name || keywords.length === 0 || !form.replyTemplate) return;

    try {
      if (editingId) {
        await fetch(`/api/admin/messaging/auto-replies/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ ...form, keywords }),
        });
      } else {
        await fetch('/api/admin/messaging/auto-replies', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ ...form, keywords }),
        });
      }
      setForm({ name: '', keywords: '', replyTemplate: '', category: 'other', priority: 0, isActive: true });
      setEditingId(null);
      setShowAdd(false);
      fetchRules();
    } catch (err) { console.error(err); }
  };

  const editRule = (rule: AutoReply) => {
    setForm({
      name: rule.name,
      keywords: rule.keywords.join('، '),
      replyTemplate: rule.replyTemplate,
      category: rule.category,
      priority: rule.priority,
      isActive: rule.isActive,
    });
    setEditingId(rule.id);
    setShowAdd(true);
  };

  const deleteRule = async (id: number) => {
    try {
      await fetch(`/api/admin/messaging/auto-replies/${id}`, { method: 'DELETE', credentials: 'include' });
      fetchRules();
    } catch (err) { console.error(err); }
  };

  const toggleActive = async (rule: AutoReply) => {
    try {
      await fetch(`/api/admin/messaging/auto-replies/${rule.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ isActive: !rule.isActive }),
      });
      fetchRules();
    } catch (err) { console.error(err); }
  };

  const testAutoReply = async () => {
    if (!testMessage.trim()) return;
    try {
      const res = await fetch('/api/admin/messaging/auto-replies/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ message: testMessage }),
      });
      if (res.ok) setTestResult(await res.json());
    } catch (err) { console.error(err); }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
      <div className="p-4 bg-white dark:bg-dark-800 rounded-2xl sketch-border">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-bold text-sketch-ink dark:text-white font-cairo flex items-center gap-2">
            <TestTube className="w-5 h-5 text-primary-500" />
            اختبار الرد التلقائي
          </h3>
        </div>
        <div className="flex gap-2">
          <input
            value={testMessage}
            onChange={(e) => setTestMessage(e.target.value)}
            placeholder="اكتب رسالة لاختبار الردود التلقائية..."
            className="flex-1 px-4 py-2.5 rounded-xl sketch-border bg-gray-50 dark:bg-dark-700 text-sm text-sketch-ink dark:text-white"
          />
          <button
            onClick={testAutoReply}
            className="px-4 py-2.5 bg-primary-500 text-white rounded-xl text-sm hover:bg-primary-600"
          >
            اختبار
          </button>
        </div>
        {testResult && (
          <div className={`mt-3 p-3 rounded-xl text-sm ${testResult.matched ? 'bg-green-50 dark:bg-green-900/20' : 'bg-yellow-50 dark:bg-yellow-900/20'}`}>
            <p className="font-medium">
              {testResult.matched ? (
                <span className="text-green-700 dark:text-green-400">✅ تم المطابقة: {testResult.rule.name}</span>
              ) : (
                <span className="text-yellow-700 dark:text-yellow-400">⚠️ لا توجد مطابقة - سيتم تصنيفها كـ {CATEGORY_CONFIG[testResult.category]?.label}</span>
              )}
            </p>
            {testResult.matched && (
              <p className="mt-1 text-gray-600 dark:text-gray-300">{testResult.rule.reply}</p>
            )}
          </div>
        )}
      </div>

      <div className="flex justify-between items-center">
        <h3 className="font-bold text-sketch-ink dark:text-white font-cairo">قواعد الرد التلقائي</h3>
        <div className="flex gap-2">
          {rules.length === 0 && (
            <button
              onClick={seedDefaults}
              className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-xl text-sm hover:bg-green-600"
            >
              <Zap className="w-4 h-4" />
              إنشاء القواعد الافتراضية
            </button>
          )}
          <button
            onClick={() => { setShowAdd(true); setEditingId(null); setForm({ name: '', keywords: '', replyTemplate: '', category: 'other', priority: 0, isActive: true }); }}
            className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-xl text-sm hover:bg-primary-600"
          >
            <Plus className="w-4 h-4" />
            إضافة قاعدة
          </button>
        </div>
      </div>

      {showAdd && (
        <div className="p-4 bg-white dark:bg-dark-800 rounded-2xl sketch-border">
          <h4 className="font-bold text-sm text-sketch-ink dark:text-white mb-3 font-cairo">
            {editingId ? 'تعديل القاعدة' : 'إضافة قاعدة جديدة'}
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="اسم القاعدة"
              className="px-4 py-2.5 rounded-xl sketch-border bg-gray-50 dark:bg-dark-700 text-sm text-sketch-ink dark:text-white"
            />
            <input
              value={form.keywords}
              onChange={(e) => setForm({ ...form, keywords: e.target.value })}
              placeholder="الكلمات المفتاحية (مفصولة بفاصلة ،)"
              className="px-4 py-2.5 rounded-xl sketch-border bg-gray-50 dark:bg-dark-700 text-sm text-sketch-ink dark:text-white"
            />
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="px-4 py-2.5 rounded-xl sketch-border bg-gray-50 dark:bg-dark-700 text-sm text-sketch-ink dark:text-white"
            >
              {Object.entries(CATEGORY_CONFIG).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
            <input
              type="number"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: parseInt(e.target.value) || 0 })}
              placeholder="الأولوية (رقم أعلى = أولوية أعلى)"
              className="px-4 py-2.5 rounded-xl sketch-border bg-gray-50 dark:bg-dark-700 text-sm text-sketch-ink dark:text-white"
            />
          </div>
          <textarea
            value={form.replyTemplate}
            onChange={(e) => setForm({ ...form, replyTemplate: e.target.value })}
            placeholder="نص الرد التلقائي"
            rows={3}
            className="mt-3 w-full px-4 py-2.5 rounded-xl sketch-border bg-gray-50 dark:bg-dark-700 text-sm text-sketch-ink dark:text-white resize-none"
          />
          <div className="flex gap-2 mt-3">
            <button
              onClick={saveRule}
              className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-xl text-sm hover:bg-green-600"
            >
              <Save className="w-4 h-4" />
              {editingId ? 'حفظ التعديلات' : 'إضافة'}
            </button>
            <button
              onClick={() => { setShowAdd(false); setEditingId(null); }}
              className="flex items-center gap-2 px-4 py-2 bg-gray-200 dark:bg-dark-600 text-sketch-ink dark:text-white rounded-xl text-sm"
            >
              <X className="w-4 h-4" />
              إلغاء
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {loading ? (
          <div className="p-8 text-center text-gray-400">جاري التحميل...</div>
        ) : rules.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-dark-800 rounded-2xl sketch-border text-gray-400">
            <Bot className="w-12 h-12 mx-auto mb-2 opacity-30" />
            <p className="text-sm">لا توجد قواعد رد تلقائي</p>
            <p className="text-xs mt-1">أنشئ القواعد الافتراضية أو أضف قاعدة جديدة</p>
          </div>
        ) : (
          rules.map((rule) => {
            const catConfig = CATEGORY_CONFIG[rule.category] || CATEGORY_CONFIG.other;
            return (
              <div key={rule.id} className="p-4 bg-white dark:bg-dark-800 rounded-2xl sketch-border">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-bold text-sm text-sketch-ink dark:text-white">{rule.name}</h4>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${catConfig.bg} ${catConfig.color}`}>
                        {catConfig.label}
                      </span>
                      <span className="text-xs text-gray-400">أولوية: {rule.priority}</span>
                      <span className="text-xs text-gray-400">مطابقات: {rule.matchCount}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {rule.keywords.map((kw, i) => (
                        <span key={i} className="text-xs px-2 py-1 bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 rounded-lg">
                          {kw}
                        </span>
                      ))}
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 whitespace-pre-wrap line-clamp-2">{rule.replyTemplate}</p>
                  </div>
                  <div className="flex items-center gap-2 mr-3">
                    <button onClick={() => toggleActive(rule)} className="text-gray-400 hover:text-primary-500">
                      {rule.isActive ? (
                        <ToggleRight className="w-6 h-6 text-green-500" />
                      ) : (
                        <ToggleLeft className="w-6 h-6 text-gray-400" />
                      )}
                    </button>
                    <button onClick={() => editRule(rule)} className="text-gray-400 hover:text-primary-500">
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button onClick={() => deleteRule(rule.id)} className="text-gray-400 hover:text-red-500">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </motion.div>
  );
}

function TemplatesTab() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({ name: '', content: '', category: 'general' });

  useEffect(() => { fetchTemplates(); }, []);

  const fetchTemplates = async () => {
    try {
      const res = await fetch('/api/admin/messaging/templates', { credentials: 'include' });
      if (res.ok) setTemplates(await res.json());
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const saveTemplate = async () => {
    if (!form.name || !form.content) return;
    try {
      if (editingId) {
        await fetch(`/api/admin/messaging/templates/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(form),
        });
      } else {
        await fetch('/api/admin/messaging/templates', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(form),
        });
      }
      setForm({ name: '', content: '', category: 'general' });
      setEditingId(null);
      setShowAdd(false);
      fetchTemplates();
    } catch (err) { console.error(err); }
  };

  const editTemplate = (t: Template) => {
    setForm({ name: t.name, content: t.content, category: t.category });
    setEditingId(t.id);
    setShowAdd(true);
  };

  const deleteTemplate = async (id: number) => {
    try {
      await fetch(`/api/admin/messaging/templates/${id}`, { method: 'DELETE', credentials: 'include' });
      fetchTemplates();
    } catch (err) { console.error(err); }
  };

  const categoryLabels: Record<string, string> = {
    general: 'عام',
    registration: 'تسجيل',
    payment: 'دفع',
    follow_up: 'متابعة',
    support: 'دعم',
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-bold text-sketch-ink dark:text-white font-cairo">قوالب الرسائل</h3>
        <button
          onClick={() => { setShowAdd(true); setEditingId(null); setForm({ name: '', content: '', category: 'general' }); }}
          className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-xl text-sm hover:bg-primary-600"
        >
          <Plus className="w-4 h-4" />
          إضافة قالب
        </button>
      </div>

      {showAdd && (
        <div className="p-4 bg-white dark:bg-dark-800 rounded-2xl sketch-border">
          <h4 className="font-bold text-sm text-sketch-ink dark:text-white mb-3 font-cairo">
            {editingId ? 'تعديل القالب' : 'إضافة قالب جديد'}
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="اسم القالب"
              className="px-4 py-2.5 rounded-xl sketch-border bg-gray-50 dark:bg-dark-700 text-sm text-sketch-ink dark:text-white"
            />
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="px-4 py-2.5 rounded-xl sketch-border bg-gray-50 dark:bg-dark-700 text-sm text-sketch-ink dark:text-white"
            >
              {Object.entries(categoryLabels).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <textarea
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            placeholder="محتوى القالب"
            rows={3}
            className="mt-3 w-full px-4 py-2.5 rounded-xl sketch-border bg-gray-50 dark:bg-dark-700 text-sm text-sketch-ink dark:text-white resize-none"
          />
          <div className="flex gap-2 mt-3">
            <button
              onClick={saveTemplate}
              className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-xl text-sm hover:bg-green-600"
            >
              <Save className="w-4 h-4" />
              {editingId ? 'حفظ' : 'إضافة'}
            </button>
            <button
              onClick={() => { setShowAdd(false); setEditingId(null); }}
              className="flex items-center gap-2 px-4 py-2 bg-gray-200 dark:bg-dark-600 text-sketch-ink dark:text-white rounded-xl text-sm"
            >
              <X className="w-4 h-4" />
              إلغاء
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {loading ? (
          <div className="col-span-full p-8 text-center text-gray-400">جاري التحميل...</div>
        ) : templates.length === 0 ? (
          <div className="col-span-full p-8 text-center bg-white dark:bg-dark-800 rounded-2xl sketch-border text-gray-400">
            <FileText className="w-12 h-12 mx-auto mb-2 opacity-30" />
            <p className="text-sm">لا توجد قوالب بعد</p>
          </div>
        ) : (
          templates.map((t) => (
            <div key={t.id} className="p-4 bg-white dark:bg-dark-800 rounded-2xl sketch-border">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h4 className="font-bold text-sm text-sketch-ink dark:text-white">{t.name}</h4>
                  <span className="text-xs text-gray-400">{categoryLabels[t.category] || t.category} • استخدام: {t.usageCount}</span>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => editTemplate(t)} className="text-gray-400 hover:text-primary-500">
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button onClick={() => deleteTemplate(t.id)} className="text-gray-400 hover:text-red-500">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 whitespace-pre-wrap line-clamp-3">{t.content}</p>
            </div>
          ))
        )}
      </div>
    </motion.div>
  );
}

function StatsTab() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchStats(); }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/admin/messaging/stats', { credentials: 'include' });
      if (res.ok) setStats(await res.json());
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  if (loading) return <div className="p-8 text-center text-gray-400">جاري التحميل...</div>;
  if (!stats) return <div className="p-8 text-center text-gray-400">حدث خطأ في تحميل الإحصائيات</div>;

  const maxDaily = Math.max(...stats.dailyMessages.map(d => d.inbound + d.outbound), 1);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'إجمالي المحادثات', value: stats.totalConversations, icon: MessageSquare, color: 'text-primary-500' },
          { label: 'رسائل اليوم', value: stats.todayMessages, icon: Mail, color: 'text-blue-500' },
          { label: 'محادثات جديدة', value: stats.newConversations, icon: AlertTriangle, color: 'text-red-500' },
          { label: 'نسبة الرد التلقائي', value: `${stats.autoReplyRate}%`, icon: Bot, color: 'text-purple-500' },
        ].map((stat, i) => (
          <div key={i} className="p-4 bg-white dark:bg-dark-800 rounded-2xl sketch-border">
            <div className="flex items-center gap-2 mb-2">
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
              <span className="text-xs text-gray-400">{stat.label}</span>
            </div>
            <p className="text-2xl font-bold text-sketch-ink dark:text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-4 bg-white dark:bg-dark-800 rounded-2xl sketch-border">
          <h3 className="font-bold text-sm text-sketch-ink dark:text-white mb-4 font-cairo flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary-500" />
            الرسائل خلال 7 أيام
          </h3>
          <div className="space-y-2">
            {stats.dailyMessages.map((day) => {
              const total = day.inbound + day.outbound;
              const pct = (total / maxDaily) * 100;
              return (
                <div key={day.date} className="flex items-center gap-3">
                  <span className="text-xs text-gray-400 w-20 text-left">
                    {new Date(day.date).toLocaleDateString('ar', { weekday: 'short', day: 'numeric' })}
                  </span>
                  <div className="flex-1 h-6 bg-gray-100 dark:bg-dark-700 rounded-full overflow-hidden flex">
                    <div
                      className="h-full bg-primary-400 rounded-r-full"
                      style={{ width: `${(day.inbound / maxDaily) * 100}%` }}
                    />
                    <div
                      className="h-full bg-green-400"
                      style={{ width: `${(day.outbound / maxDaily) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-500 w-8 text-center">{total}</span>
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-4 mt-3 text-xs text-gray-400">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-primary-400" />
              واردة
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-green-400" />
              صادرة
            </div>
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-dark-800 rounded-2xl sketch-border">
          <h3 className="font-bold text-sm text-sketch-ink dark:text-white mb-4 font-cairo flex items-center gap-2">
            <Tag className="w-4 h-4 text-primary-500" />
            توزيع التصنيفات
          </h3>
          <div className="space-y-3">
            {Object.entries(stats.categoryBreakdown).map(([cat, count]) => {
              const config = CATEGORY_CONFIG[cat] || CATEGORY_CONFIG.other;
              const pct = stats.totalConversations > 0 ? Math.round((count / stats.totalConversations) * 100) : 0;
              return (
                <div key={cat}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className={config.color}>{config.label}</span>
                    <span className="text-gray-400">{count} ({pct}%)</span>
                  </div>
                  <div className="h-2 bg-gray-100 dark:bg-dark-700 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${config.bg.replace('bg-', 'bg-').replace('/30', '')}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
            {Object.keys(stats.categoryBreakdown).length === 0 && (
              <p className="text-sm text-gray-400 text-center py-4">لا توجد بيانات بعد</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-4 bg-white dark:bg-dark-800 rounded-2xl sketch-border">
          <h3 className="font-bold text-sm text-sketch-ink dark:text-white mb-4 font-cairo flex items-center gap-2">
            <Users className="w-4 h-4 text-primary-500" />
            حالة المحادثات
          </h3>
          <div className="grid grid-cols-3 gap-3">
            {Object.entries(STATUS_CONFIG).map(([key, config]) => {
              const StatusIcon = config.icon;
              const count = stats.statusBreakdown[key] || 0;
              return (
                <div key={key} className="text-center p-3 bg-gray-50 dark:bg-dark-700 rounded-xl">
                  <StatusIcon className={`w-6 h-6 mx-auto mb-1 ${config.color}`} />
                  <p className="text-lg font-bold text-sketch-ink dark:text-white">{count}</p>
                  <p className="text-xs text-gray-400">{config.label}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-dark-800 rounded-2xl sketch-border">
          <h3 className="font-bold text-sm text-sketch-ink dark:text-white mb-4 font-cairo flex items-center gap-2">
            <Zap className="w-4 h-4 text-primary-500" />
            أكثر القواعد استخداماً
          </h3>
          {stats.topKeywords.length > 0 ? (
            <div className="space-y-2">
              {stats.topKeywords.map((kw, i) => (
                <div key={i} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-dark-700 rounded-lg">
                  <span className="text-sm text-sketch-ink dark:text-white">{kw.name}</span>
                  <span className="text-sm font-bold text-primary-500">{kw.count}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400 text-center py-4">لا توجد بيانات بعد</p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
