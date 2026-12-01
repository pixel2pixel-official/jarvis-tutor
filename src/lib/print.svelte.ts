// Impresión de temario y ejercicios.
// Se rellena `print.job` y la vista de impresión (PrintView) lo maqueta y abre el diálogo del navegador.
import { sfx } from './sound';

export type PrintKind = 'temario' | 'ejercicios';

export const print = $state({
  job: null as null | { kind: PrintKind; topic: string; solutions: boolean; stamp: number },
});

export function printTopic(kind: PrintKind, topic: string, solutions = false) {
  sfx.click();
  print.job = { kind, topic, solutions, stamp: Date.now() };
}

export function clearPrint() {
  print.job = null;
}
