<script lang="ts">
  import { tick } from 'svelte';
  import { print, clearPrint } from '../lib/print.svelte';
  import { topicById } from '../content';
  import { subjectById } from '../content/subjects';
  import type { Exercise } from '../content/types';
  import { md, mdInline } from '../lib/render';
  import { FACES } from '../lib/faces';
  import { CREDITS } from '../lib/credits';

  const NAME = (import.meta.env.VITE_ALUMNA as string | undefined)?.trim() ?? '';

  const job = $derived(print.job);
  const topic = $derived(job ? topicById(job.topic) : undefined);
  const subject = $derived(topic ? subjectById(topic.subject) : undefined);
  const today = new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
  const face = FACES.contento;
  const vb = face.vb.split(' ').map(Number);

  // Barajado estable (siempre igual para el mismo ejercicio) para unir/ordenar/clasificar
  function seeded<T>(arr: T[], seed: string): T[] {
    let h = 2166136261;
    for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      const j = Math.abs(h) % (i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    if (a.length > 1 && a.every((x, i) => x === arr[i])) a.reverse();
    return a;
  }
  const L = (i: number) => String.fromCharCode(65 + i);
  const fillHtml = (t: string) => t.split('___').map((p) => mdInline(p)).join('<span class="gapline"></span>');
  const accepted = (a: string | string[]) => (Array.isArray(a) ? a.join(' / ') : a);
  const isCalc = $derived(subject?.kind === 'mates' || subject?.kind === 'ciencias');

  // Las opciones se barajan (de forma estable) para que la buena no sea siempre la A
  function opts(options: string[], answer: number, seed: string) {
    const order = seeded(options.map((_, i) => i), seed);
    return { options: order.map((i) => options[i]), answer: order.indexOf(answer) };
  }
  function matchRight(ex: Extract<Exercise, { type: 'match' }>) { return seeded(ex.pairs.map((p) => p[1]), ex.id); }

  // Cuando hay trabajo, esperamos a que se pinte (y a las fuentes) y abrimos el diálogo de imprimir
  $effect(() => {
    if (!job) return;
    let done = false;
    const finish = () => { if (!done) { done = true; clearPrint(); } };
    addEventListener('afterprint', finish, { once: true });
    tick()
      .then(() => (document.fonts?.ready ?? Promise.resolve()))
      .then(() => new Promise((r) => setTimeout(r, 150)))
      .then(() => window.print());
    return () => removeEventListener('afterprint', finish);
  });
</script>

{#if job && topic && subject}
  <div class="print-root" style="--pc:{subject.color}; --ps:{subject.soft}; --pd:{subject.deep}">
    <header class="head">
      <svg viewBox={face.vb} width="54" height="37" aria-hidden="true">
        <rect x={vb[0] + 60} y={vb[1] + 20} width="260" height="170" fill="#1b1917" />
        <path d={face.d} fill="#d97757" />
      </svg>
      <div class="ht">
        <div class="kicker">J.A.R.V.I.S. · ジャーヴィス · {subject.name}</div>
        <h1>{topic.title}</h1>
        <div class="sub">{topic.unit}{topic.source ? ` · ${topic.source}` : ''} · {job.kind === 'temario' ? 'Temario' : job.solutions ? 'Ejercicios con soluciones' : 'Hoja de ejercicios'}</div>
      </div>
      <div class="who">
        <div>Nombre: <span class="line">{NAME}</span></div>
        <div>Fecha: <span class="line">{job.kind === 'temario' ? today : ''}</span></div>
      </div>
    </header>
    {#if topic.demo}<p class="demo">Tema de ejemplo: la explicación es general y puede variar respecto a tu libro.</p>{/if}

    {#if job.kind === 'temario'}
      <!-- ───────── TEMARIO ───────── -->
      {#each topic.steps as st, i}
        <section class="step">
          <h2><span class="n">{i + 1}</span>{st.title}</h2>
          <div class="body">{@html md(st.body)}</div>
          {#if st.svg}<div class="fig">{@html st.svg}</div>{/if}
        </section>
      {/each}
      {#if topic.faq.length}
        <section class="step faq">
          <h2><span class="n">?</span>Dudas frecuentes</h2>
          {#each topic.faq as f}
            <div class="qa"><p class="q">{@html mdInline(f.q)}</p><div class="a">{@html md(f.a)}</div></div>
          {/each}
        </section>
      {/if}

    {:else}
      <!-- ───────── EJERCICIOS ───────── -->
      {#if isCalc && topic.exercises.length}
        <p class="instr">✏️ Resuelve cada ejercicio con todos los pasos en el recuadro. Al terminar, compruébalo en JARVIS.</p>
      {/if}
      {#if topic.exercises.length}
        <h2 class="sec">Ejercicios</h2>
        <ol class="exs">
          {#each topic.exercises as ex, ei}
            <li class="ex"><span class="num">{ei + 1}</span>
              <div class="prompt">{@html mdInline(ex.prompt)}</div>
              {#if ex.type === 'numeric'}
                {#if isCalc}<div class="workbox"></div>{/if}
                <div class="ans">{ex.label ?? 'Resultado'}{(ex.label ?? '').trim().endsWith('=') ? '' : ':'} <span class="line long"></span> {ex.unit ?? ''}</div>
              {:else if ex.type === 'choice'}
                <ul class="opts">{#each opts(ex.options, ex.answer, ex.id).options as o, k}<li><span class="box"></span><b>{L(k)}</b> {@html mdInline(o)}</li>{/each}</ul>
              {:else if ex.type === 'fill'}
                <p class="filltxt">{@html fillHtml(ex.text)}</p>
              {:else if ex.type === 'match'}
                <div class="match">
                  <ol class="ml">{#each ex.pairs as p}<li>{@html mdInline(p[0])} <span class="line short"></span></li>{/each}</ol>
                  <ul class="mr">{#each matchRight(ex) as r, k}<li><b>{L(k)}</b> {@html mdInline(r)}</li>{/each}</ul>
                </div>
                <p class="tip">Escribe en cada hueco la letra que corresponde.</p>
              {:else if ex.type === 'order'}
                <ul class="opts">{#each seeded(ex.items, ex.id) as it}<li><span class="box num"></span>{@html mdInline(it)}</li>{/each}</ul>
                <p class="tip">Numera del 1 al {ex.items.length} en el orden correcto.</p>
              {:else if ex.type === 'write'}
                <div class="lines" style="--n:{ex.lines ?? 6}"></div>
              {:else if ex.type === 'classify'}
                <p class="items">{#each seeded(ex.groups.flatMap((g) => g.items), ex.id) as it, k}{k ? ' · ' : ''}{@html mdInline(it)}{/each}</p>
                <table class="groups"><thead><tr>{#each ex.groups as g}<th>{g.name}</th>{/each}</tr></thead>
                  <tbody><tr>{#each ex.groups as _}<td></td>{/each}</tr></tbody></table>
              {/if}
            </li>
          {/each}
        </ol>
      {/if}

      {#if topic.test.length}
        <h2 class="sec">Test</h2>
        <ol class="exs test">
          {#each topic.test as q, qi}
            <li class="ex"><span class="num">{qi + 1}</span>
              <div class="prompt">{@html mdInline(q.q)}</div>
              <ul class="opts">{#each opts(q.options, q.answer, topic.id + qi).options as o, k}<li><span class="box"></span><b>{L(k)}</b> {@html mdInline(o)}</li>{/each}</ul>
            </li>
          {/each}
        </ol>
      {/if}

      {#if job.solutions}
        <section class="solutions">
          <h2 class="sec">Soluciones</h2>
          {#if topic.exercises.length}
            <ol class="sols">
              {#each topic.exercises as ex, ei}
                <li><span class="num">{ei + 1}</span>
                  <div class="sa">
                    {#if ex.type === 'numeric'}<b>{ex.label ?? 'Resultado'} {ex.answer}{ex.unit ? ' ' + ex.unit : ''}</b>
                    {:else if ex.type === 'choice'}<b>{L(opts(ex.options, ex.answer, ex.id).answer)}</b> · {@html mdInline(ex.options[ex.answer])}
                    {:else if ex.type === 'fill'}{#each ex.answers as a, k}{k ? ' · ' : ''}<b>{a && accepted(a)}</b>{/each}
                    {:else if ex.type === 'match'}{#each ex.pairs as p, k}{k ? ' · ' : ''}<b>{k + 1}–{L(matchRight(ex).indexOf(p[1]))}</b>{/each}
                    {:else if ex.type === 'order'}{#each ex.items as it, k}{k ? ' → ' : ''}{@html mdInline(it)}{/each}
                    {:else if ex.type === 'classify'}{#each ex.groups as g, k}{k ? ' | ' : ''}<b>{g.name}:</b> {g.items.join(', ')}{/each}
                    {:else if ex.type === 'write'}<b>Ejemplos:</b> {#each ex.model as m, k}{k ? ' · ' : ''}{@html mdInline(m)}{/each}
                    {/if}
                  </div>
                  {#if ex.solution.length}
                    <div class="steps">{#each ex.solution as s}{@html md(s)}{/each}</div>
                  {/if}
                </li>
              {/each}
            </ol>
          {/if}
          {#if topic.test.length}
            <h3>Test</h3>
            <ol class="sols">
              {#each topic.test as q, qi}
                <li><span class="num">{qi + 1}</span><div class="sa"><b>{L(opts(q.options, q.answer, topic.id + qi).answer)}</b> · {@html mdInline(q.options[q.answer])}</div><div class="steps">{@html md(q.why)}</div></li>
              {/each}
            </ol>
          {/if}
        </section>
      {/if}
    {/if}

    <footer class="foot">{CREDITS.author} · by {CREDITS.by} · {CREDITS.version}</footer>
  </div>
{/if}

<style>
  .print-root { display: none; }

  @media print {
    @page { size: A4; margin: 14mm 14mm 16mm; }
    .print-root {
      display: block; color: #1b1917; background: #fff; font-family: var(--font-text); font-size: 11pt; line-height: 1.45;
      -webkit-print-color-adjust: exact; print-color-adjust: exact;
    }
    .head { display: flex; gap: 12px; align-items: center; border-bottom: 3px solid #1b1917; padding-bottom: 8px; margin-bottom: 10px; }
    .head svg { flex: none; }
    .ht { flex: 1; min-width: 0; }
    .kicker { font-family: var(--font-pixel); font-size: 9pt; color: var(--pd); letter-spacing: 0.04em; }
    h1 { font-family: var(--font-pixel); font-weight: 400; font-size: 19pt; margin: 0; line-height: 1.15; }
    .sub { font-size: 9pt; opacity: 0.75; }
    .who { font-size: 9.5pt; display: grid; gap: 6px; min-width: 52mm; }
    .line { display: inline-block; min-width: 38mm; border-bottom: 1px solid #1b1917; padding: 0 2px; }
    .line.long { min-width: 50mm; }
    .line.short { min-width: 14mm; }
    .demo { font-size: 8.5pt; font-style: italic; opacity: 0.7; margin: 0 0 8px; }

    .step { break-inside: avoid; margin: 0 0 12px; padding: 8px 12px 6px; border: 1.5px solid #1b1917; border-radius: 8px; }
    .step h2 { font-family: var(--font-pixel); font-weight: 400; font-size: 13.5pt; margin: 0 0 4px; display: flex; gap: 8px; align-items: center; color: var(--pd); }
    .n { display: inline-grid; place-items: center; min-width: 22px; height: 22px; background: var(--pc); color: #fff; font-size: 10pt; border: 1.5px solid #1b1917; }
    .body :global(p) { margin: 4px 0; }
    .body :global(.note) { border-left: 4px solid var(--pc); background: var(--ps); padding: 4px 10px; }
    .body :global(.board-line) { text-align: center; font-size: 13pt; margin: 6px 0; }
    .body :global(ul) { margin: 4px 0; padding-left: 20px; }
    .body :global(mark) { background: var(--ps); }
    .fig { background: #1b1917; border-radius: 6px; padding: 8px; max-width: 110mm; margin: 6px auto 2px; }
    .fig :global(svg) { width: 100%; height: auto; display: block; }
    .qa { margin: 6px 0; }
    .qa .q { font-weight: 700; margin: 0; }
    .qa .a :global(p) { margin: 2px 0 0; }

    .instr { font-size: 10pt; background: var(--ps); border: 1.5px dashed #1b1917; padding: 6px 10px; border-radius: 6px; margin: 0 0 8px; }
    .sec { font-family: var(--font-pixel); font-weight: 400; font-size: 14pt; margin: 12px 0 6px; padding: 2px 8px; background: var(--pc); color: #fff; display: inline-block; border: 1.5px solid #1b1917; }
    .exs, .sols { list-style: none; margin: 0; padding: 0; }
    .exs > li, .sols > li { position: relative; padding-left: 30px; }
    .exs > li { break-inside: avoid; margin: 0 0 12px; }
    .num {
      position: absolute; left: 0; top: 1px; min-width: 21px; height: 21px; display: grid; place-items: center;
      font-family: var(--font-pixel); font-size: 10pt; color: #fff; background: var(--pc); border: 1.5px solid #1b1917;
    }
    .prompt { font-weight: 700; }
    .workbox {
      height: 38mm; margin: 6px 0; border: 1.5px solid #1b1917; border-radius: 4px;
      background-image: linear-gradient(#0000001a 1px, transparent 1px), linear-gradient(90deg, #0000001a 1px, transparent 1px);
      background-size: 5mm 5mm;
    }
    .ans { margin-top: 4px; }
    .opts { list-style: none; padding: 0; margin: 4px 0 0; display: grid; gap: 3px; }
    .opts li { display: flex; gap: 8px; align-items: baseline; }
    .box { width: 11px; height: 11px; border: 1.5px solid #1b1917; display: inline-block; flex: none; transform: translateY(1px); }
    .box.num { width: 18px; height: 16px; }
    .filltxt { line-height: 2.1; margin: 4px 0 0; }
    .filltxt :global(.gapline) { display: inline-block; width: 30mm; border-bottom: 1px solid #1b1917; margin: 0 3px; }
    .lines { height: calc(var(--n) * 9mm); margin-top: 6px; background-image: repeating-linear-gradient(transparent 0 calc(9mm - 1px), #1b191755 calc(9mm - 1px) 9mm); }
    .match { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 18px; margin-top: 4px; }
    .ml { margin: 0; padding-left: 18px; }
    .mr { list-style: none; margin: 0; padding: 0; }
    .ml li, .mr li { margin: 0 0 4px; }
    .tip { font-size: 9pt; opacity: 0.7; margin: 3px 0 0; }
    .items { margin: 4px 0; }
    .groups { width: 100%; border-collapse: collapse; margin-top: 4px; }
    .groups th { border: 1.5px solid #1b1917; background: var(--ps); padding: 3px; font-family: var(--font-pixel); font-weight: 400; }
    .groups td { border: 1.5px solid #1b1917; height: 26mm; }

    .solutions { break-before: page; }
    .solutions h3 { font-family: var(--font-pixel); font-weight: 400; margin: 10px 0 4px; }
    .sols > li { break-inside: avoid; margin: 0 0 8px; }
    .sa { font-size: 10.5pt; }
    .steps { font-size: 10pt; border-left: 3px solid var(--pc); padding-left: 8px; margin-top: 2px; }
    .steps :global(p) { margin: 1px 0; }
    .steps :global(.board-line) { margin: 1px 0; }

    .foot { margin-top: 14px; padding-top: 6px; border-top: 1px dotted #1b1917; font-family: var(--font-pixel); font-size: 8pt; text-align: center; opacity: 0.7; }
  }
</style>
