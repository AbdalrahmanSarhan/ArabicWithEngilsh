import { useState, useEffect } from 'react';
import { useToast } from '../../../components/ui/ToastContainer';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mail, Plus, Edit, Trash2, X, Save, Send,
  Users, Clock, CheckCircle, AlertCircle, AtSign, Star,
  Link as LinkIcon, Facebook, Instagram, Youtube, MessageCircle, Send as TelegramIcon,
  Wifi, WifiOff, Shield, PenLine, Search, Eye, ChevronLeft, ChevronRight, XCircle
} from 'lucide-react';
import axios from 'axios';

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  bodyHtml: string;
  bodyText?: string;
  category: string;
  variables: string[];
  socialLinks?: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    youtube?: string;
    linkedin?: string;
    whatsapp?: string;
    telegram?: string;
  };
  meetingLink?: string;
  assessmentLink?: string;
  isActive: boolean;
  isDefault: boolean;
  createdAt: string;
}

interface EmailSettings {
  id?: string;
  fromName?: string;
  replyTo?: string;
  footerText?: string;
  socialLinks?: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    youtube?: string;
    linkedin?: string;
    whatsapp?: string;
    telegram?: string;
  };
  defaultMeetingLink?: string;
  defaultAssessmentLink?: string;
}

interface Recipient {
  id: string;
  fullName: string;
  email: string;
  paymentStatus: string;
  status: string;
}

interface EmailLog {
  id: string;
  templateName?: string;
  recipientEmail: string;
  recipientName?: string;
  recipientType?: string;
  subject: string;
  senderEmail?: string;
  senderName?: string;
  bodyHtml?: string;
  status: string;
  errorMessage?: string;
  sentAt?: string;
  createdAt: string;
}

interface EmailSender {
  id: string;
  name: string;
  email: string;
  label?: string;
  provider?: string;
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  isDefault: boolean;
  isActive: boolean;
  createdAt: string;
}

interface CategorySenderMapping {
  id?: string;
  category: string;
  senderId: string | null;
}

const defaultVariables = ['{{name}}', '{{email}}', '{{meetingLink}}', '{{assessmentLink}}'];

const autoFilledVariables = ['name', 'email'];

const variableLabels: Record<string, string> = {
  name: 'الاسم',
  email: 'البريد الإلكتروني',
  workEmail: 'إيميل العمل الجديد',
  tempPassword: 'كلمة المرور المؤقتة',
  meetingLink: 'رابط الاجتماع',
  assessmentLink: 'رابط تقييم المستوى',
  couponCode: 'كود الكوبون',
  discount: 'نسبة الخصم',
  expiryDate: 'تاريخ الانتهاء',
  courseName: 'اسم الدورة',
  certificateLink: 'رابط الشهادة',
  seatsLeft: 'المقاعد المتبقية',
  offerDetails: 'تفاصيل العرض',
  applicationLink: 'رابط التقديم',
  institutionName: 'اسم المؤسسة',
  universityName: 'اسم الجامعة',
};

const emailCategories = [
  { value: 'welcome', label: 'ترحيب' },
  { value: 'reminder', label: 'تذكير' },
  { value: 'payment', label: 'دفع' },
  { value: 'general', label: 'عام' },
  { value: 'campaign', label: 'حملات' },
  { value: 'assessment', label: 'تحديد مستوى' },
];

const senderLabelOptions = [
  { value: 'support', label: 'دعم فني' },
  { value: 'sales', label: 'مبيعات' },
  { value: 'personal', label: 'شخصي' },
  { value: 'info', label: 'معلومات' },
  { value: 'admin', label: 'إدارة' },
  { value: 'employees', label: 'موظفين' },
  { value: 'companies', label: 'شركات/مؤسسات' },
  { value: 'special', label: 'خاص' },
  { value: 'marketing', label: 'تسويق' },
  { value: 'education', label: 'تعليم' },
  { value: 'other', label: 'أخرى' },
];

