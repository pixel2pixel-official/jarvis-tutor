// ──────────────────────────────────────────────────────────────
// Asignaturas. Para añadir una nueva, basta con añadir
// un objeto a esta lista y crear la carpeta src/content/<id>/
// ──────────────────────────────────────────────────────────────

export type SubjectKind = 'mates' | 'lengua' | 'historia' | 'ciencias' | 'idioma';

export interface Subject {
  id: string;
  name: string;
  short: string;
  kind: SubjectKind; // decide qué tipo de práctica se propone
  color: string;     // color del entorno
  soft: string;      // versión clara
  deep: string;      // versión oscura (texto sobre claro)
  icon: string;      // icono pixel (svg 16x16, cada letra = un píxel)
}

export const SUBJECTS: Subject[] = [
  {
    id: 'matematicas', name: 'Matemáticas', short: 'Mates', kind: 'mates',
    color: '#5b5bd6', soft: '#e3e3fb', deep: '#2e2e8a',
    icon: `
................
.##############.
.#............#.
.#..#......#..#.
.#.###....###.#.
.#..#.........#.
.#............#.
.#............#.
.#..#.#..####.#.
.#...#........#.
.#..#.#..####.#.
.#............#.
.#............#.
.##############.
................
................`,
  },
  {
    id: 'lengua', name: 'Lengua', short: 'Lengua', kind: 'lengua',
    color: '#e0587a', soft: '#fbdde5', deep: '#7f1f3d',
    icon: `
................
..##########....
..#........##...
..#.####...#.#..
..#........####.
..#.#######...#.
..#...........#.
..#.#######...#.
..#...........#.
..#.#####.....#.
..#...........#.
..#.#######...#.
..#...........#.
..#############.
................
................`,
  },
  {
    id: 'historia', name: 'Geografía e Historia', short: 'Historia', kind: 'historia',
    color: '#b07d1e', soft: '#f4e6c8', deep: '#5f400a',
    icon: `
................
.......##.......
......####......
.....######.....
....########....
...##########...
..############..
..#..#....#..#..
..#..#....#..#..
..#..#....#..#..
..#..#....#..#..
..#..#....#..#..
.##############.
################
................
................`,
  },
  {
    id: 'fisica-quimica', name: 'Física y Química', short: 'FyQ', kind: 'ciencias',
    color: '#25a58a', soft: '#d5f1ea', deep: '#0f5a4a',
    icon: `
................
.....######.....
......#..#......
......#..#......
......#..#......
.....#....#.....
....#......#....
...#........#...
..#..........#..
..#.##....##.#..
..#.###..###.#..
..############..
...##########...
................
................
................`,
  },
  {
    id: 'valenciano', name: 'Valencià', short: 'Valencià', kind: 'idioma',
    color: '#f08a24', soft: '#fde6cf', deep: '#7c3f05',
    icon: `
................
................
.....######.....
...##########...
..####.#######..
..###.########..
.##############.
.##############.
.##############.
.##############.
..############..
..############..
...##########...
.....######.....
................
................`,
  },
  {
    id: 'ingles', name: 'Inglés', short: 'Inglés', kind: 'idioma',
    color: '#2b8fd6', soft: '#d9ecfa', deep: '#0f4a75',
    icon: `
................
.##############.
.#............#.
.#.###.#...#..#.
.#.#...##..#..#.
.#.##..#.#.#..#.
.#.#...#..##..#.
.#.###.#...#..#.
.#............#.
.######..######.
......#.#.......
......##........
......#.........
................
................
................`,
  },
];

export const NEUTRAL = { color: '#d97757', soft: '#f6dccf', deep: '#7a3a22' };

export function subjectById(id: string | null | undefined): Subject | undefined {
  return SUBJECTS.find((s) => s.id === id);
}

/** Convierte el icono de texto en rectángulos SVG */
export function iconRects(icon: string): { x: number; y: number }[] {
  const rows = icon.trim().split('\n');
  const out: { x: number; y: number }[] = [];
  rows.forEach((r, y) => [...r.trim()].forEach((c, x) => c === '#' && out.push({ x, y })));
  return out;
}
