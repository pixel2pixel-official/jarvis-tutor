<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { Chart, registerables } from 'chart.js';
  import Jarvis from '../lib/Jarvis.svelte';
  import Window from '../lib/Window.svelte';
  import { supabase, hasBackend, streak } from '../lib/track';
  import { SUBJECTS, subjectById } from '../content/subjects';
  import { topicById } from '../content';
  import { CREDITS } from '../lib/credits';

  Chart.register(...registerables);
  Chart.defaults.font.family = "'M PLUS Rounded 1c', system-ui, sans-serif";
  Chart.defaults.color = '#1b1917';

  interface Ev {
    created_at: string; type: string; subject: string | null; topic: string | null; item: string | null;
    correct: boolean | null; score: number | null; total: number | null; seconds: number | null; data: Record<string, unknown>;
  }

  const GENERAL = { id: '_', name: 'General (inicio)', short: 'General', color: '#9a948a' };
  const SERIES = [...SUBJECTS.map((s) => ({ id: s.id, name: s.name, short: s.short, color: s.color })), GENERAL];

  let session = $state<null | { email?: string }>(null);
  let email = $state(''), pass = $state(''), err = $state(''), loading = $state(false);
  let events = $state<Ev[]>([]);
  let range = $state(14);
  let showTable = $state(false);
  let c1 = $state<HTMLCanvasElement>(), c2 = $state<HTMLCanvasElement>(), c3 = $state<HTMLCanvasElement>(), c4 = $state<HTMLCanvasElement>();
  let charts: Chart[] = [];

  document.documentElement.style.setProperty('--accent', '#d97757');
  document.documentElement.style.setProperty('--accent-soft', '#f6dccf');

  onMount(async () => {
    if (!supabase) return;
    const { data } = await supabase.auth.getSession();
    if (data.session) { session = { email: data.session.user.email }; await load(); }
  });

  async function login(e: Event) {
    e.preventDefault();
    if (!supabase) return;
    loading = true; err = '';
    const { data, error } = await supabase.auth.signInWithPassword({ email, password: pass });
    loading = false;
    if (error) { err = 'Email o contraseña incorrectos.'; return; }
    session = { email: data.user?.email };
    await load();
  }
  async function logout() { await supabase?.auth.signOut(); session = null; events = []; }

  async function load() {
    if (!supabase) return;
    loading = true;
    const since = new Date(); since.setDate(since.getDate() - 120);
    const all: Ev[] = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await supabase.from('events').select('created_at,type,subject,topic,item,correct,score,total,seconds,data')
        .gte('created_at', since.toISOString()).order('created_at', { ascending: true }).range(from, from + 999);
      if (error) { err = error.message; break; }
      all.push(...(data as Ev[]));
      if (!data || data.length < 1000) break;
    }
    events = all;
    loading = false;
  }

  // ── Agregados ──
  const dayKey = (iso: string) => new Date(iso).toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
  const todayKey = dayKey(new Date().toISOString());
  const days = $derived.by(() => {
    const out: string[] = [];
    for (let i = range - 1; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); out.push(dayKey(d.toISOString())); }
    return out;
  });
  const inRange = $derived(events.filter((e) => days.includes(dayKey(e.created_at))));
  const sid = (s: string | null) => (s && subjectById(s) ? s : '_');

  const minutes = $derived.by(() => {
    const m: Record<string, Record<string, number>> = {};
    for (const e of events) if (e.type === 'time' && e.seconds) {
      const d = dayKey(e.created_at); const s = sid(e.subject);
      (m[d] ??= {})[s] = (m[d][s] ?? 0) + e.seconds / 60;
    }
    return m;
  });
  const totalIn = (d: string) => Object.values(minutes[d] ?? {}).reduce((a, b) => a + b, 0);
  const rangeMin = $derived(days.reduce((a, d) => a + totalIn(d), 0));
  const studiedDays = $derived(days.filter((d) => totalIn(d) >= 1).length);
  const exs = $derived(inRange.filter((e) => e.type === 'exercise'));
  const exOk = $derived(exs.filter((e) => e.correct).length);
  const tests = $derived(inRange.filter((e) => e.type === 'test' && e.total));
  const testAvg = $derived(tests.length ? tests.reduce((a, t) => a + (t.score! / t.total!) * 10, 0) / tests.length : null);
  const racha = $derived(streak(Object.keys(minutes).filter((d) => (minutes[d] ? Object.values(minutes[d]).reduce((a, b) => a + b, 0) : 0) > 0)));

  const bySubject = $derived(SERIES.map((s) => ({
    ...s,
    min: days.reduce((a, d) => a + (minutes[d]?.[s.id] ?? 0), 0),
    ex: exs.filter((e) => sid(e.subject) === s.id).length,
    ok: exs.filter((e) => sid(e.subject) === s.id && e.correct).length,
  })));

  const toReview = $derived.by(() => {
    const m = new Map<string, { n: number; subject: string; topic: string; q: string }>();
    for (const e of exs) if (e.correct === false) {
      const t = e.topic ? topicById(e.topic) : undefined;
      const q = (e.data?.q as string) ?? t?.exercises.find((x) => x.id === e.item)?.prompt ?? e.item ?? '';
      const k = `${e.topic}|${e.item}`;
      const cur = m.get(k) ?? { n: 0, subject: sid(e.subject), topic: t?.title ?? e.topic ?? '', q };
      cur.n++; m.set(k, cur);
    }
    return [...m.values()].sort((a, b) => b.n - a.n).slice(0, 12);
  });

  const feed = $derived(inRange.filter((e) => !['time', 'lesson_step'].includes(e.type)).slice(-60).reverse());
  function describe(e: Ev): string {
    const t = e.topic ? topicById(e.topic)?.title ?? e.topic : '';
    const s = e.subject ? subjectById(e.subject)?.short ?? e.subject : '';
    switch (e.type) {
      case 'session_start': return 'Abre JARVIS';
      case 'lesson_done': return `Termina la explicación de «${t}» (${s})`;
      case 'exercise': return `${e.correct ? '✅' : '❌'} ${e.data?.test ? 'Pregunta de test' : 'Ejercicio'} ${e.item ?? ''} · ${t || s}${e.data?.attempts === 2 ? ' (2.º intento)' : ''}${e.data?.hint ? ' · usó pista' : ''}${e.data?.folio ? ' · folio ✓' : ''}`;
      case 'test': return `📝 Test «${(e.data?.title as string) ?? t}»: ${e.score}/${e.total} → nota ${(Math.round((e.score! / e.total!) * 100) / 10).toLocaleString('es-ES')}`;
      case 'faq': return `❓ Consulta duda: ${e.item}`;
      case 'motivation': return `💬 Ve la frase motivadora n.º ${e.item}`;
      case 'badge': return `🎖️ Consigue la insignia «${e.data?.name ?? e.item}»`;
      default: return e.type;
    }
  }
  const fmtMin = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h ${String(Math.round(m % 60)).padStart(2, '0')} min` : `${Math.round(m)} min`);
  const fmtDay = (d: string) => new Date(d + 'T12:00').toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });

  // ── Gráficas ──
  $effect(() => {
    if (!session || loading) return;
    const _deps = [events, range];
    tick().then(draw);
    return () => { charts.forEach((c) => c.destroy()); charts = []; };
  });

  const grid = { color: '#1b191714', drawTicks: false };
  const tooltip = { backgroundColor: '#1b1917', titleFont: { family: 'DotGothic16' }, padding: 10, cornerRadius: 6, boxPadding: 4 };

  function draw() {
    charts.forEach((c) => c.destroy()); charts = [];
    if (!c1 || !c2 || !c3 || !c4) return;
    // 1) Tiempo por día y asignatura (barras apiladas)
    charts.push(new Chart(c1, {
      type: 'bar',
      data: {
        labels: days.map(fmtDay),
        datasets: SERIES.map((s) => ({
          label: s.short, data: days.map((d) => Math.round((minutes[d]?.[s.id] ?? 0) * 10) / 10),
          backgroundColor: s.color, borderColor: '#ffffff', borderWidth: { top: 2, bottom: 0, left: 0, right: 0 },
          borderRadius: 4, borderSkipped: 'bottom' as const, maxBarThickness: 34,
        })).filter((ds) => ds.data.some((v) => v > 0)),
      },
      options: {
        responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false },
        scales: { x: { stacked: true, grid: { display: false } }, y: { stacked: true, grid, border: { display: false }, title: { display: true, text: 'minutos' } } },
        plugins: { legend: { position: 'top', align: 'start', labels: { usePointStyle: true, pointStyle: 'rectRounded' } },
          tooltip: { ...tooltip, callbacks: { label: (c) => ` ${c.dataset.label}: ${fmtMin(c.parsed.y ?? 0)}`, footer: (items) => `Total: ${fmtMin(items.reduce((a, i) => a + (i.parsed.y ?? 0), 0))}` } } },
      },
    }));
    // 2) Tiempo total por asignatura
    const bs = bySubject.filter((s) => s.min > 0);
    charts.push(new Chart(c2, {
      type: 'bar',
      data: { labels: bs.map((s) => s.short), datasets: [{ label: 'Minutos', data: bs.map((s) => Math.round(s.min)), backgroundColor: bs.map((s) => s.color), borderRadius: 4, maxBarThickness: 26 }] },
      options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, scales: { x: { grid, border: { display: false } }, y: { grid: { display: false } } },
        plugins: { legend: { display: false }, tooltip: { ...tooltip, callbacks: { label: (c) => ` ${fmtMin(c.parsed.x ?? 0)}` } } } },
    }));
    // 3) % de aciertos por asignatura
    const acc = bySubject.filter((s) => s.ex > 0);
    charts.push(new Chart(c3, {
      type: 'bar',
      data: { labels: acc.map((s) => s.short), datasets: [{ label: '% aciertos', data: acc.map((s) => Math.round((s.ok / s.ex) * 100)), backgroundColor: acc.map((s) => s.color), borderRadius: 4, maxBarThickness: 40 }] },
      options: { responsive: true, maintainAspectRatio: false, scales: { y: { min: 0, max: 100, grid, border: { display: false }, ticks: { callback: (v) => v + ' %' } }, x: { grid: { display: false } } },
        plugins: { legend: { display: false }, tooltip: { ...tooltip, callbacks: { label: (c) => { const s = acc[c.dataIndex]; return ` ${c.parsed.y} % (${s.ok} de ${s.ex})`; } } } } },
    }));
    // 4) Notas de los tests
    const bySubj = SERIES.filter((s) => tests.some((t) => sid(t.subject) === s.id));
    charts.push(new Chart(c4, {
      type: 'line',
      data: {
        labels: tests.map((t) => fmtDay(dayKey(t.created_at))),
        datasets: bySubj.map((s) => ({
          label: s.short, borderColor: s.color, backgroundColor: s.color, borderWidth: 2, pointRadius: 5, pointHoverRadius: 7, spanGaps: true,
          pointBorderColor: '#fff', pointBorderWidth: 2,
          data: tests.map((t) => (sid(t.subject) === s.id ? Math.round((t.score! / t.total!) * 100) / 10 : null)),
        })),
      },
      options: { responsive: true, maintainAspectRatio: false, scales: { y: { min: 0, max: 10, grid, border: { display: false } }, x: { grid: { display: false } } },
        plugins: { legend: { position: 'top', align: 'start', labels: { usePointStyle: true } },
          tooltip: { ...tooltip, callbacks: { label: (c) => { const t = tests[c.dataIndex]; return ` ${c.dataset.label}: ${c.parsed.y} · ${(t.data?.title as string) ?? ''}`; } } } } },
    }));
  }
</script>

<div class="dash dither">
  {#if !hasBackend}
    <div class="center"><Window title="Panel de Arturo" width={520}><div class="pad"><Jarvis mood="confundido" size={90} /><p>Falta configurar Supabase (variables <code>VITE_SUPABASE_URL</code> y <code>VITE_SUPABASE_KEY</code>).</p></div></Window></div>
  {:else if !session}
    <div class="center">
      <Window title="Panel de Arturo · acceso" width={460}>
        <form class="pad login" onsubmit={login}>
          <Jarvis mood="decidido" size={100} name />
          <p>Zona solo para el tutor. Entra con tu email y contraseña de Supabase.</p>
          <input type="email" placeholder="email" bind:value={email} autocomplete="username" required />
          <input type="password" placeholder="contraseña" bind:value={pass} autocomplete="current-password" required />
          {#if err}<p class="err">{err}</p>{/if}
          <button class="btn primary" disabled={loading}>{loading ? 'Entrando…' : 'Entrar'}</button>
          <a href="#/" class="small">← Volver al escritorio</a>
          <p class="cred pixel">{CREDITS.author} · by <a href={CREDITS.url} target="_blank" rel="noopener">{CREDITS.by}</a> · {CREDITS.version}</p>
        </form>
      </Window>
    </div>
  {:else}
    <header class="topbar pixel">
      <span>📊 Progreso de {(import.meta.env.VITE_ALUMNA as string) || 'la alumna'} · JARVIS ジャーヴィス</span>
      <span class="ranges">
        {#each [7, 14, 30, 90] as r}<button class:on={range === r} onclick={() => (range = r)}>{r} días</button>{/each}
        <button onclick={load} title="Recargar">↻</button>
        <button onclick={logout}>Salir</button>
      </span>
    </header>

    <div class="grid">
      <div class="kpis">
        <div class="kpi"><small>Hoy</small><b>{fmtMin(totalIn(todayKey))}</b></div>
        <div class="kpi"><small>Últimos {range} días</small><b>{fmtMin(rangeMin)}</b><em>{studiedDays} {studiedDays === 1 ? "día" : "días"} con estudio · media {fmtMin(studiedDays ? rangeMin / studiedDays : 0)}/día</em></div>
        <div class="kpi"><small>Ejercicios</small><b>{exs.length}</b><em>{exs.length ? Math.round((exOk / exs.length) * 100) : 0} % de aciertos</em></div>
        <div class="kpi"><small>Nota media de tests</small><b>{testAvg === null ? '—' : testAvg.toLocaleString('es-ES', { maximumFractionDigits: 1 })}</b><em>{tests.length} tests</em></div>
        <div class="kpi"><small>Racha</small><b>🔥 {racha}</b><em>días seguidos</em></div>
      </div>

      <section class="card wide">
        <h3 class="pixel">Tiempo de estudio por día y asignatura
          <button class="link" onclick={() => (showTable = !showTable)}>{showTable ? 'Ver gráfica' : 'Ver tabla'}</button></h3>
        {#if showTable}
          <div class="tablewrap">
            <table>
              <thead><tr><th>Día</th>{#each SERIES as s}<th>{s.short}</th>{/each}<th>Total</th></tr></thead>
              <tbody>
                {#each [...days].reverse() as d}
                  <tr><td>{fmtDay(d)}</td>{#each SERIES as s}<td>{minutes[d]?.[s.id] ? fmtMin(minutes[d][s.id]) : '·'}</td>{/each}<td><b>{fmtMin(totalIn(d))}</b></td></tr>
                {/each}
              </tbody>
            </table>
          </div>
        {/if}
        <div class="chart tall" class:hidden={showTable}><canvas bind:this={c1}></canvas></div>
      </section>

      <section class="card"><h3 class="pixel">Tiempo por asignatura</h3><div class="chart"><canvas bind:this={c2}></canvas></div>
        {#if !bySubject.some((s) => s.min > 0)}<p class="empty">Sin datos en este periodo.</p>{/if}</section>
      <section class="card"><h3 class="pixel">% de aciertos por asignatura</h3><div class="chart"><canvas bind:this={c3}></canvas></div>
        {#if !exs.length}<p class="empty">Aún no hay ejercicios en este periodo.</p>{/if}</section>
      <section class="card"><h3 class="pixel">Notas de los tests</h3><div class="chart"><canvas bind:this={c4}></canvas></div>
        {#if !tests.length}<p class="empty">Aún no hay tests en este periodo.</p>{/if}</section>

      <section class="card">
        <h3 class="pixel">Para repasar (fallos)</h3>
        {#if toReview.length}
          <ul class="review">
            {#each toReview as r}<li><i style="background:{SERIES.find((s) => s.id === r.subject)?.color}"></i><span><b>{r.topic}</b> · {r.q}</span>{#if r.n > 1}<em>×{r.n}</em>{/if}</li>{/each}
          </ul>
        {:else}<p class="empty">Nada pendiente. 👏</p>{/if}
      </section>

      <section class="card wide">
        <h3 class="pixel">Actividad reciente</h3>
        <ul class="feed">
          {#each feed as e}
            <li><time>{new Date(e.created_at).toLocaleString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</time><span>{describe(e)}</span></li>
          {:else}<li class="empty">Todavía no hay actividad.</li>{/each}
        </ul>
      </section>
    </div>
  {/if}
</div>

<style>
  .dash { height: 100dvh; overflow: auto; --accent: #d97757; }
  .center { min-height: 100%; display: grid; place-items: center; padding: 20px; }
  .pad { padding: 24px; display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center; }
  .login input { width: 100%; }
  .err { color: var(--ko); margin: 0; }
  .small { font-size: 14px; color: var(--ink); }
  .cred { font-size: 12px; opacity: 0.7; margin: 6px 0 0; }
  .cred a { color: var(--claude); }
  .topbar { position: sticky; top: 0; z-index: 5; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; background: var(--paper); border-bottom: var(--border); padding: 8px 16px; font-size: 18px; }
  .ranges { display: flex; gap: 4px; }
  .ranges button { font-family: var(--font-pixel); background: var(--paper); border: 2px solid var(--ink); padding: 2px 10px; cursor: pointer; }
  .ranges button.on, .ranges button:hover { background: var(--ink); color: var(--paper); }
  .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; padding: 18px; max-width: 1400px; margin: 0 auto; }
  .kpis { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 14px; }
  .kpi { background: var(--paper); border: var(--border); box-shadow: var(--shadow); padding: 12px 16px; display: flex; flex-direction: column; }
  .kpi small { font-family: var(--font-pixel); font-size: 14px; }
  .kpi b { font-size: 30px; line-height: 1.2; }
  .kpi em { font-style: normal; font-size: 13px; opacity: 0.7; }
  .card { background: #fff; border: var(--border); box-shadow: var(--shadow); padding: 14px 18px; min-width: 0; position: relative; }
  .card.wide { grid-column: 1 / -1; }
  h3 { font-weight: 400; margin: 0 0 10px; display: flex; justify-content: space-between; align-items: center; }
  .link { font-family: var(--font-pixel); background: none; border: 2px solid var(--ink); cursor: pointer; font-size: 14px; padding: 1px 8px; }
  .chart { position: relative; height: 260px; }
  .chart.tall { height: 330px; }
  .hidden { display: none; }
  .empty { position: absolute; inset: 50px 0 0; display: grid; place-items: center; margin: 0; opacity: 0.6; pointer-events: none; }
  .feed li.empty, ul .empty { position: static; }
  .tablewrap { overflow: auto; max-height: 340px; }
  table { border-collapse: collapse; width: 100%; font-size: 14px; }
  th, td { border-bottom: 1px solid #1b191720; padding: 4px 8px; text-align: right; white-space: nowrap; }
  th:first-child, td:first-child { text-align: left; }
  th { font-family: var(--font-pixel); font-weight: 400; position: sticky; top: 0; background: #fff; }
  .review, .feed { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; max-height: 330px; overflow: auto; }
  .review li { display: flex; gap: 10px; align-items: baseline; font-size: 15px; }
  .review i { width: 10px; height: 10px; flex: none; border: 2px solid var(--ink); }
  .review em { margin-left: auto; font-style: normal; color: var(--ko); font-weight: 700; }
  .feed li { display: flex; gap: 14px; font-size: 15px; border-bottom: 1px dotted #1b191730; padding-bottom: 4px; }
  .feed time { font-family: var(--font-pixel); white-space: nowrap; opacity: 0.7; min-width: 150px; }
  @media (max-width: 900px) { .grid { grid-template-columns: 1fr; } }
  @media (max-width: 640px) {
    .topbar { font-size: 15px; padding: 8px 10px; }
    .ranges { flex-wrap: wrap; }
    .grid { padding: 10px; gap: 12px; }
    .kpis { grid-template-columns: 1fr 1fr; gap: 10px; }
    .kpi b { font-size: 22px; }
    .card { padding: 12px; box-shadow: 4px 4px 0 var(--ink); }
    h3 { font-size: 16px; }
    .chart { height: 220px; }
    .chart.tall { height: 280px; }
    .feed li { flex-direction: column; gap: 0; }
    .feed time { min-width: 0; font-size: 12px; }
  }
</style>
