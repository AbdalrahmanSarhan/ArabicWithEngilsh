import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DOMPurify from 'dompurify';
import {
  Sparkles, Send, Loader2, BarChart3, Users, CreditCard,
  Megaphone, UserCheck, Lightbulb, MessageSquare,
  Bot, Trash2, Plus, PanelRightOpen, PanelRightClose,
  Pencil, Check, X, Clock, Copy, CheckCheck,
  BookOpen, DollarSign, Mail, Share2, FileText,
  Search, Image, TrendingUp, Zap, ExternalLink, RefreshCw,
  ChevronDown, ChevronUp, AlertCircle, CheckCircle2, Circle
} from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ConversationItem {
  id: number;
  title: string;
  createdAt: string;
  updatedAt: string;
}

interface ManusTaskInfo {
  taskId: string;
  title: string;
  taskUrl: string;
  shareUrl?: string;
  status: string;
  statusLabel: string;
  output?: string;
  creditUsage?: number;
  createdAt?: number;
}

const QUICK_ACTIONS = [
  { label: 'ملخص اليوم', icon: BarChart3, prompt: 'قدم ملخصاً سريعاً لأداء المنصة اليوم: عدد التسجيلات، الزيارات، والمدفوعات.', type: 'general', category: 'analysis' },
  { label: 'تحليل التسجيلات', icon: Users, prompt: 'حلل اتجاهات التسجيلات وقدم توصيات لزيادتها.', type: 'registrations', category: 'analysis' },
  { label: 'تحليل المبيعات', icon: CreditCard, prompt: 'حلل المدفوعات والإيرادات وقدم توصيات لتحسينها.', type: 'payments', category: 'analysis' },
  { label: 'أفكار تسويقية', icon: Megaphone, prompt: 'اقترح 5 أفكار تسويقية مبتكرة للمنصة مع خطوات التنفيذ.', type: 'marketing', category: 'marketing' },
  { label: 'حالة الطلاب', icon: UserCheck, prompt: 'حلل بيانات CRM وقدم ملخصاً عن حالة العملاء والفرص.', type: 'crm', category: 'analysis' },
  { label: 'نصائح نمو', icon: Lightbulb, prompt: 'بناءً على البيانات الحالية، ما هي أهم 3 خطوات يجب اتخاذها لتنمية المنصة خلال الأسبوع القادم؟', type: 'general', category: 'analysis' },
  { label: 'إيميل تسويقي', icon: Mail, prompt: 'اكتب إيميل تسويقي احترافي جذاب للمنصة مع عنوان مشوق ودعوة لاتخاذ إجراء.', type: 'email', category: 'content' },
  { label: 'محتوى سوشيال', icon: Share2, prompt: 'اكتب 5 منشورات سوشيال ميديا متنوعة لمنصة "عربي مع إنجليزي" جاهزة للنشر مع الهاشتاقات.', type: 'social', category: 'content' },
  { label: 'تقرير أسبوعي', icon: FileText, prompt: 'أعد تقريراً أسبوعياً شاملاً لأداء المنصة مع المؤشرات والتوصيات.', type: 'weekly-report', category: 'analysis' },
  { label: 'تحليل المنافسين', icon: TrendingUp, prompt: 'قدم تحليلاً للمنافسين في مجال تعليم الإنجليزية للعرب مع استراتيجيات التمييز.', type: 'competitors', category: 'marketing' },
  { label: 'بحث في الويب', icon: Search, prompt: '', type: 'web-search', category: 'tools' },
  { label: 'توليد صورة', icon: Image, prompt: '', type: 'image-gen', category: 'tools' },
  { label: 'مهمة Manus AI', icon: Zap, prompt: '', type: 'manus-task', category: 'tools' },
];

function renderMarkdown(text: string) {
  const lines = text.split('\n');
  const outputLines: string[] = [];
  let i = 0;

  while (i < lines.length) {
    if (lines[i].trim().startsWith('|') && lines[i].trim().endsWith('|')) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|') && lines[i].trim().endsWith('|')) {
        tableLines.push(lines[i].trim());
        i++;
      }
      if (tableLines.length >= 2) {
        const headerCells = tableLines[0].split('|').filter(c => c.trim() !== '');
        let bodyStart = 1;
        if (tableLines[1] && /^[\s|:-]+$/.test(tableLines[1])) {
          bodyStart = 2;
        }
        let tableHtml = '<div class="overflow-x-auto my-3 rounded-lg border border-gray-200 dark:border-gray-700"><table class="w-full text-sm border-collapse">';
        tableHtml += '<thead><tr class="bg-gray-100 dark:bg-gray-800">';
        headerCells.forEach(cell => {
          tableHtml += `<th class="px-3 py-2 text-right font-bold text-gray-700 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700">${cell.trim()}</th>`;
        });
        tableHtml += '</tr></thead><tbody>';
        for (let r = bodyStart; r < tableLines.length; r++) {
          const cells = tableLines[r].split('|').filter(c => c.trim() !== '');
          tableHtml += `<tr class="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">`;
          cells.forEach(cell => {
            tableHtml += `<td class="px-3 py-2 text-gray-600 dark:text-gray-400">${cell.trim()}</td>`;
          });
          tableHtml += '</tr>';
        }
        tableHtml += '</tbody></table></div>';
        outputLines.push(tableHtml);
      } else {
        tableLines.forEach(l => outputLines.push(l));
      }
    } else {
      outputLines.push(lines[i]);
      i++;
    }
  }

  let html = outputLines.join('\n')
    .replace(/### (.+)/g, '<h3 class="text-base font-bold text-gray-800 dark:text-white mt-4 mb-2">$1</h3>')
    .replace(/## (.+)/g, '<h2 class="text-lg font-bold text-gray-800 dark:text-white mt-4 mb-2">$1</h2>')
    .replace(/# (.+)/g, '<h1 class="text-xl font-bold text-gray-800 dark:text-white mt-4 mb-2">$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong class="font-bold">$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code class="bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-xs font-mono">$1</code>')
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<div class="my-3"><img src="$2" alt="$1" class="max-w-full rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm" style="max-height:400px" /></div>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-primary-500 hover:text-primary-600 underline">$1</a>')
    .replace(/^\- (.+)/gm, '<li class="mr-4 text-sm">• $1</li>')
    .replace(/^\d+\. (.+)/gm, '<li class="mr-4 text-sm list-decimal list-inside">$1</li>')
    .replace(/\n\n/g, '<br/><br/>')
    .replace(/\n/g, '<br/>');
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['h1', 'h2', 'h3', 'strong', 'em', 'code', 'li', 'br', 'ul', 'ol', 'p', 'span', 'div', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'img', 'a'],
    ALLOWED_ATTR: ['class', 'src', 'alt', 'style', 'href', 'target', 'rel'],
  });
}

