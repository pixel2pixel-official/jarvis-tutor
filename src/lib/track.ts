// ──────────────────────────────────────────────────────────────
// Registro de todo lo que hace la alumna.
// Se envía a Supabase; si no hay conexión, se guarda en una cola
// local y se reenvía después. Nunca se pierde nada.
// ──────────────────────────────────────────────────────────────
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_SUPABASE_KEY as string | undefined;

export const supabase: SupabaseClient | null = URL && KEY ? createClient(URL, KEY) : null;
export const hasBackend = !!supabase;

export type EventType =
  | 'session_start'
  | 'time'          // segundos de estudio activo (por asignatura)
  | 'lesson_step'
  | 'lesson_done'
  | 'exercise'
  | 'test'
  | 'faq'
  | 'motivation'
  | 'badge';

export interface StudyEvent {
  type: EventType;
  subject?: string | null;
  topic?: string | null;
  item?: string | null;
  correct?: boolean | null;
  score?: number | null;
  total?: number | null;
  seconds?: number | null;
  data?: Record<string, unknown>;
}

const QKEY = 'jarvis.queue';
const DEV = (() => {
  let d = localStorage.getItem('jarvis.device');
  if (!d) {
    d = crypto.randomUUID?.() ?? String(Math.random()).slice(2);
    localStorage.setItem('jarvis.device', d);
  }
  return d;
})();

type Row = StudyEvent & { created_at: string; device: string };

function loadQ(): Row[] {
  try { return JSON.parse(localStorage.getItem(QKEY) || '[]'); } catch { return []; }
}
function saveQ(q: Row[]) {
  // Límite de seguridad: como mucho 2000 eventos pendientes
  localStorage.setItem(QKEY, JSON.stringify(q.slice(-2000)));
}

let flushing = false;
export async function flush() {
  if (!supabase || flushing || !navigator.onLine) return;
  const q = loadQ();
  if (!q.length) return;
  flushing = true;
  try {
    const batch = q.slice(0, 200);
    const { error } = await supabase.from('events').insert(
      batch.map((e) => ({
        created_at: e.created_at, device: e.device, type: e.type,
        subject: e.subject ?? null, topic: e.topic ?? null, item: e.item ?? null,
        correct: e.correct ?? null, score: e.score ?? null, total: e.total ?? null,
        seconds: e.seconds ?? null, data: e.data ?? {},
      })),
    );
    if (!error) saveQ(loadQ().slice(batch.length));
  } finally {
    flushing = false;
  }
}

export function track(ev: StudyEvent) {
  const q = loadQ();
  q.push({ ...ev, created_at: new Date().toISOString(), device: DEV });
  saveQ(q);
  // Historial local (para rachas/logros en este dispositivo)
  appendLocal(ev);
  void flush();
}

// Reintentos periódicos y al recuperar la conexión
setInterval(() => void flush(), 30_000);
addEventListener('online', () => void flush());
addEventListener('pagehide', () => void flush());

// ── Historial local resumido ─────────────────────────────────
const LKEY = 'jarvis.local';
export interface LocalStats {
  days: string[];                                  // días con estudio (YYYY-MM-DD)
  secondsByDay: Record<string, number>;
  done: Record<string, { best: number; total: number }>; // tests por tema
  lessons: string[];                               // temas explicados completos
  exercises: { ok: number; total: number; perfectStreak: number };
  badges: string[];
}
export function localStats(): LocalStats {
  try {
    const s = JSON.parse(localStorage.getItem(LKEY) || 'null');
    if (s) return s;
  } catch { /* */ }
  return { days: [], secondsByDay: {}, done: {}, lessons: [], exercises: { ok: 0, total: 0, perfectStreak: 0 }, badges: [] };
}
export function saveLocal(s: LocalStats) { localStorage.setItem(LKEY, JSON.stringify(s)); }

export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

function appendLocal(ev: StudyEvent) {
  const s = localStats();
  const day = today();
  if (ev.type === 'time' && ev.seconds) {
    s.secondsByDay[day] = (s.secondsByDay[day] || 0) + ev.seconds;
    if (!s.days.includes(day)) s.days.push(day);
  }
  if (ev.type === 'lesson_done' && ev.topic && !s.lessons.includes(ev.topic)) s.lessons.push(ev.topic);
  if (ev.type === 'exercise') {
    s.exercises.total++;
    if (ev.correct) { s.exercises.ok++; s.exercises.perfectStreak++; } else s.exercises.perfectStreak = 0;
  }
  if (ev.type === 'test' && ev.topic && ev.total) {
    const prev = s.done[ev.topic];
    if (!prev || (ev.score ?? 0) > prev.best) s.done[ev.topic] = { best: ev.score ?? 0, total: ev.total };
  }
  saveLocal(s);
}

/** Días seguidos estudiando (hoy o ayer cuentan como racha viva) */
export function streak(days: string[]): number {
  const set = new Set(days);
  const d = new Date();
  if (!set.has(today())) d.setDate(d.getDate() - 1);
  let n = 0;
  for (;;) {
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (!set.has(k)) break;
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/** Trae del servidor los días estudiados (en cualquier dispositivo) para la racha */
export async function remoteDays(): Promise<string[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.rpc('study_days');
  if (error || !Array.isArray(data)) return [];
  return data.map((r: { day: string } | string) => (typeof r === 'string' ? r : r.day));
}
