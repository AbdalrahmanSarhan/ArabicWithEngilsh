import { useState, useCallback, useRef, useEffect } from "react";

let cachedVoice: SpeechSynthesisVoice | null = null;
let voiceSearchDone = false;

const findBestEnglishVoice = (): SpeechSynthesisVoice | null => {
  if (cachedVoice) return cachedVoice;
  if (!window.speechSynthesis) return null;

  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;

  const preferredNames = [
    "Google US English",
    "Google UK English Female",
    "Google UK English Male",
    "Microsoft Zira",
    "Microsoft David",
    "Samantha",
    "Karen",
    "Daniel",
    "Moira",
    "Tessa",
    "Alex",
  ];

  for (const name of preferredNames) {
    const found = voices.find(
      (v) => v.name === name || v.name.includes(name)
    );
    if (found) {
      cachedVoice = found;
      return found;
    }
  }

  const enVoice = voices.find(
    (v) =>
      v.lang.startsWith("en") &&
      (v.name.toLowerCase().includes("female") ||
        v.name.toLowerCase().includes("woman") ||
        v.localService === false)
  );
  if (enVoice) {
    cachedVoice = enVoice;
    return enVoice;
  }

  const anyEn = voices.find((v) => v.lang.startsWith("en"));
  if (anyEn) {
    cachedVoice = anyEn;
    return anyEn;
  }

  return voices[0] || null;
};

export const speakText = (
  text: string,
  rate: number = 0.85,
  onEnd?: () => void
) => {
  if (!window.speechSynthesis) return;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  const voice = findBestEnglishVoice();
  if (voice) utterance.voice = voice;
  utterance.lang = "en-US";
  utterance.rate = rate;
  utterance.pitch = 1.0;
  utterance.volume = 1.0;

  if (onEnd) utterance.onend = onEnd;
  utterance.onerror = () => onEnd?.();

  window.speechSynthesis.speak(utterance);
};

export const useTextToSpeech = () => {
  const [speaking, setSpeaking] = useState<string | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (!voiceSearchDone && window.speechSynthesis) {
      voiceSearchDone = true;
      findBestEnglishVoice();
      const handler = () => {
        cachedVoice = null;
        findBestEnglishVoice();
      };
      window.speechSynthesis.onvoiceschanged = handler;
    }
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      window.speechSynthesis?.cancel();
    };
  }, []);

  const speak = useCallback((text: string, id?: string) => {
    if (!window.speechSynthesis) return;

    window.speechSynthesis.cancel();
    setSpeaking(id || text);

    speakText(text, 0.85, () => {
      setSpeaking(null);
    });

    timeoutRef.current = setTimeout(() => {
      setSpeaking(null);
    }, 10000);
  }, []);

  const stop = useCallback(() => {
    window.speechSynthesis?.cancel();
    setSpeaking(null);
  }, []);

  return { speak, stop, speaking };
};
