// Little sounds, made with the Web Audio oscillator — no audio files, no
// network. Everything waits for the player's first gesture, as browsers
// require, and M mutes it all.

let audioCtx = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function unlockAudio() {
  if (!audioCtx) {
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (Ctor) audioCtx = new Ctor();
    } catch {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
}

function tone(freq, at, dur, type, vol) {
  if (!audioCtx || muted) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, audioCtx.currentTime + at);
  gain.gain.linearRampToValueAtTime(vol, audioCtx.currentTime + at + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + at + dur);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(audioCtx.currentTime + at);
  osc.stop(audioCtx.currentTime + at + dur + 0.05);
}

export function playSound(name) {
  if (muted) return;
  unlockAudio();
  if (!audioCtx) return;
  switch (name) {
    case 'pickup':
      tone(660, 0, 0.18, 'sine', 0.12);
      tone(880, 0.09, 0.24, 'sine', 0.12);
      break;
    case 'open':
      tone(392, 0, 0.15, 'triangle', 0.1);
      tone(523, 0.1, 0.2, 'triangle', 0.1);
      break;
    case 'locked':
      tone(180, 0, 0.14, 'square', 0.05);
      tone(150, 0.12, 0.18, 'square', 0.05);
      break;
    case 'brew':
      tone(523, 0, 0.16, 'sine', 0.1);
      tone(659, 0.12, 0.16, 'sine', 0.1);
      tone(784, 0.24, 0.3, 'sine', 0.1);
      break;
    case 'talk':
      tone(440, 0, 0.12, 'sine', 0.07);
      tone(494, 0.1, 0.16, 'sine', 0.07);
      break;
    case 'door':
      tone(262, 0, 0.4, 'triangle', 0.1);
      tone(392, 0.08, 0.4, 'triangle', 0.1);
      tone(523, 0.16, 0.6, 'triangle', 0.1);
      break;
    case 'lantern':
      tone(587, 0, 0.2, 'sine', 0.09);
      tone(740, 0.1, 0.3, 'sine', 0.09);
      break;
    default:
      break;
  }
}
