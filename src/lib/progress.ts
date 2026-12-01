// Logros ligeros (rachas e insignias por tema)
import { localStats, saveLocal, streak, track, type LocalStats } from './track';
import { topicById } from '../content';

export interface Badge { id: string; name: string; desc: string; icon: string }

export function earnedBadges(s: LocalStats, extraDays: string[] = []): Badge[] {
  const days = [...new Set([...s.days, ...extraDays])];
  const st = streak(days);
  const out: Badge[] = [];
  if (days.length >= 1) out.push({ id: 'primer-dia', name: 'Primer día', desc: 'Primera sesión de estudio con JARVIS', icon: '🌱' });
  if (st >= 3) out.push({ id: 'racha-3', name: 'Racha de 3', desc: '3 días seguidos estudiando', icon: '🔥' });
  if (st >= 7) out.push({ id: 'racha-7', name: 'Semana completa', desc: '7 días seguidos estudiando', icon: '🏮' });
  if (st >= 14) out.push({ id: 'racha-14', name: 'Imparable', desc: '14 días seguidos estudiando', icon: '🐉' });
  if (Object.values(s.secondsByDay).some((v) => v >= 3600)) out.push({ id: 'una-hora', name: 'Una hora', desc: 'Una hora de estudio en un día', icon: '⏳' });
  if (s.exercises.total >= 10) out.push({ id: 'diez-ejercicios', name: 'Diez ejercicios', desc: 'Has resuelto 10 ejercicios', icon: '✏️' });
  if (s.exercises.total >= 100) out.push({ id: 'cien-ejercicios', name: 'Cien ejercicios', desc: 'Has resuelto 100 ejercicios', icon: '💯' });
  if (s.exercises.perfectStreak >= 10 || s.badges.includes('diez-seguidos')) out.push({ id: 'diez-seguidos', name: 'Diez seguidos', desc: '10 ejercicios bien seguidos', icon: '⭐' });
  for (const [topic, r] of Object.entries(s.done)) {
    if (r.total && r.best / r.total >= 0.8) {
      const t = topicById(topic);
      out.push({ id: `tema-${topic}`, name: t ? t.title : topic, desc: 'Test del tema aprobado con 8 o más', icon: '🎖️' });
    }
  }
  return out;
}

/** Devuelve las insignias NUEVAS (y las guarda) */
export function checkNewBadges(): Badge[] {
  const s = localStats();
  const all = earnedBadges(s);
  const fresh = all.filter((b) => !s.badges.includes(b.id));
  if (fresh.length) {
    s.badges.push(...fresh.map((b) => b.id));
    saveLocal(s);
    fresh.forEach((b) => track({ type: 'badge', item: b.id, data: { name: b.name } }));
  }
  return fresh;
}
