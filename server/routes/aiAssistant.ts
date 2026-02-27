import type { Express } from "express";
import { db } from "../db";
import { registrations, payments, courses, conversations, messages } from "@shared/schema";
import { desc, sql, gte, count, eq, and, asc } from "drizzle-orm";
import { requireAdminAuth, requirePermission } from "./adminAuth";
import { streamChatWithAI, chatWithAI } from "../utils/aiService";

async function gatherPlatformStats() {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const stats: string[] = [];

  try {
    const totalRegs = await db.select({ count: count() }).from(registrations);
    stats.push(`إجمالي التسجيلات: ${totalRegs[0]?.count || 0}`);

    const recentRegs = await db.select({ count: count() }).from(registrations)
      .where(gte(registrations.createdAt, thirtyDaysAgo));
    stats.push(`تسجيلات آخر 30 يوم: ${recentRegs[0]?.count || 0}`);

    const weekRegs = await db.select({ count: count() }).from(registrations)
      .where(gte(registrations.createdAt, sevenDaysAgo));
    stats.push(`تسجيلات آخر 7 أيام: ${weekRegs[0]?.count || 0}`);
  } catch (e) {
    stats.push("(لم يتم تحميل بيانات التسجيلات)");
  }

  try {
    const totalPayments = await db.select({ count: count() }).from(payments);
    stats.push(`إجمالي المدفوعات: ${totalPayments[0]?.count || 0}`);

    const approvedPayments = await db.select({ count: count() }).from(payments)
      .where(eq(payments.status, "approved"));
    stats.push(`مدفوعات مقبولة: ${approvedPayments[0]?.count || 0}`);
  } catch (e) {
    stats.push("(لم يتم تحميل بيانات المدفوعات)");
  }

  try {
    const activeCourses = await db.select({ count: count() }).from(courses)
      .where(eq(courses.isActive, true));
    stats.push(`كورسات فعالة: ${activeCourses[0]?.count || 0}`);
  } catch (e) {
    stats.push("(لم يتم تحميل بيانات الكورسات)");
  }

  try {
    const pageViewsResult = await db.execute(sql`
      SELECT COUNT(*) as total,
      COUNT(DISTINCT session_id) as unique_visitors
      FROM page_views
      WHERE created_at >= ${thirtyDaysAgo}
    `);
    const pv = pageViewsResult.rows?.[0] as any;
    if (pv) {
      stats.push(`زيارات آخر 30 يوم: ${pv.total || 0}`);
      stats.push(`زوار فريدين آخر 30 يوم: ${pv.unique_visitors || 0}`);
    }
  } catch (e) {
    stats.push("(لم يتم تحميل بيانات الزيارات)");
  }

  try {
    const crmResult = await db.execute(sql`
      SELECT stage, COUNT(*) as count FROM crm_contacts GROUP BY stage ORDER BY count DESC
    `);
    if (crmResult.rows && crmResult.rows.length > 0) {
      const crmSummary = crmResult.rows.map((r: any) => `${r.stage}: ${r.count}`).join("، ");
      stats.push(`توزيع CRM: ${crmSummary}`);
    }
  } catch (e) {
    stats.push("(لم يتم تحميل بيانات CRM)");
  }

  try {
    const recentRegistrations = await db.select({
      name: registrations.name,
      courseName: registrations.courseName,
      plan: registrations.plan,
      createdAt: registrations.createdAt,
    }).from(registrations)
      .orderBy(desc(registrations.createdAt))
      .limit(5);
    if (recentRegistrations.length > 0) {
      stats.push("\nآخر 5 تسجيلات:");
      recentRegistrations.forEach(r => {
        stats.push(`- ${r.name} | ${r.courseName} | ${r.plan} | ${r.createdAt ? new Date(r.createdAt).toLocaleDateString('ar') : ''}`);
      });
    }
  } catch (e) {}

  return stats.join("\n");
}

