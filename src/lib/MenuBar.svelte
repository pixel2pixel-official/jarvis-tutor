<script lang="ts">
  import { clock, fmtTime, fmtDuration } from './clock.svelte';
  const fmtShort = (t: number) => { const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60; return (h ? `${h}:${String(m).padStart(2, '0')}` : `${m}`) + `:${String(s).padStart(2, '0')}`; };
  import { SUBJECTS } from '../content/subjects';
  import { CREDITS } from './credits';
  import { isMuted, setMuted, sfx } from './sound';

  let { onsubject, onhome, onreview, onlogros, streakDays = 0 }: {
    onsubject: (id: string) => void; onhome: () => void; onreview: () => void; onlogros: () => void; streakDays?: number;
  } = $props();

  let open = $state<string | null>(null);
  let muted = $state(isMuted());

  function toggle(m: string) { sfx.click(); open = open === m ? null : m; }
  function pick(fn: () => void) { open = null; sfx.click(); fn(); }
</script>

<svelte:window onclick={(e) => { if (!(e.target as HTMLElement).closest('.menubar')) open = null; }} />

<nav class="menubar">
  <div class="left">
    <button class="logo" onclick={() => toggle('jarvis')} aria-label="Menú JARVIS">
      <svg viewBox="0 0 600 600" width="24" height="24"><path fill="var(--claude)" fill-rule="evenodd" d="M525 273.7h75v77.6h-75V427h-37.2v73H450v-73h-37.2v73H375v-73H225v73h-37.8v-73H150v73h-37.8v-73H75v-75.7H0v-77.6h75V125h450zm-375 0h37.2v-71.1H150zm262.8 0H450v-71.1h-37.2z"/></svg>
    </button>
    <button class="item" class:on={open === 'asig'} onclick={() => toggle('asig')}>Asignaturas</button>
    <button class="item" class:on={open === 'esp'} onclick={() => toggle('esp')}>Especial</button>

    {#if open === 'jarvis'}
      <div class="menu" style="left:6px">
        <button onclick={() => pick(onhome)}>🏠 Inicio con JARVIS</button>
        <button onclick={() => pick(onlogros)}>🎖️ Mis logros</button>
        <hr />
        <div class="about">J.A.R.V.I.S. · ジャーヴィス<br /><small>Tu tutor de 2.º de ESO</small></div>
        <hr />
        <div class="credits">
          {CREDITS.author}<br />
          by <a href={CREDITS.url} target="_blank" rel="noopener">{CREDITS.by}</a><br />
          <span class="ver">{CREDITS.version}</span>
        </div>
      </div>
    {:else if open === 'asig'}
      <div class="menu" style="left:48px">
        {#each SUBJECTS as s}
          <button onclick={() => pick(() => onsubject(s.id))}><i style="background:{s.color}"></i>{s.name}</button>
        {/each}
      </div>
    {:else if open === 'esp'}
      <div class="menu" style="left:170px">
        <button onclick={() => pick(onreview)}>⚡ Minitest de repaso</button>
        <button onclick={() => pick(() => { muted = !muted; setMuted(muted); })}>{muted ? '🔈 Activar sonido' : '🔇 Silenciar sonido'}</button>
      </div>
    {/if}
  </div>

  <div class="right pixel">
    {#if streakDays > 0}<span class="streak" title="Días seguidos estudiando">🔥 {streakDays}</span>{/if}
    <span class="timer" class:paused={!clock.active} title="Tiempo estudiando en esta sesión (se pausa si no estás en la web)">
      ⏱ <span class="long">{fmtDuration(clock.session)}</span><span class="short">{fmtShort(clock.session)}</span>{#if !clock.active}<span class="long"> · pausa</span>{/if}
    </span>
    <span class="time">{fmtTime(clock.now)}</span>
  </div>
</nav>

<style>
  .menubar {
    position: relative; z-index: 50;
    height: 40px; display: flex; justify-content: space-between; align-items: center;
    background: var(--paper); border-bottom: var(--border);
    font-family: var(--font-pixel); font-size: 18px; padding: 0 10px;
  }
  .left { display: flex; align-items: center; gap: 2px; position: relative; height: 100%; }
  .logo, .item { background: none; border: 0; height: 32px; padding: 0 12px; cursor: pointer; font-family: inherit; font-size: inherit; display: flex; align-items: center; }
  .logo:hover, .item:hover, .item.on { background: var(--ink); color: var(--paper); }
  .logo:hover svg path { fill: var(--paper); }
  .menu {
    position: absolute; top: 38px; min-width: 230px; background: var(--paper);
    border: var(--border); box-shadow: var(--shadow); padding: 4px 0;
    animation: drop 0.14s ease-out; transform-origin: top;
  }
  @keyframes drop { from { transform: scaleY(0.6); opacity: 0; } }
  .menu button {
    display: flex; gap: 10px; align-items: center; width: 100%; text-align: left;
    background: none; border: 0; padding: 6px 16px; cursor: pointer; font-family: var(--font-pixel); font-size: 17px;
  }
  .menu button:hover { background: var(--ink); color: var(--paper); }
  .menu i { width: 14px; height: 14px; border: 2px solid var(--ink); display: inline-block; }
  .menu hr { border: 0; border-top: 2px dotted var(--ink); margin: 4px 0; }
  .about { padding: 6px 16px; font-size: 15px; color: var(--claude); }
  .about small { color: var(--ink); }
  .credits { padding: 4px 16px 8px; font-size: 13px; line-height: 1.5; }
  .credits a { color: var(--claude); }
  .ver { display: inline-block; margin-top: 2px; border: 2px solid var(--ink); padding: 0 6px; font-size: 12px; }
  .right { display: flex; gap: 18px; align-items: center; font-size: 17px; }
  .timer.paused { opacity: 0.5; }
  .streak { animation: bob 2s infinite; }
  .short { display: none; }
  .right span { white-space: nowrap; }
  @media (max-width: 700px) {
    .menubar { font-size: 16px; padding: 0 4px; height: 38px; }
    .item, .logo { padding: 0 7px; }
    .right { gap: 10px; font-size: 14px; }
    .menu { top: 36px; }
  }
  @media (max-width: 520px) {
    .menubar { font-size: 15px; }
    .item, .logo { padding: 0 6px; }
    .right { gap: 8px; font-size: 13px; }
    .long { display: none; }
    .short { display: inline; }
    .menu { position: fixed; top: 38px; left: 6px !important; right: 6px; min-width: 0; }
    .menu button { padding: 10px 16px; }
  }
</style>
