import { Router } from 'express';
import { db } from '../db';
import { emailTemplates, emailLogs, emailSettings, emailSenders, emailCategorySenders, registrations } from '@shared/schema';
import { eq, inArray, desc } from 'drizzle-orm';
import { requireAdminAuth, requirePermission } from './adminAuth';
import { getResendClient, replaceVariables, getSenderForCategory } from '../utils/emailService';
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

router.get('/logs', async (_req, res) => {
  try {
    const logs = await db.select().from(emailLogs).orderBy(desc(emailLogs.createdAt)).limit(100);
    res.json(logs);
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
    
    const { client, fromEmail } = await getResendClient();
    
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

    let senderName = settings?.fromName || 'عربي مع إنجليزي';
    let senderEmail = fromEmail;
    if (senderId) {
      const { getSenderById } = await import('../utils/emailService');
      const selectedSender = await getSenderById(senderId);
      if (selectedSender) {
        senderName = selectedSender.name;
        senderEmail = selectedSender.email;
      }
    } else {
      const campaignSender = await getSenderForCategory('campaign');
      if (campaignSender) {
        senderName = campaignSender.name;
        senderEmail = campaignSender.email;
      }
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
      
      try {
        await client.emails.send({
          from: `${senderName} <${senderEmail}>`,
          to: recipient.email,
          subject,
          html: bodyHtml,
          replyTo: settings?.replyTo || undefined
        });
        
        await db.insert(emailLogs).values({
          templateId: template?.id,
          templateName: template?.name,
          recipientEmail: recipient.email,
          recipientName: recipient.fullName,
          recipientType: recipient.paymentStatus === 'paid' ? 'paid' : 'registered',
          subject,
          status: 'sent',
          sentAt: new Date()
        });
        
        results.push({ email: recipient.email, success: true });
      } catch (emailError: any) {
        await db.insert(emailLogs).values({
          templateId: template?.id,
          templateName: template?.name,
          recipientEmail: recipient.email,
          recipientName: recipient.fullName,
          recipientType: recipient.paymentStatus === 'paid' ? 'paid' : 'registered',
          subject,
          status: 'failed',
          errorMessage: emailError.message
        });
        
        results.push({ email: recipient.email, success: false, error: emailError.message });
      }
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

router.get('/senders', async (_req, res) => {
  try {
    const senders = await db.select().from(emailSenders).orderBy(desc(emailSenders.createdAt));
    res.json(senders);
  } catch (error) {
    console.error('Error fetching senders:', error);
    res.status(500).json({ error: 'Failed to fetch senders' });
  }
});

router.post('/senders', async (req, res) => {
  try {
    const { name, email, label, isDefault } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }
    if (isDefault) {
      await db.update(emailSenders).set({ isDefault: false });
    }
    const [sender] = await db.insert(emailSenders).values({
      name,
      email,
      label: label || null,
      isDefault: isDefault ?? false,
    }).returning();
    res.json(sender);
  } catch (error) {
    console.error('Error creating sender:', error);
    res.status(500).json({ error: 'Failed to create sender' });
  }
});

router.put('/senders/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, label, isDefault, isActive } = req.body;
    if (isDefault) {
      await db.update(emailSenders).set({ isDefault: false });
    }
    const [sender] = await db.update(emailSenders)
      .set({
        name,
        email,
        label: label || null,
        isDefault,
        isActive,
        updatedAt: new Date(),
      })
      .where(eq(emailSenders.id, id))
      .returning();
    if (!sender) {
      return res.status(404).json({ error: 'Sender not found' });
    }
    res.json(sender);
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

router.post('/send-test', async (req, res) => {
  try {
    const { templateId, testEmail, variables, senderId } = req.body;
    
    const { client, fromEmail } = await getResendClient();
    
    const [template] = await db.select().from(emailTemplates).where(eq(emailTemplates.id, templateId));
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }
    
    const [settings] = await db.select().from(emailSettings).limit(1);

    let senderName = settings?.fromName || 'عربي مع إنجليزي';
    let senderEmail = fromEmail;
    if (senderId) {
      const { getSenderById } = await import('../utils/emailService');
      const selectedSender = await getSenderById(senderId);
      if (selectedSender) {
        senderName = selectedSender.name;
        senderEmail = selectedSender.email;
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
    
    await client.emails.send({
      from: `${senderName} <${senderEmail}>`,
      to: testEmail,
      subject: `[تجريبي] ${subject}`,
      html: bodyHtml,
      replyTo: settings?.replyTo || undefined
    });
    
    res.json({ success: true, message: 'Test email sent successfully' });
  } catch (error: any) {
    console.error('Error sending test email:', error);
    res.status(500).json({ error: error.message || 'Failed to send test email' });
  }
});

export default router;
