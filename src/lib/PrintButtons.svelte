<script lang="ts">
  import type { Topic } from '../content/types';
  import { printTopic } from './print.svelte';
  import { sfx } from './sound';

  let { topic, small = true, dark = false }: { topic: Topic; small?: boolean; dark?: boolean } = $props();

  let open = $state(false);
  let btn = $state<HTMLButtonElement>();
  let pos = $state({ top: 0, left: 0 });

  // El menú se coloca "fijo" en pantalla para que no lo recorte la ventana
  function toggle() {
    sfx.click();
    if (!open && btn) {
      const r = btn.getBoundingClientRect();
      const w = 260;
      const left = Math.max(8, Math.min(r.right - w, innerWidth - w - 8));
      const below = r.bottom + 6;
      pos = { top: below + 130 > innerHeight ? Math.max(8, r.top - 136) : below, left };
    }
    open = !open;
  }
  const hasEx = $derived(topic.exercises.length > 0 || topic.test.length > 0);

  function pick(solutions: boolean) {
    open = false;
    printTopic('ejercicios', topic.id, solutions);
  }
</script>

<svelte:window
  onclick={(e) => { if (open && !(e.target as HTMLElement).closest('.printbtns')) open = false; }}
  onresize={() => (open = false)}
/>

<span class="printbtns" class:dark>
  <button class="btn" class:small onclick={() => printTopic('temario', topic.id)} title="Imprimir la explicación del tema">🖨️ Temario</button>
  {#if hasEx}
    <span class="wrap">
      <button bind:this={btn} class="btn" class:small class:on={open} onclick={toggle} title="Imprimir los ejercicios del tema">🖨️ Ejercicios ▾</button>
      {#if open}
        <div class="pop" style="top:{pos.top}px; left:{pos.left}px">
          <button onclick={() => pick(false)}><b>Hoja de ejercicios</b><small>Sin soluciones, para hacerla en papel</small></button>
          <button onclick={() => pick(true)}><b>Con soluciones al final</b><small>Para corregir después</small></button>
        </div>
      {/if}
    </span>
  {/if}
</span>

<style>
  .printbtns { display: inline-flex; gap: 8px; flex-wrap: wrap; }
  .wrap { position: relative; display: inline-flex; }
  .btn.on { background: var(--ink); color: var(--paper); }
  .dark .btn { color: var(--ink); }
  .pop {
    position: fixed; z-index: 300; width: 260px;
    background: var(--paper); border: var(--border); box-shadow: var(--shadow); padding: 4px 0;
    animation: drop 0.14s ease-out; transform-origin: top; color: var(--ink);
  }
  @keyframes drop { from { transform: scaleY(0.6); opacity: 0; } }
  .pop button {
    display: flex; flex-direction: column; align-items: flex-start; width: 100%; text-align: left;
    background: none; border: 0; padding: 8px 14px; cursor: pointer; font-family: var(--font-pixel);
  }
  .pop small { font-family: var(--font-text); font-size: 12px; opacity: 0.75; }
  .pop button:hover { background: var(--ink); color: var(--paper); }
</style>
