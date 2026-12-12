<script lang="ts">
  // Reproductor de vídeos animados de JARVIS: escenas en pixel art (SVG + CSS),
  // narración con la voz del dispositivo (inglés) y subtítulos en inglés/español.
  import { onDestroy } from 'svelte';
  import type { Topic, VLayer, VScene, Place } from '../content/types';
  import type { Subject } from '../content/subjects';
  import { spriteRects, spriteSize } from '../lib/sprites';
  import { EUROPE, EU_W, EU_H, PLACES, cell } from '../lib/europe';
  import { mdInline } from '../lib/render';
  import { sfx } from '../lib/sound';
  import { track } from '../lib/track';

  let { topic, subject, onlesson, ontest }: { topic: Topic; subject: Subject; onlesson: () => void; ontest: () => void } = $props();

  const video = $derived(topic.video!);
  const scenes = $derived(video.scenes);

  const LS = (k: string, d: boolean) => { try { const v = localStorage.getItem(k); return v === null ? d : v === '1'; } catch { return d; } };
  const save = (k: string, v: boolean) => { try { localStorage.setItem(k, v ? '1' : '0'); } catch { /* */ } };

  let i = $state(0);
  let playing = $state(false);
  let started = $state(false);
  let ended = $state(false);
  let run = $state(0); // fuerza el reinicio de las animaciones
  let voiceOn = $state(LS('jarvis.video.voice', true));
  let capEn = $state(LS('jarvis.video.en', true));
  let capEs = $state(LS('jarvis.video.es', true));
  const scene = $derived<VScene>(scenes[i]);

  const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
  let voice: SpeechSynthesisVoice | null = null;
  function pickVoice() {
    if (!synth) return;
    const vs = synth.getVoices();
    voice = vs.find((v) => v.lang === 'en-GB' && /female|libby|sonia|serena|google uk english female/i.test(v.name))
      ?? vs.find((v) => v.lang === 'en-GB') ?? vs.find((v) => v.lang === 'en-US') ?? vs.find((v) => v.lang.startsWith('en')) ?? null;
  }
  if (synth) { pickVoice(); synth.onvoiceschanged = pickVoice; }

  let timers: ReturnType<typeof setTimeout>[] = [];
  let t0 = 0;
  const clear = () => { timers.forEach(clearTimeout); timers = []; synth?.cancel(); };
  onDestroy(clear);

  const words = (s: string) => s.split(/\s+/).length;
  const plain = (s: string) => s.replace(/\*\*|__|_/g, '');
  const minDur = (sc: VScene) => Math.max(sc.min ?? 0, ...sc.layers.map((l) => (l.d ?? 0) + (l.dur ?? 0.8)));

  function playScene() {
    clear();
    run++;
    t0 = performance.now();
    const sc = scenes[i];
    const next = () => {
      const el = (performance.now() - t0) / 1000;
      const wait = Math.max(0, minDur(sc) - el) * 1000 + 900;
      timers.push(setTimeout(advance, wait));
    };
    if (voiceOn && synth) {
      const u = new SpeechSynthesisUtterance(plain(sc.say));
      u.lang = voice?.lang ?? 'en-GB';
      if (voice) u.voice = voice;
      u.rate = 0.92;
      let done = false;
      const fin = () => { if (!done) { done = true; next(); } };
      u.onend = fin;
      u.onerror = fin;
      synth.speak(u);
      // red de seguridad (algunos navegadores no avisan del final)
      timers.push(setTimeout(fin, (words(sc.say) * 0.55 + 4) * 1000));
    } else {
      timers.push(setTimeout(next, (words(sc.say) * 0.42 + 1.8) * 1000));
    }
  }

  function advance() {
    if (i < scenes.length - 1) { i++; sfx.next(); playScene(); }
    else { playing = false; ended = true; clear(); sfx.ok(); track({ type: 'lesson_step', subject: subject.id, topic: topic.id, item: 'video-fin' }); }
  }

  function play() {
    sfx.click();
    if (ended) { i = 0; ended = false; }
    started = true; playing = true;
    if (i === 0) track({ type: 'lesson_step', subject: subject.id, topic: topic.id, item: 'video' });
    playScene();
  }
  function pause() { playing = false; clear(); sfx.click(); }
  function go(n: number) {
    if (n < 0 || n >= scenes.length) return;
    i = n; ended = false; started = true; playing = true; sfx.click();
    playScene();
  }
  function toggle(k: 'voice' | 'en' | 'es') {
    sfx.click();
    if (k === 'voice') { voiceOn = !voiceOn; save('jarvis.video.voice', voiceOn); if (playing) playScene(); }
    if (k === 'en') { capEn = !capEn; save('jarvis.video.en', capEn); }
    if (k === 'es') { capEs = !capEs; save('jarvis.video.es', capEs); }
  }

  // ── utilidades de dibujo ──
  const pt = (p: Place): [number, number] => {
    const [lon, lat] = typeof p === 'string' ? PLACES[p] : p;
    const [cx, cy] = cell(lon, lat);
    return [cx * 5, cy * 5];
  };
  const LAND: Record<string, string> = { l: '#c9b27c', E: '#d8c48e', F: '#dcc995', I: '#d3bd85', S: '#d9c38a', G: '#cfb987' };
  function mapCells(hl: Record<string, string> = {}) {
    const out: { x: number; y: number; w: number; c: string; ch: string }[] = [];
    EUROPE.forEach((row, y) => {
      let x = 0;
      while (x < EU_W) {
        const ch = row[x];
        if (ch === '.') { x++; continue; }
        const c = hl[ch] ?? LAND[ch] ?? '#cdb67f';
        let w = 1;
        while (x + w < EU_W && row[x + w] !== '.' && (hl[row[x + w]] ?? LAND[row[x + w]]) === c) w++;
        out.push({ x, y, w, c, ch });
        x += w;
      }
    });
    return out;
  }
  function plagueCells(l: VLayer) {
    const [ox, oy] = pt(l.plague!.from);
    const cells: { x: number; y: number; dl: number }[] = [];
    let max = 0;
    EUROPE.forEach((row, y) => {
      for (let x = 0; x < EU_W; x++) {
        if (row[x] === '.') continue;
        const dx = x * 5 + 2.5 - ox, dy = y * 5 + 2.5 - oy;
        const dist = Math.hypot(dx, dy);
        max = Math.max(max, dist);
        cells.push({ x, y, dl: dist });
      }
    });
    const spread = l.plague!.dur ?? 7;
    const d0 = l.plague!.d ?? 0;
    return cells.map((c) => ({ ...c, dl: d0 + (c.dl / max) * spread + Math.random() * 0.4 }));
  }
  function routePath(pts: Place[]) { return pts.map((p, k) => `${k ? 'L' : 'M'}${pt(p).join(' ')}`).join(' '); }
  function routeLen(pts: Place[]) {
    let s = 0;
    for (let k = 1; k < pts.length; k++) { const a = pt(pts[k - 1]), b = pt(pts[k]); s += Math.hypot(a[0] - b[0], a[1] - b[1]); }
    return Math.ceil(s);
  }
  const anim = (l: { a?: string; d?: number; dur?: number }) =>
    `animation-delay:${l.d ?? 0}s;${l.dur ? `--dur:${l.dur}s;` : ''}`;

  // ── fondos ──
  const BG: Record<string, string> = {
    sky: `<defs><linearGradient id="gsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0f2"/><stop offset="1" stop-color="#d9f1fb"/></linearGradient></defs><rect width="480" height="270" fill="url(#gsky)"/><rect y="215" width="480" height="55" fill="#7cb65a"/><rect y="215" width="480" height="6" fill="#5e9a44"/>`,
    field: `<rect width="480" height="270" fill="#a8dcf5"/><rect y="190" width="480" height="80" fill="#9a7445"/>${Array.from({ length: 6 }, (_, k) => `<rect y="${196 + k * 12}" width="480" height="4" fill="#7d5a33"/>`).join('')}<rect y="186" width="480" height="6" fill="#6fa24c"/>`,
    town: `<rect width="480" height="270" fill="#a8dcf5"/><g fill="#b8c4cc">${[0, 60, 120, 190, 250, 330, 400].map((x, k) => `<rect x="${x}" y="${120 + (k % 3) * 14}" width="${50 + (k % 2) * 16}" height="120"/><path d="M${x - 4} ${120 + (k % 3) * 14}h${58 + (k % 2) * 16}l-${29 + (k % 2) * 8} -22z"/>`).join('')}</g><rect y="222" width="480" height="48" fill="#a59a8a"/>${Array.from({ length: 16 }, (_, k) => `<rect x="${k * 30 + (k % 2) * 8}" y="${230 + (k % 3) * 12}" width="18" height="6" fill="#8e8476"/>`).join('')}`,
    night: `<rect width="480" height="270" fill="#1b2140"/>${Array.from({ length: 30 }, (_, k) => `<rect x="${(k * 97) % 480}" y="${(k * 53) % 180}" width="2" height="2" fill="#f4f1ea" opacity="${0.4 + (k % 3) * 0.2}"/>`).join('')}<circle cx="410" cy="50" r="18" fill="#f4eccf"/><rect y="222" width="480" height="48" fill="#2b2f3a"/>`,
    map: `<rect width="480" height="270" fill="#3b78ae"/>${Array.from({ length: 40 }, (_, k) => `<rect x="${(k * 131) % 480}" y="${(k * 71) % 270}" width="6" height="1" fill="#5b93c4"/>`).join('')}`,
    parchment: `<rect width="480" height="270" fill="#efe2bf"/><rect x="8" y="8" width="464" height="254" fill="none" stroke="#b0894a" stroke-width="3" stroke-dasharray="6 4"/>`,
    dusk: `<defs><linearGradient id="gdusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f29a5a"/><stop offset="1" stop-color="#f7d79a"/></linearGradient></defs><rect width="480" height="270" fill="url(#gdusk)"/><rect y="215" width="480" height="55" fill="#8a7a4a"/>`,
    dark: `<rect width="480" height="270" fill="#241a1e"/><rect y="222" width="480" height="48" fill="#3a2a2a"/>`,
    stone: `<rect width="480" height="270" fill="#cfc6b2"/>${Array.from({ length: 9 }, (_, r) => Array.from({ length: 9 }, (_, c) => `<rect x="${c * 56 - (r % 2) * 28}" y="${r * 30}" width="54" height="28" fill="#d9d1bf"/>`).join('')).join('')}`,
  };
