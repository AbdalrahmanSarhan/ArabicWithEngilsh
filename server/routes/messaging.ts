import type { Express } from "express";
import { db } from "../db";
import {
  messagingContacts,
  messagingConversations,
  messagingMessages,
  messagingAutoReplies,
  messagingTemplates,
} from "@shared/schema";
import { eq, desc, asc, ilike, or, and, sql, count } from "drizzle-orm";
import { requireAdminAuth, requirePermission } from "./adminAuth";

const VALID_STATUSES = ["new", "in_progress", "resolved"];
const VALID_CATEGORIES = ["course_inquiry", "registration", "payment_issue", "complaint", "other"];
const VALID_PRIORITIES = ["low", "normal", "high", "urgent"];

function matchAutoReply(content: string, rules: any[]) {
  const normalizedContent = content.toLowerCase().trim();
  const activeRules = rules
    .filter((r) => r.isActive)
    .sort((a, b) => (b.priority || 0) - (a.priority || 0));

  for (const rule of activeRules) {
    const keywords: string[] = rule.keywords || [];
    for (const keyword of keywords) {
      if (normalizedContent.includes(keyword.toLowerCase().trim())) {
        return rule;
      }
    }
  }
  return null;
}

function classifyMessage(content: string): string {
  const lower = content.toLowerCase();
  const priceKeywords = ["سعر", "كم", "تكلفة", "price", "cost", "how much"];
  const regKeywords = ["تسجيل", "أشترك", "أنضم", "اشترك", "انضم", "register", "sign up", "join"];
  const payKeywords = ["دفع", "مشكلة", "فشل", "payment", "pay", "failed", "error"];
  const complaintKeywords = ["شكوى", "complaint", "مشكلة كبيرة", "غاضب", "سيء"];

  if (payKeywords.some((k) => lower.includes(k))) return "payment_issue";
  if (complaintKeywords.some((k) => lower.includes(k))) return "complaint";
  if (regKeywords.some((k) => lower.includes(k))) return "registration";
  if (priceKeywords.some((k) => lower.includes(k))) return "course_inquiry";
  return "other";
}