const Emails: React.FC = () => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'templates' | 'compose' | 'send' | 'logs' | 'settings'>('templates');
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [logs, setLogs] = useState<EmailLog[]>([]);
  const [settings, setSettings] = useState<EmailSettings>({});
  const [loading, setLoading] = useState(true);
  
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null);
  const [templateForm, setTemplateForm] = useState({
    name: '',
    subject: '',
    bodyHtml: '',
    category: 'general',
    meetingLink: '',
    assessmentLink: '',
    socialLinks: {} as Record<string, string>
  });
  
  const [selectedRecipients, setSelectedRecipients] = useState<string[]>([]);
  const [recipientFilter, setRecipientFilter] = useState<'all' | 'paid' | 'pending'>('all');
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [customSubject, setCustomSubject] = useState('');
  const [customBody, setCustomBody] = useState('');
  const [sending, setSending] = useState(false);
  const [sendResult, setSendResult] = useState<{ sent: number; failed: number } | null>(null);
  const [selectedSenderId, setSelectedSenderId] = useState<string>('');

  const [senders, setSenders] = useState<EmailSender[]>([]);
  const [categorySenderMappings, setCategorySenderMappings] = useState<CategorySenderMapping[]>([]);
  const [showSenderModal, setShowSenderModal] = useState(false);
  const [editingSender, setEditingSender] = useState<EmailSender | null>(null);
  const [senderForm, setSenderForm] = useState({ name: '', email: '', label: '', isDefault: false, provider: 'resend', smtpHost: 'smtp.gmail.com', smtpPort: 587, smtpUser: '', smtpPass: '' });
  const [domainStatus, setDomainStatus] = useState<{ verified: boolean; message: string } | null>(null);
  const [checkingDomain, setCheckingDomain] = useState(false);
  const [smtpTestResult, setSmtpTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [testingSmtp, setTestingSmtp] = useState(false);

  const [composeEmails, setComposeEmails] = useState<string[]>([]);
  const [composeEmailInput, setComposeEmailInput] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');
  const [composeSenderId, setComposeSenderId] = useState('');
  const [composeTemplateId, setComposeTemplateId] = useState('');
  const [composeVariables, setComposeVariables] = useState<Record<string, string>>({});
  const [composeExtraVars, setComposeExtraVars] = useState<string[]>([]);
  const [composeSending, setComposeSending] = useState(false);
  const [composeResult, setComposeResult] = useState<{ sent: number; failed: number } | null>(null);

  const [logSearch, setLogSearch] = useState('');
  const [logStatusFilter, setLogStatusFilter] = useState<'all' | 'sent' | 'failed'>('all');
  const [logPage, setLogPage] = useState(1);
  const [logPagination, setLogPagination] = useState({ page: 1, limit: 50, total: 0, totalPages: 0 });
  const [viewingLog, setViewingLog] = useState<EmailLog | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    fetchRecipients();
  }, [recipientFilter]);

  const fetchLogs = async (page = 1, search = '', status = 'all') => {
    try {
      const params = new URLSearchParams({ page: String(page), limit: '50' });
      if (search) params.set('search', search);
      if (status !== 'all') params.set('status', status);
      const res = await axios.get(`/api/emails/logs?${params}`, { withCredentials: true });
      setLogs(res.data.logs);
      setLogPagination(res.data.pagination);
    } catch (error) {
      console.error('Error fetching logs:', error);
    }
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const [templatesRes, settingsRes, sendersRes, catSendersRes] = await Promise.all([
        axios.get('/api/emails/templates', { withCredentials: true }),
        axios.get('/api/emails/settings', { withCredentials: true }),
        axios.get('/api/emails/senders', { withCredentials: true }),
        axios.get('/api/emails/category-senders', { withCredentials: true }),
      ]);
      setTemplates(templatesRes.data);
      setSettings(settingsRes.data || {});
      setSenders(sendersRes.data);
      setCategorySenderMappings(catSendersRes.data);
      await fetchLogs(1, '', 'all');
    } catch (error) {
      console.error('Error fetching email data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecipients = async () => {
    try {
      const params = recipientFilter !== 'all' ? `?filter=${recipientFilter}` : '';
      const res = await axios.get(`/api/emails/recipients${params}`, { withCredentials: true });
      setRecipients(res.data);
    } catch (error) {
      console.error('Error fetching recipients:', error);
    }
  };

  const handleSaveTemplate = async () => {
    try {
      const data = {
        ...templateForm,
        variables: defaultVariables
      };
      
      if (editingTemplate) {
        await axios.put(`/api/emails/templates/${editingTemplate.id}`, data, { withCredentials: true });
      } else {
        await axios.post('/api/emails/templates', data, { withCredentials: true });
      }
      
      setShowTemplateModal(false);
      setEditingTemplate(null);
      resetTemplateForm();
      fetchData();
    } catch (error) {
      console.error('Error saving template:', error);
    }
  };

  const handleDeleteTemplate = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا القالب؟')) return;
    try {
      await axios.delete(`/api/emails/templates/${id}`, { withCredentials: true });
      fetchData();
    } catch (error) {
      console.error('Error deleting template:', error);
    }
  };

  const handleEditTemplate = (template: EmailTemplate) => {
    setEditingTemplate(template);
    setTemplateForm({
      name: template.name,
      subject: template.subject,
      bodyHtml: template.bodyHtml,
      category: template.category || 'general',
      meetingLink: template.meetingLink || '',
      assessmentLink: template.assessmentLink || '',
      socialLinks: template.socialLinks || {}
    });
    setShowTemplateModal(true);
  };

  const resetTemplateForm = () => {
    setTemplateForm({
      name: '',
      subject: '',
      bodyHtml: '',
      category: 'general',
      meetingLink: '',
      assessmentLink: '',
      socialLinks: {}
    });
  };

  const handleSaveSettings = async () => {
    try {
      await axios.put('/api/emails/settings', settings, { withCredentials: true });
      showToast({ type: 'success', title: 'تم حفظ الإعدادات بنجاح' });
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  };

  const checkDomainVerification = async (email: string) => {
    const domain = email.split('@')[1];
    if (!domain) {
      setDomainStatus(null);
      return;
    }
    try {
      setCheckingDomain(true);
      const res = await axios.get(`/api/emails/verify-domain/${domain}`, { withCredentials: true });
      setDomainStatus(res.data);
    } catch {
      setDomainStatus(null);
    } finally {
      setCheckingDomain(false);
    }
  };

  const handleSaveSender = async () => {
    try {
      if (!senderForm.name || !senderForm.email) {
        showToast({ type: 'warning', title: 'الاسم والبريد مطلوبان' });
        return;
      }
      if (senderForm.provider === 'smtp' && !senderForm.smtpPass && !editingSender) {
        showToast({ type: 'warning', title: 'كلمة مرور التطبيق مطلوبة لـ SMTP' });
        return;
      }
      const payload = {
        ...senderForm,
        smtpPort: senderForm.provider === 'smtp' ? senderForm.smtpPort : null,
        smtpHost: senderForm.provider === 'smtp' ? senderForm.smtpHost : null,
        smtpUser: senderForm.provider === 'smtp' ? senderForm.smtpUser : null,
        smtpPass: senderForm.provider === 'smtp' ? senderForm.smtpPass : null,
      };
      if (editingSender) {
        await axios.put(`/api/emails/senders/${editingSender.id}`, payload, { withCredentials: true });
      } else {
        await axios.post('/api/emails/senders', payload, { withCredentials: true });
      }
      setShowSenderModal(false);
      setEditingSender(null);
      setSenderForm({ name: '', email: '', label: '', isDefault: false, provider: 'resend', smtpHost: 'smtp.gmail.com', smtpPort: 587, smtpUser: '', smtpPass: '' });
      setSmtpTestResult(null);
      fetchData();
      showToast({ type: 'success', title: editingSender ? 'تم تحديث المرسل' : 'تم إضافة المرسل' });
    } catch (error) {
      console.error('Error saving sender:', error);
      showToast({ type: 'error', title: 'فشل حفظ المرسل' });
    }
  };

  const handleTestSmtp = async () => {
    try {
      setTestingSmtp(true);
      setSmtpTestResult(null);
      const res = await axios.post('/api/emails/test-smtp', {
        host: senderForm.smtpHost,
        port: senderForm.smtpPort,
        user: senderForm.smtpUser || senderForm.email,
        pass: senderForm.smtpPass,
      }, { withCredentials: true });
      setSmtpTestResult(res.data);
    } catch (error: any) {
      setSmtpTestResult({ success: false, message: error.response?.data?.message || 'فشل الاتصال' });
    } finally {
      setTestingSmtp(false);
    }
  };

  const handleDeleteSender = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا المرسل؟')) return;
    try {
      await axios.delete(`/api/emails/senders/${id}`, { withCredentials: true });
      fetchData();
      showToast({ type: 'success', title: 'تم حذف المرسل' });
    } catch (error) {
      console.error('Error deleting sender:', error);
    }
  };

  const handleEditSender = (sender: EmailSender) => {
    setEditingSender(sender);
    setSenderForm({
      name: sender.name,
      email: sender.email,
      label: sender.label || '',
      isDefault: sender.isDefault,
      provider: sender.provider || 'resend',
      smtpHost: sender.smtpHost || 'smtp.gmail.com',
      smtpPort: sender.smtpPort || 587,
      smtpUser: sender.smtpUser || '',
      smtpPass: '',
    });
    setDomainStatus(null);
    setSmtpTestResult(null);
    setShowSenderModal(true);
  };

  const handleSaveCategorySenders = async () => {
    try {
      await axios.put('/api/emails/category-senders', { mappings: categorySenderMappings }, { withCredentials: true });
      showToast({ type: 'success', title: 'تم حفظ ربط التصنيفات بالمرسلين' });
    } catch (error) {
      console.error('Error saving category senders:', error);
      showToast({ type: 'error', title: 'فشل حفظ الربط' });
    }
  };

  const updateCategoryMapping = (category: string, senderId: string) => {
    setCategorySenderMappings(prev => {
      const exists = prev.find(m => m.category === category);
      if (exists) {
        return prev.map(m => m.category === category ? { ...m, senderId: senderId || null } : m);
      }
      return [...prev, { category, senderId: senderId || null }];
    });
  };

  const handleSelectAll = () => {
    if (selectedRecipients.length === recipients.length) {
      setSelectedRecipients([]);
    } else {
      setSelectedRecipients(recipients.map(r => r.id));
    }
  };

  const handleSendEmails = async () => {
    if (selectedRecipients.length === 0) {
      showToast({ type: 'warning', title: 'الرجاء اختيار مستلمين' });
      return;
    }
    
    if (!selectedTemplate && !customSubject) {
      showToast({ type: 'warning', title: 'الرجاء اختيار قالب أو كتابة عنوان مخصص' });
      return;
    }
    
    try {
      setSending(true);
      setSendResult(null);
      
      const res = await axios.post('/api/emails/send', {
        templateId: selectedTemplate || undefined,
        recipientIds: selectedRecipients,
        customSubject: customSubject || undefined,
        customBody: customBody || undefined,
        senderId: selectedSenderId || undefined
      }, { withCredentials: true });
      
      setSendResult(res.data);
      fetchData();
    } catch (error: any) {
      showToast({ type: 'error', title: error.response?.data?.error || 'حدث خطأ أثناء الإرسال' });
    } finally {
      setSending(false);
    }
  };

  const handleUseTemplate = (template: EmailTemplate) => {
    setSelectedTemplate(template.id);
    setCustomSubject(template.subject);
    setCustomBody(template.bodyHtml);
    setActiveTab('send');
  };

  const handleAddComposeEmail = () => {
    const email = composeEmailInput.trim();
    if (!email) return;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showToast({ type: 'warning', title: 'عنوان البريد غير صالح' });
      return;
    }
    if (composeEmails.includes(email)) {
      showToast({ type: 'warning', title: 'البريد مضاف مسبقاً' });
      return;
    }
    setComposeEmails([...composeEmails, email]);
    setComposeEmailInput('');
  };

  const handleComposeTemplateChange = (templateId: string) => {
    setComposeTemplateId(templateId);
    if (templateId) {
      const tmpl = templates.find(t => t.id === templateId);
      if (tmpl) {
        setComposeSubject(tmpl.subject);
        setComposeBody(tmpl.bodyHtml);
        const extras = (tmpl.variables || []).filter(v => !autoFilledVariables.includes(v));
        setComposeExtraVars(extras);
        const initial: Record<string, string> = {};
        extras.forEach(v => { initial[v] = ''; });
        setComposeVariables(initial);
      }
    } else {
      setComposeExtraVars([]);
      setComposeVariables({});
    }
  };

  const handleComposeSend = async () => {
    if (composeEmails.length === 0) {
      showToast({ type: 'warning', title: 'الرجاء إضافة مستلم واحد على الأقل' });
      return;
    }
    if (!composeSubject) {
      showToast({ type: 'warning', title: 'الرجاء كتابة الموضوع' });
      return;
    }
    if (!composeBody) {
      showToast({ type: 'warning', title: 'الرجاء كتابة محتوى الرسالة' });
      return;
    }
    try {
      setComposeSending(true);
      setComposeResult(null);
      const hasVars = Object.keys(composeVariables).length > 0;
      const res = await axios.post('/api/emails/compose-send', {
        recipients: composeEmails,
        subject: composeSubject,
        bodyHtml: composeBody,
        senderId: composeSenderId || undefined,
        templateId: composeTemplateId || undefined,
        ...(hasVars ? { variables: composeVariables } : {}),
      }, { withCredentials: true });
      setComposeResult(res.data);
      const sent = res.data.sent || 0;
      const failed = res.data.failed || 0;
      const firstError = (res.data.results || []).find((r: { success: boolean; error?: string }) => !r.success)?.error;
      if (sent > 0 && failed === 0) {
        showToast({ type: 'success', title: `تم إرسال ${sent} رسالة بنجاح` });
      } else if (sent > 0 && failed > 0) {
        showToast({ type: 'warning', title: `تم إرسال ${sent}، فشل ${failed}`, message: firstError });
      } else {
        showToast({ type: 'error', title: `فشل إرسال ${failed} رسالة`, message: firstError || 'تحقق من إعدادات المرسل' });
      }
      if (res.data.sent > 0 && res.data.failed === 0) {
        setComposeEmails([]);
        setComposeSubject('');
        setComposeBody('');
        setComposeTemplateId('');
        setComposeVariables({});
        setComposeExtraVars([]);
      }
      fetchLogs(1, logSearch, logStatusFilter);
    } catch (error: unknown) {
      const axiosErr = error as { response?: { data?: { error?: string } } };
      showToast({ type: 'error', title: axiosErr.response?.data?.error || 'حدث خطأ أثناء الإرسال' });
    } finally {
      setComposeSending(false);
    }
  };

  const handleLogSearch = () => {
    setLogPage(1);
    fetchLogs(1, logSearch, logStatusFilter);
  };

  const handleLogStatusChange = (status: 'all' | 'sent' | 'failed') => {
    setLogStatusFilter(status);
    setLogPage(1);
    fetchLogs(1, logSearch, status);
  };

  const handleLogPageChange = (newPage: number) => {
    setLogPage(newPage);
    fetchLogs(newPage, logSearch, logStatusFilter);
  };

  const tabs = [
    { id: 'templates', label: 'القوالب', icon: Mail },
    { id: 'compose', label: 'رسالة جديدة', icon: PenLine },
    { id: 'send', label: 'إرسال للمسجلين', icon: Send },
    { id: 'logs', label: 'السجل', icon: Clock },
    { id: 'settings', label: 'الإعدادات', icon: Users }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-sketch-pencil dark:text-dark-50 flex items-center gap-2">
          <Mail className="w-6 h-6 text-primary-500" />
          إدارة البريد الإلكتروني
        </h1>
      </div>

      <div className="flex flex-wrap gap-2 p-2 bg-white dark:bg-dark-800 sketch-border">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              activeTab === tab.id
                ? 'bg-primary-500 text-white'
                : 'text-sketch-pencil dark:text-dark-100 hover:bg-gray-100 dark:hover:bg-dark-700'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'templates' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-sketch-pencil dark:text-dark-50">قوالب البريد</h2>
            <button
              onClick={() => {
                resetTemplateForm();
                setEditingTemplate(null);
                setShowTemplateModal(true);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
            >
              <Plus className="w-4 h-4" />
              قالب جديد
            </button>
          </div>

          <div className="grid gap-4">
            {templates.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-dark-300">
                لا توجد قوالب بعد
              </div>
            ) : (
              templates.map(template => (
                <motion.div
                  key={template.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white dark:bg-dark-800 sketch-border p-4 shadow-sketch"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-sketch-pencil dark:text-dark-50">{template.name}</h3>
                      <p className="text-sm text-gray-600 dark:text-dark-300 mt-1">{template.subject}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs px-2 py-1 bg-gray-100 dark:bg-dark-700 rounded">
                          {template.category}
                        </span>
                        {template.meetingLink && (
                          <span className="text-xs px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded flex items-center gap-1">
                            <LinkIcon className="w-3 h-3" />
                            رابط اجتماع
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleUseTemplate(template)}
                        className="p-2 text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/30 rounded-lg transition-colors"
                        title="استخدام للإرسال"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleEditTemplate(template)}
                        className="p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                        title="تعديل"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteTemplate(template.id)}
                        className="p-2 text-accent-500 hover:bg-accent-50 dark:hover:bg-accent-900/30 rounded-lg transition-colors"
                        title="حذف"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'compose' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-dark-800 sketch-border p-4 shadow-sketch space-y-4">
            <h3 className="font-semibold text-sketch-pencil dark:text-dark-50 flex items-center gap-2">
              <PenLine className="w-5 h-5 text-primary-500" />
              إرسال رسالة جديدة
            </h3>

            <div>
              <label className="block text-sm font-medium text-sketch-pencil dark:text-dark-100 mb-1">إلى (المستلمين)</label>
              <div className="flex gap-2 mb-2">
                <input
                  type="email"
                  value={composeEmailInput}
                  onChange={(e) => setComposeEmailInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddComposeEmail(); } }}
                  placeholder="أدخل عنوان البريد واضغط Enter أو أضف"
                  className="flex-1 px-3 py-2 sketch-border rounded-lg bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50"
                  dir="ltr"
                />
                <button
                  onClick={handleAddComposeEmail}
                  className="sketch-button px-4 py-2"
                >
                  أضف
                </button>
              </div>
              {composeEmails.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {composeEmails.map(email => (
                    <span key={email} className="inline-flex items-center gap-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 px-3 py-1 rounded-full text-sm">
                      <span dir="ltr">{email}</span>
                      <button onClick={() => setComposeEmails(composeEmails.filter(e => e !== email))} className="hover:text-red-500">
                        <XCircle className="w-4 h-4" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-sketch-pencil dark:text-dark-100 mb-1">المرسل</label>
                <select
                  value={composeSenderId}
                  onChange={(e) => setComposeSenderId(e.target.value)}
                  className="w-full px-3 py-2 sketch-border rounded-lg bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50"
                >
                  <option value="">المرسل الافتراضي</option>
                  {senders.filter(s => s.isActive).map(sender => (
                    <option key={sender.id} value={sender.id}>{sender.name} ({sender.email})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-sketch-pencil dark:text-dark-100 mb-1">اختيار قالب (اختياري)</label>
                <select
                  value={composeTemplateId}
                  onChange={(e) => handleComposeTemplateChange(e.target.value)}
                  className="w-full px-3 py-2 sketch-border rounded-lg bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50"
                >
                  <option value="">بدون قالب</option>
                  {templates.filter(t => t.isActive).map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {composeExtraVars.length > 0 && (
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border-2 border-blue-200 dark:border-blue-800">
                <h4 className="text-sm font-semibold text-blue-700 dark:text-blue-300 mb-3 flex items-center gap-2">
                  <Edit className="w-4 h-4" />
                  متغيرات القالب
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {composeExtraVars.map(varName => (
                    <div key={varName}>
                      <label className="block text-sm font-medium text-sketch-pencil dark:text-dark-100 mb-1">
                        {variableLabels[varName] || varName}
                      </label>
                      <input
                        type="text"
                        value={composeVariables[varName] || ''}
                        onChange={(e) => setComposeVariables(prev => ({ ...prev, [varName]: e.target.value }))}
                        placeholder={`أدخل ${variableLabels[varName] || varName}`}
                        className="w-full px-3 py-2 sketch-border rounded-lg bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50"
                        dir={varName.toLowerCase().includes('link') || varName.toLowerCase().includes('email') || varName === 'tempPassword' ? 'ltr' : 'rtl'}
                      />
                    </div>
                  ))}
                </div>
                <p className="text-xs text-blue-500 dark:text-blue-400 mt-2">
                  * المتغيرات "الاسم" و"البريد الإلكتروني" تُملأ تلقائياً من بيانات المستلم
                </p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-sketch-pencil dark:text-dark-100 mb-1">الموضوع</label>
              <input
                type="text"
                value={composeSubject}
                onChange={(e) => setComposeSubject(e.target.value)}
                placeholder="موضوع الرسالة"
                className="w-full px-3 py-2 sketch-border rounded-lg bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-sketch-pencil dark:text-dark-100 mb-1">محتوى الرسالة (HTML)</label>
              <textarea
                value={composeBody}
                onChange={(e) => setComposeBody(e.target.value)}
                placeholder="محتوى الرسالة بصيغة HTML"
                rows={10}
                className="w-full px-3 py-2 sketch-border rounded-lg bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50 font-mono text-sm"
                dir="ltr"
              />
            </div>

            {composeResult && (() => {
              const allFailed = composeResult.sent === 0 && composeResult.failed > 0;
              const someFailed = composeResult.sent > 0 && composeResult.failed > 0;
              const allOk = composeResult.failed === 0 && composeResult.sent > 0;
              const failedItems = (composeResult.results || []).filter((r: { success: boolean; error?: string; email: string }) => !r.success);
              return (
                <div className={`p-3 rounded-lg ${allFailed ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800' : someFailed ? 'bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800' : 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'}`}>
                  <div className="flex items-center gap-2 text-sm flex-wrap">
                    {composeResult.sent > 0 && (
                      <>
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span className="text-green-700 dark:text-green-300">تم إرسال {composeResult.sent} رسالة</span>
                      </>
                    )}
                    {composeResult.failed > 0 && (
                      <>
                        <AlertCircle className={`w-4 h-4 text-red-500 ${composeResult.sent > 0 ? 'mr-2' : ''}`} />
                        <span className="text-red-700 dark:text-red-300">فشل {composeResult.failed} رسالة</span>
                      </>
                    )}
                    {allOk && composeResult.failed === 0 && composeResult.sent === 0 && (
                      <span className="text-gray-700 dark:text-gray-300">لم يتم إرسال أي رسالة</span>
                    )}
                  </div>
                  {failedItems.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-red-200 dark:border-red-800/50 space-y-1">
                      <div className="text-xs font-bold text-red-700 dark:text-red-300">تفاصيل الفشل:</div>
                      {failedItems.slice(0, 5).map((r: { email: string; error?: string }, i: number) => (
                        <div key={i} className="text-xs text-red-600 dark:text-red-400 break-words">
                          <span className="font-mono">{r.email}</span>: {r.error || 'سبب غير معروف'}
                        </div>
                      ))}
                      {failedItems.length > 5 && (
                        <div className="text-xs text-red-600 dark:text-red-400">و{failedItems.length - 5} أخرى...</div>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}

            <button
              onClick={handleComposeSend}
              disabled={composeSending || composeEmails.length === 0}
              className="sketch-button w-full py-3 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {composeSending ? (
                <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
              ) : (
                <Send className="w-5 h-5" />
              )}
              {composeSending ? 'جاري الإرسال...' : `إرسال إلى ${composeEmails.length} مستلم`}
            </button>
          </div>
        </div>
      )}

      {activeTab === 'send' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-dark-800 sketch-border p-4 shadow-sketch">
            <h3 className="font-semibold text-sketch-pencil dark:text-dark-50 mb-4">اختيار المستلمين</h3>
            
            <div className="flex flex-wrap gap-2 mb-4">
              {(['all', 'paid', 'pending'] as const).map(filter => (
                <button
                  key={filter}
                  onClick={() => setRecipientFilter(filter)}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    recipientFilter === filter
                      ? 'bg-primary-500 text-white'
                      : 'bg-gray-100 dark:bg-dark-700 text-sketch-pencil dark:text-dark-100 hover:bg-gray-200 dark:hover:bg-dark-600'
                  }`}
                >
                  {filter === 'all' && 'الكل'}
                  {filter === 'paid' && 'المدفوع'}
                  {filter === 'pending' && 'قيد الانتظار'}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-4 mb-4">
              <button
                onClick={handleSelectAll}
                className="text-primary-500 hover:text-primary-600 text-sm"
              >
                {selectedRecipients.length === recipients.length ? 'إلغاء تحديد الكل' : 'تحديد الكل'}
              </button>
              <span className="text-sm text-gray-500 dark:text-dark-400">
                {selectedRecipients.length} مختار من {recipients.length}
              </span>
            </div>

            <div className="max-h-64 overflow-y-auto space-y-2">
              {recipients.map(recipient => (
                <label
                  key={recipient.id}
                  className="flex items-center gap-3 p-2 hover:bg-gray-50 dark:hover:bg-dark-700 rounded-lg cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedRecipients.includes(recipient.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedRecipients([...selectedRecipients, recipient.id]);
                      } else {
                        setSelectedRecipients(selectedRecipients.filter(id => id !== recipient.id));
                      }
                    }}
                    className="w-4 h-4 text-primary-500 rounded"
                  />
                  <div className="flex-1">
                    <span className="text-sketch-pencil dark:text-dark-50">{recipient.fullName}</span>
                    <span className="text-sm text-gray-500 dark:text-dark-400 mr-2">{recipient.email}</span>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded ${
                    recipient.paymentStatus === 'paid'
                      ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                      : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400'
                  }`}>
                    {recipient.paymentStatus === 'paid' ? 'مدفوع' : 'قيد الانتظار'}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-dark-800 sketch-border p-4 shadow-sketch space-y-4">
            <h3 className="font-semibold text-sketch-pencil dark:text-dark-50">محتوى الرسالة</h3>

            {senders.filter(s => s.isActive).length > 0 && (
              <div>
                <label className="block text-sm font-medium text-sketch-pencil dark:text-dark-100 mb-2">
                  <AtSign className="w-4 h-4 inline ml-1" />
                  الإرسال باسم
                </label>
                <select
                  value={selectedSenderId}
                  onChange={(e) => setSelectedSenderId(e.target.value)}
                  className="w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50"
                >
                  <option value="">-- المرسل الافتراضي --</option>
                  {senders.filter(s => s.isActive).map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.email}){s.isDefault ? ' ⭐' : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium text-sketch-pencil dark:text-dark-100 mb-2">
                اختيار قالب (اختياري)
              </label>
              <select
                value={selectedTemplate}
                onChange={(e) => {
                  setSelectedTemplate(e.target.value);
                  const template = templates.find(t => t.id === e.target.value);
                  if (template) {
                    setCustomSubject(template.subject);
                    setCustomBody(template.bodyHtml);
                  }
                }}
                className="w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50"
              >
                <option value="">-- بدون قالب --</option>
                {templates.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-sketch-pencil dark:text-dark-100 mb-2">
                عنوان الرسالة
              </label>
              <input
                type="text"
                value={customSubject}
                onChange={(e) => setCustomSubject(e.target.value)}
                className="w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50"
                placeholder="أدخل عنوان الرسالة..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-sketch-pencil dark:text-dark-100 mb-2">
                محتوى الرسالة (HTML)
              </label>
              <div className="text-xs text-gray-500 dark:text-dark-400 mb-2">
                المتغيرات المتاحة: {defaultVariables.join(' - ')}
              </div>
              <textarea
                value={customBody}
                onChange={(e) => setCustomBody(e.target.value)}
                rows={10}
                className="w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50 font-mono text-sm"
                placeholder="<div>مرحباً {{name}}،</div>"
                dir="ltr"
              />
            </div>

            {sendResult && (
              <div className={`p-4 rounded-lg ${
                sendResult.failed === 0 
                  ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                  : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300'
              }`}>
                تم إرسال {sendResult.sent} رسالة بنجاح
                {sendResult.failed > 0 && ` - فشل ${sendResult.failed} رسالة`}
              </div>
            )}

            <button
              onClick={handleSendEmails}
              disabled={sending || selectedRecipients.length === 0}
              className="flex items-center justify-center gap-2 w-full px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {sending ? (
                <>
                  <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
                  جاري الإرسال...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  إرسال إلى {selectedRecipients.length} مستلم
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {activeTab === 'logs' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-dark-800 sketch-border p-4 shadow-sketch">
            <div className="flex flex-wrap gap-3 items-center">
              <div className="flex-1 min-w-[200px] relative">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={logSearch}
                  onChange={(e) => setLogSearch(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleLogSearch(); }}
                  placeholder="بحث بالموضوع أو البريد..."
                  className="w-full pr-10 pl-3 py-2 sketch-border rounded-lg bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50 text-sm"
                />
              </div>
              <button onClick={handleLogSearch} className="sketch-button px-4 py-2 text-sm">بحث</button>
              <div className="flex gap-1">
                {(['all', 'sent', 'failed'] as const).map(s => (
                  <button
                    key={s}
                    onClick={() => handleLogStatusChange(s)}
                    className={`px-3 py-2 rounded-lg text-sm transition-colors ${
                      logStatusFilter === s
                        ? 'bg-primary-500 text-white'
                        : 'bg-gray-100 dark:bg-dark-700 text-sketch-pencil dark:text-dark-100 hover:bg-gray-200 dark:hover:bg-dark-600'
                    }`}
                  >
                    {s === 'all' && 'الكل'}
                    {s === 'sent' && 'ناجح'}
                    {s === 'failed' && 'فاشل'}
                  </button>
                ))}
              </div>
              <span className="text-sm text-gray-500 dark:text-dark-400">{logPagination.total} رسالة</span>
            </div>
          </div>

          <div className="bg-white dark:bg-dark-800 sketch-border shadow-sketch overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-dark-700">
                  <tr>
                    <th className="px-4 py-3 text-right text-sm font-medium text-sketch-pencil dark:text-dark-100">المرسل</th>
                    <th className="px-4 py-3 text-right text-sm font-medium text-sketch-pencil dark:text-dark-100">المستلم</th>
                    <th className="px-4 py-3 text-right text-sm font-medium text-sketch-pencil dark:text-dark-100">الموضوع</th>
                    <th className="px-4 py-3 text-right text-sm font-medium text-sketch-pencil dark:text-dark-100">الحالة</th>
                    <th className="px-4 py-3 text-right text-sm font-medium text-sketch-pencil dark:text-dark-100">التاريخ</th>
                    <th className="px-4 py-3 text-right text-sm font-medium text-sketch-pencil dark:text-dark-100">تفاصيل</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-dark-600">
                  {logs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-gray-500 dark:text-dark-400">
                        لا توجد رسائل مرسلة بعد
                      </td>
                    </tr>
                  ) : (
                    logs.map(log => (
                      <tr key={log.id} className="hover:bg-gray-50 dark:hover:bg-dark-700">
                        <td className="px-4 py-3">
                          <div className="text-sm text-sketch-pencil dark:text-dark-50">{log.senderName || '-'}</div>
                          <div className="text-xs text-gray-500 dark:text-dark-400" dir="ltr">{log.senderEmail || '-'}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-sm text-sketch-pencil dark:text-dark-50">{log.recipientName || '-'}</div>
                          <div className="text-xs text-gray-500 dark:text-dark-400" dir="ltr">{log.recipientEmail}</div>
                        </td>
                        <td className="px-4 py-3 text-sm text-sketch-pencil dark:text-dark-100 max-w-[200px] truncate">{log.subject}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs ${
                            log.status === 'sent'
                              ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                              : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                          }`}>
                            {log.status === 'sent' ? <CheckCircle className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                            {log.status === 'sent' ? 'تم الإرسال' : 'فشل'}
                          </span>
                          {log.errorMessage && (
                            <div className="text-xs text-red-500 mt-1 max-w-[150px] truncate" title={log.errorMessage}>{log.errorMessage}</div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-500 dark:text-dark-400 whitespace-nowrap">
                          {new Date(log.sentAt || log.createdAt).toLocaleString('ar-SA')}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => setViewingLog(log)}
                            className="text-primary-500 hover:text-primary-600 p-1"
                            title="عرض التفاصيل"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {logPagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => handleLogPageChange(logPage - 1)}
                disabled={logPage <= 1}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-700 disabled:opacity-30 text-sketch-pencil dark:text-dark-100"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <span className="text-sm text-sketch-pencil dark:text-dark-100">
                صفحة {logPagination.page} من {logPagination.totalPages}
              </span>
              <button
                onClick={() => handleLogPageChange(logPage + 1)}
                disabled={logPage >= logPagination.totalPages}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-700 disabled:opacity-30 text-sketch-pencil dark:text-dark-100"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      )}

      <AnimatePresence>
        {viewingLog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setViewingLog(null)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-white dark:bg-dark-800 sketch-border shadow-sketch w-full max-w-3xl max-h-[80vh] overflow-hidden flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-dark-600">
                <h3 className="font-semibold text-sketch-pencil dark:text-dark-50 flex items-center gap-2">
                  <Eye className="w-5 h-5 text-primary-500" />
                  تفاصيل الرسالة
                </h3>
                <button onClick={() => setViewingLog(null)} className="p-1 hover:bg-gray-100 dark:hover:bg-dark-700 rounded">
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              <div className="p-4 space-y-3 overflow-y-auto flex-1">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="bg-gray-50 dark:bg-dark-700 rounded-lg p-3">
                    <div className="text-xs text-gray-500 dark:text-dark-400 mb-1">المرسل</div>
                    <div className="text-sm text-sketch-pencil dark:text-dark-50">{viewingLog.senderName || '-'}</div>
                    <div className="text-xs text-gray-500 dark:text-dark-400" dir="ltr">{viewingLog.senderEmail || '-'}</div>
                  </div>
                  <div className="bg-gray-50 dark:bg-dark-700 rounded-lg p-3">
                    <div className="text-xs text-gray-500 dark:text-dark-400 mb-1">المستلم</div>
                    <div className="text-sm text-sketch-pencil dark:text-dark-50">{viewingLog.recipientName || '-'}</div>
                    <div className="text-xs text-gray-500 dark:text-dark-400" dir="ltr">{viewingLog.recipientEmail}</div>
                  </div>
                  <div className="bg-gray-50 dark:bg-dark-700 rounded-lg p-3">
                    <div className="text-xs text-gray-500 dark:text-dark-400 mb-1">الحالة</div>
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs ${
                      viewingLog.status === 'sent'
                        ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                        : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                    }`}>
                      {viewingLog.status === 'sent' ? <CheckCircle className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                      {viewingLog.status === 'sent' ? 'تم الإرسال' : 'فشل'}
                    </span>
                    {viewingLog.errorMessage && (
                      <div className="text-xs text-red-500 mt-2">{viewingLog.errorMessage}</div>
                    )}
                  </div>
                  <div className="bg-gray-50 dark:bg-dark-700 rounded-lg p-3">
                    <div className="text-xs text-gray-500 dark:text-dark-400 mb-1">التاريخ</div>
                    <div className="text-sm text-sketch-pencil dark:text-dark-50">
                      {new Date(viewingLog.sentAt || viewingLog.createdAt).toLocaleString('ar-SA')}
                    </div>
                    {viewingLog.templateName && (
                      <div className="text-xs text-gray-500 dark:text-dark-400 mt-1">القالب: {viewingLog.templateName}</div>
                    )}
                  </div>
                </div>
                <div className="bg-gray-50 dark:bg-dark-700 rounded-lg p-3">
                  <div className="text-xs text-gray-500 dark:text-dark-400 mb-1">الموضوع</div>
                  <div className="text-sm text-sketch-pencil dark:text-dark-50">{viewingLog.subject}</div>
                </div>
                {viewingLog.bodyHtml && (
                  <div className="bg-gray-50 dark:bg-dark-700 rounded-lg p-3">
                    <div className="text-xs text-gray-500 dark:text-dark-400 mb-2">محتوى الرسالة</div>
                    <iframe
                      sandbox=""
                      srcDoc={viewingLog.bodyHtml}
                      className="w-full bg-white rounded border border-gray-200 dark:border-dark-600"
                      style={{ minHeight: '200px', maxHeight: '300px' }}
                      title="محتوى الرسالة"
                    />
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {activeTab === 'settings' && (
        <div className="space-y-6">
        <div className="bg-white dark:bg-dark-800 sketch-border p-6 shadow-sketch space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sketch-pencil dark:text-dark-50 flex items-center gap-2">
              <AtSign className="w-5 h-5 text-primary-500" />
              عناوين البريد الرسمية
            </h3>
            <button
              onClick={() => {
                setEditingSender(null);
                setSenderForm({ name: '', email: '', label: '', isDefault: false, provider: 'resend', smtpHost: 'smtp.gmail.com', smtpPort: 587, smtpUser: '', smtpPass: '' });
                setDomainStatus(null);
                setSmtpTestResult(null);
                setShowSenderModal(true);
              }}
              className="flex items-center gap-2 px-3 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors text-sm"
            >
              <Plus className="w-4 h-4" />
              إضافة مرسل
            </button>
          </div>

          {senders.length === 0 ? (
            <div className="text-center py-6 text-gray-500 dark:text-dark-400">
              <AtSign className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>لم يتم إضافة عناوين بريد رسمية بعد</p>
              <p className="text-xs mt-1">أضف عناوين مثل support@arwithen.com أو rama@arwithen.com</p>
            </div>
          ) : (
            <div className="space-y-3">
              {senders.map(sender => (
                <div key={sender.id} className={`flex items-center justify-between p-3 rounded-lg border-2 ${
                  sender.isActive ? 'border-gray-200 dark:border-dark-600' : 'border-gray-100 dark:border-dark-700 opacity-60'
                }`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${
                      sender.isDefault ? 'bg-yellow-500' : 'bg-primary-500'
                    }`}>
                      {sender.isDefault ? <Star className="w-5 h-5" /> : sender.name.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-sketch-pencil dark:text-dark-50">{sender.name}</span>
                        {sender.provider === 'smtp' ? (
                          <span className="text-xs px-2 py-0.5 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 rounded flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            Google Workspace
                          </span>
                        ) : (
                          <span className="text-xs px-2 py-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 rounded flex items-center gap-1">
                            <Shield className="w-3 h-3" />
                            Resend
                          </span>
                        )}
                        {sender.isDefault && (
                          <span className="text-xs px-2 py-0.5 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 rounded">افتراضي</span>
                        )}
                        {sender.label && (
                          <span className="text-xs px-2 py-0.5 bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-dark-300 rounded">
                            {senderLabelOptions.find(l => l.value === sender.label)?.label || sender.label}
                          </span>
                        )}
                        {!sender.isActive && (
                          <span className="text-xs px-2 py-0.5 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded">معطل</span>
                        )}
                      </div>
                      <span className="text-sm text-gray-500 dark:text-dark-400" dir="ltr">{sender.email}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleEditSender(sender)}
                      className="p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                      title="تعديل"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteSender(sender.id)}
                      className="p-2 text-accent-500 hover:bg-accent-50 dark:hover:bg-accent-900/30 rounded-lg transition-colors"
                      title="حذف"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-200 dark:border-blue-800">
            <p className="text-xs text-blue-700 dark:text-blue-300">
              <AlertCircle className="w-3 h-3 inline ml-1" />
              لـ Resend: تأكد من أن النطاق مفعّل في إعدادات Resend. لـ Google Workspace: استخدم كلمة مرور التطبيق (App Password) من إعدادات أمان Google.
            </p>
          </div>
        </div>

        {senders.length > 0 && (
          <div className="bg-white dark:bg-dark-800 sketch-border p-6 shadow-sketch space-y-4">
            <h3 className="font-semibold text-sketch-pencil dark:text-dark-50 flex items-center gap-2">
              <Mail className="w-5 h-5 text-primary-500" />
              ربط التصنيفات بالمرسلين
            </h3>
            <p className="text-sm text-gray-500 dark:text-dark-400">
              حدد المرسل الافتراضي لكل تصنيف بريد. إذا لم يتم تحديد مرسل، يتم استخدام المرسل الافتراضي.
            </p>
            <div className="grid md:grid-cols-2 gap-4">
              {emailCategories.map(cat => (
                <div key={cat.value} className="flex items-center gap-3">
                  <label className="text-sm font-medium text-sketch-pencil dark:text-dark-100 w-24">{cat.label}</label>
                  <select
                    value={categorySenderMappings.find(m => m.category === cat.value)?.senderId || ''}
                    onChange={(e) => updateCategoryMapping(cat.value, e.target.value)}
                    className="flex-1 p-2 sketch-border bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50 text-sm"
                  >
                    <option value="">-- المرسل الافتراضي --</option>
                    {senders.filter(s => s.isActive).map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({s.email})</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
            <button
              onClick={handleSaveCategorySenders}
              className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors text-sm"
            >
              <Save className="w-4 h-4" />
              حفظ ربط التصنيفات
            </button>
          </div>
        )}

        <div className="bg-white dark:bg-dark-800 sketch-border p-6 shadow-sketch space-y-6">
          <h3 className="font-semibold text-sketch-pencil dark:text-dark-50">إعدادات البريد العامة</h3>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-sketch-pencil dark:text-dark-100 mb-2">
                اسم المرسل
              </label>
              <input
                type="text"
                value={settings.fromName || ''}
                onChange={(e) => setSettings({ ...settings, fromName: e.target.value })}
                className="w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50"
                placeholder="عربي مع إنجليزي"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-sketch-pencil dark:text-dark-100 mb-2">
                بريد الرد (Reply-To)
              </label>
              <input
                type="email"
                value={settings.replyTo || ''}
                onChange={(e) => setSettings({ ...settings, replyTo: e.target.value })}
                className="w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50"
                placeholder="support@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-sketch-pencil dark:text-dark-100 mb-2">
              نص التذييل الافتراضي
            </label>
            <textarea
              value={settings.footerText || ''}
              onChange={(e) => setSettings({ ...settings, footerText: e.target.value })}
              rows={3}
              className="w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50"
              placeholder="مع تحيات فريق عربي مع إنجليزي"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-sketch-pencil dark:text-dark-100 mb-2">
                رابط الاجتماع الافتراضي
              </label>
              <input
                type="url"
                value={settings.defaultMeetingLink || ''}
                onChange={(e) => setSettings({ ...settings, defaultMeetingLink: e.target.value })}
                className="w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50"
                placeholder="https://zoom.us/..."
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-sketch-pencil dark:text-dark-100 mb-2">
                رابط تحديد المستوى الافتراضي
              </label>
              <input
                type="url"
                value={settings.defaultAssessmentLink || ''}
                onChange={(e) => setSettings({ ...settings, defaultAssessmentLink: e.target.value })}
                className="w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50"
                placeholder="https://forms.google.com/..."
                dir="ltr"
              />
            </div>
          </div>

          <div>
            <h4 className="font-medium text-sketch-pencil dark:text-dark-100 mb-4">روابط التواصل الاجتماعي</h4>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { key: 'facebook', icon: Facebook, label: 'Facebook' },
                { key: 'instagram', icon: Instagram, label: 'Instagram' },
                { key: 'youtube', icon: Youtube, label: 'YouTube' },
                { key: 'whatsapp', icon: MessageCircle, label: 'WhatsApp' },
                { key: 'telegram', icon: TelegramIcon, label: 'Telegram' }
              ].map(social => (
                <div key={social.key} className="flex items-center gap-2">
                  <social.icon className="w-5 h-5 text-gray-500 dark:text-dark-400" />
                  <input
                    type="url"
                    value={settings.socialLinks?.[social.key as keyof typeof settings.socialLinks] || ''}
                    onChange={(e) => setSettings({
                      ...settings,
                      socialLinks: { ...settings.socialLinks, [social.key]: e.target.value }
                    })}
                    className="flex-1 p-2 sketch-border bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50 text-sm"
                    placeholder={social.label}
                    dir="ltr"
                  />
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={handleSaveSettings}
            className="flex items-center gap-2 px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
          >
            <Save className="w-5 h-5" />
            حفظ الإعدادات
          </button>
        </div>
        </div>
      )}

      <AnimatePresence>
        {showTemplateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowTemplateModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-white dark:bg-dark-800 sketch-border shadow-sketch w-full max-w-2xl max-h-[90vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-dark-600">
                <h3 className="text-lg font-semibold text-sketch-pencil dark:text-dark-50">
                  {editingTemplate ? 'تعديل القالب' : 'قالب جديد'}
                </h3>
                <button onClick={() => setShowTemplateModal(false)} className="text-gray-500 hover:text-gray-700">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-sketch-pencil dark:text-dark-100 mb-2">
                    اسم القالب
                  </label>
                  <input
                    type="text"
                    value={templateForm.name}
                    onChange={(e) => setTemplateForm({ ...templateForm, name: e.target.value })}
                    className="w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50"
                    placeholder="مثال: ترحيب المشتركين الجدد"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-sketch-pencil dark:text-dark-100 mb-2">
                    التصنيف
                  </label>
                  <select
                    value={templateForm.category}
                    onChange={(e) => setTemplateForm({ ...templateForm, category: e.target.value })}
                    className="w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50"
                  >
                    <option value="general">عام</option>
                    <option value="welcome">ترحيب</option>
                    <option value="payment">دفع</option>
                    <option value="reminder">تذكير</option>
                    <option value="assessment">تحديد مستوى</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-sketch-pencil dark:text-dark-100 mb-2">
                    عنوان الرسالة
                  </label>
                  <input
                    type="text"
                    value={templateForm.subject}
                    onChange={(e) => setTemplateForm({ ...templateForm, subject: e.target.value })}
                    className="w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50"
                    placeholder="مرحباً {{name}}، مرحباً بك في منصتنا!"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-sketch-pencil dark:text-dark-100 mb-2">
                    محتوى الرسالة (HTML)
                  </label>
                  <div className="text-xs text-gray-500 dark:text-dark-400 mb-2">
                    المتغيرات: {defaultVariables.join(' - ')}
                  </div>
                  <textarea
                    value={templateForm.bodyHtml}
                    onChange={(e) => setTemplateForm({ ...templateForm, bodyHtml: e.target.value })}
                    rows={8}
                    className="w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50 font-mono text-sm"
                    placeholder="<div>...</div>"
                    dir="ltr"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-sketch-pencil dark:text-dark-100 mb-2">
                      رابط الاجتماع
                    </label>
                    <input
                      type="url"
                      value={templateForm.meetingLink}
                      onChange={(e) => setTemplateForm({ ...templateForm, meetingLink: e.target.value })}
                      className="w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50"
                      placeholder="https://..."
                      dir="ltr"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-sketch-pencil dark:text-dark-100 mb-2">
                      رابط تحديد المستوى
                    </label>
                    <input
                      type="url"
                      value={templateForm.assessmentLink}
                      onChange={(e) => setTemplateForm({ ...templateForm, assessmentLink: e.target.value })}
                      className="w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50"
                      placeholder="https://..."
                      dir="ltr"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 p-4 border-t border-gray-200 dark:border-dark-600">
                <button
                  onClick={() => setShowTemplateModal(false)}
                  className="px-4 py-2 text-gray-600 dark:text-dark-300 hover:bg-gray-100 dark:hover:bg-dark-700 rounded-lg transition-colors"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleSaveTemplate}
                  className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
                >
                  <Save className="w-4 h-4" />
                  حفظ
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSenderModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowSenderModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-white dark:bg-dark-800 sketch-border shadow-sketch w-full max-w-md"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-dark-600">
                <h3 className="text-lg font-semibold text-sketch-pencil dark:text-dark-50">
                  {editingSender ? 'تعديل المرسل' : 'إضافة مرسل جديد'}
                </h3>
                <button onClick={() => setShowSenderModal(false)} className="text-gray-500 hover:text-gray-700">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 space-y-4 max-h-[60vh] overflow-y-auto">
                <div>
                  <label className="block text-sm font-medium text-sketch-pencil dark:text-dark-100 mb-2">
                    مزود الخدمة
                  </label>
                  <select
                    value={senderForm.provider}
                    onChange={(e) => {
                      const p = e.target.value;
                      setSenderForm({ ...senderForm, provider: p, smtpHost: p === 'smtp' ? 'smtp.gmail.com' : '', smtpPort: p === 'smtp' ? 587 : 0, smtpUser: '', smtpPass: '' });
                      setDomainStatus(null);
                      setSmtpTestResult(null);
                    }}
                    className="w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50"
                  >
                    <option value="resend">Resend (API)</option>
                    <option value="smtp">Google Workspace (SMTP)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-sketch-pencil dark:text-dark-100 mb-2">
                    اسم المرسل
                  </label>
                  <input
                    type="text"
                    value={senderForm.name}
                    onChange={(e) => setSenderForm({ ...senderForm, name: e.target.value })}
                    className="w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50"
                    placeholder="مثال: فريق الدعم"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-sketch-pencil dark:text-dark-100 mb-2">
                    عنوان البريد
                  </label>
                  <input
                    type="email"
                    value={senderForm.email}
                    onChange={(e) => setSenderForm({ ...senderForm, email: e.target.value })}
                    onBlur={(e) => {
                      if (senderForm.provider === 'resend' && e.target.value.includes('@')) checkDomainVerification(e.target.value);
                    }}
                    className="w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50"
                    placeholder={senderForm.provider === 'smtp' ? 'user@yourdomain.com' : 'support@arwithen.com'}
                    dir="ltr"
                  />
                  {senderForm.provider === 'resend' && checkingDomain && (
                    <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                      <span className="animate-spin inline-block w-3 h-3 border-2 border-primary-500 border-t-transparent rounded-full" />
                      جاري التحقق من النطاق...
                    </p>
                  )}
                  {senderForm.provider === 'resend' && domainStatus && !checkingDomain && (
                    <p className={`text-xs mt-1 flex items-center gap-1 ${domainStatus.verified ? 'text-green-600 dark:text-green-400' : 'text-yellow-600 dark:text-yellow-400'}`}>
                      {domainStatus.verified ? <CheckCircle className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                      {domainStatus.message}
                    </p>
                  )}
                </div>

                {senderForm.provider === 'smtp' && (
                  <div className="space-y-4 p-3 bg-orange-50 dark:bg-orange-900/10 rounded-lg border border-orange-200 dark:border-orange-800">
                    <h4 className="text-sm font-semibold text-orange-800 dark:text-orange-300 flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      إعدادات SMTP
                    </h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-sketch-pencil dark:text-dark-100 mb-1">
                          خادم SMTP
                        </label>
                        <input
                          type="text"
                          value={senderForm.smtpHost}
                          onChange={(e) => setSenderForm({ ...senderForm, smtpHost: e.target.value })}
                          className="w-full p-2 sketch-border bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50 text-sm"
                          placeholder="smtp.gmail.com"
                          dir="ltr"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-sketch-pencil dark:text-dark-100 mb-1">
                          المنفذ (Port)
                        </label>
                        <input
                          type="number"
                          value={senderForm.smtpPort}
                          onChange={(e) => setSenderForm({ ...senderForm, smtpPort: parseInt(e.target.value) || 587 })}
                          className="w-full p-2 sketch-border bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50 text-sm"
                          placeholder="587"
                          dir="ltr"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-sketch-pencil dark:text-dark-100 mb-1">
                        اسم المستخدم (البريد)
                      </label>
                      <input
                        type="text"
                        value={senderForm.smtpUser}
                        onChange={(e) => setSenderForm({ ...senderForm, smtpUser: e.target.value })}
                        className="w-full p-2 sketch-border bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50 text-sm"
                        placeholder="user@yourdomain.com"
                        dir="ltr"
                      />
                      <p className="text-xs text-gray-400 mt-1">اتركه فارغاً لاستخدام عنوان البريد أعلاه</p>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-sketch-pencil dark:text-dark-100 mb-1">
                        كلمة مرور التطبيق (App Password)
                      </label>
                      <input
                        type="password"
                        value={senderForm.smtpPass}
                        onChange={(e) => setSenderForm({ ...senderForm, smtpPass: e.target.value })}
                        className="w-full p-2 sketch-border bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50 text-sm"
                        placeholder={editingSender ? '••••••• (اتركه فارغاً للإبقاء على الحالي)' : 'أدخل كلمة مرور التطبيق'}
                        dir="ltr"
                      />
                    </div>
                    <button
                      onClick={handleTestSmtp}
                      disabled={testingSmtp || !senderForm.smtpPass}
                      className="flex items-center gap-2 px-3 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 transition-colors text-sm w-full justify-center"
                    >
                      {testingSmtp ? (
                        <>
                          <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                          جاري الاختبار...
                        </>
                      ) : (
                        <>
                          <Wifi className="w-4 h-4" />
                          اختبار الاتصال
                        </>
                      )}
                    </button>
                    {smtpTestResult && (
                      <p className={`text-xs flex items-center gap-1 ${smtpTestResult.success ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                        {smtpTestResult.success ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                        {smtpTestResult.message}
                      </p>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-sketch-pencil dark:text-dark-100 mb-2">
                    التصنيف
                  </label>
                  <select
                    value={senderForm.label}
                    onChange={(e) => setSenderForm({ ...senderForm, label: e.target.value })}
                    className="w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-pencil dark:text-dark-50"
                  >
                    <option value="">-- بدون تصنيف --</option>
                    {senderLabelOptions.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={senderForm.isDefault}
                    onChange={(e) => setSenderForm({ ...senderForm, isDefault: e.target.checked })}
                    className="w-4 h-4 text-primary-500 rounded"
                  />
                  <span className="text-sm text-sketch-pencil dark:text-dark-100">تعيين كمرسل افتراضي</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 p-4 border-t border-gray-200 dark:border-dark-600">
                <button
                  onClick={() => setShowSenderModal(false)}
                  className="px-4 py-2 text-gray-600 dark:text-dark-300 hover:bg-gray-100 dark:hover:bg-dark-700 rounded-lg transition-colors"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleSaveSender}
                  className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
                >
                  <Save className="w-4 h-4" />
                  حفظ
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Emails;
