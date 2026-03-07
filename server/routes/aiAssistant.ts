import type { Express } from "express";
import { db } from "../db";
import { registrations, payments, courses, conversations, messages } from "@shared/schema";
import { desc, sql, gte, count, eq, and, asc } from "drizzle-orm";
import { requireAdminAuth, requirePermission } from "./adminAuth";
import { streamChatWithAI, chatWithAI } from "../utils/aiService";
import { createManusTask, getManusTask, listManusTasks, extractManusTaskOutput, getManusStatusLabel } from "../utils/manusService";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

async function gatherPlatformStats() {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

  const stats: string[] = [];

  try {
    const [totalRegs, recentRegs, weekRegs, prevWeekRegs, prevMonthRegs] = await Promise.all([
      db.select({ count: count() }).from(registrations),
      db.select({ count: count() }).from(registrations).where(gte(registrations.createdAt, thirtyDaysAgo)),
      db.select({ count: count() }).from(registrations).where(gte(registrations.createdAt, sevenDaysAgo)),
      db.select({ count: count() }).from(registrations).where(and(gte(registrations.createdAt, fourteenDaysAgo), sql`${registrations.createdAt} < ${sevenDaysAgo}`)),
      db.select({ count: count() }).from(registrations).where(and(gte(registrations.createdAt, sixtyDaysAgo), sql`${registrations.createdAt} < ${thirtyDaysAgo}`)),
    ]);

    const total = totalRegs[0]?.count || 0;
    const month = recentRegs[0]?.count || 0;
    const week = weekRegs[0]?.count || 0;
    const prevWeek = prevWeekRegs[0]?.count || 0;
    const prevMonth = prevMonthRegs[0]?.count || 0;

    stats.push(`## التسجيلات`);
    stats.push(`- إجمالي التسجيلات: ${total}`);
    stats.push(`- تسجيلات آخر 30 يوم: ${month}`);
    stats.push(`- تسجيلات آخر 7 أيام: ${week}`);
    if (prevWeek > 0) {
      const weekGrowth = ((week - prevWeek) / prevWeek * 100).toFixed(1);
      stats.push(`- نمو أسبوعي: ${Number(weekGrowth) >= 0 ? '+' : ''}${weekGrowth}% (${week} هذا الأسبوع vs ${prevWeek} الأسبوع السابق)`);
    }
    if (prevMonth > 0) {
      const monthGrowth = ((month - prevMonth) / prevMonth * 100).toFixed(1);
      stats.push(`- نمو شهري: ${Number(monthGrowth) >= 0 ? '+' : ''}${monthGrowth}% (${month} هذا الشهر vs ${prevMonth} الشهر السابق)`);
    }
  } catch (e) {
    stats.push("(لم يتم تحميل بيانات التسجيلات)");
  }

  try {
    const [totalPayments, approvedPayments, pendingPayments, rejectedPayments] = await Promise.all([
      db.select({ count: count() }).from(payments),
      db.select({ count: count() }).from(payments).where(eq(payments.status, "approved")),
      db.select({ count: count() }).from(payments).where(eq(payments.status, "pending")),
      db.select({ count: count() }).from(payments).where(eq(payments.status, "rejected")),
    ]);

    const totalP = totalPayments[0]?.count || 0;
    const approved = approvedPayments[0]?.count || 0;
    const pending = pendingPayments[0]?.count || 0;
    const rejected = rejectedPayments[0]?.count || 0;
    const approvalRate = totalP > 0 ? ((approved / totalP) * 100).toFixed(1) : "0";

    stats.push(`\n## المدفوعات`);
    stats.push(`- إجمالي المدفوعات: ${totalP}`);
    stats.push(`- مقبولة: ${approved} (${approvalRate}%)`);
    stats.push(`- معلقة: ${pending}`);
    stats.push(`- مرفوضة: ${rejected}`);
  } catch (e) {
    stats.push("(لم يتم تحميل بيانات المدفوعات)");
  }

  try {
    const [activeCourses, totalCourses] = await Promise.all([
      db.select({ count: count() }).from(courses).where(eq(courses.isActive, true)),
      db.select({ count: count() }).from(courses),
    ]);
    stats.push(`\n## الكورسات`);
    stats.push(`- كورسات فعالة: ${activeCourses[0]?.count || 0} من أصل ${totalCourses[0]?.count || 0}`);
  } catch (e) {
    stats.push("(لم يتم تحميل بيانات الكورسات)");
  }

  try {
    const [currentViews, prevViews] = await Promise.all([
      db.execute(sql`
        SELECT COUNT(*) as total,
        COUNT(DISTINCT session_id) as unique_visitors
        FROM page_views
        WHERE created_at >= ${thirtyDaysAgo}
      `),
      db.execute(sql`
        SELECT COUNT(*) as total,
        COUNT(DISTINCT session_id) as unique_visitors
        FROM page_views
        WHERE created_at >= ${sixtyDaysAgo} AND created_at < ${thirtyDaysAgo}
      `),
    ]);

    const pv = currentViews.rows?.[0] as any;
    const ppv = prevViews.rows?.[0] as any;
    if (pv) {
      stats.push(`\n## الزيارات (آخر 30 يوم)`);
      stats.push(`- إجمالي الزيارات: ${pv.total || 0}`);
      stats.push(`- زوار فريدين: ${pv.unique_visitors || 0}`);
      if (ppv && Number(ppv.total) > 0) {
        const viewsGrowth = ((Number(pv.total) - Number(ppv.total)) / Number(ppv.total) * 100).toFixed(1);
        stats.push(`- نمو الزيارات: ${Number(viewsGrowth) >= 0 ? '+' : ''}${viewsGrowth}% مقارنة بالشهر السابق`);
      }
      const totalRegs = await db.select({ count: count() }).from(registrations).where(gte(registrations.createdAt, thirtyDaysAgo));
      const visitors = Number(pv.unique_visitors) || 0;
      const regs = totalRegs[0]?.count || 0;
      if (visitors > 0) {
        const convRate = ((regs / visitors) * 100).toFixed(2);
        stats.push(`- معدل التحويل (زائر → مسجل): ${convRate}%`);
      }
    }
  } catch (e) {
    stats.push("(لم يتم تحميل بيانات الزيارات)");
  }

  try {
    const crmResult = await db.execute(sql`
      SELECT stage, COUNT(*) as count FROM crm_contacts GROUP BY stage ORDER BY count DESC
    `);
    if (crmResult.rows && crmResult.rows.length > 0) {
      stats.push(`\n## توزيع CRM`);
      let totalCRM = 0;
      crmResult.rows.forEach((r: any) => { totalCRM += Number(r.count); });
      crmResult.rows.forEach((r: any) => {
        const pct = totalCRM > 0 ? ((Number(r.count) / totalCRM) * 100).toFixed(1) : "0";
        stats.push(`- ${r.stage}: ${r.count} (${pct}%)`);
      });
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
      stats.push("\n## آخر 5 تسجيلات");
      recentRegistrations.forEach(r => {
        stats.push(`- ${r.name} | ${r.courseName} | ${r.plan} | ${r.createdAt ? new Date(r.createdAt).toLocaleDateString('ar') : ''}`);
      });
    }
  } catch (e) {}

  try {
    const topCoursesResult = await db.execute(sql`
      SELECT course_name, COUNT(*) as count FROM registrations
      GROUP BY course_name ORDER BY count DESC LIMIT 5
    `);
    if (topCoursesResult.rows?.length) {
      stats.push("\n## أكثر الكورسات طلباً");
      topCoursesResult.rows.forEach((r: any, i: number) => {
        stats.push(`${i + 1}. ${r.course_name}: ${r.count} تسجيل`);
      });
    }
  } catch (e) {}

  try {
    const topPagesResult = await db.execute(sql`
      SELECT path, COUNT(*) as views FROM page_views
      WHERE created_at >= ${sevenDaysAgo}
      GROUP BY path ORDER BY views DESC LIMIT 5
    `);
    if (topPagesResult.rows?.length) {
      stats.push("\n## أكثر الصفحات زيارة (آخر 7 أيام)");
      topPagesResult.rows.forEach((r: any) => {
        stats.push(`- ${r.path}: ${r.views} زيارة`);
      });
    }
  } catch (e) {}

  stats.push(`\n## التاريخ الحالي: ${now.toLocaleDateString('ar', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`);

  return stats.join("\n");
}

