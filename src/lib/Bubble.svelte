<script lang="ts">
  import { mdInline } from './render';
  import { sfx } from './sound';

  let { text = '', side = 'left', speed = 18, adapt = false }: { text?: string; side?: 'left' | 'top'; speed?: number; adapt?: boolean } = $props();

  let box: HTMLDivElement;
  let typing = $state(false);
  let timer: ReturnType<typeof setInterval> | undefined;

  // Efecto "máquina de escribir" respetando negritas y fórmulas
  $effect(() => {
    const html = mdInline(text);
    clearInterval(timer);
    box.innerHTML = html;
    const nodes: { node: Text; full: string }[] = [];
    const walk = (el: Node) => {
      for (const n of Array.from(el.childNodes)) {
        if (n.nodeType === 3) {
          nodes.push({ node: n as Text, full: n.nodeValue ?? '' });
          (n as Text).nodeValue = '';
        } else if (n instanceof HTMLElement && !n.classList.contains('katex')) walk(n);
        else if (n instanceof HTMLElement) n.style.visibility = 'hidden';
      }
    };
    walk(box);
    const katexEls = Array.from(box.querySelectorAll<HTMLElement>('.katex'));
    let i = 0, c = 0;
    typing = true;
    const finish = () => {
      nodes.forEach((x) => (x.node.nodeValue = x.full));
      katexEls.forEach((k) => (k.style.visibility = ''));
      typing = false;
      clearInterval(timer);
    };
    skip = finish;
    timer = setInterval(() => {
      if (i >= nodes.length) return finish();
      const cur = nodes[i];
      c += 2;
      cur.node.nodeValue = cur.full.slice(0, c);
      if (c % 6 === 0) sfx.type();
      if (c >= cur.full.length) { i++; c = 0; katexEls.forEach((k) => { if (cur.node.compareDocumentPosition(k) & 4) return; k.style.visibility = ''; }); }
    }, speed);
    return () => clearInterval(timer);
  });

  let skip = () => {};
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="bubble {side}" class:adapt onclick={() => skip()} title={typing ? 'Clic para leerlo entero' : ''}>
  <div class="txt" bind:this={box}></div>
</div>

<style>
  .bubble {
    position: relative;
    background: #fff;
    border: var(--border);
    border-radius: 18px;
    padding: 14px 18px;
    box-shadow: var(--shadow);
    font-family: var(--font-text);
    font-size: 17px;
    line-height: 1.45;
    min-height: 54px;
    animation: pop-in 0.25s ease-out;
    cursor: default;
  }
  .bubble.left::before, .bubble.left::after {
    content: ''; position: absolute; left: -22px; top: 26px;
    border: 11px solid transparent; border-right: 14px solid var(--ink);
  }
  .bubble.left::after { left: -15px; top: 28px; border-width: 9px; border-right: 11px solid #fff; }
  .bubble.top::before, .bubble.top::after {
    content: ''; position: absolute; top: -22px; left: 40px;
    border: 11px solid transparent; border-bottom: 14px solid var(--ink);
  }
  .bubble.top::after { top: -15px; left: 42px; border-width: 9px; border-bottom: 11px solid #fff; }
  .txt :global(strong) { color: var(--accent-ink); }
  /* En pantallas estrechas JARVIS se pone al lado: la flecha pasa a la izquierda */
  @media (max-width: 860px) {
    .bubble.top.adapt::before { top: 18px; left: -22px; border: 11px solid transparent; border-right: 14px solid var(--ink); }
    .bubble.top.adapt::after { top: 20px; left: -15px; border: 9px solid transparent; border-right: 11px solid #fff; }
  }
  @media (max-width: 640px) {
    .bubble { font-size: 15px; padding: 10px 14px; border-radius: 14px; box-shadow: 4px 4px 0 var(--ink); }
  }
</style>