function formatRelativeTime(dateStr: string) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMs / 3600000);
  const diffDay = Math.floor(diffMs / 86400000);

  if (diffMin < 1) return 'الآن';
  if (diffMin < 60) return `منذ ${diffMin} دقيقة`;
  if (diffHr < 24) return `منذ ${diffHr} ساعة`;
  if (diffDay < 7) return `منذ ${diffDay} يوم`;
  return date.toLocaleDateString('ar', { month: 'short', day: 'numeric' });
}

export default function AIAssistantPage() {
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [conversationsList, setConversationsList] = useState<ConversationItem[]>([]);
  const [activeConvoId, setActiveConvoId] = useState<number | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth >= 768);
  const [loadingConvos, setLoadingConvos] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [quickStats, setQuickStats] = useState<{ registrations: number; payments: number; courses: number; revenue: number } | null>(null);
  const [toolDialog, setToolDialog] = useState<{ type: 'web-search' | 'image-gen' | 'manus-task'; value: string; manusProfile?: string; manusMode?: string } | null>(null);
  const [manusTasks, setManusTasks] = useState<ManusTaskInfo[]>([]);
  const [manusExpanded, setManusExpanded] = useState<string | null>(null);
  const [manusPolling, setManusPolling] = useState<Set<string>>(new Set());
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, streamingContent]);

  const fetchConversations = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/ai/conversations', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setConversationsList(data);
      }
    } catch (e) {
      console.error('Failed to fetch conversations:', e);
    } finally {
      setLoadingConvos(false);
    }
  }, []);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  useEffect(() => {
    const fetchQuickStats = async () => {
      try {
        const [regRes, payRes, courseRes] = await Promise.all([
          fetch('/api/admin/registrations', { credentials: 'include' }).then(r => r.ok ? r.json() : []),
          fetch('/api/admin/payments', { credentials: 'include' }).then(r => r.ok ? r.json() : []),
          fetch('/api/admin/courses', { credentials: 'include' }).then(r => r.ok ? r.json() : []),
        ]);
        const regs = Array.isArray(regRes) ? regRes : [];
        const pays = Array.isArray(payRes) ? payRes : [];
        const courses = Array.isArray(courseRes) ? courseRes : [];
        const revenue = pays.filter((p: any) => p.status === 'approved').reduce((sum: number, p: any) => sum + (Number(p.amount) || 0), 0);
        setQuickStats({ registrations: regs.length, payments: pays.length, courses: courses.length, revenue });
      } catch {
        setQuickStats(null);
      }
    };
    fetchQuickStats();
  }, []);

  const copyToClipboard = async (text: string, msgId: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMsgId(msgId);
      setTimeout(() => setCopiedMsgId(null), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedMsgId(msgId);
      setTimeout(() => setCopiedMsgId(null), 2000);
    }
  };

  const wordCount = input.trim() ? input.trim().split(/\s+/).length : 0;
  const charCount = input.length;

  const loadConversation = async (convoId: number) => {
    if (isLoading) return;
    try {
      const res = await fetch(`/api/admin/ai/conversations/${convoId}`, { credentials: 'include' });
      if (!res.ok) return;
      const data = await res.json();
      setActiveConvoId(convoId);
      setChatMessages(
        (data.messages || []).map((m: any) => ({
          id: `db-${m.id}`,
          role: m.role,
          content: m.content,
          timestamp: new Date(m.createdAt),
        }))
      );
      setStreamingContent('');
      if (window.innerWidth < 768) setSidebarOpen(false);
    } catch (e) {
      console.error('Failed to load conversation:', e);
    }
  };

  const startNewChat = () => {
    setActiveConvoId(null);
    setChatMessages([]);
    setStreamingContent('');
    setInput('');
    if (window.innerWidth < 768) setSidebarOpen(false);
    inputRef.current?.focus();
  };

  const deleteConversation = async (convoId: number) => {
    try {
      const res = await fetch(`/api/admin/ai/conversations/${convoId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) {
        setConversationsList(prev => prev.filter(c => c.id !== convoId));
        if (activeConvoId === convoId) {
          startNewChat();
        }
      }
    } catch (e) {
      console.error('Failed to delete conversation:', e);
    }
    setDeleteConfirmId(null);
  };

  const renameConversation = async (convoId: number) => {
    if (!editTitle.trim()) { setEditingId(null); return; }
    try {
      const res = await fetch(`/api/admin/ai/conversations/${convoId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ title: editTitle.trim() }),
      });
      if (res.ok) {
        setConversationsList(prev =>
          prev.map(c => c.id === convoId ? { ...c, title: editTitle.trim() } : c)
        );
      }
    } catch (e) {
      console.error('Failed to rename conversation:', e);
    }
    setEditingId(null);
  };

  const handleStreamResponse = async (response: Response, userContent?: string) => {
    const reader = response.body?.getReader();
    if (!reader) throw new Error('No reader');

    const decoder = new TextDecoder();
    let fullResponse = '';
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        try {
          const data = JSON.parse(line.slice(6));
          if (data.conversationId && !activeConvoId) {
            setActiveConvoId(data.conversationId);
          }
          if (data.content) {
            fullResponse += data.content;
            setStreamingContent(fullResponse);
          }
          if (data.done) {
            const assistantMsg: ChatMessage = {
              id: `ai-${Date.now()}`,
              role: 'assistant',
              content: data.fullResponse || fullResponse,
              timestamp: new Date(),
            };
            setChatMessages(prev => [...prev, assistantMsg]);
            setStreamingContent('');
            fetchConversations();
          }
          if (data.error) {
            throw new Error(data.error);
          }
        } catch (e) {
          if (!(e instanceof SyntaxError)) throw e;
        }
      }
    }
  };

  const sendMessage = async (content: string) => {
    if (!content.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: content.trim(),
      timestamp: new Date(),
    };
    setChatMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);
    setStreamingContent('');

    try {
      const history = chatMessages.slice(-10).map(m => ({
        role: m.role,
        content: m.content,
      }));

      const actionMatch = QUICK_ACTIONS.find(a => a.prompt === content.trim());
      const contextPage = actionMatch?.type || window.location.pathname;

      const response = await fetch('/api/admin/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          message: content.trim(),
          history,
          currentPage: contextPage,
          conversationId: activeConvoId,
        }),
      });

      if (!response.ok) throw new Error('Failed to get response');
      await handleStreamResponse(response);
    } catch (error) {
      console.error('AI chat error:', error);
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: '\u0639\u0630\u0631\u0627\u064b\u060c \u062d\u062f\u062b \u062e\u0637\u0623 \u0623\u062b\u0646\u0627\u0621 \u0645\u0639\u0627\u0644\u062c\u0629 \u0631\u0633\u0627\u0644\u062a\u0643. \u062d\u0627\u0648\u0644 \u0645\u0631\u0629 \u0623\u062e\u0631\u0649.',
        timestamp: new Date(),
      };
      setChatMessages(prev => [...prev, errorMsg]);
      setStreamingContent('');
    } finally {
      setIsLoading(false);
    }
  };

  const handleWebSearch = async (query: string) => {
    if (!query.trim() || isLoading) return;
    setToolDialog(null);

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: `\u0628\u062d\u062b \u0641\u064a \u0627\u0644\u0648\u064a\u0628: ${query.trim()}`,
      timestamp: new Date(),
    };
    setChatMessages(prev => [...prev, userMsg]);
    setIsLoading(true);
    setStreamingContent('');

    try {
      const response = await fetch('/api/admin/ai/web-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ query: query.trim() }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.message || 'Failed');
      }
      await handleStreamResponse(response);
    } catch (error: any) {
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: error.message || '\u062e\u062f\u0645\u0629 \u0627\u0644\u0628\u062d\u062b \u063a\u064a\u0631 \u0645\u062a\u0627\u062d\u0629 \u062d\u0627\u0644\u064a\u0627\u064b.',
        timestamp: new Date(),
      };
      setChatMessages(prev => [...prev, errorMsg]);
      setStreamingContent('');
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageGen = async (prompt: string) => {
    if (!prompt.trim() || isLoading) return;
    setToolDialog(null);

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: `\u062a\u0648\u0644\u064a\u062f \u0635\u0648\u0631\u0629: ${prompt.trim()}`,
      timestamp: new Date(),
    };
    setChatMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const response = await fetch('/api/admin/ai/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ prompt: prompt.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed');
      }

      let content = '';
      if (data.imageUrl) {
        content = `\u062a\u0645 \u062a\u0648\u0644\u064a\u062f \u0627\u0644\u0635\u0648\u0631\u0629 \u0628\u0646\u062c\u0627\u062d!\n\n![${prompt.trim()}](${data.imageUrl})\n\n**\u0627\u0644\u0648\u0635\u0641**: ${prompt.trim()}`;
      } else {
        content = `\u062a\u0645 \u0625\u0631\u0633\u0627\u0644 \u0637\u0644\u0628 \u062a\u0648\u0644\u064a\u062f \u0627\u0644\u0635\u0648\u0631\u0629. \u0627\u0644\u0646\u062a\u064a\u062c\u0629:\n\n\`\`\`\n${data.rawOutput || '\u062c\u0627\u0631\u064a \u0627\u0644\u0645\u0639\u0627\u0644\u062c\u0629...'}\n\`\`\``;
      }

      const assistantMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content,
        timestamp: new Date(),
      };
      setChatMessages(prev => [...prev, assistantMsg]);
    } catch (error: any) {
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: error.message || '\u062e\u062f\u0645\u0629 \u062a\u0648\u0644\u064a\u062f \u0627\u0644\u0635\u0648\u0631 \u063a\u064a\u0631 \u0645\u062a\u0627\u062d\u0629 \u062d\u0627\u0644\u064a\u0627\u064b.',
        timestamp: new Date(),
      };
      setChatMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleManusTask = async (prompt: string, profile: string = 'manus-1.6', mode: string = 'agent') => {
    if (!prompt.trim() || isLoading) return;
    setToolDialog(null);

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: `مهمة Manus AI: ${prompt.trim()}`,
      timestamp: new Date(),
    };
    setChatMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const response = await fetch('/api/admin/ai/manus/task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ prompt: prompt.trim(), profile, taskType: mode }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'فشل إنشاء المهمة');
      }

      const newTask: ManusTaskInfo = {
        taskId: data.taskId,
        title: data.title || prompt.trim().slice(0, 60),
        taskUrl: data.taskUrl,
        shareUrl: data.shareUrl,
        status: 'pending',
        statusLabel: 'قيد الانتظار',
      };
      setManusTasks(prev => [newTask, ...prev]);
      setManusExpanded(data.taskId);

      const assistantMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: `تم إرسال المهمة إلى **Manus AI** بنجاح!\n\n**المهمة**: ${prompt.trim().slice(0, 100)}\n**الحالة**: قيد الانتظار ⏳\n**النموذج**: ${profile}\n\nيمكنك متابعة حالة المهمة من قسم "مهام Manus" أعلاه، أو فتحها مباشرة:\n[فتح في Manus](${data.taskUrl})`,
        timestamp: new Date(),
      };
      setChatMessages(prev => [...prev, assistantMsg]);

      startPollingTask(data.taskId);
    } catch (error: any) {
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: error.message || 'حدث خطأ أثناء إنشاء مهمة Manus',
        timestamp: new Date(),
      };
      setChatMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const pollingTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  useEffect(() => {
    return () => {
      pollingTimers.current.forEach(timer => clearTimeout(timer));
      pollingTimers.current.clear();
    };
  }, []);

  const startPollingTask = (taskId: string) => {
    setManusPolling(prev => new Set(prev).add(taskId));
    let retries = 0;
    const maxRetries = 60;

    const poll = async () => {
      try {
        const res = await fetch(`/api/admin/ai/manus/task/${taskId}`, { credentials: 'include' });
        if (!res.ok) {
          retries++;
          if (retries >= maxRetries) {
            setManusPolling(prev => { const next = new Set(prev); next.delete(taskId); return next; });
            pollingTimers.current.delete(taskId);
            return;
          }
          const timer = setTimeout(poll, Math.min(10000, 5000 * retries));
          pollingTimers.current.set(taskId, timer);
          return;
        }
        retries = 0;
        const data = await res.json();

        setManusTasks(prev => prev.map(t =>
          t.taskId === taskId ? {
            ...t,
            status: data.status,
            statusLabel: data.statusLabel,
            output: data.output,
            creditUsage: data.creditUsage,
            taskUrl: data.taskUrl || t.taskUrl,
          } : t
        ));

        if (data.status === 'completed' || data.status === 'failed') {
          setManusPolling(prev => {
            const next = new Set(prev);
            next.delete(taskId);
            return next;
          });
          pollingTimers.current.delete(taskId);

          if (data.status === 'completed' && data.output) {
            const completedMsg: ChatMessage = {
              id: `manus-done-${Date.now()}`,
              role: 'assistant',
              content: `**مهمة Manus اكتملت** ✅\n\n${data.output.slice(0, 3000)}${data.output.length > 3000 ? '\n\n...(اضغط على "عرض التفاصيل" لرؤية الرد الكامل)' : ''}`,
              timestamp: new Date(),
            };
            setChatMessages(prev => [...prev, completedMsg]);
          } else if (data.status === 'failed') {
            const failMsg: ChatMessage = {
              id: `manus-fail-${Date.now()}`,
              role: 'assistant',
              content: '**مهمة Manus فشلت** ❌\n\nيرجى المحاولة مرة أخرى أو تعديل المهمة.',
              timestamp: new Date(),
            };
            setChatMessages(prev => [...prev, failMsg]);
          }
          return;
        }

        const timer = setTimeout(poll, 5000);
        pollingTimers.current.set(taskId, timer);
      } catch {
        retries++;
        if (retries < maxRetries) {
          const timer = setTimeout(poll, Math.min(10000, 5000 * retries));
          pollingTimers.current.set(taskId, timer);
        } else {
          setManusPolling(prev => { const next = new Set(prev); next.delete(taskId); return next; });
          pollingTimers.current.delete(taskId);
        }
      }
    };

    const timer = setTimeout(poll, 3000);
    pollingTimers.current.set(taskId, timer);
  };

  const refreshManusTask = async (taskId: string) => {
    try {
      const res = await fetch(`/api/admin/ai/manus/task/${taskId}`, { credentials: 'include' });
      if (!res.ok) return;
      const data = await res.json();

      setManusTasks(prev => prev.map(t =>
        t.taskId === taskId ? {
          ...t,
          status: data.status,
          statusLabel: data.statusLabel,
          output: data.output,
          creditUsage: data.creditUsage,
        } : t
      ));
    } catch (e) {
      console.error('Failed to refresh Manus task:', e);
    }
  };

  const handleQuickAction = (action: typeof QUICK_ACTIONS[0]) => {
    if (action.type === 'web-search') {
      setToolDialog({ type: 'web-search', value: '' });
    } else if (action.type === 'image-gen') {
      setToolDialog({ type: 'image-gen', value: '' });
    } else if (action.type === 'manus-task') {
      setToolDialog({ type: 'manus-task', value: '', manusProfile: 'manus-1.6', manusMode: 'agent' });
    } else {
      sendMessage(action.prompt);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col h-[calc(100vh-180px)] min-h-[500px]"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-800 dark:text-white">المساعد الذكي</h2>
            <p className="text-[10px] text-gray-500 dark:text-gray-400">مدعوم بالذكاء الاصطناعي لمساعدتك في إدارة المنصة</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={startNewChat}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            محادثة جديدة
          </button>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="flex items-center gap-1.5 px-2 py-1.5 text-xs text-gray-500 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
            title={sidebarOpen ? 'إخفاء المحادثات' : 'إظهار المحادثات'}
          >
            {sidebarOpen ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div className="flex-1 flex gap-3 overflow-hidden">
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="shrink-0 overflow-hidden"
            >
              <div className="w-[280px] h-full sketch-card flex flex-col overflow-hidden">
                <div className="p-3 border-b border-gray-100 dark:border-gray-800">
                  <h3 className="text-xs font-bold text-gray-600 dark:text-gray-400">المحادثات السابقة</h3>
                </div>
                <div className="flex-1 overflow-y-auto">
                  {loadingConvos ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-5 h-5 animate-spin text-primary-500" />
                    </div>
                  ) : conversationsList.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
                      <MessageSquare className="w-8 h-8 text-gray-300 dark:text-gray-600 mb-2" />
                      <p className="text-xs text-gray-400 dark:text-gray-500">لا توجد محادثات محفوظة</p>
                      <p className="text-[10px] text-gray-300 dark:text-gray-600 mt-1">ابدأ محادثة جديدة وسيتم حفظها تلقائياً</p>
                    </div>
                  ) : (
                    <div className="p-1.5 space-y-0.5">
                      {conversationsList.map(convo => (
                        <div
                          key={convo.id}
                          className={`group relative rounded-lg transition-all ${
                            activeConvoId === convo.id
                              ? 'bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800'
                              : 'hover:bg-gray-50 dark:hover:bg-dark-700 border border-transparent'
                          }`}
                        >
                          {deleteConfirmId === convo.id ? (
                            <div className="p-2.5">
                              <p className="text-[11px] text-red-600 dark:text-red-400 font-bold mb-2">حذف هذه المحادثة؟</p>
                              <div className="flex gap-1.5">
                                <button
                                  onClick={() => deleteConversation(convo.id)}
                                  className="flex-1 px-2 py-1 text-[10px] font-bold bg-red-500 hover:bg-red-600 text-white rounded transition-colors"
                                >
                                  حذف
                                </button>
                                <button
                                  onClick={() => setDeleteConfirmId(null)}
                                  className="flex-1 px-2 py-1 text-[10px] font-bold bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded transition-colors"
                                >
                                  إلغاء
                                </button>
                              </div>
                            </div>
                          ) : editingId === convo.id ? (
                            <div className="p-2 flex items-center gap-1.5">
                              <input
                                autoFocus
                                value={editTitle}
                                onChange={e => setEditTitle(e.target.value)}
                                onKeyDown={e => {
                                  if (e.key === 'Enter') renameConversation(convo.id);
                                  if (e.key === 'Escape') setEditingId(null);
                                }}
                                className="flex-1 text-xs px-2 py-1 rounded border border-primary-300 dark:border-primary-700 bg-white dark:bg-dark-800 text-gray-800 dark:text-gray-200 outline-none focus:ring-1 focus:ring-primary-400"
                              />
                              <button onClick={() => renameConversation(convo.id)} className="p-1 text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20 rounded">
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button onClick={() => setEditingId(null)} className="p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded">
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <div
                              onClick={() => loadConversation(convo.id)}
                              className="w-full text-right p-2.5 block cursor-pointer"
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') loadConversation(convo.id); }}
                            >
                              <p className={`text-xs font-bold truncate ${
                                activeConvoId === convo.id
                                  ? 'text-primary-700 dark:text-primary-300'
                                  : 'text-gray-700 dark:text-gray-300'
                              }`}>
                                {convo.title}
                              </p>
                              <div className="flex items-center gap-1 mt-1">
                                <Clock className="w-2.5 h-2.5 text-gray-400" />
                                <span className="text-[10px] text-gray-400">{formatRelativeTime(convo.updatedAt)}</span>
                              </div>
                              <div className="absolute left-1.5 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 flex gap-0.5 transition-opacity">
                                <button
                                  onClick={(e) => { e.stopPropagation(); setEditingId(convo.id); setEditTitle(convo.title); }}
                                  className="p-1 text-gray-400 hover:text-primary-500 hover:bg-white dark:hover:bg-dark-600 rounded transition-colors"
                                  title="تعديل العنوان"
                                >
                                  <Pencil className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={(e) => { e.stopPropagation(); setDeleteConfirmId(convo.id); }}
                                  className="p-1 text-gray-400 hover:text-red-500 hover:bg-white dark:hover:bg-dark-600 rounded transition-colors"
                                  title="حذف"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex-1 sketch-card overflow-hidden flex flex-col min-w-0">
          {quickStats && (
            <div className="px-3 py-2 border-b border-gray-100 dark:border-gray-800 bg-gradient-to-l from-primary-50/50 to-transparent dark:from-primary-900/10">
              <div className="flex items-center gap-2 sm:gap-4 overflow-x-auto scrollbar-hide">
                <div className="flex items-center gap-1.5 shrink-0">
                  <div className="w-6 h-6 rounded-md bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                    <Users className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[9px] text-gray-400 leading-none">التسجيلات</span>
                    <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{quickStats.registrations}</span>
                  </div>
                </div>
                <div className="w-px h-6 bg-gray-200 dark:bg-gray-700 shrink-0" />
                <div className="flex items-center gap-1.5 shrink-0">
                  <div className="w-6 h-6 rounded-md bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                    <DollarSign className="w-3 h-3 text-green-600 dark:text-green-400" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[9px] text-gray-400 leading-none">الإيرادات</span>
                    <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{quickStats.revenue.toLocaleString('ar')} ر.س</span>
                  </div>
                </div>
                <div className="w-px h-6 bg-gray-200 dark:bg-gray-700 shrink-0" />
                <div className="flex items-center gap-1.5 shrink-0">
                  <div className="w-6 h-6 rounded-md bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                    <CreditCard className="w-3 h-3 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[9px] text-gray-400 leading-none">المدفوعات</span>
                    <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{quickStats.payments}</span>
                  </div>
                </div>
                <div className="w-px h-6 bg-gray-200 dark:bg-gray-700 shrink-0" />
                <div className="flex items-center gap-1.5 shrink-0">
                  <div className="w-6 h-6 rounded-md bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                    <BookOpen className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[9px] text-gray-400 leading-none">الدورات</span>
                    <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{quickStats.courses}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4">
            {manusTasks.length > 0 && (
              <div className="mb-3">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-5 h-5 rounded-md bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                    <Zap className="w-3 h-3 text-white" />
                  </div>
                  <span className="text-xs font-bold text-gray-700 dark:text-gray-300">مهام Manus AI</span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400">{manusTasks.length}</span>
                </div>
                <div className="space-y-1.5">
                  {manusTasks.map(task => (
                    <div key={task.taskId} className="rounded-xl sketch-border-sm bg-white dark:bg-dark-700 overflow-hidden">
                      <div
                        className="flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-dark-600 transition-colors"
                        onClick={() => setManusExpanded(manusExpanded === task.taskId ? null : task.taskId)}
                      >
                        {task.status === 'completed' ? (
                          <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                        ) : task.status === 'failed' ? (
                          <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                        ) : task.status === 'running' ? (
                          <Loader2 className="w-4 h-4 text-amber-500 animate-spin shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-gray-400 shrink-0" />
                        )}
                        <span className="text-xs font-bold text-gray-700 dark:text-gray-300 flex-1 truncate">{task.title}</span>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold ${
                          task.status === 'completed' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
                          task.status === 'failed' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' :
                          task.status === 'running' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' :
                          'bg-gray-100 dark:bg-gray-800 text-gray-500'
                        }`}>{task.statusLabel}</span>
                        <button
                          onClick={(e) => { e.stopPropagation(); refreshManusTask(task.taskId); }}
                          className="p-1 text-gray-400 hover:text-primary-500 rounded transition-colors"
                          title="تحديث الحالة"
                        >
                          <RefreshCw className={`w-3 h-3 ${manusPolling.has(task.taskId) ? 'animate-spin' : ''}`} />
                        </button>
                        {manusExpanded === task.taskId ? <ChevronUp className="w-3.5 h-3.5 text-gray-400" /> : <ChevronDown className="w-3.5 h-3.5 text-gray-400" />}
                      </div>
                      <AnimatePresence>
                        {manusExpanded === task.taskId && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <div className="px-3 pb-3 pt-1 border-t border-gray-100 dark:border-gray-800">
                              <div className="flex items-center gap-3 mb-2">
                                {task.taskUrl && (
                                  <a
                                    href={task.taskUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-1 text-[10px] text-primary-500 hover:text-primary-600 font-bold"
                                  >
                                    <ExternalLink className="w-3 h-3" />
                                    فتح في Manus
                                  </a>
                                )}
                                
                                {task.creditUsage != null && (
                                  <span className="text-[9px] text-gray-400">{task.creditUsage} رصيد</span>
                                )}
                              </div>
                              {task.output ? (
                                <div className="max-h-60 overflow-y-auto rounded-lg bg-gray-50 dark:bg-dark-800 p-3">
                                  <div
                                    className="prose prose-sm dark:prose-invert max-w-none text-xs [&>br]:mb-1"
                                    dangerouslySetInnerHTML={{ __html: renderMarkdown(task.output.slice(0, 5000)) }}
                                  />
                                </div>
                              ) : task.status === 'running' || task.status === 'pending' ? (
                                <div className="flex items-center gap-2 text-xs text-gray-500 py-2">
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  <span>Manus يعمل على المهمة... يتم التحديث تلقائياً</span>
                                </div>
                              ) : null}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {chatMessages.length === 0 && !streamingContent && manusTasks.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-center py-8">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-100 to-purple-100 dark:from-primary-900/30 dark:to-purple-900/30 flex items-center justify-center mb-4">
                  <Bot className="w-8 h-8 text-primary-500" />
                </div>
                <h3 className="text-base font-bold text-gray-700 dark:text-gray-300 mb-1">مرحباً! كيف أقدر أساعدك؟</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-6 max-w-md">
                  أنا مساعدك الذكي لإدارة المنصة. اسألني عن التحليلات، التسويق، أو أي شيء يخص "عربي مع إنجليزي"
                </p>
                <div className="w-full max-w-2xl px-2 space-y-3">
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 mb-1.5 mr-1">التحليلات</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                      {QUICK_ACTIONS.filter(a => a.category === 'analysis').map((action, i) => (
                        <button key={i} onClick={() => handleQuickAction(action)} className="flex items-center gap-1.5 sm:gap-2 p-2 sm:p-3 rounded-xl sketch-border-sm bg-white dark:bg-dark-700 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:border-primary-300 transition-all text-right group">
                          <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center shrink-0 group-hover:bg-blue-100 dark:group-hover:bg-blue-900/50 transition-colors">
                            <action.icon className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-blue-500" />
                          </div>
                          <span className="text-[10px] sm:text-[11px] font-bold text-gray-700 dark:text-gray-300">{action.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 mb-1.5 mr-1">التسويق والمحتوى</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                      {QUICK_ACTIONS.filter(a => a.category === 'marketing' || a.category === 'content').map((action, i) => (
                        <button key={i} onClick={() => handleQuickAction(action)} className="flex items-center gap-1.5 sm:gap-2 p-2 sm:p-3 rounded-xl sketch-border-sm bg-white dark:bg-dark-700 hover:bg-green-50 dark:hover:bg-green-900/20 hover:border-green-300 transition-all text-right group">
                          <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-green-50 dark:bg-green-900/30 flex items-center justify-center shrink-0 group-hover:bg-green-100 dark:group-hover:bg-green-900/50 transition-colors">
                            <action.icon className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-green-500" />
                          </div>
                          <span className="text-[10px] sm:text-[11px] font-bold text-gray-700 dark:text-gray-300">{action.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 mb-1.5 mr-1">أدوات متقدمة</p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {QUICK_ACTIONS.filter(a => a.category === 'tools').map((action, i) => (
                        <button key={i} onClick={() => handleQuickAction(action)} className="flex items-center gap-1.5 sm:gap-2 p-2 sm:p-3 rounded-xl sketch-border-sm bg-white dark:bg-dark-700 hover:bg-purple-50 dark:hover:bg-purple-900/20 hover:border-purple-300 transition-all text-right group">
                          <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center shrink-0 group-hover:bg-purple-100 dark:group-hover:bg-purple-900/50 transition-colors">
                            <action.icon className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-purple-500" />
                          </div>
                          <span className="text-[10px] sm:text-[11px] font-bold text-gray-700 dark:text-gray-300">{action.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <AnimatePresence>
              {chatMessages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}
                >
                  <div className="max-w-[85%]">
                    <div className="flex items-start gap-2">
                      {msg.role === 'user' && (
                        <div className="w-7 h-7 rounded-lg bg-primary-500 flex items-center justify-center shrink-0 mt-0.5">
                          <MessageSquare className="w-3.5 h-3.5 text-white" />
                        </div>
                      )}
                      <div
                        className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                          msg.role === 'user'
                            ? 'bg-primary-500 text-white rounded-tr-sm'
                            : 'bg-gray-50 dark:bg-dark-600 text-gray-800 dark:text-gray-200 rounded-tl-sm sketch-border-sm'
                        }`}
                      >
                        {msg.role === 'user' ? (
                          <p>{msg.content}</p>
                        ) : (
                          <div
                            className="prose prose-sm dark:prose-invert max-w-none [&>br]:mb-1"
                            dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) }}
                          />
                        )}
                      </div>
                      {msg.role === 'assistant' && (
                        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center shrink-0 mt-0.5">
                          <Sparkles className="w-3.5 h-3.5 text-white" />
                        </div>
                      )}
                    </div>
                    <div className={`flex items-center gap-2 mt-1 ${msg.role === 'user' ? 'mr-9' : 'ml-9'}`}>
                      <p className={`text-[9px] text-gray-400 ${msg.role === 'assistant' ? 'text-left' : ''}`}>
                        {msg.timestamp.toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                      {msg.role === 'assistant' && (
                        <button
                          onClick={() => copyToClipboard(msg.content, msg.id)}
                          className="flex items-center gap-1 text-[9px] text-gray-400 hover:text-primary-500 transition-colors"
                          title="نسخ الرد"
                        >
                          {copiedMsgId === msg.id ? (
                            <>
                              <CheckCheck className="w-3 h-3 text-green-500" />
                              <span className="text-green-500">تم النسخ</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>نسخ</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {streamingContent && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-end">
                <div className="max-w-[85%] flex items-start gap-2">
                  <div className="rounded-2xl rounded-tl-sm px-4 py-3 text-sm leading-relaxed bg-gray-50 dark:bg-dark-600 text-gray-800 dark:text-gray-200 sketch-border-sm">
                    <div
                      className="prose prose-sm dark:prose-invert max-w-none [&>br]:mb-1"
                      dangerouslySetInnerHTML={{ __html: renderMarkdown(streamingContent) }}
                    />
                    <span className="inline-block w-1.5 h-4 bg-primary-500 animate-pulse mr-0.5" />
                  </div>
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles className="w-3.5 h-3.5 text-white" />
                  </div>
                </div>
              </motion.div>
            )}

            {isLoading && !streamingContent && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-end">
                <div className="flex items-center gap-2">
                  <div className="bg-gray-50 dark:bg-dark-600 rounded-2xl rounded-tl-sm px-4 py-3 sketch-border-sm">
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-primary-500" />
                      <span className="text-xs text-gray-500 dark:text-gray-400">جاري التفكير...</span>
                    </div>
                  </div>
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center shrink-0">
                    <Sparkles className="w-3.5 h-3.5 text-white" />
                  </div>
                </div>
              </motion.div>
            )}

            <div ref={chatEndRef} />
          </div>

          {chatMessages.length > 0 && !isLoading && (
            <div className="px-4 py-2 border-t border-gray-100 dark:border-gray-800">
              <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
                {QUICK_ACTIONS.filter(a => a.category !== 'tools').slice(0, 6).map((action, i) => (
                  <button
                    key={i}
                    onClick={() => handleQuickAction(action)}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-gray-50 dark:bg-dark-700 text-gray-600 dark:text-gray-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600 transition-colors whitespace-nowrap shrink-0"
                  >
                    <action.icon className="w-3 h-3" />
                    {action.label}
                  </button>
                ))}
                {QUICK_ACTIONS.filter(a => a.category === 'tools').map((action, i) => (
                  <button
                    key={`tool-${i}`}
                    onClick={() => handleQuickAction(action)}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors whitespace-nowrap shrink-0"
                  >
                    <action.icon className="w-3 h-3" />
                    {action.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="p-2 sm:p-3 border-t border-gray-100 dark:border-gray-800">
            <div className="flex items-end gap-2">
              <div className="flex-1 relative">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="اكتب رسالتك هنا... (Enter للإرسال)"
                  rows={1}
                  disabled={isLoading}
                  className="w-full resize-none rounded-xl px-4 py-2.5 text-sm bg-gray-50 dark:bg-dark-700 text-gray-800 dark:text-gray-200 placeholder-gray-400 border border-gray-200 dark:border-gray-700 focus:border-primary-400 focus:ring-1 focus:ring-primary-400 outline-none transition-colors disabled:opacity-50"
                  style={{ minHeight: '42px', maxHeight: '120px' }}
                  onInput={(e) => {
                    const target = e.target as HTMLTextAreaElement;
                    target.style.height = '42px';
                    target.style.height = Math.min(target.scrollHeight, 120) + 'px';
                  }}
                />
                {input.length > 0 && (
                  <div className="absolute left-2 bottom-1 flex items-center gap-2 text-[9px] text-gray-400 pointer-events-none">
                    <span>{charCount} حرف</span>
                    <span>·</span>
                    <span>{wordCount} كلمة</span>
                  </div>
                )}
              </div>
              <button
                onClick={() => sendMessage(input)}
                disabled={!input.trim() || isLoading}
                className="w-10 h-10 rounded-xl bg-primary-500 hover:bg-primary-600 disabled:bg-gray-300 dark:disabled:bg-gray-700 flex items-center justify-center transition-colors shrink-0"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                ) : (
                  <Send className="w-4 h-4 text-white rotate-180" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {toolDialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
            onClick={() => setToolDialog(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-dark-800 rounded-2xl shadow-2xl w-full max-w-md p-5"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  toolDialog.type === 'web-search' ? 'bg-blue-100 dark:bg-blue-900/30' :
                  toolDialog.type === 'manus-task' ? 'bg-gradient-to-br from-amber-100 to-orange-100 dark:from-amber-900/30 dark:to-orange-900/30' :
                  'bg-purple-100 dark:bg-purple-900/30'
                }`}>
                  {toolDialog.type === 'web-search' ? (
                    <Search className="w-5 h-5 text-blue-500" />
                  ) : toolDialog.type === 'manus-task' ? (
                    <Zap className="w-5 h-5 text-amber-500" />
                  ) : (
                    <Image className="w-5 h-5 text-purple-500" />
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-800 dark:text-white">
                    {toolDialog.type === 'web-search' ? 'بحث في الويب' :
                     toolDialog.type === 'manus-task' ? 'مهمة Manus AI' : 'توليد صورة'}
                  </h3>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400">
                    {toolDialog.type === 'web-search' ? 'ابحث عن معلومات حديثة من الإنترنت' :
                     toolDialog.type === 'manus-task' ? 'أرسل مهمة معقدة لوكيل Manus AI الذكي' :
                     'أدخل وصف الصورة التي تريد توليدها'}
                  </p>
                </div>
              </div>
              <textarea
                autoFocus
                value={toolDialog.value}
                onChange={e => setToolDialog({ ...toolDialog, value: e.target.value })}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    if (toolDialog.type === 'web-search') handleWebSearch(toolDialog.value);
                    else if (toolDialog.type === 'manus-task') handleManusTask(toolDialog.value, toolDialog.manusProfile, toolDialog.manusMode);
                    else handleImageGen(toolDialog.value);
                  }
                  if (e.key === 'Escape') setToolDialog(null);
                }}
                placeholder={
                  toolDialog.type === 'web-search' ? 'مثال: أفضل استراتيجيات تسويق منصات التعليم 2026...' :
                  toolDialog.type === 'manus-task' ? 'مثال: أعد بحثاً شاملاً عن سوق تعليم الإنجليزية في السعودية مع تحليل المنافسين...' :
                  'مثال: بانر ترويجي لدورة تعليم الإنجليزية للمبتدئين...'
                }
                rows={toolDialog.type === 'manus-task' ? 4 : 3}
                className="w-full resize-none rounded-xl px-4 py-3 text-sm bg-gray-50 dark:bg-dark-700 text-gray-800 dark:text-gray-200 placeholder-gray-400 border border-gray-200 dark:border-gray-700 focus:border-primary-400 focus:ring-1 focus:ring-primary-400 outline-none transition-colors mb-3"
              />
              {toolDialog.type === 'manus-task' && (
                <div className="flex gap-3 mb-3">
                  <div className="flex-1">
                    <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 mb-1 block">النموذج</label>
                    <select
                      value={toolDialog.manusProfile || 'manus-1.6'}
                      onChange={e => setToolDialog({ ...toolDialog, manusProfile: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg bg-gray-50 dark:bg-dark-700 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 outline-none focus:border-primary-400"
                    >
                      <option value="manus-1.6">Manus 1.6 (متوازن)</option>
                      <option value="manus-1.6-lite">Manus Lite (سريع)</option>
                      <option value="manus-1.6-max">Manus Max (أقوى)</option>
                    </select>
                  </div>
                  <div className="flex-1">
                    <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 mb-1 block">نوع المهمة</label>
                    <select
                      value={toolDialog.manusMode || 'agent'}
                      onChange={e => setToolDialog({ ...toolDialog, manusMode: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg bg-gray-50 dark:bg-dark-700 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 outline-none focus:border-primary-400"
                    >
                      <option value="agent">وكيل ذكي (شامل)</option>
                      <option value="adaptive">تكيّفي</option>
                      <option value="chat">محادثة</option>
                    </select>
                  </div>
                </div>
              )}
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    if (toolDialog.type === 'web-search') handleWebSearch(toolDialog.value);
                    else if (toolDialog.type === 'manus-task') handleManusTask(toolDialog.value, toolDialog.manusProfile, toolDialog.manusMode);
                    else handleImageGen(toolDialog.value);
                  }}
                  disabled={!toolDialog.value.trim()}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white transition-colors disabled:opacity-50 ${
                    toolDialog.type === 'web-search' ? 'bg-blue-500 hover:bg-blue-600' :
                    toolDialog.type === 'manus-task' ? 'bg-gradient-to-l from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600' :
                    'bg-purple-500 hover:bg-purple-600'
                  }`}
                >
                  {toolDialog.type === 'web-search' ? (
                    <><Search className="w-4 h-4" /> بحث</>
                  ) : toolDialog.type === 'manus-task' ? (
                    <><Zap className="w-4 h-4" /> إرسال المهمة</>
                  ) : (
                    <><Image className="w-4 h-4" /> توليد</>
                  )}
                </button>
                <button
                  onClick={() => setToolDialog(null)}
                  className="px-4 py-2.5 rounded-xl text-sm font-bold bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-dark-600 transition-colors"
                >
                  إلغاء
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
