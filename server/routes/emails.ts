import { Router } from 'express';
import { db } from '../db';
import { emailTemplates, emailLogs, emailSettings, registrations } from '@shared/schema';
import { eq, inArray, desc } from 'drizzle-orm';
import { Resend } from 'resend';
import { requireAdminAuth, requirePermission } from './adminAuth';

const router = Router();

router.use(requireAdminAuth as any);
router.use(requirePermission('emails') as any);

async function getResendClient() {
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  const connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=resend',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  if (!connectionSettings || (!connectionSettings.settings.api_key)) {
    throw new Error('Resend not connected');
  }
  
  return {
    client: new Resend(connectionSettings.settings.api_key),
    fromEmail: connectionSettings.settings.from_email
  };
}

function replaceVariables(text: string, data: Record<string, string>): string {
  let result = text;
  for (const [key, value] of Object.entries(data)) {
    result = result.replace(new RegExp(`{{${key}}}`, 'g'), value || '');
  }
  return result;
}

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
    const { templateId, recipientIds, customSubject, customBody, variables } = req.body;
    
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
          from: `${settings?.fromName || 'عربي مع إنجليزي'} <${fromEmail}>`,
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
    
    res.json({
      sent: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length,
      results
    });
  } catch (error: any) {
    console.error('Error sending emails:', error);
    res.status(500).json({ error: error.message || 'Failed to send emails' });
  }
});

router.post('/send-test', async (req, res) => {
  try {
    const { templateId, testEmail, variables } = req.body;
    
    const { client, fromEmail } = await getResendClient();
    
    const [template] = await db.select().from(emailTemplates).where(eq(emailTemplates.id, templateId));
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }
    
    const [settings] = await db.select().from(emailSettings).limit(1);
    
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
      from: `${settings?.fromName || 'عربي مع إنجليزي'} <${fromEmail}>`,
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
