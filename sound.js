let soundEnabled = true;
let audioCtx = null;

function getContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isSoundEnabled() {
  return soundEnabled;
}

export function toggleSound() {
  soundEnabled = !soundEnabled;
  if (soundEnabled) {
    playTone(580, 0.08, 'sine', 0.06);
  }
  return soundEnabled;
}

function playTone(freq, duration, type = 'sine', volume = 0.05, delay = 0) {
  if (!soundEnabled) return;
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playClickSound() {
  playTone(520, 0.065, 'triangle', 0.045);
}

export function playPulseSound() {
  playTone(440, 0.12, 'sine', 0.05, 0);
  playTone(660, 0.14, 'sine', 0.045, 0.07);
}

export function playSuccessSound() {
  playTone(523.25, 0.12, 'sine', 0.045, 0);
  playTone(659.25, 0.14, 'sine', 0.045, 0.09);
  playTone(783.99, 0.2, 'sine', 0.05, 0.18);
}
