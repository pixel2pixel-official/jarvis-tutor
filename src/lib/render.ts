// Mini-marcado de los temas → HTML (el contenido lo escribe JARVIS, es de confianza)
import katex from 'katex';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function inline(s: string): string {
  // Primero separamos las fórmulas $...$ para no escaparlas
  const parts = s.split(/(\$[^$]+\$)/g);
  return parts
    .map((p) => {
      if (p.startsWith('$') && p.endsWith('$') && p.length > 2) {
        try {
          return katex.renderToString(p.slice(1, -1), { throwOnError: false });
        } catch {
          return esc(p);
        }
      }
      return esc(p)
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/__(.+?)__/g, '<mark>$1</mark>')
        .replace(/_(.+?)_/g, '<em>$1</em>');
    })
    .join('');
}

export function md(src: string): string {
  const lines = src.split('\n');
  let html = '';
  let list = false;
  for (const raw of lines) {
    const line = raw.trimEnd();
    if (line.startsWith('- ')) {
      if (!list) { html += '<ul>'; list = true; }
      html += `<li>${inline(line.slice(2))}</li>`;
      continue;
    }
    if (list) { html += '</ul>'; list = false; }
    if (!line.trim()) continue;
    if (line.startsWith('> ')) html += `<p class="note">${inline(line.slice(2))}</p>`;
    else if (line.startsWith('= ')) html += `<p class="board-line">${inline(line.slice(2))}</p>`;
    else if (line.startsWith('# ')) html += `<h3>${inline(line.slice(2))}</h3>`;
    else html += `<p>${inline(line)}</p>`;
  }
  if (list) html += '</ul>';
  return html;
}

export const mdInline = inline;
