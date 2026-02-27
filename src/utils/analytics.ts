const SESSION_KEY = "aw_session_id";
const VISITOR_KEY = "aw_is_returning";
const SESSION_NEW_KEY = "aw_session_is_new";

function getSessionId(): string {
  let sid = sessionStorage.getItem(SESSION_KEY);
  if (!sid) {
    sid = `${Date.now()}-${Math.random().toString(36).substring(2, 10)}`;
    sessionStorage.setItem(SESSION_KEY, sid);

    const isReturning = localStorage.getItem(VISITOR_KEY);
    if (!isReturning) {
      localStorage.setItem(VISITOR_KEY, "1");
      sessionStorage.setItem(SESSION_NEW_KEY, "1");
    }
  }
  return sid;
}

function isNewVisitorSession(): boolean {
  return sessionStorage.getItem(SESSION_NEW_KEY) === "1";
}

function getUtmParams(): { utmSource?: string; utmMedium?: string; utmCampaign?: string } {
  const params = new URLSearchParams(window.location.search);
  return {
    utmSource: params.get("utm_source") || undefined,
    utmMedium: params.get("utm_medium") || undefined,
    utmCampaign: params.get("utm_campaign") || undefined,
  };
}

let pageEntryTime = 0;
let currentPath = "";

export function trackPageView(path: string) {
  if (path.startsWith("/admin")) return;

  if (currentPath && pageEntryTime > 0) {
    const duration = Math.round((Date.now() - pageEntryTime) / 1000);
    if (duration > 0 && duration < 3600) {
      navigator.sendBeacon(
        "/api/analytics/duration",
        new Blob(
          [JSON.stringify({ sessionId: getSessionId(), path: currentPath, duration })],
          { type: "application/json" }
        )
      );
    }
  }

  currentPath = path;
  pageEntryTime = Date.now();

  const utm = getUtmParams();
  const payload = {
    sessionId: getSessionId(),
    path,
    referrer: document.referrer || null,
    userAgent: navigator.userAgent,
    language: navigator.language,
    screenWidth: window.screen.width,
    isNewVisitor: isNewVisitorSession(),
    ...utm,
  };

  fetch("/api/analytics/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => {});
}

if (typeof window !== "undefined") {
  const sendDuration = () => {
    if (currentPath && pageEntryTime > 0) {
      const duration = Math.round((Date.now() - pageEntryTime) / 1000);
      if (duration > 0 && duration < 3600) {
        navigator.sendBeacon(
          "/api/analytics/duration",
          new Blob(
            [JSON.stringify({ sessionId: getSessionId(), path: currentPath, duration })],
            { type: "application/json" }
          )
        );
      }
    }
  };
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") sendDuration();
  });
  window.addEventListener("beforeunload", sendDuration);
}
