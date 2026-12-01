<script lang="ts">
  import type { Topic, Exercise as Ex } from '../content/types';
  import type { Subject } from '../content/subjects';
  import type { Mood } from '../lib/faces';
  import Exercise from './Exercise.svelte';
  import Jarvis from '../lib/Jarvis.svelte';
  import Bubble from '../lib/Bubble.svelte';
  import { md } from '../lib/render';
  import { sfx } from '../lib/sound';
  import { track } from '../lib/track';
  import PrintButtons from '../lib/PrintButtons.svelte';

  let { topic, subject, ondone, ontest }: {
    topic: Topic; subject: Subject; ondone: () => void; ontest: () => void;
  } = $props();

  const list: Ex[] = topic.exercises;
  let idx = $state(0);
  let phase = $state<'folio' | 'answer' | 'ok' | 'fail' | 'end'>('answer');
  let attempts = $state(0);
  let hint = $state(false);
  let folioDone = $state(false);
  let solStep = $state(0);
  let note = $state<string | undefined>();
  let shaking = $state(false);
  let results = $state<{ id: string; ok: boolean; attempts: number; hint: boolean }[]>([]);
  let mood = $state<Mood>('decidido');
  let say = $state('');

  const ex = $derived(list[idx]);
  const needsFolio = $derived(!!ex?.folio || subject.kind === 'mates');

  const OK = ['¡Bien hecho! 🎉', '¡Exacto! Lo has clavado.', '¡Perfecto! Se nota que lo has entendido.', '¡Sí señora! Correctísimo.', '¡Genial! Sigue así.'];
  const KO = ['Casi… pero no. Te dejo una pista 💡', 'Uy, no es eso. Mira esta pista y vuelve a intentarlo.', 'No pasa nada, fallar es parte de aprender. Aquí tienes una pista.'];
  const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)];

  function start(i: number) {
    idx = i;
    attempts = 0; hint = false; folioDone = false; solStep = 0; note = undefined;
    const e = list[i];
    const folio = !!e?.folio || subject.kind === 'mates';
    phase = folio ? 'folio' : 'answer';
    mood = 'decidido';
    say = folio && e?.type === 'write'
      ? `**Ejercicio ${i + 1}.** Este es para escribir: coge un **folio y un lápiz** ✏️. Cuando lo tengas, marca la casilla y lo revisamos juntos.`
      : folio
      ? `**Ejercicio ${i + 1}.** Coge un **folio y un lápiz** ✏️ y resuélvelo con todos los pasos. Cuando lo tengas, marca la casilla y escribe el resultado.`
      : `**Ejercicio ${i + 1} de ${list.length}.** ¡Tú puedes!`;
  }
  start(0);

  function oncheck(ok: boolean, n?: string, answer?: string) {
    attempts++;
    note = n;
    if (ok) {
      sfx.ok();
      mood = attempts === 1 ? 'riendo' : 'contento';
      say = n === 'write' ? '¡Muy bien escrito! ✍️ Compara también con los ejemplos.' : attempts === 1 ? pick(OK) : '¡Ahora sí! Lo has corregido tú sola, eso vale doble 💪';
      phase = 'ok';
      finish(true, answer);
    } else if (attempts === 1) {
      sfx.ko();
      shaking = true; setTimeout(() => (shaking = false), 400);
      mood = 'confundido';
      hint = true;
      say = n === 'tildes' ? 'Casi perfecto: **solo fallan las tildes**. Revísalas y vuelve a comprobar.'
        : n === 'write' ? 'Te falta algún punto de la lista. Mira la pista, **mejora tu respuesta** y vuelve a revisarla. ¡Casi lo tienes!'
        : pick(KO);
    } else {
      sfx.ko();
      mood = 'pensativo';
      say = n === 'write' ? 'No pasa nada: mira cómo se podría hacer y mejóralo en tu folio. ✏️' : 'Vamos a verlo juntos paso a paso. Compara cada paso con tu folio para encontrar dónde se torció.';
      phase = 'fail';
      finish(false, answer);
    }
  }

  function finish(ok: boolean, answer?: string) {
    results = [...results, { id: ex.id, ok, attempts, hint }];
    track({ type: 'exercise', subject: subject.id, topic: topic.id, item: ex.id, correct: ok,
      data: { attempts, hint, folio: folioDone, answer } });
  }

  function next() {
    sfx.next();
    if (idx + 1 < list.length) start(idx + 1);
    else {
      phase = 'end';
      const okN = results.filter((r) => r.ok).length;
      mood = okN >= 8 ? 'riendo' : okN >= 5 ? 'contento' : 'pensativo';
      say = okN === list.length
        ? `¡**${okN} de ${list.length}**! Pleno total. Estoy flipando en píxeles. 🤩`
        : okN >= 5
          ? `Has acertado **${okN} de ${list.length}**. ¡Muy bien! Repasa los que te han costado y lo tendrás dominado.`
          : `Has acertado **${okN} de ${list.length}**. Este tema necesita un poco más de práctica, pero vas por buen camino. ¿Repasamos la explicación?`;
    }
  }

  function showHint() { sfx.hint(); hint = true; mood = 'guinando'; say = 'Te ayudo un poquito… mira la pista 👀'; }
