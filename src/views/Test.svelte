<script lang="ts">
  import type { TestQ } from '../content/types';
  import type { Mood } from '../lib/faces';
  import Jarvis from '../lib/Jarvis.svelte';
  import Bubble from '../lib/Bubble.svelte';
  import { mdInline, md } from '../lib/render';
  import { sfx } from '../lib/sound';
  import { track } from '../lib/track';
  import { shuffle } from '../lib/answer';

  let { questions, subject = null, topic = null, title = 'Test', ondone }: {
    questions: (TestQ & { from?: string })[]; subject?: string | null; topic?: string | null; title?: string; ondone: () => void;
  } = $props();

  // Barajamos las opciones de cada pregunta (manteniendo cuál es la buena)
  const qs = questions.map((q) => {
    const order = shuffle(q.options.map((_, i) => i));
    return { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
  });

  let i = $state(0);
  let picked = $state<number | null>(null);
  let score = $state(0);
  let wrong = $state<number[]>([]);
  let mood = $state<Mood>('decidido');
  let say = $state(`**${title}**: ${qs.length} preguntas. Lee bien cada una antes de contestar. ¡Allá vamos!`);
  const done = $derived(i >= qs.length);
  const q = $derived(qs[i]);

  function choose(k: number) {
    if (picked !== null) return;
    picked = k;
    const ok = k === q.answer;
    if (ok) { score++; sfx.ok(); mood = 'riendo'; say = '¡Correcto! ✓'; }
    else { sfx.ko(); wrong = [...wrong, i]; mood = 'pensativo'; say = 'No es esa. Lee la explicación: así la próxima no se te escapa.'; }
    track({ type: 'exercise', subject: subject ?? q.from ?? null, topic, item: `test-${i + 1}`, correct: ok, data: { test: true, q: q.q } });
  }

  function next() {
    sfx.next();
    picked = null;
    i++;
    if (i >= qs.length) {
      const pct = score / qs.length;
      mood = pct >= 0.8 ? 'riendo' : pct >= 0.5 ? 'contento' : 'triste';
      say = pct === 1 ? '¡Pleno! Eres una máquina 🤖✨' : pct >= 0.8 ? '¡Muy bien! Tema casi dominado.' : pct >= 0.5 ? 'Aprobado. Repasa las que has fallado y sacarás más.' : 'Hoy ha costado, pero ahora sabes qué repasar. ¡Volvemos a intentarlo cuando quieras!';
      track({ type: 'test', subject, topic, score, total: qs.length, data: { title } });
    } else { mood = 'decidido'; say = `Pregunta ${i + 1}.`; }
  }
</script>

<div class="test">
  <aside><Jarvis {mood} size={110} /><Bubble adapt text={say} side="top" /></aside>
  <div class="main">
    {#if !done}
      <div class="bar"><div class="fill" style="width:{(i / qs.length) * 100}%"></div><span class="pixel">{i + 1}/{qs.length}</span></div>
      {#key i}
        <div class="card">
          <p class="q">{@html mdInline(q.q)}</p>
          <div class="opts">
            {#each q.options as o, k}
              <button class="opt" class:ok={picked !== null && k === q.answer} class:ko={picked === k && k !== q.answer}
                disabled={picked !== null} onclick={() => choose(k)}>
                <b class="pixel">{String.fromCharCode(65 + k)}</b><span>{@html mdInline(o)}</span>
              </button>
            {/each}
          </div>
          {#if picked !== null}
            <div class="why">{@html md(q.why)}</div>
            <div class="row"><button class="btn primary" onclick={next}>{i + 1 < qs.length ? 'Siguiente →' : 'Ver nota →'}</button></div>
          {/if}
        </div>
      {/key}
    {:else}
      <div class="card end">
        <div class="grade pixel">{Math.round((score / qs.length) * 100) / 10}<small> / 10</small></div>
        <p>{score} aciertos de {qs.length} preguntas.</p>
        {#if wrong.length}
          <p><b>Para repasar:</b></p>
          <ul>{#each wrong as w}<li>{@html mdInline(qs[w].q)}</li>{/each}</ul>
        {/if}
        <div class="row"><button class="btn primary" onclick={ondone}>Terminar</button></div>
      </div>
    {/if}
  </div>
</div>

<style>
  .test { display: grid; grid-template-columns: 240px 1fr; gap: 22px; padding: 22px; }
  aside { display: flex; flex-direction: column; align-items: center; gap: 20px; }
  .main { display: flex; flex-direction: column; gap: 14px; }
  .bar { position: relative; height: 26px; border: var(--border); background: #fff; }
  .bar .fill { height: 100%; background: var(--accent); transition: width 0.4s; background-image: repeating-linear-gradient(45deg, #ffffff33 0 6px, transparent 6px 12px); }
  .bar span { position: absolute; right: 8px; top: 0; }
  .card { background: #fff; border: var(--border); border-radius: 12px; padding: 22px; box-shadow: var(--shadow); animation: pop-in 0.25s; }
  .q { font-size: 21px; font-weight: 700; margin-top: 0; }
  .opts { display: grid; gap: 10px; }
  .opt { display: flex; gap: 12px; align-items: center; text-align: left; background: var(--paper); border: var(--border); border-radius: 10px; padding: 10px 14px; cursor: pointer; box-shadow: 3px 3px 0 var(--ink); font-size: 18px; transition: background 0.15s, transform 0.08s; }
  .opt:hover:not(:disabled) { background: var(--accent-soft); }
  .opt:active:not(:disabled) { transform: translate(3px, 3px); box-shadow: none; }
  .opt b { border: 2px solid currentColor; border-radius: 4px; width: 28px; height: 28px; display: grid; place-items: center; flex: none; }
  .opt.ok { background: #d6f2e3; animation: pop-in 0.3s; }
  .opt.ko { background: #fbd9d5; animation: shake 0.35s; }
  .opt:disabled { cursor: default; }
  .why { margin-top: 14px; padding: 10px 14px; border-left: 5px solid var(--accent); background: var(--paper); }
  .row { display: flex; justify-content: flex-end; gap: 10px; margin-top: 12px; }
  .grade { font-size: 72px; color: var(--accent); }
  .grade small { font-size: 28px; color: var(--ink); }
  @media (max-width: 860px) {
    .test { grid-template-columns: 1fr; gap: 14px; padding: 16px; }
    aside { flex-direction: row; gap: 22px; }
    aside :global(.face) { width: 84px; height: auto; }
    aside :global(.bubble) { flex: 1; }
  }
  @media (max-width: 640px) {
    .test { padding: 10px; gap: 12px; }
    aside { gap: 18px; }
    aside :global(.face) { width: 62px; }
    .card { padding: 14px; box-shadow: 4px 4px 0 var(--ink); }
    .q { font-size: 18px; }
    .opt { font-size: 16px; padding: 10px 12px; }
    .row .btn { width: 100%; padding: 12px; }
    .grade { font-size: 56px; }
  }
</style>
