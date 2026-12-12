<script lang="ts">
  import type { Topic } from '../content/types';
  import type { Subject } from '../content/subjects';
  import Jarvis from '../lib/Jarvis.svelte';
  import Bubble from '../lib/Bubble.svelte';
  import { md } from '../lib/render';
  import { sfx } from '../lib/sound';
  import { track } from '../lib/track';
  import PrintButtons from '../lib/PrintButtons.svelte';

  let { topic, subject, onpractice, ontest, onfaq, onvideo }: {
    topic: Topic; subject: Subject; onpractice: () => void; ontest: () => void; onfaq: () => void; onvideo?: () => void;
  } = $props();

  let i = $state(0);
  let dir = $state(1);
  const total = $derived(topic.steps.length);
  const step = $derived(topic.steps[i]);
  const end = $derived(i >= total);

  const practiceLabel = $derived(
    subject.kind === 'historia' && !topic.exercises.length ? 'Hacer el test' : subject.kind === 'ciencias' ? 'Ejercicios y test' : `Practicar (${topic.exercises.length} ejercicios)`,
  );

  $effect(() => {
    if (i < total) track({ type: 'lesson_step', subject: subject.id, topic: topic.id, item: String(i + 1) });
    else track({ type: 'lesson_done', subject: subject.id, topic: topic.id });
  });

  // Deslizar el dedo sobre la pizarra para pasar de paso (móvil y tablet)
  let sx = 0, sy = 0;
  function swipeStart(e: PointerEvent) { sx = e.clientX; sy = e.clientY; }
  function swipeEnd(e: PointerEvent) {
    if (e.pointerType === 'mouse') return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
  }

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
  <div class="board" onpointerdown={swipeStart} onpointerup={swipeEnd} role="region" aria-label="Pizarra">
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

  <div class="tutor">
    <Jarvis mood={end ? 'riendo' : (step.mood ?? 'contento')} size={120} />
    <Bubble adapt text={end ? '¡Lo has hecho genial! ¿Practicamos?' : (step.say ?? (i === 0 ? topic.intro : 'Lee con calma. Cuando lo tengas, pulsa **Siguiente**.'))} side="top" />
  </div>
  <div class="nav">
    <button class="btn" disabled={i === 0} onclick={() => go(-1)}>← Atrás</button>
    <button class="btn primary" disabled={end} onclick={() => go(1)}>Siguiente →</button>
  </div>
  <div class="print">{#if topic.video && onvideo}<button class="btn small" onclick={onvideo}>🎬 Ver el vídeo</button>{/if}<PrintButtons {topic} /></div>
  {#if topic.demo}
    <p class="demo">Tema de ejemplo: la explicación es general y puede variar respecto a tu libro.</p>
  {:else if topic.source}
    <p class="demo">📖 {topic.source}</p>
  {/if}
</div>

<style>
  .lesson {
    display: grid; grid-template-columns: 1fr 260px; grid-template-rows: auto auto auto 1fr;
    grid-template-areas: 'board tutor' 'board nav' 'board print' 'board demo';
    gap: 18px 22px; padding: 22px; min-height: 520px;
  }
  .board { grid-area: board; touch-action: pan-y; }
  .tutor { grid-area: tutor; display: flex; flex-direction: column; align-items: center; gap: 18px; }
  .tutor :global(.bubble) { width: 100%; }
  .nav { grid-area: nav; align-self: start; }
  .demo { grid-area: demo; align-self: start; }
  .print { grid-area: print; display: flex; justify-content: center; gap: 8px; flex-wrap: wrap; }
  .board {
    background: var(--ink); color: var(--paper); border-radius: 10px; padding: 22px 28px 16px;
    border: 6px solid #3a342d; box-shadow: inset 0 0 0 2px #00000055, var(--shadow);
    display: flex; flex-direction: column; overflow: hidden; position: relative;
    background-image: radial-gradient(#ffffff08 1px, transparent 1px); background-size: 6px 6px;
  }
  .chalk-top span:last-child { white-space: nowrap; }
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
  .nav { display: flex; gap: 10px; width: 100%; }
  .nav .btn { flex: 1; white-space: nowrap; padding: 8px 10px; }
  .demo { font-size: 13px; opacity: 0.7; text-align: center; margin: 0; }
  .content :global(.board-line) { overflow-x: auto; overflow-y: hidden; }
  @media (max-width: 860px) {
    .lesson { grid-template-columns: 1fr; grid-template-rows: none; grid-template-areas: 'tutor' 'board' 'nav' 'print' 'demo'; gap: 14px; padding: 16px; min-height: 0; }
    .tutor { flex-direction: row; align-items: center; gap: 22px; }
    .tutor :global(.face) { width: 84px; height: auto; flex: none; }
    .tutor :global(.bubble) { flex: 1; }
    .nav { position: sticky; bottom: 0; z-index: 3; background: var(--paper); padding: 10px 0; margin: -10px 0; border-top: 2px dashed #1b191733; }
    .nav .btn { padding: 12px 10px; font-size: 17px; }
  }
  @media (max-width: 640px) {
    .lesson { padding: 10px 10px 0; gap: 10px; }
    .tutor { gap: 18px; }
    .tutor :global(.face) { width: 62px; }
    .board { padding: 14px 14px 10px; border-width: 4px; }
    .chalk-top { font-size: 12px; gap: 8px; }
    .chalk-top span:first-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    h2 { font-size: 21px; margin: 6px 0 10px; }
    .content { font-size: 16.5px; line-height: 1.55; }
    .content :global(.board-line) { font-size: 19px; }
    .content :global(ul) { padding-left: 20px; }
    .endbtns .btn { flex: 1 1 100%; }
    .dots { gap: 6px; }
    .d { width: 12px; height: 12px; }
    .demo { padding-bottom: 12px; }
  }
</style>