</script>

<div class="practice">
  <aside class="tutor">
    <Jarvis {mood} size={110} />
    <Bubble adapt text={say} side="top" />
  </aside>

  <div class="main">
    {#if phase !== 'end'}
      <div class="progress pixel">
        {#each list as _, i}
          <span class="dot" class:cur={i === idx} class:ok={results[i]?.ok} class:ko={results[i] && !results[i].ok}></span>
        {/each}
        <span class="count">{idx + 1}/{list.length}</span>
      </div>

      {#if phase === 'folio'}
        <div class="folio card">
          <div class="big">✏️📄</div>
          <div class="fprompt">{@html md(ex.prompt)}</div>
          <label class="check pixel">
            <input type="checkbox" bind:checked={folioDone} onchange={() => sfx.click()} />
            Lo he hecho en folio
          </label>
          <button class="btn primary" disabled={!folioDone} onclick={() => { sfx.next(); phase = 'answer'; say = ex.type === 'write' ? 'Muy bien. Puedes copiarlo aquí si quieres, o pulsa **Revisar mi respuesta** y repásalo con la lista.' : 'Muy bien. Ahora escribe el **resultado** que te ha salido.'; mood = 'contento'; }}>
            {ex.type === 'write' ? 'Revisar lo que he escrito →' : 'Escribir resultado →'}
          </button>
        </div>
      {:else}
        <div class="card" class:shake={shaking}>
          <Exercise {ex} locked={phase !== 'answer'} {oncheck} />
          {#if phase === 'answer' && !hint}
            <button class="btn small hintbtn" onclick={showHint}>💡 Pista</button>
          {/if}
          {#if hint && phase === 'answer'}
            <div class="hint">💡 <b>Pista:</b> {@html md(ex.hint)}</div>
          {/if}
        </div>

        {#if phase === 'ok' || phase === 'fail'}
          <div class="solution card" class:fail={phase === 'fail'}>
            <h3 class="pixel">{phase === 'ok' ? (needsFolio ? '✓ Compara con tu folio' : '✓ ¿Por qué es así?') : '✗ Así se resuelve'}</h3>
            {#if phase === 'fail' && ex.why}<div class="why">{@html md(ex.why)}</div>{/if}
            <div class="board">
              {#each ex.solution.slice(0, solStep + 1) as s, i}
                <div class="sline" class:last={i === solStep}>{@html md(s)}</div>
              {/each}
            </div>
            <div class="nav">
              <button class="btn small" disabled={solStep === 0} onclick={() => { sfx.back(); solStep--; }}>← Atrás</button>
              <span class="pixel">Paso {solStep + 1}/{ex.solution.length}</span>
              {#if solStep < ex.solution.length - 1}
                <button class="btn small" onclick={() => { sfx.next(); solStep++; }}>Siguiente paso →</button>
              {:else}
                <button class="btn primary small" onclick={next}>{idx + 1 < list.length ? 'Siguiente ejercicio →' : 'Ver resultado →'}</button>
              {/if}
            </div>
          </div>
        {/if}
      {/if}
    {:else}
      <div class="card end">
        <h3 class="pixel">Resumen de la práctica</h3>
        <div class="score pixel">{results.filter((r) => r.ok).length}<small>/{list.length}</small></div>
        {#if results.some((r) => !r.ok)}
          <p><b>Conviene repasar:</b></p>
          <ul>
            {#each results.filter((r) => !r.ok) as r}
              <li>{@html md(list.find((e) => e.id === r.id)?.prompt ?? '')}</li>
            {/each}
          </ul>
        {/if}
        <div class="row">
          <button class="btn" onclick={() => { results = []; start(0); }}>↺ Repetir</button>
          <button class="btn primary" onclick={ontest}>Hacer el test del tema →</button>
          <button class="btn" onclick={ondone}>Volver al tema</button>
        </div>
        <div class="printrow"><PrintButtons {topic} /></div>
      </div>
    {/if}
  </div>
</div>

<style>
  .practice { display: grid; grid-template-columns: 240px 1fr; gap: 22px; padding: 22px; }
  .tutor { display: flex; flex-direction: column; align-items: center; gap: 20px; position: sticky; top: 0; align-self: start; }
  .main { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
  .card { background: #fff; border: var(--border); border-radius: 12px; padding: 20px; box-shadow: var(--shadow); position: relative; animation: pop-in 0.25s; }
  .progress { display: flex; gap: 6px; align-items: center; }
  .dot { width: 18px; height: 18px; border: 2px solid var(--ink); background: var(--paper); transition: all 0.2s; }
  .dot.cur { background: var(--accent-soft); transform: scale(1.2); }
  .dot.ok { background: var(--ok); }
  .dot.ko { background: var(--ko); }
  .count { margin-left: 10px; }
  .folio { display: flex; flex-direction: column; gap: 14px; align-items: flex-start; }
  .folio .big { font-size: 40px; animation: wiggle 1.4s infinite; }
  .fprompt { font-size: 21px; font-weight: 700; }
  .check { display: flex; gap: 10px; align-items: center; font-size: 19px; cursor: pointer; }
  .check input { width: 22px; height: 22px; accent-color: var(--accent); }
  .hintbtn { position: absolute; top: 16px; right: 16px; }
  .card :global(.prompt) { padding-right: 96px; }
  .hint { margin-top: 14px; background: #fff7d6; border: 2px dashed var(--ink); border-radius: 8px; padding: 10px 14px; animation: pop-in 0.25s; }
  .hint :global(p) { display: inline; margin: 0; }
  .solution h3 { margin: 0 0 10px; font-weight: 400; color: var(--ok); }
  .solution.fail h3 { color: var(--ko); }
  .why { margin-bottom: 10px; }
  .board { background: var(--ink); color: var(--paper); border-radius: 8px; padding: 16px 20px; font-size: 19px; min-height: 80px; }
  .board :global(p) { margin: 4px 0; }
  .sline { opacity: 0.55; transition: opacity 0.3s; }
  .sline.last { opacity: 1; animation: pop-in 0.3s; }
  .board :global(.katex) { color: #fff; }
  .nav { display: flex; justify-content: space-between; align-items: center; margin-top: 12px; gap: 10px; }
  .end h3 { margin: 0; font-weight: 400; }
  .score { font-size: 64px; color: var(--accent); }
  .score small { font-size: 28px; color: var(--ink); }
  .printrow { margin-top: 14px; padding-top: 12px; border-top: 2px dotted #1b191740; }
  .row { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 10px; }
  @media (max-width: 860px) {
    .practice { grid-template-columns: 1fr; gap: 14px; padding: 16px; }
    .tutor { position: static; flex-direction: row; gap: 22px; }
    .tutor :global(.face) { width: 84px; height: auto; }
    .tutor :global(.bubble) { flex: 1; }
  }
  @media (max-width: 640px) {
    .practice { padding: 10px; gap: 12px; }
    .tutor { gap: 18px; }
    .tutor :global(.face) { width: 62px; }
    .card { padding: 14px; border-radius: 10px; box-shadow: 4px 4px 0 var(--ink); }
    .progress { gap: 4px; flex-wrap: wrap; }
    .dot { width: 15px; height: 15px; }
    .hintbtn { position: static; margin-top: 12px; }
    .card :global(.prompt) { padding-right: 0; }
    .fprompt { font-size: 18px; }
    .board { padding: 12px 14px; font-size: 16.5px; overflow-x: auto; }
    .nav { flex-wrap: wrap; }
    .nav .pixel { order: -1; width: 100%; text-align: center; font-size: 14px; }
    .nav .btn { flex: 1; }
    .score { font-size: 52px; }
    .row .btn { flex: 1 1 100%; }
  }
</style>
