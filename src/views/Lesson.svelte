<script lang="ts">
  import type { Topic } from '../content/types';
  import type { Subject } from '../content/subjects';
  import Jarvis from '../lib/Jarvis.svelte';
  import Bubble from '../lib/Bubble.svelte';
  import { md } from '../lib/render';
  import { sfx } from '../lib/sound';
  import { track } from '../lib/track';

  let { topic, subject, onpractice, ontest, onfaq }: {
    topic: Topic; subject: Subject; onpractice: () => void; ontest: () => void; onfaq: () => void;
  } = $props();

  let i = $state(0);
  let dir = $state(1);
  const total = $derived(topic.steps.length);
  const step = $derived(topic.steps[i]);
  const end = $derived(i >= total);

  const practiceLabel = $derived(
    subject.kind === 'historia' ? 'Hacer el test' : subject.kind === 'ciencias' ? 'Ejercicios y test' : `Practicar (${topic.exercises.length} ejercicios)`,
  );

  $effect(() => {
    if (i < total) track({ type: 'lesson_step', subject: subject.id, topic: topic.id, item: String(i + 1) });
    else track({ type: 'lesson_done', subject: subject.id, topic: topic.id });
  });

  function go(d: number) {
    const n = i + d;
    if (n < 0 || n > total) return;
    dir = d;
    d > 0 ? sfx.next() : sfx.back();
    i = n;
  }
</script>

<svelte:window onkeydown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }} />

<div class="lesson">
  <div class="board">
    <div class="chalk-top pixel">
      <span>{topic.unit} · {topic.title}</span>
      <span>{end ? '✓' : `${i + 1} / ${total}`}</span>
    </div>

    {#key i}
      <div class="slide" style="--dir:{dir}">
        {#if !end}
          <h2 class="pixel">{step.title}</h2>
          <div class="content">{@html md(step.body)}</div>
          {#if step.svg}<div class="figure">{@html step.svg}</div>{/if}
        {:else}
          <h2 class="pixel">¡Explicación terminada! 🎉</h2>
          <div class="content">
            <p>Ya has visto todo el tema. Ahora toca lo más importante: <strong>practicar</strong>.</p>
            {#if subject.kind === 'mates' || subject.kind === 'ciencias'}
              <p class="note">Ten a mano <strong>folio y lápiz</strong> ✏️: cada ejercicio lo harás primero en papel.</p>
            {/if}
          </div>
          <div class="endbtns">
            {#if topic.exercises.length}<button class="btn primary" onclick={onpractice}>{practiceLabel} →</button>{/if}
            {#if topic.test.length}<button class="btn" onclick={ontest}>Test del tema</button>{/if}
            {#if topic.faq.length}<button class="btn" onclick={onfaq}>Dudas frecuentes</button>{/if}
            <button class="btn" onclick={() => go(-total)}>↺ Ver otra vez</button>
          </div>
        {/if}
      </div>
    {/key}

    <div class="dots">
      {#each topic.steps as _, k}
        <button class="d" class:on={k === i} class:seen={k < i} onclick={() => { dir = k > i ? 1 : -1; sfx.click(); i = k; }} aria-label="Paso {k + 1}"></button>
      {/each}
    </div>
  </div>

  <aside class="side">
    <Jarvis mood={end ? 'riendo' : (step.mood ?? 'contento')} size={120} />
    <Bubble text={end ? '¡Lo has hecho genial! ¿Practicamos?' : (step.say ?? (i === 0 ? topic.intro : 'Lee con calma. Cuando lo tengas, pulsa **Siguiente**.'))} side="top" />
    <div class="nav">
      <button class="btn" disabled={i === 0} onclick={() => go(-1)}>← Atrás</button>
      <button class="btn primary" disabled={end} onclick={() => go(1)}>Siguiente →</button>
    </div>
    {#if topic.demo}
      <p class="demo">Tema de ejemplo: la explicación es general y puede variar respecto a tu libro.</p>
    {:else if topic.source}
      <p class="demo">📖 {topic.source}</p>
    {/if}
  </aside>
</div>

<style>
  .lesson { display: grid; grid-template-columns: 1fr 260px; gap: 22px; padding: 22px; min-height: 520px; }
  .board {
    background: var(--ink); color: var(--paper); border-radius: 10px; padding: 22px 28px 16px;
    border: 6px solid #3a342d; box-shadow: inset 0 0 0 2px #00000055, var(--shadow);
    display: flex; flex-direction: column; overflow: hidden; position: relative;
    background-image: radial-gradient(#ffffff08 1px, transparent 1px); background-size: 6px 6px;
  }
  .chalk-top { display: flex; justify-content: space-between; color: var(--accent); font-size: 15px; border-bottom: 2px dashed #ffffff33; padding-bottom: 8px; }
  .slide { flex: 1; animation: slide 0.35s cubic-bezier(0.2, 0.9, 0.3, 1); padding-top: 10px; }
  @keyframes slide { from { transform: translateX(calc(var(--dir) * 40px)); opacity: 0; } }
  h2 { font-weight: 400; font-size: 28px; color: var(--accent); margin: 8px 0 14px; }
  .content { font-size: 20px; line-height: 1.6; }
  .content :global(p) { margin: 8px 0; }
  .content :global(strong) { color: #ffd88a; }
  .content :global(mark) { background: var(--accent); color: #fff; padding: 0 4px; }
  .content :global(.note) { border-left: 5px solid var(--accent); background: #ffffff10; padding: 8px 14px; border-radius: 0 6px 6px 0; }
  .content :global(.board-line) { text-align: center; font-size: 26px; margin: 12px 0; }
  .content :global(.katex) { color: #fff; }
  .content :global(ul) { margin: 6px 0; padding-left: 26px; }
  .content :global(li) { margin: 4px 0; }
  .content :global(h3) { font-family: var(--font-pixel); font-weight: 400; color: var(--accent); margin: 14px 0 4px; }
  .figure { margin: 14px auto 0; max-width: 560px; }
  .figure :global(svg) { width: 100%; height: auto; }
  .endbtns { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 18px; }
  .endbtns .btn { color: var(--ink); }
  .endbtns .btn.primary { color: #fff; }
  .dots { display: flex; gap: 8px; justify-content: center; padding-top: 12px; }
  .d { width: 14px; height: 14px; border: 2px solid var(--paper); background: transparent; padding: 0; cursor: pointer; transition: all 0.2s; }
  .d.seen { background: #ffffff55; }
  .d.on { background: var(--accent); border-color: var(--accent); transform: scale(1.3) rotate(45deg); }
  .side { display: flex; flex-direction: column; align-items: center; gap: 18px; }
  .side :global(.bubble) { width: 100%; }
  .nav { display: flex; gap: 10px; width: 100%; }
  .nav .btn { flex: 1; white-space: nowrap; padding: 8px 10px; }
  .demo { font-size: 13px; opacity: 0.7; text-align: center; margin: 0; }
  @media (max-width: 860px) { .lesson { grid-template-columns: 1fr; } }
</style>
