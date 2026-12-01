<script lang="ts">
  import Jarvis from '../lib/Jarvis.svelte';
  import { localStats, streak } from '../lib/track';
  import { earnedBadges } from '../lib/progress';
  import { fmtDuration } from '../lib/clock.svelte';

  let { remote = [] }: { remote?: string[] } = $props();
  const s = localStats();
  const days = [...new Set([...s.days, ...remote])];
  const st = streak(days);
  const badges = earnedBadges(s, remote);
  const total = Object.values(s.secondsByDay).reduce((a, b) => a + b, 0);
  const LOCKED = [
    { icon: '🔥', name: 'Racha de 3' }, { icon: '🏮', name: 'Semana completa' }, { icon: '🐉', name: 'Imparable' },
    { icon: '⏳', name: 'Una hora' }, { icon: '✏️', name: 'Diez ejercicios' }, { icon: '⭐', name: 'Diez seguidos' }, { icon: '💯', name: 'Cien ejercicios' },
  ].filter((l) => !badges.some((b) => b.name === l.name));
</script>

<div class="logros">
  <div class="top">
    <Jarvis mood={st >= 3 ? 'riendo' : 'contento'} size={90} />
    <div class="stats pixel">
      <div><b>🔥 {st}</b><span>días seguidos</span></div>
      <div><b>⏱ {fmtDuration(total)}</b><span>en total</span></div>
      <div><b>✏️ {s.exercises.total}</b><span>ejercicios</span></div>
    </div>
  </div>
  <h3 class="pixel">Insignias conseguidas</h3>
  <div class="grid">
    {#each badges as b}
      <div class="badge" title={b.desc}><span class="ic">{b.icon}</span><b>{b.name}</b><small>{b.desc}</small></div>
    {:else}
      <p>Aún ninguna… ¡la primera llega en cuanto estudies un ratito!</p>
    {/each}
  </div>
  {#if LOCKED.length}
    <h3 class="pixel">Por conseguir</h3>
    <div class="grid">
      {#each LOCKED as l}<div class="badge locked"><span class="ic">{l.icon}</span><b>{l.name}</b><small>???</small></div>{/each}
    </div>
  {/if}
</div>

<style>
  .logros { padding: 22px; }
  .top { display: flex; gap: 20px; align-items: center; }
  .stats { display: flex; gap: 14px; flex-wrap: wrap; }
  .stats div { border: var(--border); background: #fff; padding: 8px 14px; box-shadow: 3px 3px 0 var(--ink); display: flex; flex-direction: column; }
  .stats b { font-weight: 400; font-size: 22px; }
  .stats span { font-size: 13px; }
  h3 { font-weight: 400; margin: 22px 0 10px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 12px; }
  .badge { border: var(--border); background: #fff; padding: 12px; text-align: center; display: flex; flex-direction: column; gap: 4px; border-radius: 10px; animation: pop-in 0.3s; }
  .badge .ic { font-size: 34px; }
  .badge small { font-size: 12px; opacity: 0.7; }
  @media (max-width: 640px) {
    .logros { padding: 14px; }
    .top { flex-direction: column; align-items: flex-start; gap: 12px; }
    .stats div { flex: 1 1 30%; padding: 6px 10px; }
    .stats b { font-size: 18px; }
    .grid { grid-template-columns: repeat(2, 1fr); }
  }
  .locked { filter: grayscale(1); opacity: 0.45; border-style: dashed; }
</style>