</script>

<div class="player">
  <div class="screen" class:paused={!playing}>
    {#key `${i}-${run}`}
      <svg viewBox="0 0 480 270" class="stage" shape-rendering="crispEdges" font-family="DotGothic16, monospace">
        {@html BG[scene.bg ?? 'sky'] ?? BG.sky}
        {#each scene.layers as l}
          {#if l.k === 'sprite' && l.id}
            {@const sz = spriteSize(l.id)}
            {@const s = l.s ?? 4}
            <g transform="translate({(l.x ?? 240) - (sz.w * s) / 2} {(l.y ?? 215) - sz.h * s})">
              <g class="ly a-{l.a ?? 'none'}" style={anim(l)}>
                <g transform="{l.flip ? `translate(${sz.w * s} 0) scale(-${s} ${s})` : `scale(${s})`}">
                  {#each spriteRects(l.id) as r}<rect x={r.x} y={r.y} width={r.w} height="1" fill={r.c} />{/each}
                </g>
              </g>
            </g>
          {:else if l.k === 'text'}
            <g transform="translate({l.x ?? 240} {l.y ?? 40})">
              <g class="ly a-{l.a ?? 'pop'}" style={anim(l)}>
                <text text-anchor={l.anchor ?? 'middle'} font-size={l.size ?? 18} fill={l.color ?? '#2b2118'} stroke="#fff8e6" stroke-width={(l.size ?? 18) > 14 ? 4 : 3} paint-order="stroke" shape-rendering="auto">{l.t}</text>
              </g>
            </g>
          {:else if l.k === 'bubble'}
            {@const w = l.w ?? 150}
            <g transform="translate({l.x ?? 240} {l.y ?? 60})">
              <g class="ly a-{l.a ?? 'pop'}" style={anim(l)}>
                <rect x={-w / 2} y="-22" width={w} height="34" rx="6" fill="#fffdf6" stroke="#2b2118" stroke-width="2" />
                <path d="M-6 12 L0 22 L6 12 z" fill="#fffdf6" stroke="#2b2118" stroke-width="2" />
                <rect x="-5" y="10" width="10" height="3" fill="#fffdf6" />
                <text text-anchor="middle" y="0" font-size="12" fill="#2b2118" shape-rendering="auto">{l.t}</text>
              </g>
            </g>
          {:else if l.k === 'map'}
            <g class="ly a-{l.a ?? 'fade'}" style={anim(l)}>
              {#each mapCells(l.hl) as c}<rect x={c.x * 5} y={c.y * 5} width={c.w * 5} height="5" fill={c.c} />{/each}
              {#if l.plague}
                {#each plagueCells(l) as c}<rect class="plg" x={c.x * 5} y={c.y * 5} width="5" height="5" fill="transparent" style="animation-delay:{c.dl}s" />{/each}
              {/if}
              {#each l.routes ?? [] as r}
                {@const len = routeLen(r.pts)}
                <path class="route" d={routePath(r.pts)} fill="none" stroke={r.color} stroke-width="3" stroke-linecap="round" stroke-linejoin="round"
                  style="stroke-dasharray:{len};stroke-dashoffset:{len};animation-delay:{r.d ?? 0}s;--dur:{r.dur ?? 2.5}s" shape-rendering="auto" />
              {/each}
              {#each l.pins ?? [] as p}
                {@const [px, py] = pt(p.at)}
                <g transform="translate({px} {py})"><g class="ly a-pop" style="animation-delay:{p.d ?? 0}s">
                  <rect x="-3" y="-3" width="6" height="6" fill={p.color ?? '#c0392b'} stroke="#2b2118" stroke-width="1" />
                  {#if p.label}<text x="6" y="-5" font-size="11" fill="#2b2118" stroke="#fff8e6" stroke-width="3" paint-order="stroke" shape-rendering="auto">{p.label}</text>{/if}
                </g></g>
              {/each}
            </g>
          {:else if l.k === 'svg' && l.svg}
            <g class="ly a-{l.a ?? 'fade'}" style={anim(l)}>{@html l.svg}</g>
          {/if}
        {/each}
        {#if scene.title}
          <g class="ly a-in-d"><rect x="0" y="0" width="480" height="24" fill="#2b2118" opacity=".78" /><text x="10" y="17" font-size="13" fill="#ffd88a" shape-rendering="auto">{scene.title}</text></g>
        {/if}
      </svg>
    {/key}

    {#if !started || ended}
      <div class="cover">
        {#if ended}
          <b class="pixel">🎬 ¡Fin del vídeo!</b>
          <div class="row">
            <button class="btn primary" onclick={play}>↺ Ver otra vez</button>
            <button class="btn" onclick={onlesson}>💡 Explicación</button>
            {#if topic.test.length}<button class="btn" onclick={ontest}>📝 Test</button>{/if}
          </div>
        {:else}
          <b class="pixel">🎬 {video.title}</b>
          <button class="bigplay" onclick={play} aria-label="Reproducir">▶</button>
          <small>{scenes.length} escenas · voz en inglés · subtítulos en español</small>
        {/if}
      </div>
    {/if}
  </div>

  <div class="caps">
    {#if capEn}<p class="en">{@html mdInline(scene.say)}</p>{/if}
    {#if capEs}<p class="es">🇪🇸 {@html mdInline(scene.es)}</p>{/if}
  </div>

  <div class="bar">
    <button class="btn small" onclick={() => go(i - 1)} disabled={i === 0} aria-label="Anterior">⏮</button>
    {#if playing}<button class="btn small primary" onclick={pause}>⏸ Pausa</button>{:else}<button class="btn small primary" onclick={play}>▶ {started && !ended ? 'Seguir' : 'Ver'}</button>{/if}
    <button class="btn small" onclick={() => go(i + 1)} disabled={i >= scenes.length - 1} aria-label="Siguiente">⏭</button>
    <div class="prog">
      {#each scenes as _, k}<button class="seg" class:on={k === i} class:seen={k < i} onclick={() => go(k)} aria-label="Escena {k + 1}"></button>{/each}
    </div>
    <button class="btn small tog" class:off={!voiceOn} onclick={() => toggle('voice')} title="Voz">{voiceOn ? '🔊' : '🔇'}</button>
    <button class="btn small tog" class:off={!capEn} onclick={() => toggle('en')} title="Subtítulos en inglés">EN</button>
    <button class="btn small tog" class:off={!capEs} onclick={() => toggle('es')} title="Subtítulos en español">ES</button>
  </div>
  {#if voiceOn && !synth}<p class="warn">Este navegador no tiene voz: lee los subtítulos 😉</p>{/if}
</div>

<style>
  .player { padding: 18px 22px 22px; display: flex; flex-direction: column; gap: 10px; max-width: min(100%, calc((100vh - 300px) * 16 / 9 + 56px)); min-width: min(100%, 520px); margin: 0 auto; }
  .screen { position: relative; border: 6px solid #3a342d; border-radius: 10px; overflow: hidden; background: #000; box-shadow: var(--shadow); }
  .stage { display: block; width: 100%; height: auto; aspect-ratio: 16 / 9; }
  .cover { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px;
    background: #1b1712e8; color: #fff8e6; text-align: center; padding: 16px; }
  .cover b { font-size: 1.3rem; }
  .cover .btn { color: var(--ink); }
  .cover .btn.primary { color: #fff; }
  .cover .row { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; }
  .bigplay { width: 84px; height: 84px; border-radius: 50%; border: 4px solid #fff8e6; background: var(--accent); color: #fff; font-size: 2rem; cursor: pointer; }
  .bigplay:hover { transform: scale(1.06); }
  .caps { min-height: 64px; background: #1f1a15; color: #fff8e6; border-radius: 8px; padding: 10px 14px; }
  .caps p { margin: 0; line-height: 1.45; }
  .caps .en { font-size: 1.05rem; }
  .caps .es { color: #ffd88a; font-size: .95rem; margin-top: 4px; }
  .bar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .prog { flex: 1; display: flex; gap: 4px; min-width: 120px; }
  .seg { flex: 1; height: 10px; border: 2px solid var(--ink); background: #fff; border-radius: 3px; padding: 0; cursor: pointer; }
  .seg.seen { background: var(--accent-soft); }
  .seg.on { background: var(--accent); }
  .tog.off { opacity: .45; }
  .warn { margin: 0; font-size: .85rem; color: var(--accent-ink); }

  /* ── animaciones de las capas ── */
  .stage :global(.ly) { transform-box: fill-box; transform-origin: center bottom; animation-duration: var(--dur, .8s); animation-fill-mode: both; animation-timing-function: cubic-bezier(.2,.8,.3,1.1); }
  .paused :global(*) { animation-play-state: paused !important; }
  .stage :global(.a-in-l) { animation-name: inl; }
  .stage :global(.a-in-r) { animation-name: inr; }
  .stage :global(.a-in-u) { animation-name: inu; }
  .stage :global(.a-in-d) { animation-name: ind; }
  .stage :global(.a-pop) { animation-name: pop; }
  .stage :global(.a-fade) { animation-name: fade; }
  .stage :global(.a-grow) { animation-name: grow; }
  .stage :global(.a-fall) { animation-name: fall; animation-timing-function: ease-in; }
  .stage :global(.a-walk-r) { animation-name: walkr; animation-timing-function: steps(14, end); --dur: 3s; }
  .stage :global(.a-walk-l) { animation-name: walkl; animation-timing-function: steps(14, end); --dur: 3s; }
  .stage :global(.a-out-r) { animation-name: outr; animation-timing-function: ease-in; }
  .stage :global(.a-out-l) { animation-name: outl; animation-timing-function: ease-in; }
  .stage :global(.a-bob) { animation-name: pop, bob; animation-duration: .6s, 1.4s; animation-iteration-count: 1, infinite; }
  .stage :global(.a-float) { animation-name: fade, float; animation-duration: .6s, 3s; animation-iteration-count: 1, infinite; }
  .stage :global(.a-sway) { animation-name: pop, sway; animation-duration: .6s, 2s; animation-iteration-count: 1, infinite; }
  .stage :global(.a-shake) { animation-name: pop, shake; animation-duration: .5s, .35s; animation-iteration-count: 1, infinite; }
  .stage :global(.a-pulse) { animation-name: pop, pulse; animation-duration: .5s, 1.2s; animation-iteration-count: 1, infinite; }
  .stage :global(.a-flash) { animation-name: flash; animation-duration: .5s; animation-iteration-count: 6; }
  .stage :global(.a-none) { animation: none; }
  .stage :global(.route) { animation: draw var(--dur, 2.5s) ease-in-out both; }
  .stage :global(.plg) { animation: plague .9s ease-out both; }

  @keyframes inl { from { transform: translateX(-320px); } to { transform: none; } }
  @keyframes inr { from { transform: translateX(320px); } to { transform: none; } }
  @keyframes inu { from { transform: translateY(160px); opacity: 0; } to { transform: none; opacity: 1; } }
  @keyframes ind { from { transform: translateY(-60px); opacity: 0; } to { transform: none; opacity: 1; } }
  @keyframes pop { 0% { transform: scale(0); opacity: 0; } 70% { transform: scale(1.12); opacity: 1; } 100% { transform: scale(1); } }
  @keyframes fade { from { opacity: 0; } to { opacity: 1; } }
  @keyframes grow { from { transform: scaleY(0); } to { transform: scaleY(1); } }
  @keyframes fall { from { transform: translateY(-260px); } to { transform: none; } }
  @keyframes walkr { from { transform: translateX(-300px) translateY(0); } 50% { transform: translateX(-150px) translateY(-3px); } to { transform: none; } }
  @keyframes walkl { from { transform: translateX(300px); } 50% { transform: translateX(150px) translateY(-3px); } to { transform: none; } }
  @keyframes outr { from { transform: none; } to { transform: translateX(340px); } }
  @keyframes outl { from { transform: none; } to { transform: translateX(-340px); } }
  @keyframes bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
  @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
  @keyframes sway { 0%, 100% { transform: rotate(-4deg); } 50% { transform: rotate(4deg); } }
  @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-3px) rotate(-3deg); } 75% { transform: translateX(3px) rotate(3deg); } }
  @keyframes pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.08); } }
  @keyframes flash { 0%, 100% { opacity: 1; } 50% { opacity: .2; } }
  @keyframes draw { to { stroke-dashoffset: 0; } }
  @keyframes plague { from { fill: transparent; } to { fill: #3a1f24; } }
</style>
