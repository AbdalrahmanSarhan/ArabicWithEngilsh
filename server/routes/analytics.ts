import type { Express } from "express";
import { db } from "../db";
import { pageViews, registrations, payments } from "@shared/schema";
import { desc, sql, gte, and, count, lte } from "drizzle-orm";
import { requireAdminAuth, requirePermission } from "./adminAuth";

function getPeriodDates(period: string): { startDate: Date; prevStartDate: Date; prevEndDate: Date } {
  const now = new Date();
  let startDate: Date;
  let durationMs: number;

  switch (period) {
    case "today":
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      durationMs = now.getTime() - startDate.getTime();
      break;
    case "week":
      durationMs = 7 * 24 * 60 * 60 * 1000;
      startDate = new Date(now.getTime() - durationMs);
      break;
    case "month":
      durationMs = 30 * 24 * 60 * 60 * 1000;
      startDate = new Date(now.getTime() - durationMs);
      break;
    case "quarter":
      durationMs = 90 * 24 * 60 * 60 * 1000;
      startDate = new Date(now.getTime() - durationMs);
      break;
    default:
      startDate = new Date(0);
      durationMs = now.getTime();
  }

  const prevEndDate = new Date(startDate.getTime() - 1);
  const prevStartDate = new Date(startDate.getTime() - durationMs);

  return { startDate, prevStartDate, prevEndDate };
}

function computeMetrics(views: any[]) {
  const totalViews = views.length;
  const sessionMap = new Map<string, boolean>();
  views.forEach(v => {
    if (!sessionMap.has(v.sessionId)) sessionMap.set(v.sessionId, false);
    if (v.isNewVisitor) sessionMap.set(v.sessionId, true);
  });
  const uniqueVisitors = sessionMap.size;
  const newVisitors = Array.from(sessionMap.values()).filter(v => v).length;
  const returningVisitors = uniqueVisitors - newVisitors;

  const sessionDurations = new Map<string, number>();
  views.forEach(v => {
    sessionDurations.set(v.sessionId, (sessionDurations.get(v.sessionId) || 0) + (v.duration || 0));
  });
  const durations = Array.from(sessionDurations.values()).filter(d => d > 0);
  const avgDuration = durations.length > 0
    ? Math.round(durations.reduce((s, d) => s + d, 0) / durations.length)
    : 0;

  const sessionPageCounts = new Map<string, number>();
  views.forEach(v => {
    sessionPageCounts.set(v.sessionId, (sessionPageCounts.get(v.sessionId) || 0) + 1);
  });
  const bounceSessions = Array.from(sessionPageCounts.values()).filter(c => c === 1).length;
  const bounceRate = uniqueVisitors > 0 ? Math.round((bounceSessions / uniqueVisitors) * 100) : 0;

  return { totalViews, uniqueVisitors, avgDuration, bounceRate, newVisitors, returningVisitors };
}

