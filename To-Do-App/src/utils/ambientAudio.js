let audioCtx = null;
let activeSource = null;
let activeGain = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Plays a gentle two-tone harmonic chime using Web Audio API (zero audio files required).
 */
export function playChime() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99]; // C5 - E5 - G5 soft triad

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + idx * 0.11);

    gain.gain.setValueAtTime(0.0001, now + idx * 0.11);
    gain.gain.exponentialRampToValueAtTime(0.09, now + idx * 0.11 + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.11 + 0.75);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.11);
    osc.stop(now + idx * 0.11 + 0.8);
  });
}

/**
 * Starts continuous ambient focus audio ("brown" | "rain") synthesized in-code.
 */
export function startAmbient(mode = 'brown', volume = 0.25) {
  stopAmbient();
  if (!mode || mode === 'off') return;

  const ctx = getAudioContext();
  if (!ctx) return;

  const bufferSize = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  let lastOut = 0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    if (mode === 'brown') {
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 2.5;
    } else {
      // Soft rain: pink-ish filtered noise
      data[i] = (lastOut * 0.75 + white * 0.25) * 0.6;
      lastOut = data[i];
    }
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = mode === 'brown' ? 380 : 1200;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.01, volume * 0.45), ctx.currentTime + 0.6);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start();

  activeSource = source;
  activeGain = gain;
}

export function setAmbientVolume(volume) {
  if (activeGain && audioCtx) {
    activeGain.gain.setTargetAtTime(Math.max(0.001, volume * 0.45), audioCtx.currentTime, 0.08);
  }
}

export function stopAmbient() {
  if (activeSource) {
    try {
      activeSource.stop();
      activeSource.disconnect();
    } catch {
      // ignore
    }
    activeSource = null;
  }
  if (activeGain) {
    try {
      activeGain.disconnect();
    } catch {
      // ignore
    }
    activeGain = null;
  }
}
