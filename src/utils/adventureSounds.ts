let audioContext: AudioContext | null = null;
let currentAmbient: { stop: () => void } | null = null;
let isMuted = false;
let masterGain: GainNode | null = null;

function getContext(): AudioContext {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    masterGain = audioContext.createGain();
    masterGain.connect(audioContext.destination);
    masterGain.gain.value = isMuted ? 0 : 0.3;
  }
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
  return audioContext;
}

function getMaster(): GainNode {
  const ctx = getContext();
  if (!masterGain) {
    masterGain = ctx.createGain();
    masterGain.connect(ctx.destination);
    masterGain.gain.value = isMuted ? 0 : 0.3;
  }
  return masterGain;
}

export function setMuted(muted: boolean) {
  isMuted = muted;
  if (masterGain) {
    masterGain.gain.setTargetAtTime(muted ? 0 : 0.3, masterGain.context.currentTime, 0.1);
  }
}

export function getMuted(): boolean {
  return isMuted;
}

function createNoise(ctx: AudioContext, duration: number): AudioBuffer {
  const bufferSize = ctx.sampleRate * duration;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

function playTone(freq: number, duration: number, type: OscillatorType = 'sine', volume = 0.15) {
  const ctx = getContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.connect(gain);
  gain.connect(getMaster());
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

export function playCorrectSound() {
  try {
    const ctx = getContext();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, now + i * 0.12);
      gain.gain.linearRampToValueAtTime(0.2, now + i * 0.12 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.3);
      osc.connect(gain);
      gain.connect(getMaster());
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 0.35);
    });
  } catch {}
}

export function playWrongSound() {
  try {
    const ctx = getContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.linearRampToValueAtTime(150, now + 0.3);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc.connect(gain);
    gain.connect(getMaster());
    osc.start();
    osc.stop(now + 0.45);
  } catch {}
}

export function playStampSound() {
  try {
    const ctx = getContext();
    const now = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = createNoise(ctx, 0.15);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 800;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(getMaster());
    noise.start();
    noise.stop(now + 0.2);
    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(80, now);
    thud.frequency.exponentialRampToValueAtTime(40, now + 0.15);
    thudGain.gain.setValueAtTime(0.3, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    thud.connect(thudGain);
    thudGain.connect(getMaster());
    thud.start();
    thud.stop(now + 0.2);
  } catch {}
}

export function playClickSound() {
  try {
    playTone(800, 0.08, 'sine', 0.08);
  } catch {}
}

export function playTransitionSound() {
  try {
    const ctx = getContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.3);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    osc.connect(gain);
    gain.connect(getMaster());
    osc.start();
    osc.stop(now + 0.55);
  } catch {}
}

function createAmbientLoop(setup: (ctx: AudioContext, master: GainNode) => { stop: () => void }) {
  try {
    const ctx = getContext();
    return setup(ctx, getMaster());
  } catch {
    return { stop: () => {} };
  }
}

function airportAmbient() {
  return createAmbientLoop((ctx, master) => {
    const noise = ctx.createBufferSource();
    noise.buffer = createNoise(ctx, 4);
    noise.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 400;
    const gain = ctx.createGain();
    gain.gain.value = 0.06;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    noise.start();

    let running = true;
    const pingInterval = setInterval(() => {
      if (!running) return;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 880 + Math.random() * 200;
      g.gain.setValueAtTime(0.04, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);
      osc.connect(g);
      g.connect(master);
      osc.start();
      osc.stop(ctx.currentTime + 1.5);
    }, 4000 + Math.random() * 3000);

    return {
      stop: () => {
        running = false;
        clearInterval(pingInterval);
        gain.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
        setTimeout(() => { try { noise.stop(); } catch {} }, 500);
      }
    };
  });
}

function hotelAmbient() {
  return createAmbientLoop((ctx, master) => {
    const noise = ctx.createBufferSource();
    noise.buffer = createNoise(ctx, 4);
    noise.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 200;
    const gain = ctx.createGain();
    gain.gain.value = 0.03;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    noise.start();

    let running = true;
    const chimeInterval = setInterval(() => {
      if (!running) return;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 1200;
      g.gain.setValueAtTime(0.025, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2);
      osc.connect(g);
      g.connect(master);
      osc.start();
      osc.stop(ctx.currentTime + 2);
    }, 8000);

    return {
      stop: () => {
        running = false;
        clearInterval(chimeInterval);
        gain.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
        setTimeout(() => { try { noise.stop(); } catch {} }, 500);
      }
    };
  });
}

