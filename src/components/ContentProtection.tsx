import React, { useEffect, useState, useCallback, useRef } from "react";

interface ProtectionSettings {
  disableRightClick: boolean;
  disableCopy: boolean;
  disableTextSelection: boolean;
  disableKeyboardShortcuts: boolean;
  disableImageDrag: boolean;
  disablePrint: boolean;
  disableScreenshot: boolean;
  showWatermark: boolean;
  watermarkText: string;
  showNotice: boolean;
  noticeText: string;
  blockAIBots: boolean;
  blockScrapers: boolean;
  enableCSP: boolean;
  blockIframeEmbed: boolean;
  blockCrossOriginAccess: boolean;
  blockHeadlessBrowsers: boolean;
  enableDOMIntegrity: boolean;
}

const defaultSettings: ProtectionSettings = {
  disableRightClick: true,
  disableCopy: true,
  disableTextSelection: true,
  disableKeyboardShortcuts: true,
  disableImageDrag: true,
  disablePrint: true,
  disableScreenshot: true,
  showWatermark: true,
  watermarkText: "© عربي مع إنجليزي — جميع الحقوق محفوظة",
  showNotice: true,
  noticeText: "هذا المحتوى محمي بحقوق الملكية الفكرية",
  blockAIBots: true,
  blockScrapers: true,
  enableCSP: true,
  blockIframeEmbed: true,
  blockCrossOriginAccess: true,
  blockHeadlessBrowsers: true,
  enableDOMIntegrity: true,
};

interface ContentProtectionProps {
  children: React.ReactNode;
}

function detectAutomatedEnvironment(): boolean {
  try {
    const w = window as any;
    const n = navigator as any;
    if (w.__playwright || w.__puppeteer || w.__selenium || w.__nightwatch) return true;
    if (w._phantom || w.callPhantom || w.__phantomas) return true;
    if (n.webdriver === true) return true;
    if (w.domAutomation || w.domAutomationController) return true;
    if (document.documentElement.getAttribute("webdriver") !== null) return true;
    if (n.userAgent && n.userAgent.includes("HeadlessChrome")) return true;
    if (n.userAgent && n.userAgent.includes("PhantomJS")) return true;
    return false;
  } catch {
    return false;
  }
}

