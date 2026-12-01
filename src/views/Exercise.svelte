<script lang="ts">
  import type { Exercise } from '../content/types';
  import { checkNumeric, checkText, shuffle } from '../lib/answer';
  import { mdInline } from '../lib/render';
  import { sfx } from '../lib/sound';

  let { ex, locked = false, oncheck }: {
    ex: Exercise; locked?: boolean;
    oncheck: (ok: boolean, note?: string, answer?: string) => void;
  } = $props();

  // Estado por tipo
  let num = $state('');
  let choice = $state<number | null>(null);
  let fills = $state<string[]>([]);
  let fillMarks = $state<('ok' | 'accent' | 'ko' | '')[]>([]);
  let matchSel = $state<string[]>([]);
  let matchOpts = $state<string[]>([]);
  let orderList = $state<string[]>([]);
  let classSel = $state<Record<string, string>>({});
  let classItems = $state<string[]>([]);

  // Reiniciar al cambiar de ejercicio
  $effect.pre(() => {
    const e = ex;
    num = ''; choice = null;
    if (e.type === 'fill') { const n = e.text.split('___').length - 1; fills = Array(n).fill(''); fillMarks = Array(n).fill(''); }
    if (e.type === 'match') { matchOpts = shuffle(e.pairs.map((p) => p[1])); matchSel = e.pairs.map(() => ''); }
    if (e.type === 'order') { let s = shuffle(e.items); if (s.join() === e.items.join()) s = [...s].reverse(); orderList = s; }
    if (e.type === 'classify') { classItems = shuffle(e.groups.flatMap((g) => g.items)); classSel = {}; }
  });

  const fillParts = $derived(ex.type === 'fill' ? ex.text.split('___') : []);

  const ready = $derived.by(() => {
    switch (ex.type) {
      case 'numeric': return num.trim() !== '';
      case 'choice': return choice !== null;
      case 'fill': return fills.every((f) => f.trim() !== '');
      case 'match': return matchSel.every((m) => m !== '');
      case 'order': return true;
      case 'classify': return classItems.every((i) => classSel[i]);
    }
  });

  export function check() {
    if (!ready || locked) return;
    let ok = false; let note: string | undefined; let answer = '';
    switch (ex.type) {
      case 'numeric':
        ok = checkNumeric(num, ex.answer, ex.tolerance); answer = num; break;
      case 'choice':
        ok = choice === ex.answer; answer = ex.options[choice!]; break;
      case 'fill': {
        fillMarks = fills.map((f, i) => checkText(f, ex.answers[i]));
        ok = fillMarks.every((m) => m === 'ok');
        if (!ok && fillMarks.every((m) => m !== 'ko')) note = 'tildes';
        answer = fills.join(' | ');
        break;
      }
      case 'match':
        ok = ex.pairs.every((p, i) => matchSel[i] === p[1]); answer = matchSel.join(' | '); break;
      case 'order':
        ok = orderList.join('\u0000') === ex.items.join('\u0000'); answer = orderList.join(' → '); break;
      case 'classify':
        ok = ex.groups.every((g) => g.items.every((it) => classSel[it] === g.name));
        answer = JSON.stringify(classSel); break;
    }
    oncheck(ok, note, answer);
  }

  function move(i: number, d: number) {
    const j = i + d;
    if (j < 0 || j >= orderList.length) return;
    sfx.click();
    const a = [...orderList];
    [a[i], a[j]] = [a[j], a[i]];
    orderList = a;
  }
</script>

