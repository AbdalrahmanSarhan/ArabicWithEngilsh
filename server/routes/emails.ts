import { Router } from 'express';
import { db } from '../db';
import { emailTemplates, emailLogs, emailSettings, emailSenders, emailCategorySenders, registrations } from '@shared/schema';
import { eq, inArray, desc, like, or, and, count } from 'drizzle-orm';
import { requireAdminAuth, requirePermission } from './adminAuth';
import { getResendClient, replaceVariables, getSenderForCategory, getSenderById, sendEmailWithSender, testSmtpConnection, encryptSmtpPassword } from '../utils/emailService';
import { notifyAdmin } from '../utils/adminNotifications';

const router = Router();

router.get('/debug-resend', async (_req, res) => {
  try {
    const { fromEmail } = await getResendClient();
    res.json({ 
      success: true, 
      fromEmail,
      message: 'Resend connected successfully'
    });
  } catch (error: any) {
    console.error('Debug Resend error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

router.use(requireAdminAuth as any);
router.use(requirePermission('emails') as any);

router.get('/templates', async (_req, res) => {
  try {
    const templates = await db.select().from(emailTemplates).orderBy(desc(emailTemplates.createdAt));
    res.json(templates);
  } catch (error) {
    console.error('Error fetching templates:', error);
    res.status(500).json({ error: 'Failed to fetch templates' });
  }
});

router.get('/templates/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [template] = await db.select().from(emailTemplates).where(eq(emailTemplates.id, id));
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }
    res.json(template);
  } catch (error) {
    console.error('Error fetching template:', error);
    res.status(500).json({ error: 'Failed to fetch template' });
  }
});

router.post('/templates', async (req, res) => {
  try {
    const { name, subject, bodyHtml, bodyText, category, variables, socialLinks, meetingLink, assessmentLink, isActive, isDefault } = req.body;
    
    const [template] = await db.insert(emailTemplates).values({
      name,
      subject,
      bodyHtml,
      bodyText,
      category,
      variables: variables || [],
      socialLinks,
      meetingLink,
      assessmentLink,
      isActive: isActive ?? true,
      isDefault: isDefault ?? false
    }).returning();
    
    res.json(template);
  } catch (error) {
    console.error('Error creating template:', error);
    res.status(500).json({ error: 'Failed to create template' });
  }
});

router.put('/templates/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, subject, bodyHtml, bodyText, category, variables, socialLinks, meetingLink, assessmentLink, isActive, isDefault } = req.body;
    
    const [template] = await db.update(emailTemplates)
      .set({
        name,
        subject,
        bodyHtml,
        bodyText,
        category,
        variables: variables || [],
        socialLinks,
        meetingLink,
        assessmentLink,
        isActive,
        isDefault,
        updatedAt: new Date()
      })
      .where(eq(emailTemplates.id, id))
      .returning();
    
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }
    res.json(template);
  } catch (error) {
    console.error('Error updating template:', error);
    res.status(500).json({ error: 'Failed to update template' });
  }
});

router.delete('/templates/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await db.delete(emailTemplates).where(eq(emailTemplates.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting template:', error);
    res.status(500).json({ error: 'Failed to delete template' });
  }
});