const ContentProtection: React.FC<ContentProtectionProps> = ({ children }) => {
  const [settings, setSettings] = useState<ProtectionSettings>(defaultSettings);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [showNotice, setShowNotice] = useState(false);
  const [isAutomated, setIsAutomated] = useState(false);
  const noticeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const settingsRef = useRef<ProtectionSettings>(defaultSettings);

  useEffect(() => {
    fetch("/api/content-protection")
      .then((res) => res.json())
      .then((data: ProtectionSettings) => {
        const merged = { ...defaultSettings, ...data };
        setSettings(merged);
        settingsRef.current = merged;
      })
      .catch(() => {})
      .finally(() => setSettingsLoaded(true));
  }, []);

  useEffect(() => {
    if (!settingsLoaded) return;
    if (!settingsRef.current.blockHeadlessBrowsers) {
      setIsAutomated(false);
      return;
    }
    if (detectAutomatedEnvironment()) {
      setIsAutomated(true);
    }
    const checkInterval = setInterval(() => {
      if (settingsRef.current.blockHeadlessBrowsers && detectAutomatedEnvironment()) {
        setIsAutomated(true);
      }
    }, 5000);
    return () => clearInterval(checkInterval);
  }, [settingsLoaded, settings.blockHeadlessBrowsers]);

  useEffect(() => {
    if (!settingsRef.current.enableDOMIntegrity) return;
    const key = "__awe_v";
    const w = window as any;
    w[key] = Date.now().toString(36) + Math.random().toString(36).slice(2);
    document.documentElement.setAttribute("data-v", w[key]);
    const domInterval = setInterval(() => {
      if (!settingsRef.current.enableDOMIntegrity) return;
      if (document.documentElement.getAttribute("data-v") !== w[key]) {
        document.body.innerHTML = "";
        document.documentElement.style.display = "none";
      }
    }, 2000);
    return () => clearInterval(domInterval);
  }, [settings.enableDOMIntegrity]);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  const triggerNotice = useCallback(() => {
    if (!settingsRef.current.showNotice) return;
    setShowNotice(true);
    if (noticeTimeoutRef.current) clearTimeout(noticeTimeoutRef.current);
    noticeTimeoutRef.current = setTimeout(() => setShowNotice(false), 2500);
  }, []);

  useEffect(() => {
    const resolveElement = (target: EventTarget | null): HTMLElement | null => {
      if (!target) return null;
      if (target instanceof HTMLElement) return target;
      if (target instanceof Node && target.parentElement) return target.parentElement;
      return null;
    };

    const isExcluded = (el: HTMLElement | null): boolean => {
      if (!el) return false;
      return !!(el.closest("[data-no-protect]") || el.closest("input") || el.closest("textarea") || el.closest("[contenteditable]"));
    };

    const handleContextMenu = (e: MouseEvent) => {
      if (!settingsRef.current.disableRightClick) return;
      const el = resolveElement(e.target);
      if (isExcluded(el)) return;
      e.preventDefault();
      triggerNotice();
    };

    const handleCopy = (e: ClipboardEvent) => {
      if (!settingsRef.current.disableCopy) return;
      const el = resolveElement(e.target);
      if (isExcluded(el)) return;
      e.preventDefault();
      triggerNotice();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const el = resolveElement(e.target);
      if (isExcluded(el)) return;

      const isScreenshotKey = e.key === "PrintScreen" || 
        (e.metaKey && e.shiftKey && (e.key === "3" || e.key === "4" || e.key === "5")) ||
        (e.key === "Snapshot");

      if (isScreenshotKey && settingsRef.current.disableScreenshot) {
        e.preventDefault();
        const overlay = document.getElementById("screenshot-blur-overlay");
        if (overlay) {
          overlay.style.display = "block";
          setTimeout(() => { overlay.style.display = "none"; }, 2000);
        }
        triggerNotice();
        return;
      }

      if (!settingsRef.current.disableKeyboardShortcuts) return;

      if (
        (e.ctrlKey && e.key === "s") ||
        (e.ctrlKey && e.key === "u") ||
        (e.ctrlKey && e.key === "p") ||
        (e.ctrlKey && e.shiftKey && e.key === "I") ||
        (e.ctrlKey && e.shiftKey && e.key === "J") ||
        (e.ctrlKey && e.shiftKey && e.key === "C") ||
        e.key === "F12" ||
        (e.ctrlKey && e.key === "a")
      ) {
        e.preventDefault();
        triggerNotice();
      }
    };

    const handleDragStart = (e: DragEvent) => {
      if (!settingsRef.current.disableImageDrag) return;
      const el = resolveElement(e.target);
      if (!el || el.closest("[data-no-protect]")) return;
      if (el.tagName === "IMG" || el.tagName === "CANVAS" || el.tagName === "SVG") {
        e.preventDefault();
      }
    };

    const handleSelectStart = (e: Event) => {
      if (!settingsRef.current.disableTextSelection) return;
      const el = resolveElement(e.target);
      if (isExcluded(el)) return;
      e.preventDefault();
    };

    const handleVisibilityChange = () => {
      if (!settingsRef.current.disableScreenshot) return;
      const overlay = document.getElementById("screenshot-blur-overlay");
      if (!overlay) return;
      if (document.hidden) {
        overlay.style.display = "block";
      } else {
        setTimeout(() => {
          overlay.style.display = "none";
        }, 300);
      }
    };

    const handleWindowBlur = () => {
      if (!settingsRef.current.disableScreenshot) return;
      const overlay = document.getElementById("screenshot-blur-overlay");
      if (overlay) overlay.style.display = "block";
    };

    const handleWindowFocus = () => {
      if (!settingsRef.current.disableScreenshot) return;
      const overlay = document.getElementById("screenshot-blur-overlay");
      if (overlay) {
        setTimeout(() => {
          overlay.style.display = "none";
        }, 300);
      }
    };

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("copy", handleCopy);
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("dragstart", handleDragStart);
    document.addEventListener("selectstart", handleSelectStart);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);
    window.addEventListener("focus", handleWindowFocus);

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("copy", handleCopy);
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("dragstart", handleDragStart);
      document.removeEventListener("selectstart", handleSelectStart);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
      window.removeEventListener("focus", handleWindowFocus);
      if (noticeTimeoutRef.current) clearTimeout(noticeTimeoutRef.current);
    };
  }, [triggerNotice]);

  const anyProtectionActive = settings.disableRightClick || settings.disableCopy || 
    settings.disableTextSelection || settings.disableKeyboardShortcuts || 
    settings.disableImageDrag || settings.disableScreenshot || settings.showWatermark || settings.showNotice;

  if (!anyProtectionActive && !isAutomated) return <>{children}</>;

  return (
    <>
      {isAutomated ? (
        <div
          className="fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-white dark:bg-dark-900"
          dir="rtl"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary-500 mb-6"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>
          <h1 className="text-2xl font-bold text-sketch-ink dark:text-white font-cairo mb-3">
            محتوى محمي
          </h1>
          <p className="text-sketch-pencil dark:text-gray-400 text-center max-w-md px-4">
            هذا المحتوى محمي بحقوق الملكية الفكرية ولا يمكن الوصول إليه عبر أدوات آلية.
            يرجى زيارة الموقع مباشرة من متصفحك.
          </p>
        </div>
      ) : children}

      {settings.disableScreenshot && (
        <div
          id="screenshot-blur-overlay"
          className="fixed inset-0 z-[99999] pointer-events-none select-none"
          style={{
            display: "none",
            backdropFilter: "blur(30px)",
            WebkitBackdropFilter: "blur(30px)",
            backgroundColor: "rgba(255,255,255,0.85)",
          }}
          aria-hidden="true"
        >
          <div className="w-full h-full flex flex-col items-center justify-center gap-4">
            <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary-500 opacity-60"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>
            <p className="text-lg font-bold text-sketch-ink/70 font-cairo" dir="rtl">
              المحتوى محمي — لا يمكن التقاط صورة للشاشة
            </p>
          </div>
        </div>
      )}

      {settings.showWatermark && (
        <div
          className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden select-none"
          aria-hidden="true"
          style={{ opacity: 0.012 }}
        >
          <div className="w-full h-full flex flex-wrap items-center justify-center gap-32 -rotate-45">
            {Array.from({ length: 20 }).map((_, i) => (
              <span
                key={i}
                className="text-sketch-ink dark:text-white text-sm font-bold whitespace-nowrap"
              >
                {settings.watermarkText}
              </span>
            ))}
          </div>
        </div>
      )}

      {showNotice && settings.showNotice && (
        <div
          className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[10000] sketch-card bg-white/95 dark:bg-dark-800/95 backdrop-blur-md shadow-xl px-6 py-3.5 flex items-center gap-3 max-w-sm animate-[slideUp_0.4s_ease-out]"
          dir="rtl"
        >
          <div className="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center flex-shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary-500"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>
          </div>
          <p className="text-sm font-bold text-sketch-ink dark:text-white leading-relaxed">
            {settings.noticeText}
          </p>
        </div>
      )}
    </>
  );
};

export default ContentProtection;