export function registerMessagingRoutes(app: Express): void {
  const auth = [requireAdminAuth as any, requirePermission("messaging") as any];

  app.get("/api/admin/messaging/conversations", ...auth, async (req, res) => {
    try {
      const { status, category, search } = req.query;

      const allConversations = await db
        .select({
          conversation: messagingConversations,
          contact: messagingContacts,
        })
        .from(messagingConversations)
        .innerJoin(messagingContacts, eq(messagingConversations.contactId, messagingContacts.id))
        .orderBy(desc(messagingConversations.lastMessageAt));

      let filtered = allConversations;

      if (status && VALID_STATUSES.includes(status as string)) {
        filtered = filtered.filter((r) => r.conversation.status === status);
      }
      if (category && VALID_CATEGORIES.includes(category as string)) {
        filtered = filtered.filter((r) => r.conversation.category === category);
      }
      if (search) {
        const s = (search as string).toLowerCase();
        filtered = filtered.filter(
          (r) =>
            r.contact.name.toLowerCase().includes(s) ||
            r.contact.platformId?.toLowerCase().includes(s)
        );
      }

      res.json(filtered);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ message: "حدث خطأ أثناء جلب المحادثات" });
    }
  });

  app.get("/api/admin/messaging/conversations/:id", ...auth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "معرف غير صالح" });
      const [conversation] = await db
        .select({
          conversation: messagingConversations,
          contact: messagingContacts,
        })
        .from(messagingConversations)
        .innerJoin(messagingContacts, eq(messagingConversations.contactId, messagingContacts.id))
        .where(eq(messagingConversations.id, id));

      if (!conversation) {
        return res.status(404).json({ message: "المحادثة غير موجودة" });
      }

      const msgs = await db
        .select()
        .from(messagingMessages)
        .where(eq(messagingMessages.conversationId, id))
        .orderBy(asc(messagingMessages.createdAt));

      await db
        .update(messagingConversations)
        .set({ unreadCount: 0 })
        .where(eq(messagingConversations.id, id));

      await db
        .update(messagingMessages)
        .set({ readAt: new Date() })
        .where(and(eq(messagingMessages.conversationId, id), sql`read_at IS NULL`));

      res.json({ ...conversation, messages: msgs });
    } catch (error) {
      console.error("Error fetching conversation:", error);
      res.status(500).json({ message: "حدث خطأ" });
    }
  });

  app.patch("/api/admin/messaging/conversations/:id", ...auth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "معرف غير صالح" });
      const { status, category, assignedTo, priority } = req.body;
      const updates: any = { updatedAt: new Date() };

      if (status && VALID_STATUSES.includes(status)) updates.status = status;
      if (category && VALID_CATEGORIES.includes(category)) updates.category = category;
      if (assignedTo !== undefined) updates.assignedTo = assignedTo;
      if (priority && VALID_PRIORITIES.includes(priority)) updates.priority = priority;

      const [updated] = await db
        .update(messagingConversations)
        .set(updates)
        .where(eq(messagingConversations.id, id))
        .returning();

      res.json(updated);
    } catch (error) {
      console.error("Error updating conversation:", error);
      res.status(500).json({ message: "حدث خطأ" });
    }
  });

  app.post("/api/admin/messaging/conversations/:id/messages", ...auth, async (req, res) => {
    try {
      const conversationId = parseInt(req.params.id);
      if (isNaN(conversationId)) return res.status(400).json({ message: "معرف غير صالح" });
      const { content, templateId } = req.body;

      if (!content || !content.trim()) {
        return res.status(400).json({ message: "محتوى الرسالة مطلوب" });
      }

      const [msg] = await db
        .insert(messagingMessages)
        .values({
          conversationId,
          direction: "outbound",
          content: content.trim(),
          isAutoReply: false,
          readAt: new Date(),
        })
        .returning();

      await db
        .update(messagingConversations)
        .set({
          lastMessageAt: new Date(),
          updatedAt: new Date(),
          status: "in_progress",
        })
        .where(eq(messagingConversations.id, conversationId));

      if (templateId) {
        await db
          .update(messagingTemplates)
          .set({ usageCount: sql`usage_count + 1` })
          .where(eq(messagingTemplates.id, parseInt(templateId)));
      }

      res.json(msg);
    } catch (error) {
      console.error("Error sending message:", error);
      res.status(500).json({ message: "حدث خطأ أثناء إرسال الرسالة" });
    }
  });

  app.get("/api/admin/messaging/auto-replies", ...auth, async (_req, res) => {
    try {
      const rules = await db
        .select()
        .from(messagingAutoReplies)
        .orderBy(desc(messagingAutoReplies.priority));
      res.json(rules);
    } catch (error) {
      console.error("Error fetching auto-replies:", error);
      res.status(500).json({ message: "حدث خطأ" });
    }
  });

  app.post("/api/admin/messaging/auto-replies", ...auth, async (req, res) => {
    try {
      const { name, keywords, replyTemplate, category, isActive, priority } = req.body;

      if (!name || !keywords || !replyTemplate) {
        return res.status(400).json({ message: "الاسم والكلمات المفتاحية والرد مطلوبون" });
      }

      const [rule] = await db
        .insert(messagingAutoReplies)
        .values({
          name,
          keywords: Array.isArray(keywords) ? keywords : [keywords],
          replyTemplate,
          category: category || "other",
          isActive: isActive !== false,
          priority: priority || 0,
        })
        .returning();

      res.json(rule);
    } catch (error) {
      console.error("Error creating auto-reply:", error);
      res.status(500).json({ message: "حدث خطأ" });
    }
  });

  app.put("/api/admin/messaging/auto-replies/:id", ...auth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "معرف غير صالح" });
      const { name, keywords, replyTemplate, category, isActive, priority } = req.body;
      const updates: any = { updatedAt: new Date() };

      if (name) updates.name = name;
      if (keywords) updates.keywords = Array.isArray(keywords) ? keywords : [keywords];
      if (replyTemplate) updates.replyTemplate = replyTemplate;
      if (category) updates.category = category;
      if (isActive !== undefined) updates.isActive = isActive;
      if (priority !== undefined) updates.priority = priority;

      const [updated] = await db
        .update(messagingAutoReplies)
        .set(updates)
        .where(eq(messagingAutoReplies.id, id))
        .returning();

      res.json(updated);
    } catch (error) {
      console.error("Error updating auto-reply:", error);
      res.status(500).json({ message: "حدث خطأ" });
    }
  });

  app.delete("/api/admin/messaging/auto-replies/:id", ...auth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "معرف غير صالح" });
      await db.delete(messagingAutoReplies).where(eq(messagingAutoReplies.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting auto-reply:", error);
      res.status(500).json({ message: "حدث خطأ" });
    }
  });

  app.post("/api/admin/messaging/auto-replies/test", ...auth, async (req, res) => {
    try {
      const { message } = req.body;
      if (!message) return res.status(400).json({ message: "الرسالة مطلوبة" });

      const rules = await db.select().from(messagingAutoReplies);
      const matched = matchAutoReply(message, rules);
      const category = classifyMessage(message);

      res.json({
        matched: !!matched,
        rule: matched ? { id: matched.id, name: matched.name, reply: matched.replyTemplate } : null,
        category,
      });
    } catch (error) {
      console.error("Error testing auto-reply:", error);
      res.status(500).json({ message: "حدث خطأ" });
    }
  });

  app.get("/api/admin/messaging/templates", ...auth, async (_req, res) => {
    try {
      const templates = await db
        .select()
        .from(messagingTemplates)
        .orderBy(desc(messagingTemplates.usageCount));
      res.json(templates);
    } catch (error) {
      console.error("Error fetching templates:", error);
      res.status(500).json({ message: "حدث خطأ" });
    }
  });

  app.post("/api/admin/messaging/templates", ...auth, async (req, res) => {
    try {
      const { name, content, category } = req.body;
      if (!name || !content) {
        return res.status(400).json({ message: "الاسم والمحتوى مطلوبان" });
      }

      const [template] = await db
        .insert(messagingTemplates)
        .values({ name, content, category: category || "general" })
        .returning();

      res.json(template);
    } catch (error) {
      console.error("Error creating template:", error);
      res.status(500).json({ message: "حدث خطأ" });
    }
  });

  app.put("/api/admin/messaging/templates/:id", ...auth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "معرف غير صالح" });
      const { name, content, category } = req.body;
      const updates: any = { updatedAt: new Date() };

      if (name) updates.name = name;
      if (content) updates.content = content;
      if (category) updates.category = category;

      const [updated] = await db
        .update(messagingTemplates)
        .set(updates)
        .where(eq(messagingTemplates.id, id))
        .returning();

      res.json(updated);
    } catch (error) {
      console.error("Error updating template:", error);
      res.status(500).json({ message: "حدث خطأ" });
    }
  });

  app.delete("/api/admin/messaging/templates/:id", ...auth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "معرف غير صالح" });
      await db.delete(messagingTemplates).where(eq(messagingTemplates.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting template:", error);
      res.status(500).json({ message: "حدث خطأ" });
    }
  });

  app.get("/api/admin/messaging/stats", ...auth, async (_req, res) => {
    try {
      const allConversations = await db.select().from(messagingConversations);
      const allMessages = await db.select().from(messagingMessages);
      const autoReplies = await db.select().from(messagingAutoReplies);

      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

      const todayMessages = allMessages.filter(
        (m) => m.createdAt && new Date(m.createdAt) >= today
      ).length;

      const inboundMessages = allMessages.filter((m) => m.direction === "inbound").length;
      const autoRepliedMessages = allMessages.filter((m) => m.isAutoReply).length;
      const autoReplyRate = inboundMessages > 0 ? Math.round((autoRepliedMessages / inboundMessages) * 100) : 0;

      const categoryBreakdown: Record<string, number> = {};
      allConversations.forEach((c) => {
        categoryBreakdown[c.category] = (categoryBreakdown[c.category] || 0) + 1;
      });

      const statusBreakdown: Record<string, number> = {};
      allConversations.forEach((c) => {
        statusBreakdown[c.status] = (statusBreakdown[c.status] || 0) + 1;
      });

      const dailyMessages: { date: string; inbound: number; outbound: number }[] = [];
      for (let i = 6; i >= 0; i--) {
        const day = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
        const nextDay = new Date(day.getTime() + 24 * 60 * 60 * 1000);
        const dayMsgs = allMessages.filter(
          (m) => m.createdAt && new Date(m.createdAt) >= day && new Date(m.createdAt) < nextDay
        );
        dailyMessages.push({
          date: day.toISOString().split("T")[0],
          inbound: dayMsgs.filter((m) => m.direction === "inbound").length,
          outbound: dayMsgs.filter((m) => m.direction === "outbound").length,
        });
      }

      const topKeywords = autoReplies
        .sort((a, b) => (b.matchCount || 0) - (a.matchCount || 0))
        .slice(0, 5)
        .map((r) => ({ name: r.name, count: r.matchCount || 0 }));

      res.json({
        totalConversations: allConversations.length,
        totalMessages: allMessages.length,
        todayMessages,
        newConversations: statusBreakdown["new"] || 0,
        inProgressConversations: statusBreakdown["in_progress"] || 0,
        resolvedConversations: statusBreakdown["resolved"] || 0,
        autoReplyRate,
        categoryBreakdown,
        statusBreakdown,
        dailyMessages,
        topKeywords,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "حدث خطأ" });
    }
  });

  app.post("/api/admin/messaging/simulate-incoming", ...auth, async (req, res) => {
    try {
      const { senderName, message, platform } = req.body;

      if (!senderName || !message) {
        return res.status(400).json({ message: "اسم المرسل والرسالة مطلوبان" });
      }

      let [contact] = await db
        .select()
        .from(messagingContacts)
        .where(eq(messagingContacts.name, senderName));

      if (!contact) {
        [contact] = await db
          .insert(messagingContacts)
          .values({
            name: senderName,
            platform: platform || "instagram",
            platformId: `sim_${Date.now()}`,
          })
          .returning();
      }

      const category = classifyMessage(message);
      const priority = category === "payment_issue" || category === "complaint" ? "high" : "normal";

      const [conversation] = await db
        .insert(messagingConversations)
        .values({
          contactId: contact.id,
          status: "new",
          category,
          priority,
          unreadCount: 1,
        })
        .returning();

      await db.insert(messagingMessages).values({
        conversationId: conversation.id,
        direction: "inbound",
        content: message,
        isAutoReply: false,
      });

      await db
        .update(messagingContacts)
        .set({
          totalMessages: sql`total_messages + 1`,
          lastMessageAt: new Date(),
        })
        .where(eq(messagingContacts.id, contact.id));

      const rules = await db.select().from(messagingAutoReplies);
      const matchedRule = matchAutoReply(message, rules);
      let autoReplyMsg = null;

      if (matchedRule) {
        [autoReplyMsg] = await db
          .insert(messagingMessages)
          .values({
            conversationId: conversation.id,
            direction: "outbound",
            content: matchedRule.replyTemplate,
            isAutoReply: true,
            readAt: new Date(),
          })
          .returning();

        await db
          .update(messagingAutoReplies)
          .set({ matchCount: sql`match_count + 1` })
          .where(eq(messagingAutoReplies.id, matchedRule.id));
      }

      res.json({
        contact,
        conversation,
        category,
        priority,
        autoReply: matchedRule
          ? { rule: matchedRule.name, reply: matchedRule.replyTemplate }
          : null,
      });
    } catch (error) {
      console.error("Error simulating message:", error);
      res.status(500).json({ message: "حدث خطأ أثناء محاكاة الرسالة" });
    }
  });

  app.post("/api/admin/messaging/seed-defaults", ...auth, async (_req, res) => {
    try {
      const existing = await db.select().from(messagingAutoReplies);
      if (existing.length > 0) {
        return res.json({ message: "القواعد الافتراضية موجودة بالفعل", seeded: false });
      }

      const defaultRules = [
        {
          name: "استفسار السعر",
          keywords: ["سعر", "كم", "تكلفة", "price", "cost"],
          replyTemplate: "أهلاً وسهلاً! 😊\nأسعار الكورسات متاحة على موقعنا.\nيمكنك الاطلاع على جميع التفاصيل والأسعار من خلال صفحة الدورات.\nهل تحتاج مساعدة إضافية؟",
          category: "course_inquiry",
          priority: 10,
          isActive: true,
        },
        {
          name: "طلب التسجيل",
          keywords: ["تسجيل", "أشترك", "أنضم", "اشترك", "انضم", "register", "join"],
          replyTemplate: "يسعدنا انضمامك! 🎉\nللتسجيل في أي من دوراتنا، يرجى زيارة صفحة التسجيل على موقعنا.\nإذا واجهت أي مشكلة في التسجيل، لا تتردد في إخبارنا!",
          category: "registration",
          priority: 9,
          isActive: true,
        },
        {
          name: "مشكلة دفع",
          keywords: ["دفع", "مشكلة", "فشل", "payment", "failed"],
          replyTemplate: "نعتذر عن الإزعاج! 🙏\nسيتواصل معك فريقنا المختص خلال ساعة لحل مشكلة الدفع.\nيرجى عدم محاولة الدفع مرة أخرى حتى يتم التواصل معك.",
          category: "payment_issue",
          priority: 15,
          isActive: true,
        },
        {
          name: "ترحيب عام",
          keywords: ["مرحبا", "السلام", "هلا", "أهلا", "hello", "hi"],
          replyTemplate: "أهلاً وسهلاً بك! 👋\nشكراً لتواصلك معنا.\nكيف يمكننا مساعدتك اليوم؟\nيمكنك الاستفسار عن الدورات، الأسعار، أو أي شيء آخر.",
          category: "other",
          priority: 1,
          isActive: true,
        },
      ];

      await db.insert(messagingAutoReplies).values(defaultRules);

      const defaultTemplates = [
        {
          name: "ترحيب",
          content: "أهلاً وسهلاً بك! شكراً لتواصلك معنا. كيف يمكننا مساعدتك؟",
          category: "general",
        },
        {
          name: "شكر على التسجيل",
          content: "شكراً لتسجيلك معنا! 🎉 سنتواصل معك قريباً بالتفاصيل.",
          category: "registration",
        },
        {
          name: "تأكيد الدفع",
          content: "تم استلام دفعتك بنجاح! ✅ شكراً لثقتك بنا.",
          category: "payment",
        },
        {
          name: "متابعة",
          content: "مرحباً! نود التأكد أن كل شيء يسير بشكل جيد معك. هل تحتاج أي مساعدة إضافية؟",
          category: "follow_up",
        },
      ];

      await db.insert(messagingTemplates).values(defaultTemplates);

      res.json({ message: "تم إنشاء القواعد والقوالب الافتراضية", seeded: true });
    } catch (error) {
      console.error("Error seeding defaults:", error);
      res.status(500).json({ message: "حدث خطأ" });
    }
  });
}
