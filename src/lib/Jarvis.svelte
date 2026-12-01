<script lang="ts">
  import { FACES, type Mood } from './faces';

  let { mood = 'contento', size = 120, bob = true, name = false }: {
    mood?: Mood; size?: number; bob?: boolean; name?: boolean;
  } = $props();

  const face = $derived(FACES[mood] ?? FACES.contento);
  const vb = $derived(face.vb.split(' ').map(Number));
</script>

<div class="jarvis" class:bob style="--s:{size}px">
  {#key mood}
    <svg viewBox={face.vb} width={size} height={size * 260 / 380} aria-label="JARVIS {mood}" role="img" class="face">
      <rect x={vb[0] + 60} y={vb[1] + 20} width="260" height="170" fill="var(--ink)" />
      <path d={face.d} fill="var(--claude)" />
    </svg>
  {/key}
  {#if name}
    <div class="name">
      <span class="latin">J.A.R.V.I.S.</span>
      <span class="jp">ジャーヴィス</span>
    </div>
  {/if}
</div>

<style>
  .jarvis { display: inline-flex; flex-direction: column; align-items: center; gap: 4px; }
  .bob .face { animation: bob 2.6s ease-in-out infinite; }
  .face { display: block; animation: pop-in 0.3s ease-out; filter: drop-shadow(3px 3px 0 rgba(27, 25, 23, 0.25)); }
  .name { text-align: center; line-height: 1.1; }
  .latin { display: block; font-family: var(--font-pixel); font-size: calc(var(--s) * 0.15); letter-spacing: 0.08em; }
  .jp { display: block; font-family: var(--font-pixel); font-size: calc(var(--s) * 0.13); color: var(--claude); letter-spacing: 0.15em; }
</style>
