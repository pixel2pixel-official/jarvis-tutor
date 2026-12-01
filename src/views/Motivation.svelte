<script lang="ts">
  import Jarvis from '../lib/Jarvis.svelte';
  import Bubble from '../lib/Bubble.svelte';
  import Window from '../lib/Window.svelte';
  import { PHRASES } from '../lib/phrases';
  import { clock, fmtDuration } from '../lib/clock.svelte';
  import { sfx } from '../lib/sound';
  import { track } from '../lib/track';

  let { onclose, name = '' }: { onclose: () => void; name?: string } = $props();

  // Elegimos una frase que no haya salido aún (se recorren las 100 antes de repetir)
  function nextPhrase(): number {
    let used: number[] = [];
    try { used = JSON.parse(localStorage.getItem('jarvis.phrases') || '[]'); } catch { /* */ }
    if (used.length >= PHRASES.length) used = [];
    const free = PHRASES.map((_, i) => i).filter((i) => !used.includes(i));
    const k = free[Math.floor(Math.random() * free.length)];
    localStorage.setItem('jarvis.phrases', JSON.stringify([...used, k]));
    return k;
  }
  const k = nextPhrase();
  const phrase = PHRASES[k];
  const mins = Math.round(clock.todayTotal / 60);
  const mood = (['riendo', 'guinando', 'contento', 'decidido'] as const)[k % 4];
  sfx.pop();
  track({ type: 'motivation', item: String(k + 1), subject: clock.subject });

  const sparks = Array.from({ length: 14 }, (_, i) => ({
    x: Math.round(Math.cos((i / 14) * Math.PI * 2) * 160),
    y: Math.round(Math.sin((i / 14) * Math.PI * 2) * 110),
    c: ['var(--claude)', 'var(--accent)', '#ffd24a', '#fff'][i % 4],
    d: (i % 5) * 0.05,
  }));
</script>

<div class="overlay">
  <div class="sparks">
    {#each sparks as s}<i style="--x:{s.x}px;--y:{s.y}px;background:{s.c};animation-delay:{s.d}s"></i>{/each}
  </div>
  <Window title="✦ Mensaje de JARVIS ✦" width={560} {onclose} variant="popup" drag={false}>
    <div class="content">
      <Jarvis {mood} size={130} name />
      <Bubble side="top" text={`**${phrase}**`} />
      <p class="extra">
        {name ? `${name}, llevas` : 'Llevas'} <b>{mins >= 60 ? fmtDuration(clock.todayTotal) : `${mins} minutos`}</b> estudiando hoy.
        {mins >= 40 ? 'Si lo necesitas, levántate, estira y bebe agua. Te espero aquí. 💧' : '¡Sigue así!'}
      </p>
      <button class="btn primary" onclick={() => { sfx.click(); onclose(); }}>¡Vamos! 💪</button>
    </div>
  </Window>
</div>

<style>
  .overlay { position: fixed; inset: 0; background: #1b191755; display: grid; place-items: center; z-index: 200; animation: fade 0.2s; }
  @keyframes fade { from { opacity: 0; } }
  .content { display: flex; flex-direction: column; align-items: center; gap: 18px; padding: 24px 28px 26px; text-align: center; }
  .content :global(.bubble) { font-size: 20px; }
  .extra { margin: 0; }
  @media (max-width: 640px) {
    .content { padding: 16px 16px 20px; gap: 14px; }
    .content :global(.face) { width: 96px; height: auto; }
    .content :global(.bubble) { font-size: 17px; }
    .content .btn { width: 100%; padding: 12px; }
  }
  .sparks { position: absolute; left: 50%; top: 50%; pointer-events: none; }
  .sparks i { position: absolute; width: 10px; height: 10px; border: 2px solid var(--ink); animation: spark 0.9s ease-out forwards; opacity: 0; }
  @keyframes spark {
    0% { transform: translate(0, 0) scale(0.4); opacity: 1; }
    100% { transform: translate(calc(var(--x) * 1.9), calc(var(--y) * 2.6)) scale(1) rotate(180deg); opacity: 0; }
  }
</style>