async function gatherContextForPage(page: string) {
  const context: string[] = [];

  if (page.includes("registrations") || page.includes("تسجيلات")) {
    try {
      const byPlan = await db.execute(sql`
        SELECT plan, COUNT(*) as count FROM registrations GROUP BY plan ORDER BY count DESC
      `);
      if (byPlan.rows?.length) {
        context.push("توزيع التسجيلات حسب الباقة:");
        byPlan.rows.forEach((r: any) => context.push(`  ${r.plan}: ${r.count}`));
      }
      const byCourse = await db.execute(sql`
        SELECT course_name, COUNT(*) as count FROM registrations GROUP BY course_name ORDER BY count DESC LIMIT 5
      `);
      if (byCourse.rows?.length) {
        context.push("\nأكثر الكورسات تسجيلاً:");
        byCourse.rows.forEach((r: any) => context.push(`  ${r.course_name}: ${r.count}`));
      }
    } catch (e) {}
  }

  if (page.includes("payments") || page.includes("مدفوعات")) {
    try {
      const byStatus = await db.execute(sql`
        SELECT status, COUNT(*) as count FROM payments GROUP BY status ORDER BY count DESC
      `);
      if (byStatus.rows?.length) {
        context.push("توزيع المدفوعات حسب الحالة:");
        byStatus.rows.forEach((r: any) => context.push(`  ${r.status}: ${r.count}`));
      }
    } catch (e) {}
  }

  if (page.includes("analytics") || page.includes("تحليلات")) {
    try {
      const topPages = await db.execute(sql`
        SELECT path, COUNT(*) as views FROM page_views
        WHERE created_at >= NOW() - INTERVAL '30 days'
        GROUP BY path ORDER BY views DESC LIMIT 10
      `);
      if (topPages.rows?.length) {
        context.push("أكثر 10 صفحات زيارة (آخر 30 يوم):");
        topPages.rows.forEach((r: any) => context.push(`  ${r.path}: ${r.views} زيارة`));
      }
    } catch (e) {}
  }

  if (page.includes("crm") || page.includes("عملاء")) {
    try {
      const recentContacts = await db.execute(sql`
        SELECT name, email, stage, source, created_at FROM crm_contacts
        ORDER BY created_at DESC LIMIT 5
      `);
      if (recentContacts.rows?.length) {
        context.push("آخر 5 جهات اتصال:");
        recentContacts.rows.forEach((r: any) =>
          context.push(`  ${r.name} | ${r.email} | ${r.stage} | ${r.source}`)
        );
      }
    } catch (e) {}
  }

  if (page.includes("marketing") || page.includes("تسويق")) {
    try {
      const campaigns = await db.execute(sql`
        SELECT name, status, platform FROM marketing_campaigns
        ORDER BY created_at DESC LIMIT 5
      `);
      if (campaigns.rows?.length) {
        context.push("آخر 5 حملات تسويقية:");
        campaigns.rows.forEach((r: any) =>
          context.push(`  ${r.name} | ${r.status} | ${r.platform}`)
        );
      }
    } catch (e) {}
  }

  return context.join("\n");
}