async function gatherContextForPage(page: string) {
  const context: string[] = [];

  if (page.includes("registrations") || page.includes("تسجيلات") || page === "registrations") {
    try {
      const [byPlan, byCourse, byDay] = await Promise.all([
        db.execute(sql`
          SELECT plan, COUNT(*) as count FROM registrations GROUP BY plan ORDER BY count DESC
        `),
        db.execute(sql`
          SELECT course_name, COUNT(*) as count FROM registrations GROUP BY course_name ORDER BY count DESC LIMIT 5
        `),
        db.execute(sql`
          SELECT DATE(created_at) as day, COUNT(*) as count FROM registrations
          WHERE created_at >= NOW() - INTERVAL '14 days'
          GROUP BY DATE(created_at) ORDER BY day DESC
        `),
      ]);
      if (byPlan.rows?.length) {
        context.push("توزيع التسجيلات حسب الباقة:");
        byPlan.rows.forEach((r: any) => context.push(`  ${r.plan}: ${r.count}`));
      }
      if (byCourse.rows?.length) {
        context.push("\nأكثر الكورسات تسجيلاً:");
        byCourse.rows.forEach((r: any) => context.push(`  ${r.course_name}: ${r.count}`));
      }
      if (byDay.rows?.length) {
        context.push("\nتسجيلات يومية (آخر 14 يوم):");
        byDay.rows.forEach((r: any) => context.push(`  ${r.day}: ${r.count}`));
      }
    } catch (e) {}
  }

  if (page.includes("payments") || page.includes("مدفوعات") || page === "payments") {
    try {
      const [byStatus, byMethod] = await Promise.all([
        db.execute(sql`
          SELECT status, COUNT(*) as count FROM payments GROUP BY status ORDER BY count DESC
        `),
        db.execute(sql`
          SELECT payment_method, COUNT(*) as count FROM payments GROUP BY payment_method ORDER BY count DESC
        `),
      ]);
      if (byStatus.rows?.length) {
        context.push("توزيع المدفوعات حسب الحالة:");
        byStatus.rows.forEach((r: any) => context.push(`  ${r.status}: ${r.count}`));
      }
      if (byMethod.rows?.length) {
        context.push("\nتوزيع المدفوعات حسب طريقة الدفع:");
        byMethod.rows.forEach((r: any) => context.push(`  ${r.payment_method || 'غير محدد'}: ${r.count}`));
      }
    } catch (e) {}
  }

  if (page.includes("analytics") || page.includes("تحليلات") || page === "general") {
    try {
      const [topPages, dailyViews] = await Promise.all([
        db.execute(sql`
          SELECT path, COUNT(*) as views FROM page_views
          WHERE created_at >= NOW() - INTERVAL '30 days'
          GROUP BY path ORDER BY views DESC LIMIT 10
        `),
        db.execute(sql`
          SELECT DATE(created_at) as day, COUNT(*) as views, COUNT(DISTINCT session_id) as visitors
          FROM page_views
          WHERE created_at >= NOW() - INTERVAL '7 days'
          GROUP BY DATE(created_at) ORDER BY day DESC
        `),
      ]);
      if (topPages.rows?.length) {
        context.push("أكثر 10 صفحات زيارة (آخر 30 يوم):");
        topPages.rows.forEach((r: any) => context.push(`  ${r.path}: ${r.views} زيارة`));
      }
      if (dailyViews.rows?.length) {
        context.push("\nالزيارات اليومية (آخر 7 أيام):");
        dailyViews.rows.forEach((r: any) => context.push(`  ${r.day}: ${r.views} زيارة (${r.visitors} زائر فريد)`));
      }
    } catch (e) {}
  }

  if (page.includes("crm") || page.includes("عملاء") || page === "crm") {
    try {
      const [recentContacts, stageDistribution] = await Promise.all([
        db.execute(sql`
          SELECT name, email, stage, source, created_at FROM crm_contacts
          ORDER BY created_at DESC LIMIT 5
        `),
        db.execute(sql`
          SELECT stage, COUNT(*) as count,
          COUNT(CASE WHEN created_at >= NOW() - INTERVAL '7 days' THEN 1 END) as new_this_week
          FROM crm_contacts GROUP BY stage ORDER BY count DESC
        `),
      ]);
      if (recentContacts.rows?.length) {
        context.push("آخر 5 جهات اتصال:");
        recentContacts.rows.forEach((r: any) =>
          context.push(`  ${r.name} | ${r.email} | ${r.stage} | ${r.source}`)
        );
      }
      if (stageDistribution.rows?.length) {
        context.push("\nتوزيع المراحل مع الجدد هذا الأسبوع:");
        stageDistribution.rows.forEach((r: any) =>
          context.push(`  ${r.stage}: ${r.count} (جدد هذا الأسبوع: ${r.new_this_week})`)
        );
      }
    } catch (e) {}
  }

  if (page.includes("marketing") || page.includes("تسويق") || page === "marketing" || page === "email" || page === "social" || page === "competitors") {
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

async function runInferenceSearch(query: string): Promise<string> {
  try {
    const infshPath = "/home/runner/workspace/.local/bin/infsh";
    const input = JSON.stringify({ query: query.slice(0, 500) });
    const { stdout } = await execAsync(
      `${infshPath} app run tavily/search-assistant --input '${input.replace(/'/g, "'\\''")}'`,
      { timeout: 30000 }
    );
    return stdout.trim();
  } catch (e: any) {
    console.error("Web search error:", e.message);
    return "";
  }
}

async function runInferenceImageGen(prompt: string): Promise<string> {
  try {
    const infshPath = "/home/runner/workspace/.local/bin/infsh";
    const input = JSON.stringify({ prompt: prompt.slice(0, 500) });
    const { stdout } = await execAsync(
      `${infshPath} app run falai/flux-dev-lora --input '${input.replace(/'/g, "'\\''")}'`,
      { timeout: 60000 }
    );
    return stdout.trim();
  } catch (e: any) {
    console.error("Image generation error:", e.message);
    return "";
  }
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
      const allowedRoles = new Set(["user", "assistant"]);
      const safeHistory = (Array.isArray(history) ? history : [])
        .slice(-10)
        .filter((m: any) => m && typeof m.role === "string" && allowedRoles.has(m.role) && typeof m.content === "string")
        .map((m: any) => ({ role: m.role as "user" | "assistant", content: (m.content as string).slice(0, 2000) }));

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
        case "email":
          prompt = `اكتب إيميل تسويقي احترافي للمنصة. اتبع هذا الهيكل:
1. **عنوان الإيميل** (Subject Line): عنوان جذاب يشجع على الفتح
2. **المحتوى**: نص الإيميل كامل بتنسيق HTML مبسط
3. **دعوة لاتخاذ إجراء** (CTA): زر أو رابط واضح
4. **ملاحظات**: نصائح لتحسين معدل الفتح والنقر

اجعل الإيميل مناسباً لجمهور عربي يتعلم الإنجليزية.`;
          break;
        case "social":
          prompt = `اكتب 5 منشورات سوشيال ميديا متنوعة لمنصة "عربي مع إنجليزي". لكل منشور:
1. **المنصة**: (Instagram/TikTok/Facebook/Twitter)
2. **النوع**: (تعليمي/ترويجي/تفاعلي/تحفيزي)
3. **النص**: المحتوى كامل جاهز للنشر
4. **الهاشتاقات**: 5-8 هاشتاقات مناسبة
5. **أفضل وقت للنشر**: التوقيت المقترح

نوع بين المنصات والأنواع. استخدم أسلوب جذاب ومناسب للشباب العربي.`;
          break;
        case "weekly-report":
          prompt = `أعد تقريراً أسبوعياً شاملاً لأداء المنصة. استخدم هذا الهيكل:

## الملخص التنفيذي
(3-4 أسطر تلخص الأداء العام)

## المؤشرات الرئيسية (KPIs)
(جدول بالمؤشرات ومقارنتها مع الفترة السابقة)

## التسجيلات والمبيعات
(تحليل مفصل مع الاتجاهات)

## الزيارات والتسويق
(تحليل مصادر الزيارات والتحويل)

## إدارة العملاء
(حالة CRM والمتابعات المطلوبة)

## أولويات الأسبوع القادم
(3-5 إجراءات محددة مرتبة حسب الأولوية)

## تنبيهات وملاحظات
(أي نقاط تحتاج اهتمام فوري)`;
          break;
        case "competitors":
          prompt = `قدم تحليلاً للمنافسين في مجال تعليم الإنجليزية للعرب. اشمل:

1. **أبرز المنافسين** في المنطقة العربية (منصات تعليم الإنجليزية)
2. **نقاط قوتنا التنافسية** مقارنة بهم
3. **فجوات يمكن استغلالها** في السوق
4. **استراتيجيات تمييز** مقترحة
5. **أفكار مستوحاة** من أفضل الممارسات العالمية

ركز على السوق الأردني والخليجي.`;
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

  app.post("/api/admin/ai/web-search", requireAdminAuth as any, async (req: any, res) => {
    try {
      const { query } = req.body;
      if (!query || typeof query !== "string") {
        return res.status(400).json({ message: "استعلام البحث مطلوب" });
      }

      const searchResult = await runInferenceSearch(query.slice(0, 500));

      if (!searchResult) {
        return res.status(503).json({
          message: "خدمة البحث غير متاحة حالياً. تأكد من تسجيل الدخول في inference.sh"
        });
      }

      const platformStats = await gatherPlatformStats();
      const contextWithSearch = `${platformStats}\n\n--- نتائج البحث في الويب ---\n${searchResult}`;

      const prompt = `بناءً على نتائج البحث التالية عن "${query}"، قدم ملخصاً مفيداً ومنظماً مع ربطه بسياق منصة "عربي مع إنجليزي" وكيف يمكن الاستفادة منه.`;

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      let clientDisconnected = false;
      req.on("close", () => { clientDisconnected = true; });

      const stream = await streamChatWithAI(prompt, contextWithSearch);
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
      console.error("Error in web search:", error);
      if (res.headersSent) {
        res.write(`data: ${JSON.stringify({ error: "حدث خطأ أثناء البحث" })}\n\n`);
        res.end();
      } else {
        res.status(500).json({ message: "حدث خطأ أثناء البحث" });
      }
    }
  });

  app.post("/api/admin/ai/manus/task", requireAdminAuth as any, async (req: any, res) => {
    try {
      const { prompt, taskType = "agent", profile = "manus-1.6" } = req.body;

      if (!prompt || typeof prompt !== "string") {
        return res.status(400).json({ message: "وصف المهمة مطلوب" });
      }

      if (!process.env.MANUS_API_KEY) {
        return res.status(503).json({ message: "خدمة Manus غير مفعلة. يرجى إضافة مفتاح MANUS_API_KEY." });
      }

      const platformStats = await gatherPlatformStats();
      const anonymizedStats = platformStats
        .replace(/[\w.-]+@[\w.-]+\.\w+/g, '[email]')
        .replace(/\b\d{10,}\b/g, '[phone]');

      const enrichedPrompt = `You are helping manage an Arabic educational platform called "عربي مع إنجليزي" (Arabic with English) that teaches English to Arabic speakers.

Platform summary (aggregated, no personal data):
${anonymizedStats}

Task requested by the admin:
${prompt.slice(0, 3000)}

Important: Respond in Arabic. Be thorough and detailed.`;

      const allowedProfiles = ["manus-1.6", "manus-1.6-lite", "manus-1.6-max"];
      const safeProfile = allowedProfiles.includes(profile) ? profile : "manus-1.6";
      const allowedModes = ["chat", "adaptive", "agent"];
      const safeMode = allowedModes.includes(taskType) ? taskType : "agent";

      const task = await createManusTask(enrichedPrompt, {
        agentProfile: safeProfile as any,
        taskMode: safeMode as any,
        locale: "ar",
      });

      res.json({
        taskId: task.task_id,
        title: task.task_title,
        taskUrl: task.task_url,
        shareUrl: task.share_url,
      });
    } catch (error: any) {
      console.error("Error creating Manus task:", error);
      const safeMsg = error.message?.includes("Manus API error")
        ? "حدث خطأ في الاتصال بخدمة Manus. تأكد من صحة مفتاح API."
        : (error.message || "حدث خطأ أثناء إنشاء المهمة");
      res.status(500).json({ message: safeMsg });
    }
  });

  app.get("/api/admin/ai/manus/task/:taskId", requireAdminAuth as any, async (req: any, res) => {
    try {
      const { taskId } = req.params;

      if (!taskId || typeof taskId !== "string") {
        return res.status(400).json({ message: "معرف المهمة مطلوب" });
      }

      if (!process.env.MANUS_API_KEY) {
        return res.status(503).json({ message: "خدمة Manus غير مفعلة" });
      }

      const task = await getManusTask(taskId);
      const output = extractManusTaskOutput(task);

      res.json({
        id: task.id,
        status: task.status,
        statusLabel: getManusStatusLabel(task.status),
        title: task.metadata?.task_title || "",
        taskUrl: task.metadata?.task_url || "",
        output,
        creditUsage: task.credit_usage,
        createdAt: task.created_at,
        updatedAt: task.updated_at,
      });
    } catch (error: any) {
      console.error("Error getting Manus task:", error);
      res.status(500).json({ message: error.message || "حدث خطأ" });
    }
  });

  app.get("/api/admin/ai/manus/tasks", requireAdminAuth as any, async (_req: any, res) => {
    try {
      if (!process.env.MANUS_API_KEY) {
        return res.status(503).json({ message: "خدمة Manus غير مفعلة" });
      }

      const result = await listManusTasks({ limit: 20 });

      const tasks = result.data.map(t => ({
        id: t.id,
        status: t.status,
        statusLabel: getManusStatusLabel(t.status),
        title: t.metadata?.task_title || "",
        taskUrl: t.metadata?.task_url || "",
        creditUsage: t.credit_usage,
        createdAt: t.created_at,
        updatedAt: t.updated_at,
      }));

      res.json({ tasks, hasMore: result.has_more });
    } catch (error: any) {
      console.error("Error listing Manus tasks:", error);
      res.status(500).json({ message: error.message || "حدث خطأ" });
    }
  });

  app.post("/api/admin/ai/generate-image", requireAdminAuth as any, async (req: any, res) => {
    try {
      const { prompt: imagePrompt } = req.body;
      if (!imagePrompt || typeof imagePrompt !== "string") {
        return res.status(400).json({ message: "وصف الصورة مطلوب" });
      }

      const enhancedPrompt = `Professional educational platform promotional image: ${imagePrompt.slice(0, 400)}. Modern, clean design with blue and purple accent colors. High quality, suitable for social media and web.`;

      const result = await runInferenceImageGen(enhancedPrompt);

      if (!result) {
        return res.status(503).json({
          message: "خدمة توليد الصور غير متاحة حالياً. تأكد من تسجيل الدخول في inference.sh"
        });
      }

      let imageUrl = "";
      try {
        const parsed = JSON.parse(result);
        imageUrl = parsed.url || parsed.image_url || parsed.output?.url || "";
        if (!imageUrl && parsed.images && parsed.images.length > 0) {
          imageUrl = parsed.images[0].url || parsed.images[0];
        }
      } catch {
        const urlMatch = result.match(/https?:\/\/[^\s"]+\.(png|jpg|jpeg|webp)/i);
        if (urlMatch) imageUrl = urlMatch[0];
      }

      res.json({ imageUrl, rawOutput: result });
    } catch (error) {
      console.error("Error generating image:", error);
      res.status(500).json({ message: "حدث خطأ أثناء توليد الصورة" });
    }
  });
}
