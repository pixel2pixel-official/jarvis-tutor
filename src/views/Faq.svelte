<script lang="ts">
  import type { Topic } from '../content/types';
  import Jarvis from '../lib/Jarvis.svelte';
  import Bubble from '../lib/Bubble.svelte';
  import { md, mdInline } from '../lib/render';
  import { sfx } from '../lib/sound';
  import { track } from '../lib/track';

  let { topics }: { topics: Topic[] } = $props();
  let open = $state<string | null>(null);
  const items = $derived(topics.flatMap((t) => t.faq.map((f, i) => ({ ...f, key: `${t.id}-${i}`, topic: t }))));

  function toggle(it: (typeof items)[number]) {
    sfx.click();
    open = open === it.key ? null : it.key;
    if (open) track({ type: 'faq', subject: it.topic.subject, topic: it.topic.id, item: it.q });
  }
</script>

<div class="faq">
  <aside>
    <Jarvis mood="pensativo" size={110} />
    <Bubble adapt side="top" text={items.length ? 'Estas son las dudas que más suelen salir. Toca una para ver la respuesta.' : 'Todavía no tengo dudas preparadas aquí. Cuando Arturo me pase el temario, las añadiré.'} />
    <p class="tip">¿Tu duda no está? Apúntala en el folio y se la pasamos a JARVIS para la próxima sesión.</p>
  </aside>
  <div class="list">
    {#each items as it (it.key)}
      <div class="item" class:open={open === it.key}>
        <button class="q" onclick={() => toggle(it)}>
          <span class="pixel sign">{open === it.key ? '−' : '+'}</span>
          <span>{@html mdInline(it.q)}<small>{it.topic.title}</small></span>
        </button>
        {#if open === it.key}<div class="a">{@html md(it.a)}</div>{/if}
      </div>
    {/each}
  </div>
</div>

<style>
  .faq { display: grid; grid-template-columns: 240px 1fr; gap: 22px; padding: 22px; }
  aside { display: flex; flex-direction: column; align-items: center; gap: 18px; }
  .tip { font-size: 14px; opacity: 0.75; text-align: center; }
  .list { display: grid; gap: 10px; align-content: start; }
  .item { background: #fff; border: var(--border); border-radius: 10px; box-shadow: 3px 3px 0 var(--ink); overflow: hidden; }
  .q { display: flex; gap: 12px; width: 100%; text-align: left; background: none; border: 0; padding: 12px 16px; cursor: pointer; font-size: 18px; font-weight: 700; align-items: flex-start; }
  .q small { display: block; font-weight: 400; font-size: 13px; opacity: 0.6; }
  .q:hover { background: var(--accent-soft); }
  .sign { width: 22px; height: 22px; border: 2px solid var(--ink); display: grid; place-items: center; flex: none; }
  .open .sign { background: var(--accent); color: #fff; }
  .a { padding: 2px 18px 14px 50px; animation: pop-in 0.2s; }
  @media (max-width: 860px) {
    .faq { grid-template-columns: 1fr; padding: 16px; gap: 14px; }
    aside { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 10px 22px; }
    aside :global(.face) { width: 84px; height: auto; }
    .tip { grid-column: 1 / -1; margin: 0; }
  }
  @media (max-width: 640px) {
    .faq { padding: 10px; }
    aside :global(.face) { width: 62px; }
    .q { font-size: 16px; padding: 10px 12px; }
    .a { padding: 2px 14px 12px 14px; }
  }
</style>
