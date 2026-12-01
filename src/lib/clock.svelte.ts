// Reloj, cronómetro de estudio activo y aviso motivador cada 20 minutos
import { track, localStats, today } from './track';

const IDLE_LIMIT = 4 * 60;      // sin tocar nada 4 min → se pausa
const MOTIVATION_EVERY = 20 * 60;
const FLUSH_EVERY = 60;

export const clock = $state({
  now: new Date(),
  session: 0,        // segundos activos en esta sesión
  todayTotal: 0,     // segundos activos hoy (este dispositivo)
  active: true,
  subject: null as string | null,
  motivate: 0,       // se incrementa cada 20 min → abre el pop-up
});

let idle = 0;
let pending = 0;
let sinceMotivation = 0;

function isActive() {
  return document.visibilityState === 'visible' && document.hasFocus() && idle < IDLE_LIMIT;
}

function flushTime() {
  if (pending > 0) {
    track({ type: 'time', subject: clock.subject, seconds: pending });
    pending = 0;
  }
}

export function setSubject(id: string | null) {
  if (id !== clock.subject) flushTime();
  clock.subject = id;
}

export function startClock() {
  clock.todayTotal = localStats().secondsByDay[today()] || 0;
  const bump = () => (idle = 0);
  for (const ev of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart']) {
    addEventListener(ev, bump, { passive: true });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') flushTime();
  });
  setInterval(() => {
    clock.now = new Date();
    idle++;
    const act = isActive();
    clock.active = act;
    if (!act) return;
    clock.session++;
    clock.todayTotal++;
    pending++;
    sinceMotivation++;
    if (pending >= FLUSH_EVERY) flushTime();
    if (sinceMotivation >= MOTIVATION_EVERY) {
      sinceMotivation = 0;
      clock.motivate++;
    }
  }, 1000);
  addEventListener('pagehide', flushTime);
}

export function fmtDuration(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h) return `${h} h ${String(m).padStart(2, '0')} min`;
  if (m) return `${m} min ${String(s).padStart(2, '0')} s`;
  return `${s} s`;
}

export function fmtDate(d: Date): string {
  return d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
}
export function fmtTime(d: Date): string {
  return d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
}
