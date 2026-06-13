const UTM_STORAGE_KEY = "utm_params";

export function captureUtmParams(): void {
  const params = new URLSearchParams(window.location.search);
  const utmSource = params.get("utm_source");
  const utmMedium = params.get("utm_medium");
  const utmCampaign = params.get("utm_campaign");

  if (utmSource || utmMedium || utmCampaign) {
    const utmData = {
      source: utmSource || "",
      medium: utmMedium || "",
      campaign: utmCampaign || "",
      capturedAt: new Date().toISOString(),
    };
    sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(utmData));
  }
}

export interface UtmParams {
  source: string;
  medium: string;
  campaign: string;
}

/**
 * Returns the UTM attribution captured for this session (set by
 * captureUtmParams on first load). Falls back to a referrer-sniffed source so
 * organic social visits are still loosely attributed. Empty strings when
 * nothing is known.
 */
export function getUtmParams(): UtmParams {
  try {
    const stored = sessionStorage.getItem(UTM_STORAGE_KEY);
    if (stored) {
      const data = JSON.parse(stored);
      return {
        source: data.source || "",
        medium: data.medium || "",
        campaign: data.campaign || "",
      };
    }
  } catch {}

  return {
    source: getUtmSource() || "",
    medium: "",
    campaign: "",
  };
}

export function getUtmSource(): string | null {
  try {
    const stored = sessionStorage.getItem(UTM_STORAGE_KEY);
    if (stored) {
      const data = JSON.parse(stored);
      return data.source || null;
    }
  } catch {}

  const referrer = document.referrer;
  if (referrer.includes("instagram.com")) return "instagram";
  if (referrer.includes("facebook.com") || referrer.includes("fb.com")) return "facebook";
  if (referrer.includes("twitter.com") || referrer.includes("x.com")) return "twitter";
  if (referrer.includes("google.com") || referrer.includes("google.co")) return "google";
  if (referrer.includes("youtube.com")) return "youtube";
  if (referrer.includes("tiktok.com")) return "tiktok";
  if (referrer.includes("wa.me") || referrer.includes("whatsapp.com")) return "whatsapp";

  return null;
}
