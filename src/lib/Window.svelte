<script lang="ts">
  import type { Snippet } from 'svelte';
  import { sfx } from './sound';

  let {
    title,
    info = '',
    width = 900,
    height = '',
    onclose,
    children,
    variant = 'normal',
    drag = true,
  }: {
    title: string;
    info?: string;
    width?: number;
    height?: string;
    onclose?: () => void;
    children: Snippet;
    variant?: 'normal' | 'board' | 'popup';
    drag?: boolean;
  } = $props();

  let dx = $state(0), dy = $state(0);
  let closing = $state(false);
  let start: { x: number; y: number; dx: number; dy: number } | null = null;

  function down(e: PointerEvent) {
    if (!drag || (e.target as HTMLElement).closest('button') || innerWidth < 900) return;
    start = { x: e.clientX, y: e.clientY, dx, dy };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent) {
    if (!start) return;
    dx = start.dx + e.clientX - start.x;
    dy = start.dy + e.clientY - start.y;
  }
  function up() { start = null; }

  function close() {
    if (!onclose) return;
    sfx.close();
    closing = true;
    setTimeout(() => onclose?.(), 180);
  }
</script>

<section
  class="win {variant}"
  class:closing
  style="--w:{width}px; {height ? `height:${height};` : ''} translate:{dx}px {dy}px"
>
  <!-- Animación de apertura clásica: rectángulos que crecen -->
  <div class="zoom z1"></div><div class="zoom z2"></div>
  <header class="titlebar" role="toolbar" tabindex="-1" onpointerdown={down} onpointermove={move} onpointerup={up}>
    {#if onclose}
      <button class="closebox" onclick={close} aria-label="Cerrar ventana"><span></span></button>
    {/if}
    <div class="stripes"></div>
    <h2>{title}</h2>
    <div class="stripes"></div>
  </header>
  {#if info}
    <div class="info pixel">{info}</div>
  {/if}
  <div class="body">
    {@render children()}
  </div>
</section>

<style>
  .win {
    position: relative;
    width: min(var(--w), calc(100vw - 24px));
    max-height: min(calc(100dvh - 70px), 100%);
    display: flex;
    flex-direction: column;
    background: var(--paper);
    border: var(--border);
    box-shadow: 7px 7px 0 var(--ink);
    animation: win-open 0.32s cubic-bezier(0.2, 0.9, 0.3, 1.2);
  }
  .win.closing { animation: win-close 0.18s ease-in forwards; }
  @keyframes win-open {
    0% { transform: scale(0.2); opacity: 0; }
    60% { transform: scale(1.015); opacity: 1; }
    100% { transform: scale(1); }
  }
  @keyframes win-close {
    to { transform: scale(0.6) rotate(-2deg); opacity: 0; }
  }
  .zoom {
    position: absolute; inset: 0; border: 2px dashed var(--ink); pointer-events: none;
    animation: zoom 0.45s ease-out forwards; opacity: 0;
  }
  .z2 { animation-delay: 0.08s; }
  @keyframes zoom {
    0% { opacity: 0.8; transform: scale(0.3); }
    100% { opacity: 0; transform: scale(1.06); }
  }
  .titlebar {
    display: flex; align-items: center; gap: 10px;
    height: 40px; padding: 0 10px;
    border-bottom: var(--border);
    background: var(--paper);
    cursor: grab; user-select: none; touch-action: none;
  }
  .titlebar:active { cursor: grabbing; }
  .stripes {
    flex: 1; height: 20px;
    background: repeating-linear-gradient(to bottom, var(--ink) 0 2px, transparent 2px 4px);
    opacity: 0.9;
  }
  h2 {
    margin: 0; font-family: var(--font-pixel); font-weight: 400; font-size: 20px;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 70%;
    padding: 0 6px;
  }
  .closebox {
    width: 24px; height: 24px; border: var(--border); background: var(--paper); padding: 0;
    cursor: pointer; display: grid; place-items: center; flex: none;
  }
  .closebox span { width: 10px; height: 10px; background: transparent; transition: background 0.15s; }
  .closebox:hover span { background: var(--accent); }
  .closebox:active { background: var(--ink); }
  .info {
    display: flex; justify-content: space-between; padding: 4px 14px;
    border-bottom: 3px double var(--ink); font-size: 15px; background: var(--paper);
  }
  .body { overflow: auto; flex: 1; min-height: 0; }
  .win.board .body { background: var(--ink); color: var(--paper); }
  .win.popup { box-shadow: 10px 10px 0 var(--ink); }
  @media (max-width: 640px) {
    .win { width: calc(100vw - 22px); box-shadow: 5px 5px 0 var(--ink); }
    .titlebar { height: 36px; gap: 6px; padding: 0 8px; }
    h2 { font-size: 16px; max-width: 78%; }
    .stripes { height: 14px; }
    .info { font-size: 12px; padding: 3px 10px; }
  }
</style>