<div class="ex">
  <div class="prompt">{@html mdInline(ex.prompt)}</div>

  {#if ex.type === 'numeric'}
    <label class="num">
      <span class="pixel">{(ex.label ?? 'Resultado') + ((ex.label ?? '').trim().endsWith('=') ? '' : ':')}</span>
      <input type="text" inputmode="decimal" bind:value={num} disabled={locked} placeholder="?" autocomplete="off"
        onkeydown={(e) => e.key === 'Enter' && check()} />
      {#if ex.unit}<span class="pixel">{ex.unit}</span>{/if}
    </label>
    <p class="tip">Puedes escribir enteros, decimales (2,5) o fracciones (3/4).</p>

  {:else if ex.type === 'choice'}
    <div class="choices">
      {#each ex.options as o, i}
        <button class="opt" class:sel={choice === i} disabled={locked} onclick={() => { sfx.click(); choice = i; }}>
          <b class="pixel">{String.fromCharCode(65 + i)}</b> {@html mdInline(o)}
        </button>
      {/each}
    </div>

  {:else if ex.type === 'fill'}
    <p class="fill">
      {#each fillParts as part, i}
        {@html mdInline(part)}{#if i < fills.length}<input type="text" class="gap {fillMarks[i]}" bind:value={fills[i]} disabled={locked}
          size={Math.max(6, String(Array.isArray(ex.answers[i]) ? ex.answers[i][0] : ex.answers[i]).length + 2)} autocomplete="off" spellcheck="false" />{/if}
      {/each}
    </p>

  {:else if ex.type === 'match'}
    <div class="match">
      {#each ex.pairs as p, i}
        <div class="row">
          <span class="l">{@html mdInline(p[0])}</span>
          <span class="arrow pixel">→</span>
          <select bind:value={matchSel[i]} disabled={locked}>
            <option value="">Elige…</option>
            {#each matchOpts as o}<option value={o}>{o}</option>{/each}
          </select>
        </div>
      {/each}
    </div>

  {:else if ex.type === 'order'}
    <ol class="order">
      {#each orderList as it, i (it)}
        <li>
          <span>{@html mdInline(it)}</span>
          <span class="mv">
            <button class="btn small" onclick={() => move(i, -1)} disabled={locked || i === 0} aria-label="Subir">▲</button>
            <button class="btn small" onclick={() => move(i, 1)} disabled={locked || i === orderList.length - 1} aria-label="Bajar">▼</button>
          </span>
        </li>
      {/each}
    </ol>

  {:else if ex.type === 'classify'}
    <div class="classify">
      {#each classItems as it}
        <div class="row">
          <span class="l">{@html mdInline(it)}</span>
          <span class="chips">
            {#each ex.groups as g}
              <button class="chip" class:sel={classSel[it] === g.name} disabled={locked}
                onclick={() => { sfx.click(); classSel = { ...classSel, [it]: g.name }; }}>{g.name}</button>
            {/each}
          </span>
        </div>
      {/each}
    </div>
  {/if}

  {#if !locked}
    <div class="actions">
      <button class="btn primary" disabled={!ready} onclick={check}>Comprobar ✓</button>
    </div>
  {/if}
</div>

<style>
  .ex { display: flex; flex-direction: column; gap: 14px; }
  .prompt { font-size: 20px; font-weight: 700; }
  .prompt :global(.katex) { font-size: 1.25em; }
  .num { display: flex; align-items: center; gap: 10px; font-size: 20px; }
  .num input { width: 180px; }
  .tip { margin: -6px 0 0; font-size: 14px; opacity: 0.7; }
  .choices { display: grid; gap: 10px; }
  .opt {
    text-align: left; display: flex; gap: 12px; align-items: center;
    background: #fff; border: var(--border); border-radius: 10px; padding: 10px 14px; cursor: pointer;
    box-shadow: 3px 3px 0 var(--ink); transition: transform 0.08s, background 0.15s;
  }
  .opt:hover:not(:disabled) { background: var(--accent-soft); }
  .opt.sel { background: var(--accent); color: #fff; }
  .opt b { border: 2px solid currentColor; border-radius: 4px; width: 28px; height: 28px; display: grid; place-items: center; flex: none; }
  .fill { font-size: 20px; line-height: 2.4; }
  .gap { font-size: 18px !important; padding: 2px 6px !important; margin: 0 4px; border-width: 0 0 3px !important; border-radius: 0 !important; background: var(--accent-soft) !important; }
  .gap.ok { background: #d6f2e3 !important; }
  .gap.accent { background: #fff1c2 !important; }
  .gap.ko { background: #fbd9d5 !important; }
  .match, .classify { display: grid; gap: 10px; }
  .row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; background: #fff; border: 2px solid var(--ink); border-radius: 8px; padding: 8px 12px; }
  .row .l { flex: 1; min-width: 140px; font-weight: 700; }
  select { font-family: var(--font-text); font-size: 17px; border: var(--border); border-radius: 6px; padding: 4px 8px; background: var(--paper); }
  .order { display: grid; gap: 8px; padding-left: 28px; margin: 0; font-size: 18px; }
  .order li { background: #fff; border: 2px solid var(--ink); border-radius: 8px; padding: 6px 10px; }
  .order li { display: list-item; }
  .order li > span:first-child { display: inline-block; width: calc(100% - 110px); }
  .mv { float: right; display: inline-flex; gap: 6px; }
  .chips { display: flex; gap: 6px; flex-wrap: wrap; }
  .chip { border: 2px solid var(--ink); background: var(--paper); border-radius: 999px; padding: 3px 12px; cursor: pointer; font-family: var(--font-pixel); }
  .chip.sel { background: var(--accent); color: #fff; }
  .actions { display: flex; justify-content: flex-end; }
  @media (max-width: 640px) {
    .prompt { font-size: 18px; }
    .num { flex-wrap: wrap; font-size: 18px; }
    .num input { flex: 1; min-width: 120px; width: auto; }
    .fill { font-size: 17px; line-height: 2.3; }
    .opt { padding: 10px 12px; font-size: 16px; }
    .row .l { min-width: 100%; }
    select { width: 100%; }
    .order li > span:first-child { width: 100%; display: block; }
    .mv { float: none; display: flex; justify-content: flex-end; margin-top: 6px; }
    .actions .btn { width: 100%; padding: 12px; }
  }
</style>