function parseUserAgent(ua: string) {
  let browser = "Other";
  let os = "Other";
  let deviceType = "desktop";

  if (/Mobile|Android|iPhone|iPad|iPod/i.test(ua)) {
    deviceType = /iPad|Tablet/i.test(ua) ? "tablet" : "mobile";
  }

  if (/Edg\//i.test(ua)) browser = "Edge";
  else if (/OPR\//i.test(ua) || /Opera/i.test(ua)) browser = "Opera";
  else if (/Chrome\//i.test(ua)) browser = "Chrome";
  else if (/Safari\//i.test(ua) && !/Chrome/i.test(ua)) browser = "Safari";
  else if (/Firefox\//i.test(ua)) browser = "Firefox";

  if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/Windows/i.test(ua)) os = "Windows";
  else if (/Macintosh|Mac OS/i.test(ua)) os = "macOS";
  else if (/Linux/i.test(ua)) os = "Linux";

  return { browser, os, deviceType };
}

export function registerAnalyticsRoutes(app: Express): void {
  app.post("/api/analytics/track", async (req, res) => {
    try {
      const { sessionId, path, referrer, userAgent, language, screenWidth, utmSource, utmMedium, utmCampaign, isNewVisitor } = req.body;

      if (!sessionId || !path) {
        return res.status(400).json({ message: "sessionId and path are required" });
      }

      const { browser, os, deviceType } = parseUserAgent(userAgent || "");

      await db.insert(pageViews).values({
        sessionId,
        path,
        referrer: referrer || null,
        userAgent: userAgent || null,
        deviceType,
        browser,
        os,
        language: language || null,
        screenWidth: screenWidth || null,
        utmSource: utmSource || null,
        utmMedium: utmMedium || null,
        utmCampaign: utmCampaign || null,
        duration: 0,
        isNewVisitor: isNewVisitor ?? true,
      });

      res.json({ success: true });
    } catch (error) {
      console.error("Error tracking page view:", error);
      res.status(500).json({ message: "Failed to track" });
    }
  });

  app.post("/api/analytics/duration", async (req, res) => {
    try {
      const { sessionId, path, duration } = req.body;
      if (!sessionId || !path) {
        return res.status(400).json({ message: "sessionId and path required" });
      }

      await db.execute(sql`
        UPDATE page_views 
        SET duration = ${Math.min(duration || 0, 3600)}
        WHERE session_id = ${sessionId} AND path = ${path}
        AND created_at = (
          SELECT created_at FROM page_views 
          WHERE session_id = ${sessionId} AND path = ${path}
          ORDER BY created_at DESC LIMIT 1
        )
      `);

      res.json({ success: true });
    } catch (error) {
      console.error("Error updating duration:", error);
      res.status(500).json({ message: "Failed to update duration" });
    }
  });

  app.get("/api/analytics/dashboard", requireAdminAuth as any, requirePermission("reports") as any, async (req, res) => {
    try {
      const period = (req.query.period as string) || "month";

      let startDate: Date;
      const now = new Date();
      switch (period) {
        case "today":
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          break;
        case "week":
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case "month":
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        case "quarter":
          startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
          break;
        default:
          startDate = new Date(0);
      }

      const allViews = await db.select().from(pageViews)
        .where(gte(pageViews.createdAt, startDate))
        .orderBy(desc(pageViews.createdAt));

      const totalViews = allViews.length;
      const sessionMap = new Map<string, boolean>();
      allViews.forEach(v => {
        if (!sessionMap.has(v.sessionId)) {
          sessionMap.set(v.sessionId, false);
        }
        if (v.isNewVisitor) {
          sessionMap.set(v.sessionId, true);
        }
      });
      const uniqueSessions = sessionMap.size;
      const uniqueNewSessions = Array.from(sessionMap.values()).filter(v => v).length;
      const returningVisitors = uniqueSessions - uniqueNewSessions;

      const sessionDurations = new Map<string, number>();
      allViews.forEach(v => {
        const dur = v.duration || 0;
        sessionDurations.set(v.sessionId, (sessionDurations.get(v.sessionId) || 0) + dur);
      });
      const allSessionDurs = Array.from(sessionDurations.values());
      const sessionsWithDuration = allSessionDurs.filter(d => d > 0);
      const avgDuration = sessionsWithDuration.length > 0
        ? Math.round(sessionsWithDuration.reduce((sum, d) => sum + d, 0) / sessionsWithDuration.length)
        : 0;

      const singlePageSessions = new Map<string, number>();
      allViews.forEach(v => {
        singlePageSessions.set(v.sessionId, (singlePageSessions.get(v.sessionId) || 0) + 1);
      });
      const bounceSessions = Array.from(singlePageSessions.values()).filter(c => c === 1).length;
      const bounceRate = uniqueSessions > 0 ? Math.round((bounceSessions / uniqueSessions) * 100) : 0;

      const pageMap = new Map<string, number>();
      allViews.forEach(v => {
        pageMap.set(v.path, (pageMap.get(v.path) || 0) + 1);
      });
      const topPages = Array.from(pageMap.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([path, views]) => ({ path, views }));

      const deviceMap = new Map<string, number>();
      allViews.forEach(v => {
        const dt = v.deviceType || "desktop";
        deviceMap.set(dt, (deviceMap.get(dt) || 0) + 1);
      });
      const deviceStats = Array.from(deviceMap.entries())
        .map(([device, count]) => ({ device, count }))
        .sort((a, b) => b.count - a.count);

      const browserMap = new Map<string, number>();
      allViews.forEach(v => {
        const b = v.browser || "Other";
        browserMap.set(b, (browserMap.get(b) || 0) + 1);
      });
      const browserStats = Array.from(browserMap.entries())
        .map(([browser, count]) => ({ browser, count }))
        .sort((a, b) => b.count - a.count);

      const referrerMap = new Map<string, number>();
      allViews.forEach(v => {
        let ref = v.referrer || "مباشر";
        if (ref && ref !== "مباشر") {
          try {
            const u = new URL(ref);
            ref = u.hostname;
          } catch { /* keep as is */ }
        }
        referrerMap.set(ref, (referrerMap.get(ref) || 0) + 1);
      });
      const referrerStats = Array.from(referrerMap.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([source, count]) => ({ source, count, percent: totalViews > 0 ? Math.round((count / totalViews) * 100) : 0 }));

      const dailyMap = new Map<string, { views: number; sessions: Set<string> }>();
      allViews.forEach(v => {
        const day = v.createdAt ? new Date(v.createdAt).toISOString().split('T')[0] : 'unknown';
        if (!dailyMap.has(day)) dailyMap.set(day, { views: 0, sessions: new Set() });
        const entry = dailyMap.get(day)!;
        entry.views++;
        entry.sessions.add(v.sessionId);
      });
      const dailyStats = Array.from(dailyMap.entries())
        .map(([date, data]) => ({ date, views: data.views, visitors: data.sessions.size }))
        .sort((a, b) => a.date.localeCompare(b.date));

      const hourMap = new Map<number, number>();
      allViews.forEach(v => {
        const hour = v.createdAt ? new Date(v.createdAt).getHours() : 0;
        hourMap.set(hour, (hourMap.get(hour) || 0) + 1);
      });
      const hourlyStats = Array.from({ length: 24 }, (_, i) => ({
        hour: i,
        views: hourMap.get(i) || 0,
      }));

      const osMap = new Map<string, number>();
      allViews.forEach(v => {
        const o = v.os || "Other";
        osMap.set(o, (osMap.get(o) || 0) + 1);
      });
      const osStats = Array.from(osMap.entries())
        .map(([os, count]) => ({ os, count }))
        .sort((a, b) => b.count - a.count);

      res.json({
        totalViews,
        uniqueVisitors: uniqueSessions,
        avgDuration,
        bounceRate,
        newVisitors: uniqueNewSessions,
        returningVisitors,
        topPages,
        deviceStats,
        browserStats,
        referrerStats,
        dailyStats,
        hourlyStats,
        osStats,
      });
    } catch (error) {
      console.error("Error fetching analytics dashboard:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  app.get("/api/analytics/realtime", requireAdminAuth as any, requirePermission("reports") as any, async (_req, res) => {
    try {
      const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000);
      const recentViews = await db.select().from(pageViews)
        .where(gte(pageViews.createdAt, fiveMinAgo))
        .orderBy(desc(pageViews.createdAt));

      const activeSessions = new Set(recentViews.map(v => v.sessionId)).size;
      const activePages = new Map<string, number>();
      recentViews.forEach(v => {
        activePages.set(v.path, (activePages.get(v.path) || 0) + 1);
      });
      const topActivePages = Array.from(activePages.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([path, count]) => ({ path, count }));

      res.json({
        activeVisitors: activeSessions,
        recentPageViews: recentViews.length,
        topActivePages,
      });
    } catch (error) {
      console.error("Error fetching realtime analytics:", error);
      res.status(500).json({ message: "Failed to fetch realtime data" });
    }
  });

  app.get("/api/analytics/funnel", requireAdminAuth as any, requirePermission("reports") as any, async (req, res) => {
    try {
      const period = (req.query.period as string) || "month";
      const { startDate } = getPeriodDates(period);

      const allViews = await db.select().from(pageViews)
        .where(gte(pageViews.createdAt, startDate));

      const allSessions = new Set(allViews.map(v => v.sessionId));
      const totalVisitors = allSessions.size;

      const courseViewers = new Set<string>();
      const registerViewers = new Set<string>();
      allViews.forEach(v => {
        if (/^\/(courses|course)\b/i.test(v.path)) courseViewers.add(v.sessionId);
        if (/^\/(register|signup|التسجيل)\b/i.test(v.path)) registerViewers.add(v.sessionId);
      });

      const regs = await db.select().from(registrations)
        .where(gte(registrations.createdAt, startDate));
      const uniqueRegistrants = new Set(regs.map(r => r.email)).size;

      const pays = await db.select().from(payments)
        .where(and(
          gte(payments.createdAt, startDate),
          sql`${payments.status} IN ('completed', 'paid')`
        ));
      const uniquePayers = new Set(pays.map(p => p.registrationId || p.userId || p.id)).size;

      const stages = [
        { name: "زوار الموقع", nameEn: "Visitors", count: totalVisitors },
        { name: "تصفح الكورسات", nameEn: "Course Viewers", count: courseViewers.size },
        { name: "صفحة التسجيل", nameEn: "Registration Page", count: registerViewers.size },
        { name: "تسجيل فعلي", nameEn: "Registrations", count: uniqueRegistrants },
        { name: "دفع مكتمل", nameEn: "Payments", count: uniquePayers },
      ];

      const funnel = stages.map((stage, i) => {
        const rawConversion = i === 0 ? 100 : (stages[i - 1].count > 0 ? Math.round((stage.count / stages[i - 1].count) * 100) : 0);
        const hasDirectTraffic = i > 0 && stage.count > stages[i - 1].count;
        return {
          ...stage,
          percentage: totalVisitors > 0 ? Math.round((stage.count / totalVisitors) * 100) : 0,
          conversionFromPrev: Math.min(rawConversion, 100),
          rawConversionFromPrev: rawConversion,
          hasDirectTraffic,
        };
      });

      res.json({ funnel });
    } catch (error) {
      console.error("Error fetching funnel:", error);
      res.status(500).json({ message: "Failed to fetch funnel data" });
    }
  });

  app.get("/api/analytics/flow", requireAdminAuth as any, requirePermission("reports") as any, async (req, res) => {
    try {
      const period = (req.query.period as string) || "month";
      const { startDate } = getPeriodDates(period);

      const allViews = await db.select().from(pageViews)
        .where(gte(pageViews.createdAt, startDate))
        .orderBy(pageViews.createdAt);

      const sessionPages = new Map<string, { path: string; time: Date }[]>();
      allViews.forEach(v => {
        if (!sessionPages.has(v.sessionId)) sessionPages.set(v.sessionId, []);
        sessionPages.get(v.sessionId)!.push({ path: v.path, time: v.createdAt! });
      });

      const entryMap = new Map<string, number>();
      const exitMap = new Map<string, number>();
      const transitionMap = new Map<string, number>();
      let totalPages = 0;
      let totalSessions = 0;

      sessionPages.forEach(pages => {
        if (pages.length === 0) return;
        totalSessions++;
        totalPages += pages.length;

        pages.sort((a, b) => a.time.getTime() - b.time.getTime());

        const entry = pages[0].path;
        entryMap.set(entry, (entryMap.get(entry) || 0) + 1);

        const exit = pages[pages.length - 1].path;
        exitMap.set(exit, (exitMap.get(exit) || 0) + 1);

        for (let i = 0; i < pages.length - 1; i++) {
          const key = `${pages[i].path} → ${pages[i + 1].path}`;
          transitionMap.set(key, (transitionMap.get(key) || 0) + 1);
        }
      });

      const entryPages = Array.from(entryMap.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([path, count]) => ({ path, count }));

      const exitPages = Array.from(exitMap.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([path, count]) => ({ path, count }));

      const transitions = Array.from(transitionMap.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 15)
        .map(([key, count]) => {
          const [from, to] = key.split(' → ');
          return { from, to, count };
        });

      const avgPagesPerSession = totalSessions > 0 ? Math.round((totalPages / totalSessions) * 10) / 10 : 0;

      res.json({ entryPages, exitPages, transitions, avgPagesPerSession, totalSessions });
    } catch (error) {
      console.error("Error fetching flow:", error);
      res.status(500).json({ message: "Failed to fetch flow data" });
    }
  });

  app.get("/api/analytics/compare", requireAdminAuth as any, requirePermission("reports") as any, async (req, res) => {
    try {
      const period = (req.query.period as string) || "month";
      const { startDate, prevStartDate, prevEndDate } = getPeriodDates(period);

      const currentViews = await db.select().from(pageViews)
        .where(gte(pageViews.createdAt, startDate));

      const prevViews = await db.select().from(pageViews)
        .where(and(
          gte(pageViews.createdAt, prevStartDate),
          lte(pageViews.createdAt, prevEndDate)
        ));

      const current = computeMetrics(currentViews);
      const previous = computeMetrics(prevViews);

      const calcChange = (curr: number, prev: number) => {
        if (prev === 0) return curr > 0 ? 100 : 0;
        return Math.round(((curr - prev) / prev) * 100);
      };

      const changes = {
        totalViews: calcChange(current.totalViews, previous.totalViews),
        uniqueVisitors: calcChange(current.uniqueVisitors, previous.uniqueVisitors),
        avgDuration: calcChange(current.avgDuration, previous.avgDuration),
        bounceRate: calcChange(current.bounceRate, previous.bounceRate),
        newVisitors: calcChange(current.newVisitors, previous.newVisitors),
        returningVisitors: calcChange(current.returningVisitors, previous.returningVisitors),
      };

      const buildDailyStats = (views: any[]) => {
        const dailyMap = new Map<string, { views: number; sessions: Set<string> }>();
        views.forEach(v => {
          const day = v.createdAt ? new Date(v.createdAt).toISOString().split('T')[0] : 'unknown';
          if (!dailyMap.has(day)) dailyMap.set(day, { views: 0, sessions: new Set() });
          const entry = dailyMap.get(day)!;
          entry.views++;
          entry.sessions.add(v.sessionId);
        });
        return Array.from(dailyMap.entries())
          .map(([date, data]) => ({ date, views: data.views, visitors: data.sessions.size }))
          .sort((a, b) => a.date.localeCompare(b.date));
      };

      res.json({
        current,
        previous,
        changes,
        currentDaily: buildDailyStats(currentViews),
        previousDaily: buildDailyStats(prevViews),
      });
    } catch (error) {
      console.error("Error fetching comparison:", error);
      res.status(500).json({ message: "Failed to fetch comparison data" });
    }
  });

  app.get("/api/analytics/visitors", requireAdminAuth as any, requirePermission("reports") as any, async (req, res) => {
    try {
      const period = (req.query.period as string) || "month";
      const { startDate } = getPeriodDates(period);

      const allViews = await db.select().from(pageViews)
        .where(gte(pageViews.createdAt, startDate));

      const sessionInfo = new Map<string, { isNew: boolean; pages: string[]; duration: number }>();
      allViews.forEach(v => {
        if (!sessionInfo.has(v.sessionId)) {
          sessionInfo.set(v.sessionId, { isNew: false, pages: [], duration: 0 });
        }
        const info = sessionInfo.get(v.sessionId)!;
        if (v.isNewVisitor) info.isNew = true;
        info.pages.push(v.path);
        info.duration += v.duration || 0;
      });

      const newSessions: { pages: string[]; duration: number }[] = [];
      const returningSessions: { pages: string[]; duration: number }[] = [];

      sessionInfo.forEach(info => {
        if (info.isNew) newSessions.push(info);
        else returningSessions.push(info);
      });

      const calcGroupStats = (sessions: { pages: string[]; duration: number }[]) => {
        const count = sessions.length;
        const durations = sessions.map(s => s.duration).filter(d => d > 0);
        const avgDuration = durations.length > 0
          ? Math.round(durations.reduce((s, d) => s + d, 0) / durations.length)
          : 0;
        const avgPages = count > 0
          ? Math.round((sessions.reduce((s, sess) => s + sess.pages.length, 0) / count) * 10) / 10
          : 0;
        const bounceCount = sessions.filter(s => s.pages.length === 1).length;
        const bounceRate = count > 0 ? Math.round((bounceCount / count) * 100) : 0;

        const pageMap = new Map<string, number>();
        sessions.forEach(s => {
          s.pages.forEach(p => pageMap.set(p, (pageMap.get(p) || 0) + 1));
        });
        const topPages = Array.from(pageMap.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([path, views]) => ({ path, views }));

        return { count, avgDuration, avgPages, bounceRate, topPages };
      };

      const newStats = calcGroupStats(newSessions);
      const returningStats = calcGroupStats(returningSessions);

      const total = newStats.count + returningStats.count;

      const dailyMap = new Map<string, { newCount: number; total: number }>();
      allViews.forEach(v => {
        const day = v.createdAt ? new Date(v.createdAt).toISOString().split('T')[0] : 'unknown';
        if (!dailyMap.has(day)) dailyMap.set(day, { newCount: 0, total: 0 });
      });

      const dailySessionTracker = new Map<string, Set<string>>();
      const dailyNewTracker = new Map<string, Set<string>>();
      allViews.forEach(v => {
        const day = v.createdAt ? new Date(v.createdAt).toISOString().split('T')[0] : 'unknown';
        if (!dailySessionTracker.has(day)) dailySessionTracker.set(day, new Set());
        if (!dailyNewTracker.has(day)) dailyNewTracker.set(day, new Set());
        dailySessionTracker.get(day)!.add(v.sessionId);
        if (v.isNewVisitor) dailyNewTracker.get(day)!.add(v.sessionId);
      });

      const dailyTrend = Array.from(dailySessionTracker.entries())
        .map(([date, sessions]) => {
          const newCount = dailyNewTracker.get(date)?.size || 0;
          const totalCount = sessions.size;
          return {
            date,
            newVisitors: newCount,
            returningVisitors: totalCount - newCount,
            newPercentage: totalCount > 0 ? Math.round((newCount / totalCount) * 100) : 0,
          };
        })
        .sort((a, b) => a.date.localeCompare(b.date));

      res.json({
        total,
        newVisitors: {
          ...newStats,
          percentage: total > 0 ? Math.round((newStats.count / total) * 100) : 0,
        },
        returningVisitors: {
          ...returningStats,
          percentage: total > 0 ? Math.round((returningStats.count / total) * 100) : 0,
        },
        dailyTrend,
      });
    } catch (error) {
      console.error("Error fetching visitor analysis:", error);
      res.status(500).json({ message: "Failed to fetch visitor data" });
    }
  });
}