function cafeAmbient() {
  return createAmbientLoop((ctx, master) => {
    const noise = ctx.createBufferSource();
    noise.buffer = createNoise(ctx, 4);
    noise.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 600;
    filter.Q.value = 0.5;
    const gain = ctx.createGain();
    gain.gain.value = 0.04;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    noise.start();

    let running = true;
    const cupInterval = setInterval(() => {
      if (!running) return;
      [2400, 3200, 2800].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const t = ctx.currentTime + i * 0.08;
        g.gain.setValueAtTime(0.02, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
        osc.connect(g);
        g.connect(master);
        osc.start(t);
        osc.stop(t + 0.2);
      });
    }, 6000);

    return {
      stop: () => {
        running = false;
        clearInterval(cupInterval);
        gain.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
        setTimeout(() => { try { noise.stop(); } catch {} }, 500);
      }
    };
  });
}

function shoppingAmbient() {
  return createAmbientLoop((ctx, master) => {
    const noise = ctx.createBufferSource();
    noise.buffer = createNoise(ctx, 4);
    noise.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 500;
    const gain = ctx.createGain();
    gain.gain.value = 0.05;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    noise.start();

    let running = true;
    const bellInterval = setInterval(() => {
      if (!running) return;
      [1046, 1318].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const t = ctx.currentTime + i * 0.15;
        g.gain.setValueAtTime(0.03, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
        osc.connect(g);
        g.connect(master);
        osc.start(t);
        osc.stop(t + 0.9);
      });
    }, 7000);

    return {
      stop: () => {
        running = false;
        clearInterval(bellInterval);
        gain.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
        setTimeout(() => { try { noise.stop(); } catch {} }, 500);
      }
    };
  });
}

function restaurantAmbient() {
  return createAmbientLoop((ctx, master) => {
    const noise = ctx.createBufferSource();
    noise.buffer = createNoise(ctx, 4);
    noise.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 350;
    const gain = ctx.createGain();
    gain.gain.value = 0.04;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    noise.start();

    let running = true;
    const glassInterval = setInterval(() => {
      if (!running) return;
      const freq = 2000 + Math.random() * 1000;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.02, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1);
      osc.connect(g);
      g.connect(master);
      osc.start();
      osc.stop(ctx.currentTime + 1.1);
    }, 5000);

    return {
      stop: () => {
        running = false;
        clearInterval(glassInterval);
        gain.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
        setTimeout(() => { try { noise.stop(); } catch {} }, 500);
      }
    };
  });
}

function taxiAmbient() {
  return createAmbientLoop((ctx, master) => {
    const noise = ctx.createBufferSource();
    noise.buffer = createNoise(ctx, 4);
    noise.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 300;
    const gain = ctx.createGain();
    gain.gain.value = 0.06;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    noise.start();

    const engine = ctx.createOscillator();
    const engineGain = ctx.createGain();
    engine.type = 'sawtooth';
    engine.frequency.value = 55;
    engineGain.gain.value = 0.025;
    const engineFilter = ctx.createBiquadFilter();
    engineFilter.type = 'lowpass';
    engineFilter.frequency.value = 200;
    engine.connect(engineFilter);
    engineFilter.connect(engineGain);
    engineGain.connect(master);
    engine.start();

    let running = true;

    return {
      stop: () => {
        running = false;
        gain.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
        engineGain.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
        setTimeout(() => {
          try { noise.stop(); } catch {}
          try { engine.stop(); } catch {}
        }, 500);
      }
    };
  });
}

function emergencyAmbient() {
  return createAmbientLoop((ctx, master) => {
    const noise = ctx.createBufferSource();
    noise.buffer = createNoise(ctx, 4);
    noise.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 250;
    const gain = ctx.createGain();
    gain.gain.value = 0.04;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    noise.start();

    let running = true;
    const sirenInterval = setInterval(() => {
      if (!running) return;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(900, ctx.currentTime + 0.5);
      osc.frequency.linearRampToValueAtTime(600, ctx.currentTime + 1);
      g.gain.setValueAtTime(0.03, ctx.currentTime);
      g.gain.setValueAtTime(0.03, ctx.currentTime + 0.8);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);
      osc.connect(g);
      g.connect(master);
      osc.start();
      osc.stop(ctx.currentTime + 1.6);
    }, 10000);

    return {
      stop: () => {
        running = false;
        clearInterval(sirenInterval);
        gain.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
        setTimeout(() => { try { noise.stop(); } catch {} }, 500);
      }
    };
  });
}

const ambientMap: Record<number, () => { stop: () => void }> = {
  0: airportAmbient,
  1: hotelAmbient,
  2: cafeAmbient,
  3: shoppingAmbient,
  4: restaurantAmbient,
  5: taxiAmbient,
  6: emergencyAmbient,
};

export function startAmbient(scenarioIndex: number) {
  stopAmbient();
  const factory = ambientMap[scenarioIndex % 7];
  if (factory) {
    currentAmbient = factory();
  }
}

export function stopAmbient() {
  if (currentAmbient) {
    currentAmbient.stop();
    currentAmbient = null;
  }
}

export function initAudio() {
  try {
    getContext();
  } catch {}
}