export function registerAIAssistantRoutes(app: Express): void {

  app.get("/api/admin/ai/conversations", requireAdminAuth as any, async (req: any, res) => {
    try {
      const adminUserId = req.session?.adminUserId;
      if (!adminUserId) return res.status(401).json({ message: "غير مصرح" });

      const convos = await db.select({
        id: conversations.id,
        title: conversations.title,
        createdAt: conversations.createdAt,
        updatedAt: conversations.updatedAt,
      }).from(conversations)
        .where(eq(conversations.adminUserId, adminUserId))
        .orderBy(desc(conversations.updatedAt));

      res.json(convos);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ message: "حدث خطأ" });
    }
  });

  app.get("/api/admin/ai/conversations/:id", requireAdminAuth as any, async (req: any, res) => {
    try {
      const adminUserId = req.session?.adminUserId;
      const convoId = parseInt(req.params.id);
      if (isNaN(convoId)) return res.status(400).json({ message: "معرف غير صالح" });

      const [convo] = await db.select().from(conversations)
        .where(and(eq(conversations.id, convoId), eq(conversations.adminUserId, adminUserId)));

      if (!convo) return res.status(404).json({ message: "المحادثة غير موجودة" });

      const msgs = await db.select().from(messages)
        .where(eq(messages.conversationId, convoId))
        .orderBy(asc(messages.createdAt));

      res.json({ ...convo, messages: msgs });
    } catch (error) {
      console.error("Error fetching conversation:", error);
      res.status(500).json({ message: "حدث خطأ" });
    }
  });

  app.delete("/api/admin/ai/conversations/:id", requireAdminAuth as any, async (req: any, res) => {
    try {
      const adminUserId = req.session?.adminUserId;
      const convoId = parseInt(req.params.id);
      if (isNaN(convoId)) return res.status(400).json({ message: "معرف غير صالح" });

      const [convo] = await db.select().from(conversations)
        .where(and(eq(conversations.id, convoId), eq(conversations.adminUserId, adminUserId)));

      if (!convo) return res.status(404).json({ message: "المحادثة غير موجودة" });

      await db.delete(conversations).where(eq(conversations.id, convoId));
      res.json({ message: "تم حذف المحادثة" });
    } catch (error) {
      console.error("Error deleting conversation:", error);
      res.status(500).json({ message: "حدث خطأ" });
    }
  });

  app.patch("/api/admin/ai/conversations/:id", requireAdminAuth as any, async (req: any, res) => {
    try {
      const adminUserId = req.session?.adminUserId;
      const convoId = parseInt(req.params.id);
      const { title } = req.body;

      if (isNaN(convoId)) return res.status(400).json({ message: "معرف غير صالح" });
      if (!title || typeof title !== "string") return res.status(400).json({ message: "العنوان مطلوب" });

      const [convo] = await db.select().from(conversations)
        .where(and(eq(conversations.id, convoId), eq(conversations.adminUserId, adminUserId)));

      if (!convo) return res.status(404).json({ message: "المحادثة غير موجودة" });

      const [updated] = await db.update(conversations)
        .set({ title: title.slice(0, 100), updatedAt: new Date() })
        .where(eq(conversations.id, convoId))
        .returning();

      res.json(updated);
    } catch (error) {
      console.error("Error updating conversation:", error);
      res.status(500).json({ message: "حدث خطأ" });
    }
  });

  app.post("/api/admin/ai/chat", requireAdminAuth as any, async (req: any, res) => {
    try {
      const { message, history = [], currentPage = "", conversationId } = req.body;
      const adminUserId = req.session?.adminUserId;

      if (!message || typeof message !== "string") {
        return res.status(400).json({ message: "الرسالة مطلوبة" });
      }

      const trimmedMessage = message.slice(0, 2000);
      const safeHistory = (Array.isArray(history) ? history : [])
        .slice(-10)
        .filter((m: any) => m && typeof m.role === "string" && typeof m.content === "string")
        .map((m: any) => ({ role: m.role as string, content: (m.content as string).slice(0, 2000) }));

      let activeConvoId = conversationId ? parseInt(conversationId) : null;

      if (activeConvoId) {
        const [convo] = await db.select().from(conversations)
          .where(and(eq(conversations.id, activeConvoId), eq(conversations.adminUserId, adminUserId)));
        if (!convo) activeConvoId = null;
      }

      if (!activeConvoId) {
        const autoTitle = trimmedMessage.slice(0, 50) + (trimmedMessage.length > 50 ? "..." : "");
        const [newConvo] = await db.insert(conversations).values({
          adminUserId,
          title: autoTitle,
        }).returning();
        activeConvoId = newConvo.id;
      }

      await db.insert(messages).values({
        conversationId: activeConvoId,
        role: "user",
        content: trimmedMessage,
      });

      await db.update(conversations)
        .set({ updatedAt: new Date() })
        .where(eq(conversations.id, activeConvoId));

      const platformStats = await gatherPlatformStats();
      const pageContext = currentPage ? await gatherContextForPage(String(currentPage).slice(0, 200)) : "";

      const contextData = [
        platformStats,
        pageContext ? `\n--- سياق الصفحة الحالية (${currentPage}) ---\n${pageContext}` : "",
      ].filter(Boolean).join("\n");

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      let clientDisconnected = false;
      req.on("close", () => { clientDisconnected = true; });

      res.write(`data: ${JSON.stringify({ conversationId: activeConvoId })}\n\n`);

      const stream = await streamChatWithAI(trimmedMessage, contextData, safeHistory);

      let fullResponse = "";

      for await (const chunk of stream) {
        if (clientDisconnected) break;
        const content = chunk.choices[0]?.delta?.content || "";
        if (content) {
          fullResponse += content;
          res.write(`data: ${JSON.stringify({ content })}\n\n`);
        }
      }

      if (fullResponse && activeConvoId) {
        await db.insert(messages).values({
          conversationId: activeConvoId,
          role: "assistant",
          content: fullResponse,
        });
        await db.update(conversations)
          .set({ updatedAt: new Date() })
          .where(eq(conversations.id, activeConvoId));
      }

      if (!clientDisconnected) {
        res.write(`data: ${JSON.stringify({ done: true, fullResponse, conversationId: activeConvoId })}\n\n`);
      }
      res.end();
    } catch (error) {
      console.error("Error in AI chat:", error);
      if (res.headersSent) {
        res.write(`data: ${JSON.stringify({ error: "حدث خطأ أثناء معالجة الرسالة" })}\n\n`);
        res.end();
      } else {
        res.status(500).json({ message: "حدث خطأ أثناء معالجة الرسالة" });
      }
    }
  });

  app.post("/api/admin/ai/suggest-reply", requireAdminAuth as any, async (req, res) => {
    try {
      const { studentMessage, studentInfo = "" } = req.body;

      if (!studentMessage || typeof studentMessage !== "string") {
        return res.status(400).json({ message: "رسالة الطالب مطلوبة" });
      }

      const safeMessage = studentMessage.slice(0, 2000);
      const safeInfo = typeof studentInfo === "string" ? studentInfo.slice(0, 1000) : "";

      const prompt = `اقترح رداً احترافياً على رسالة الطالب التالية.
${safeInfo ? `\nمعلومات الطالب: ${safeInfo}` : ""}

رسالة الطالب:
"${safeMessage}"

اكتب 2-3 اقتراحات ردود مختلفة (رسمي، ودي، مختصر). استخدم العربية.`;

      const response = await chatWithAI(prompt);
      res.json({ suggestions: response });
    } catch (error) {
      console.error("Error suggesting reply:", error);
      res.status(500).json({ message: "حدث خطأ" });
    }
  });

  app.post("/api/admin/ai/analyze", requireAdminAuth as any, async (req: any, res) => {
    try {
      const { type = "general" } = req.body;
      const safeType = typeof type === "string" ? type.slice(0, 50) : "general";
      const platformStats = await gatherPlatformStats();

      let prompt = "";
      switch (safeType) {
        case "registrations":
          prompt = "حلل بيانات التسجيلات المقدمة وقدم:\n1. ملخص الأداء\n2. الاتجاهات\n3. توصيات لزيادة التسجيلات\n4. نقاط القوة والضعف";
          break;
        case "payments":
          prompt = "حلل بيانات المدفوعات وقدم:\n1. ملخص الإيرادات\n2. معدل تحويل المدفوعات\n3. توصيات لتحسين التحصيل\n4. مقترحات تسعير";
          break;
        case "marketing":
          prompt = "بناءً على البيانات المتاحة، قدم:\n1. تقييم الحملات التسويقية\n2. أفكار حملات جديدة\n3. محتوى مقترح لوسائل التواصل\n4. استراتيجية نمو للشهر القادم";
          break;
        case "crm":
          prompt = "حلل بيانات العملاء وقدم:\n1. ملخص قمع المبيعات\n2. معدلات التحويل بين المراحل\n3. توصيات لتحسين المتابعة\n4. أولويات المتابعة";
          break;
        default:
          prompt = "قدم تحليلاً شاملاً لأداء المنصة مع:\n1. ملخص تنفيذي\n2. نقاط القوة والضعف\n3. فرص النمو\n4. توصيات عملية للأسبوع القادم";
      }

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      let clientDisconnected = false;
      req.on("close", () => { clientDisconnected = true; });

      const stream = await streamChatWithAI(prompt, platformStats);
      let fullResponse = "";

      for await (const chunk of stream) {
        if (clientDisconnected) break;
        const content = chunk.choices[0]?.delta?.content || "";
        if (content) {
          fullResponse += content;
          res.write(`data: ${JSON.stringify({ content })}\n\n`);
        }
      }

      if (!clientDisconnected) {
        res.write(`data: ${JSON.stringify({ done: true, fullResponse })}\n\n`);
      }
      res.end();
    } catch (error) {
      console.error("Error analyzing:", error);
      if (res.headersSent) {
        res.write(`data: ${JSON.stringify({ error: "حدث خطأ أثناء التحليل" })}\n\n`);
        res.end();
      } else {
        res.status(500).json({ message: "حدث خطأ أثناء التحليل" });
      }
    }
  });

  app.get("/api/admin/ai/quick-insights", requireAdminAuth as any, async (_req, res) => {
    try {
      const platformStats = await gatherPlatformStats();
      const prompt = "قدم 3-5 رؤى سريعة ومختصرة عن أداء المنصة. كل رؤية بجملة أو جملتين فقط. استخدم إيموجي واحد لكل رؤية. ركز على ما يحتاج اهتمام فوري.";

      const response = await chatWithAI(prompt, platformStats);
      res.json({ insights: response });
    } catch (error) {
      console.error("Error getting insights:", error);
      res.status(500).json({ message: "حدث خطأ" });
    }
  });
}
