// Corrección automática de respuestas

/** Quita tildes, mayúsculas, espacios dobles y puntuación final */
export function norm(s: string, keepAccents = false): string {
  let r = s.trim().toLowerCase().replace(/\s+/g, ' ').replace(/[.;:!¡?¿]+$/g, '');
  if (!keepAccents) r = r.normalize('NFD').replace(/[̀-ͯ]/g, '');
  return r;
}

/** Interpreta "3/4", "-2,5", "1.5", "x = 7", "7 cm" como número */
export function parseNumber(s: string): number | null {
  let t = s.trim().toLowerCase().replace(/^[a-z]\s*=\s*/, '').replace(/\s+/g, '');
  t = t.replace(/[a-záéíóúº°%]+$/i, '');
  t = t.replace(',', '.').replace('−', '-');
  const frac = t.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
  if (frac) {
    const d = Number(frac[2]);
    return d === 0 ? null : Number(frac[1]) / d;
  }
  if (!/^-?\d*\.?\d+(e-?\d+)?$/.test(t)) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

export function checkNumeric(input: string, answer: number | string, tolerance = 1e-6): boolean {
  const got = parseNumber(input);
  const want = typeof answer === 'number' ? answer : parseNumber(answer);
  if (got === null || want === null) return norm(input) === norm(String(answer));
  return Math.abs(got - want) <= Math.max(tolerance, Math.abs(want) * 1e-9);
}

export type FillResult = 'ok' | 'accent' | 'ko';

/** Para lengua/valenciano: distingue "correcto", "solo falla la tilde" y "incorrecto" */
export function checkText(input: string, accepted: string | string[]): FillResult {
  const list = Array.isArray(accepted) ? accepted : [accepted];
  if (list.some((a) => norm(a, true) === norm(input, true))) return 'ok';
  if (list.some((a) => norm(a) === norm(input))) return 'accent';
  return 'ko';
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
