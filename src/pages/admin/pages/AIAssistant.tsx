import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DOMPurify from 'dompurify';
import {
  Sparkles, Send, Loader2, BarChart3, Users, CreditCard,
  Megaphone, UserCheck, Lightbulb, MessageSquare,
  Bot, Trash2, Plus, PanelRightOpen, PanelRightClose,
  Pencil, Check, X, Clock, Copy, CheckCheck,
  TrendingUp, BookOpen, DollarSign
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

const QUICK_ACTIONS = [
  { label: 'ملخص اليوم', icon: BarChart3, prompt: 'قدم ملخصاً سريعاً لأداء المنصة اليوم: عدد التسجيلات، الزيارات، والمدفوعات.', type: 'general' },
  { label: 'تحليل التسجيلات', icon: Users, prompt: 'حلل اتجاهات التسجيلات وقدم توصيات لزيادتها.', type: 'registrations' },
  { label: 'تحليل المبيعات', icon: CreditCard, prompt: 'حلل المدفوعات والإيرادات وقدم توصيات لتحسينها.', type: 'payments' },
  { label: 'أفكار تسويقية', icon: Megaphone, prompt: 'اقترح 5 أفكار تسويقية مبتكرة للمنصة مع خطوات التنفيذ.', type: 'marketing' },
  { label: 'حالة الطلاب', icon: UserCheck, prompt: 'حلل بيانات CRM وقدم ملخصاً عن حالة العملاء والفرص.', type: 'crm' },
  { label: 'نصائح نمو', icon: Lightbulb, prompt: 'بناءً على البيانات الحالية، ما هي أهم 3 خطوات يجب اتخاذها لتنمية المنصة خلال الأسبوع القادم؟', type: 'general' },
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
    .replace(/^\- (.+)/gm, '<li class="mr-4 text-sm">• $1</li>')
    .replace(/^\d+\. (.+)/gm, '<li class="mr-4 text-sm list-decimal list-inside">$1</li>')
    .replace(/\n\n/g, '<br/><br/>')
    .replace(/\n/g, '<br/>');
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['h1', 'h2', 'h3', 'strong', 'em', 'code', 'li', 'br', 'ul', 'ol', 'p', 'span', 'div', 'table', 'thead', 'tbody', 'tr', 'th', 'td'],
    ALLOWED_ATTR: ['class'],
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
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loadingConvos, setLoadingConvos] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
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

      const response = await fetch('/api/admin/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          message: content.trim(),
          history,
          currentPage: window.location.pathname,
          conversationId: activeConvoId,
        }),
      });

      if (!response.ok) throw new Error('Failed to get response');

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
    } catch (error) {
      console.error('AI chat error:', error);
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: 'عذراً، حدث خطأ أثناء معالجة رسالتك. حاول مرة أخرى.',
        timestamp: new Date(),
      };
      setChatMessages(prev => [...prev, errorMsg]);
      setStreamingContent('');
    } finally {
      setIsLoading(false);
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
                            <button
                              onClick={() => loadConversation(convo.id)}
                              className="w-full text-right p-2.5 block"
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
                            </button>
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
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {chatMessages.length === 0 && !streamingContent && (
              <div className="flex flex-col items-center justify-center h-full text-center py-8">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-100 to-purple-100 dark:from-primary-900/30 dark:to-purple-900/30 flex items-center justify-center mb-4">
                  <Bot className="w-8 h-8 text-primary-500" />
                </div>
                <h3 className="text-base font-bold text-gray-700 dark:text-gray-300 mb-1">مرحباً! كيف أقدر أساعدك؟</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-6 max-w-md">
                  أنا مساعدك الذكي لإدارة المنصة. اسألني عن التحليلات، التسويق، أو أي شيء يخص "عربي مع إنجليزي"
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 w-full max-w-lg">
                  {QUICK_ACTIONS.map((action, i) => (
                    <button
                      key={i}
                      onClick={() => sendMessage(action.prompt)}
                      className="flex items-center gap-2 p-3 rounded-xl sketch-border-sm bg-white dark:bg-dark-700 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:border-primary-300 transition-all text-right group"
                    >
                      <div className="w-7 h-7 rounded-lg bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center shrink-0 group-hover:bg-primary-100 dark:group-hover:bg-primary-900/50 transition-colors">
                        <action.icon className="w-3.5 h-3.5 text-primary-500" />
                      </div>
                      <span className="text-[11px] font-bold text-gray-700 dark:text-gray-300">{action.label}</span>
                    </button>
                  ))}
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
                    <p className={`text-[9px] text-gray-400 mt-1 ${msg.role === 'user' ? 'mr-9' : 'ml-9 text-left'}`}>
                      {msg.timestamp.toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' })}
                    </p>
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
                {QUICK_ACTIONS.slice(0, 4).map((action, i) => (
                  <button
                    key={i}
                    onClick={() => sendMessage(action.prompt)}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-gray-50 dark:bg-dark-700 text-gray-600 dark:text-gray-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600 transition-colors whitespace-nowrap shrink-0"
                  >
                    <action.icon className="w-3 h-3" />
                    {action.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="p-3 border-t border-gray-100 dark:border-gray-800">
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="اكتب رسالتك هنا... (Enter للإرسال)"
                rows={1}
                disabled={isLoading}
                className="flex-1 resize-none rounded-xl px-4 py-2.5 text-sm bg-gray-50 dark:bg-dark-700 text-gray-800 dark:text-gray-200 placeholder-gray-400 border border-gray-200 dark:border-gray-700 focus:border-primary-400 focus:ring-1 focus:ring-primary-400 outline-none transition-colors disabled:opacity-50"
                style={{ minHeight: '42px', maxHeight: '120px' }}
                onInput={(e) => {
                  const target = e.target as HTMLTextAreaElement;
                  target.style.height = '42px';
                  target.style.height = Math.min(target.scrollHeight, 120) + 'px';
                }}
              />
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
    </motion.div>
  );
}