router.get('/settings', async (_req, res) => {
  try {
    const [settings] = await db.select().from(emailSettings).limit(1);
    res.json(settings || {});
  } catch (error) {
    console.error('Error fetching email settings:', error);
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

router.put('/settings', async (req, res) => {
  try {
    const { fromName, replyTo, footerText, socialLinks, defaultMeetingLink, defaultAssessmentLink } = req.body;
    
    const [existing] = await db.select().from(emailSettings).limit(1);
    
    if (existing) {
      const [settings] = await db.update(emailSettings)
        .set({
          fromName,
          replyTo,
          footerText,
          socialLinks,
          defaultMeetingLink,
          defaultAssessmentLink,
          updatedAt: new Date()
        })
        .where(eq(emailSettings.id, existing.id))
        .returning();
      res.json(settings);
    } else {
      const [settings] = await db.insert(emailSettings).values({
        fromName,
        replyTo,
        footerText,
        socialLinks,
        defaultMeetingLink,
        defaultAssessmentLink
      }).returning();
      res.json(settings);
    }
  } catch (error) {
    console.error('Error updating email settings:', error);
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

router.get('/logs', async (req, res) => {
  try {
    const { search, status, page = '1', limit = '50' } = req.query;
    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10) || 50));
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    if (status && status !== 'all') {
      const validStatuses = ['sent', 'failed', 'pending'];
      if (validStatuses.includes(status as string)) {
        conditions.push(eq(emailLogs.status, status as string));
      }
    }
    if (search) {
      const searchPattern = `%${search}%`;
      conditions.push(
        or(
          like(emailLogs.subject, searchPattern),
          like(emailLogs.recipientEmail, searchPattern),
          like(emailLogs.recipientName, searchPattern),
          like(emailLogs.senderEmail, searchPattern)
        )!
      );
    }

    const whereClause = conditions.length > 0
      ? conditions.length === 1 ? conditions[0] : and(...conditions)
      : undefined;

    const [totalResult] = await db.select({ total: count() }).from(emailLogs).where(whereClause);
    const total = totalResult?.total || 0;

    const logs = await db.select().from(emailLogs)
      .where(whereClause)
      .orderBy(desc(emailLogs.createdAt))
      .limit(limitNum)
      .offset(offset);

    res.json({
      logs,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      }
    });
  } catch (error) {
    console.error('Error fetching email logs:', error);
    res.status(500).json({ error: 'Failed to fetch logs' });
  }
});

router.get('/recipients', async (req, res) => {
  try {
    const { filter } = req.query;
    
    let recipients;
    
    if (filter === 'paid') {
      recipients = await db.select({
        id: registrations.id,
        fullName: registrations.fullName,
        email: registrations.email,
        paymentStatus: registrations.paymentStatus,
        status: registrations.status
      }).from(registrations).where(eq(registrations.paymentStatus, 'paid'));
    } else if (filter === 'pending') {
      recipients = await db.select({
        id: registrations.id,
        fullName: registrations.fullName,
        email: registrations.email,
        paymentStatus: registrations.paymentStatus,
        status: registrations.status
      }).from(registrations).where(eq(registrations.paymentStatus, 'pending'));
    } else {
      recipients = await db.select({
        id: registrations.id,
        fullName: registrations.fullName,
        email: registrations.email,
        paymentStatus: registrations.paymentStatus,
        status: registrations.status
      }).from(registrations);
    }
    
    res.json(recipients);
  } catch (error) {
    console.error('Error fetching recipients:', error);
    res.status(500).json({ error: 'Failed to fetch recipients' });
  }
});

router.post('/send', async (req, res) => {
  try {
    const { templateId, recipientIds, customSubject, customBody, variables, senderId } = req.body;
    
    let template = null;
    if (templateId) {
      [template] = await db.select().from(emailTemplates).where(eq(emailTemplates.id, templateId));
    }
    
    const recipients = await db.select({
      id: registrations.id,
      fullName: registrations.fullName,
      email: registrations.email,
      paymentStatus: registrations.paymentStatus
    }).from(registrations).where(inArray(registrations.id, recipientIds));
    
    const [settings] = await db.select().from(emailSettings).limit(1);

    let selectedSender = null;
    if (senderId) {
      selectedSender = await getSenderById(senderId);
      if (!selectedSender) {
        return res.status(404).json({ error: 'المرسل المحدد غير موجود أو معطل' });
      }
    } else {
      selectedSender = await getSenderForCategory('campaign');
    }
    
    const results = [];
    
    for (const recipient of recipients) {
      const recipientVariables = {
        ...variables,
        name: recipient.fullName,
        email: recipient.email,
        meetingLink: template?.meetingLink || settings?.defaultMeetingLink || '',
        assessmentLink: template?.assessmentLink || settings?.defaultAssessmentLink || ''
      };
      
      const subject = replaceVariables(customSubject || template?.subject || '', recipientVariables);
      const bodyHtml = replaceVariables(customBody || template?.bodyHtml || '', recipientVariables);
      
      const result = await sendEmailWithSender(
        selectedSender,
        recipient.email,
        subject,
        bodyHtml,
        undefined,
        settings?.replyTo || undefined
      );

      await db.insert(emailLogs).values({
        templateId: template?.id,
        templateName: template?.name,
        recipientEmail: recipient.email,
        recipientName: recipient.fullName,
        recipientType: recipient.paymentStatus === 'paid' ? 'paid' : 'registered',
        subject,
        senderEmail: selectedSender?.email || null,
        senderName: selectedSender?.name || null,
        bodyHtml,
        status: result.success ? 'sent' : 'failed',
        errorMessage: result.error || null,
        sentAt: new Date()
      });

      results.push({ email: recipient.email, success: result.success, error: result.error });
    }
    
    const sent = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;

    notifyAdmin('email_campaign', { templateName: template?.name, sent, failed });

    res.json({ sent, failed, results });
  } catch (error: any) {
    console.error('Error sending emails:', error);
    res.status(500).json({ error: error.message || 'Failed to send emails' });
  }
});

router.post('/compose-send', async (req, res) => {
  try {
    const { recipients: recipientEmails, subject, bodyHtml, senderId, templateId, variables } = req.body;

    if (!recipientEmails || !Array.isArray(recipientEmails) || recipientEmails.length === 0) {
      return res.status(400).json({ error: 'يجب تحديد مستلم واحد على الأقل' });
    }
    if (!subject) {
      return res.status(400).json({ error: 'الموضوع مطلوب' });
    }
    if (!bodyHtml) {
      return res.status(400).json({ error: 'محتوى الرسالة مطلوب' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const invalidEmails = recipientEmails.filter((e: string) => !emailRegex.test(e));
    if (invalidEmails.length > 0) {
      return res.status(400).json({ error: `عناوين بريد غير صالحة: ${invalidEmails.join(', ')}` });
    }

    const extraVars: Record<string, string> = variables && typeof variables === 'object' ? variables : {};

    let selectedSender = null;
    if (senderId) {
      selectedSender = await getSenderById(senderId);
      if (!selectedSender) {
        return res.status(404).json({ error: 'المرسل المحدد غير موجود أو معطل' });
      }
    } else {
      selectedSender = await getSenderForCategory('general');
    }

    const [settings] = await db.select().from(emailSettings).limit(1);

    let template = null;
    if (templateId) {
      [template] = await db.select().from(emailTemplates).where(eq(emailTemplates.id, templateId));
    }

    const results = [];

    for (const recipientEmail of recipientEmails) {
      let recipientName = extraVars.name || recipientEmail.split('@')[0];
      const [registeredUser] = await db
        .select({ fullName: registrations.fullName })
        .from(registrations)
        .where(eq(registrations.email, recipientEmail))
        .limit(1);
      if (registeredUser?.fullName) {
        recipientName = registeredUser.fullName;
      }

      const recipientVars: Record<string, string> = {
        ...extraVars,
        email: recipientEmail,
        name: recipientName,
      };

      const finalSubject = replaceVariables(subject, recipientVars);
      const finalBody = replaceVariables(bodyHtml, recipientVars);

      const result = await sendEmailWithSender(
        selectedSender,
        recipientEmail,
        finalSubject,
        finalBody,
        undefined,
        settings?.replyTo || undefined
      );

      await db.insert(emailLogs).values({
        templateId: template?.id || null,
        templateName: template?.name || null,
        recipientEmail,
        recipientName: recipientVars.name || null,
        recipientType: 'direct',
        subject: finalSubject,
        senderEmail: selectedSender?.email || null,
        senderName: selectedSender?.name || null,
        bodyHtml: finalBody,
        status: result.success ? 'sent' : 'failed',
        errorMessage: result.error || null,
        sentAt: new Date()
      });

      if (!result.success) {
        console.error(`[compose-send] Failed to send to ${recipientEmail}:`, result.error, '| sender:', selectedSender?.email || '(default)');
      }

      results.push({ email: recipientEmail, success: result.success, error: result.error });
    }

    const sent = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;

    notifyAdmin('email_campaign', { templateName: template?.name || 'رسالة مباشرة', sent, failed });

    res.json({ sent, failed, results });
  } catch (error: unknown) {
    console.error('Error sending compose email:', error);
    const message = error instanceof Error ? error.message : 'Failed to send emails';
    res.status(500).json({ error: message });
  }
});

router.get('/senders', async (_req, res) => {
  try {
    const senders = await db.select().from(emailSenders).orderBy(desc(emailSenders.createdAt));
    const safeSenders = senders.map(({ smtpPass, ...rest }) => rest);
    res.json(safeSenders);
  } catch (error) {
    console.error('Error fetching senders:', error);
    res.status(500).json({ error: 'Failed to fetch senders' });
  }
});

router.post('/senders', async (req, res) => {
  try {
    const { name, email, label, isDefault, provider, smtpHost, smtpPort, smtpUser, smtpPass } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }
    if (provider === 'smtp') {
      if (!smtpPass) {
        return res.status(400).json({ error: 'SMTP app password is required for Google Workspace senders' });
      }
      if (!smtpHost || !smtpPort) {
        return res.status(400).json({ error: 'SMTP host and port are required' });
      }
    }
    if (isDefault) {
      await db.update(emailSenders).set({ isDefault: false });
    }
    const [sender] = await db.insert(emailSenders).values({
      name,
      email,
      label: label || null,
      provider: provider || 'resend',
      smtpHost: provider === 'smtp' ? (smtpHost || null) : null,
      smtpPort: provider === 'smtp' ? (smtpPort || null) : null,
      smtpUser: provider === 'smtp' ? (smtpUser || null) : null,
      smtpPass: provider === 'smtp' && smtpPass ? encryptSmtpPassword(smtpPass) : null,
      isDefault: isDefault ?? false,
    }).returning();
    const { smtpPass: _, ...safeSender } = sender;
    res.json(safeSender);
  } catch (error) {
    console.error('Error creating sender:', error);
    res.status(500).json({ error: 'Failed to create sender' });
  }
});

router.put('/senders/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, label, isDefault, isActive, provider, smtpHost, smtpPort, smtpUser, smtpPass } = req.body;
    if (isDefault) {
      await db.update(emailSenders).set({ isDefault: false });
    }
    if (provider === 'smtp') {
      if (!smtpHost || !smtpPort) {
        return res.status(400).json({ error: 'SMTP host and port are required for Google Workspace senders' });
      }
      const [existingSender] = await db.select().from(emailSenders).where(eq(emailSenders.id, id));
      const hasExistingPass = existingSender?.smtpPass && existingSender.provider === 'smtp';
      if (!smtpPass && !hasExistingPass) {
        return res.status(400).json({ error: 'SMTP app password is required when setting up Google Workspace sender' });
      }
    }
    const updateData: Partial<typeof emailSenders.$inferInsert> = {
      name,
      email,
      label: label || null,
      provider: provider || 'resend',
      smtpHost: provider === 'smtp' ? (smtpHost || null) : null,
      smtpPort: provider === 'smtp' ? (smtpPort || null) : null,
      smtpUser: provider === 'smtp' ? (smtpUser || null) : null,
      smtpPass: provider === 'smtp' && smtpPass ? encryptSmtpPassword(smtpPass) : (provider !== 'smtp' ? null : undefined),
      isDefault,
      isActive,
      updatedAt: new Date(),
    };
    if (updateData.smtpPass === undefined) {
      delete updateData.smtpPass;
    }
    const [sender] = await db.update(emailSenders)
      .set(updateData)
      .where(eq(emailSenders.id, id))
      .returning();
    if (!sender) {
      return res.status(404).json({ error: 'Sender not found' });
    }
    const { smtpPass: _, ...safeSender } = sender;
    res.json(safeSender);
  } catch (error) {
    console.error('Error updating sender:', error);
    res.status(500).json({ error: 'Failed to update sender' });
  }
});

router.delete('/senders/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await db.delete(emailSenders).where(eq(emailSenders.id, id));
    await db.delete(emailCategorySenders).where(eq(emailCategorySenders.senderId, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting sender:', error);
    res.status(500).json({ error: 'Failed to delete sender' });
  }
});

router.get('/category-senders', async (_req, res) => {
  try {
    const mappings = await db.select().from(emailCategorySenders);
    res.json(mappings);
  } catch (error) {
    console.error('Error fetching category senders:', error);
    res.status(500).json({ error: 'Failed to fetch category senders' });
  }
});

router.put('/category-senders', async (req, res) => {
  try {
    const { mappings } = req.body;
    if (!Array.isArray(mappings)) {
      return res.status(400).json({ error: 'mappings array required' });
    }
    for (const { category, senderId } of mappings) {
      const [existing] = await db.select().from(emailCategorySenders).where(eq(emailCategorySenders.category, category));
      if (existing) {
        await db.update(emailCategorySenders)
          .set({ senderId: senderId || null, updatedAt: new Date() })
          .where(eq(emailCategorySenders.category, category));
      } else {
        await db.insert(emailCategorySenders).values({ category, senderId: senderId || null });
      }
    }
    const updated = await db.select().from(emailCategorySenders);
    res.json(updated);
  } catch (error) {
    console.error('Error updating category senders:', error);
    res.status(500).json({ error: 'Failed to update category senders' });
  }
});

router.get('/verify-domain/:domain', async (req, res) => {
  try {
    const { domain } = req.params;
    const { client } = await getResendClient();
    const domainsResult = await client.domains.list();
    if (domainsResult.error) {
      return res.json({ verified: false, message: 'لا يمكن التحقق من النطاق حالياً' });
    }
    const domainsList = domainsResult.data?.data || [];
    const found = domainsList.find((d: any) => d.name === domain);
    if (!found) {
      return res.json({ verified: false, message: `النطاق ${domain} غير مضاف في Resend` });
    }
    if (found.status === 'verified') {
      return res.json({ verified: true, message: `النطاق ${domain} مفعّل ✓` });
    }
    return res.json({ verified: false, message: `النطاق ${domain} مضاف لكن لم يتم التحقق منه بعد (${found.status})` });
  } catch (error) {
    console.error('Error verifying domain:', error);
    res.json({ verified: false, message: 'خطأ في التحقق من النطاق' });
  }
});

router.post('/test-smtp', async (req, res) => {
  try {
    const { host, port, user, pass } = req.body;
    if (!host || !port || !user || !pass) {
      return res.status(400).json({ success: false, message: 'جميع الحقول مطلوبة' });
    }
    const result = await testSmtpConnection(host, port, user, pass);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/send-test', async (req, res) => {
  try {
    const { templateId, testEmail, variables, senderId } = req.body;
    
    const [template] = await db.select().from(emailTemplates).where(eq(emailTemplates.id, templateId));
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }
    
    const [settings] = await db.select().from(emailSettings).limit(1);

    let selectedSender = null;
    if (senderId) {
      selectedSender = await getSenderById(senderId);
      if (!selectedSender) {
        return res.status(404).json({ error: 'المرسل المحدد غير موجود أو معطل' });
      }
    }
    
    const testVariables = {
      name: 'اسم تجريبي',
      email: testEmail,
      meetingLink: template.meetingLink || settings?.defaultMeetingLink || 'https://example.com/meeting',
      assessmentLink: template.assessmentLink || settings?.defaultAssessmentLink || 'https://example.com/assessment',
      ...variables
    };
    
    const subject = replaceVariables(template.subject, testVariables);
    const bodyHtml = replaceVariables(template.bodyHtml, testVariables);
    
    const result = await sendEmailWithSender(
      selectedSender,
      testEmail,
      `[تجريبي] ${subject}`,
      bodyHtml,
      undefined,
      settings?.replyTo || undefined
    );

    if (!result.success) {
      return res.status(500).json({ error: result.error || 'Failed to send test email' });
    }
    
    res.json({ success: true, message: 'Test email sent successfully' });
  } catch (error: any) {
    console.error('Error sending test email:', error);
    res.status(500).json({ error: error.message || 'Failed to send test email' });
  }
});

export default router;
