let isMuted = false;
let currentVoice: HTMLAudioElement | null = null;
let audioInitialized = false;
let voiceAbort: AbortController | null = null;
let voiceEndCallback: (() => void) | null = null;

export function initAudio() {
  audioInitialized = true;
}

export function setMuted(muted: boolean) {
  isMuted = muted;
  if (currentVoice) currentVoice.muted = muted;
}

export function getMuted(): boolean {
  return isMuted;
}

function playSfx(src: string, volume = 0.5) {
  if (isMuted || !audioInitialized) return;
  try {
    const audio = new Audio(src);
    audio.volume = Math.min(volume, 1);
    audio.play().catch(() => {});
  } catch {}
}

export function startAmbient(_scenarioIndex: number) {}
export function stopAmbient() {}

export function playCorrectSound() {
  playSfx('/sounds/adventure/correct.wav', 0.3);
}

export function playWrongSound() {
  playSfx('/sounds/adventure/wrong.wav', 0.25);
}

export function playStampSound() {
  playSfx('/sounds/adventure/stamp.wav', 0.3);
}

export function playClickSound() {
  playSfx('/sounds/adventure/click.wav', 0.2);
}

export function playTransitionSound() {
  playSfx('/sounds/adventure/transition.wav', 0.25);
}

export function isVoicePlaying(): boolean {
  return currentVoice !== null && !currentVoice.paused && !currentVoice.ended;
}

export async function playGuideVoice(text: string, onEnd?: () => void): Promise<void> {
  if (isMuted || !audioInitialized) return;

  if (currentVoice && !currentVoice.paused) {
    currentVoice.pause();
    currentVoice.src = '';
    currentVoice = null;
  }
  if (voiceAbort) {
    voiceAbort.abort();
    voiceAbort = null;
  }

  const abort = new AbortController();
  voiceAbort = abort;
  voiceEndCallback = onEnd || null;

  try {
    const res = await fetch('/api/adventure/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
      signal: abort.signal,
    });
    if (abort.signal.aborted) return;
    if (!res.ok) return;
    const data = await res.json();
    if (abort.signal.aborted || !data.url) return;

    const audio = new Audio(data.url);
    audio.volume = 0.7;
    audio.muted = isMuted;

    audio.addEventListener('ended', () => {
      currentVoice = null;
      if (voiceEndCallback) {
        voiceEndCallback();
        voiceEndCallback = null;
      }
    });

    audio.addEventListener('error', () => {
      currentVoice = null;
    });

    currentVoice = audio;
    await audio.play().catch(() => {});
  } catch {}
}

export function stopGuideVoice() {
  if (voiceAbort) {
    voiceAbort.abort();
    voiceAbort = null;
  }
  voiceEndCallback = null;
  if (currentVoice) {
    try { currentVoice.pause(); currentVoice.src = ''; } catch {}
    currentVoice = null;
  }
}
