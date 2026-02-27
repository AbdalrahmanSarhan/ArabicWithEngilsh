import type { Express } from "express";
import { db } from "../db";
import { pageViews } from "@shared/schema";
import { desc, sql, gte, and, count } from "drizzle-orm";
import { requireAdminAuth, requirePermission } from "./adminAuth";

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
}
