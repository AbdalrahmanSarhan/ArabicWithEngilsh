let isMuted = false;
let currentAmbient: HTMLAudioElement | null = null;
let currentVoice: HTMLAudioElement | null = null;
let audioInitialized = false;
let voiceAbort: AbortController | null = null;

export function initAudio() {
  audioInitialized = true;
}

export function setMuted(muted: boolean) {
  isMuted = muted;
  if (currentAmbient) currentAmbient.muted = muted;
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

const ambientFiles: Record<number, string> = {
  0: '/sounds/adventure/airport.wav',
  1: '/sounds/adventure/hotel.wav',
  2: '/sounds/adventure/cafe.wav',
  3: '/sounds/adventure/shopping.wav',
  4: '/sounds/adventure/restaurant.wav',
  5: '/sounds/adventure/taxi.wav',
  6: '/sounds/adventure/emergency.wav',
};

export function startAmbient(scenarioIndex: number) {
  stopAmbient();
  if (!audioInitialized || isMuted) return;
  const src = ambientFiles[scenarioIndex % 7];
  if (!src) return;
  try {
    const audio = new Audio(src);
    audio.loop = true;
    audio.volume = 0.12;
    audio.muted = isMuted;
    audio.play().catch(() => {});
    currentAmbient = audio;
  } catch {}
}

export function stopAmbient() {
  if (currentAmbient) {
    try { currentAmbient.pause(); currentAmbient.src = ''; } catch {}
    currentAmbient = null;
  }
}

export function playCorrectSound() {
  playSfx('/sounds/adventure/correct.wav', 0.35);
}

export function playWrongSound() {
  playSfx('/sounds/adventure/wrong.wav', 0.3);
}

export function playStampSound() {
  playSfx('/sounds/adventure/stamp.wav', 0.4);
}

export function playClickSound() {
  playSfx('/sounds/adventure/click.wav', 0.25);
}

export function playTransitionSound() {
  playSfx('/sounds/adventure/transition.wav', 0.3);
}

export async function playGuideVoice(text: string): Promise<void> {
  if (isMuted || !audioInitialized) return;
  stopGuideVoice();

  const abort = new AbortController();
  voiceAbort = abort;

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
    currentVoice = audio;
    await audio.play().catch(() => {});
  } catch {
  }
}

export function stopGuideVoice() {
  if (voiceAbort) {
    voiceAbort.abort();
    voiceAbort = null;
  }
  if (currentVoice) {
    try { currentVoice.pause(); currentVoice.src = ''; } catch {}
    currentVoice = null;
  }
}
