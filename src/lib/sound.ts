// Sonidos suaves sintetizados (sin archivos: carga instantánea)
let ctx: AudioContext | null = null;
let muted = localStorage.getItem('jarvis.muted') === '1';

export const isMuted = () => muted;
export function setMuted(v: boolean) {
  muted = v;
  localStorage.setItem('jarvis.muted', v ? '1' : '0');
}

let unlocked = false;
addEventListener('pointerdown', () => (unlocked = true), { once: true, capture: true });
addEventListener('keydown', () => (unlocked = true), { once: true, capture: true });

function tone(freq: number, dur = 0.08, type: OscillatorType = 'square', vol = 0.04, when = 0) {
  if (muted || !unlocked) return;
  try {
    ctx ??= new AudioContext();
    const t = ctx.currentTime + when;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  } catch {
    /* sin audio, no pasa nada */
  }
}

export const sfx = {
  click: () => tone(880, 0.04, 'square', 0.025),
  open: () => { tone(523, 0.06, 'triangle', 0.05); tone(784, 0.08, 'triangle', 0.05, 0.05); },
  close: () => { tone(659, 0.05, 'triangle', 0.04); tone(392, 0.08, 'triangle', 0.04, 0.05); },
  next: () => tone(660, 0.05, 'triangle', 0.04),
  back: () => tone(494, 0.05, 'triangle', 0.04),
  ok: () => { tone(659, 0.07, 'triangle', 0.06); tone(880, 0.07, 'triangle', 0.06, 0.07); tone(1319, 0.12, 'triangle', 0.05, 0.14); },
  ko: () => { tone(330, 0.09, 'sawtooth', 0.025); tone(262, 0.14, 'sawtooth', 0.025, 0.09); },
  hint: () => { tone(988, 0.05, 'sine', 0.05); tone(1175, 0.08, 'sine', 0.05, 0.06); },
  pop: () => { tone(392, 0.06, 'triangle', 0.05); tone(523, 0.06, 'triangle', 0.05, 0.06); tone(659, 0.06, 'triangle', 0.05, 0.12); tone(1047, 0.16, 'triangle', 0.05, 0.18); },
  type: () => tone(1400 + Math.random() * 300, 0.015, 'square', 0.008),
};
