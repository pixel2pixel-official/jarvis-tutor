// Formato de los temas. Cada tema es un JSON en src/content/<asignatura>/<tema>.json
import type { Mood } from '../lib/faces';

export interface Step {
  title: string;
  /** Texto con mini-marcado: **negrita**, $fórmula$, líneas que empiezan por "- " son listas,
   *  "> " es una nota destacada, "= " es una línea de pizarra (operación centrada) */
  body: string;
  mood?: Mood;
  /** Lo que dice JARVIS en el bocadillo en este paso */
  say?: string;
  /** SVG opcional (dibujo, mapa, esquema) */
  svg?: string;
  /** Animación opcional registrada en src/animations */
  anim?: string;
}

interface BaseEx {
  id: string;
  prompt: string;
  hint: string;
  /** Desarrollo paso a paso (para comparar con el folio) */
  solution: string[];
  /** Explicación breve de por qué es así (se muestra si falla) */
  why?: string;
  /** Si es true, JARVIS pide hacerlo antes en folio */
  folio?: boolean;
  level?: 1 | 2 | 3;
}

export interface NumericEx extends BaseEx { type: 'numeric'; answer: number | string; unit?: string; tolerance?: number; label?: string }
export interface ChoiceEx extends BaseEx { type: 'choice'; options: string[]; answer: number }
export interface FillEx extends BaseEx { type: 'fill'; /** usa ___ para cada hueco */ text: string; answers: (string | string[])[] }
export interface MatchEx extends BaseEx { type: 'match'; pairs: [string, string][] }
export interface OrderEx extends BaseEx { type: 'order'; items: string[] /* en orden correcto */ }
export interface ClassifyEx extends BaseEx { type: 'classify'; groups: { name: string; items: string[] }[] }

/** Ejercicio escrito: se hace en el folio (o en la app) y se revisa con una lista de comprobación */
export interface WriteEx extends BaseEx { type: 'write'; checklist: string[]; model: string[]; lines?: number }

export type Exercise = NumericEx | ChoiceEx | FillEx | MatchEx | OrderEx | ClassifyEx | WriteEx;

export interface TestQ { q: string; options: string[]; answer: number; why: string }

// ── Vídeos animados (escenas con sprites pixel, mapas y narración) ──
export type Place = string | [number, number];
export interface VLayer {
  /** sprite · text · map · svg · bubble */
  k: 'sprite' | 'text' | 'map' | 'svg' | 'bubble';
  id?: string;            // nombre del sprite
  x?: number; y?: number; // posición en el escenario (480×270)
  s?: number;             // tamaño del píxel (escala del sprite)
  t?: string;             // texto
  size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; w?: number;
  /** Animación: in-l, in-r, in-u, in-d, pop, fade, bob, walk-l, walk-r, out-r, out-l, shake, pulse, grow, float, sway, fall, flash */
  a?: string;
  d?: number;             // retraso (s)
  dur?: number;           // duración de la animación (s)
  flip?: boolean;
  // mapa
  hl?: Record<string, string>;
  routes?: { pts: Place[]; color: string; d?: number; dur?: number }[];
  pins?: { at: Place; label?: string; d?: number; color?: string }[];
  plague?: { from: Place; d?: number; dur?: number };
  // svg libre (coordenadas del escenario)
  svg?: string;
}
export interface VScene { say: string; es: string; bg?: string; title?: string; min?: number; layers: VLayer[] }
export interface Video { title: string; scenes: VScene[] }

export interface Topic {
  id: string;
  subject: string;
  unit: string;          // p. ej. "Tema 5"
  title: string;
  order: number;
  source?: string;       // p. ej. "Libro SM, págs. 82-85"
  demo?: boolean;        // tema de ejemplo, no sale del libro
  intro: string;         // lo que dice JARVIS al abrir el tema
  steps: Step[];
  exercises: Exercise[];
  test: TestQ[];
  faq: { q: string; a: string }[];
  video?: Video;
}
