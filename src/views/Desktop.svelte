<script lang="ts">
  import { onMount } from 'svelte';
  import MenuBar from '../lib/MenuBar.svelte';
  import Window from '../lib/Window.svelte';
  import Jarvis from '../lib/Jarvis.svelte';
  import Bubble from '../lib/Bubble.svelte';
  import Lesson from './Lesson.svelte';
  import Practice from './Practice.svelte';
  import Test from './Test.svelte';
  import Faq from './Faq.svelte';
  import Video from './Video.svelte';
  import Logros from './Logros.svelte';
  import Motivation from './Motivation.svelte';
  import { SUBJECTS, NEUTRAL, subjectById, iconRects, type Subject } from '../content/subjects';
  import { TOPICS, topicsOf } from '../content';
  import type { Topic, TestQ } from '../content/types';
  import { clock, startClock, setSubject, fmtDate, fmtTime, fmtDuration } from '../lib/clock.svelte';
  import { sfx } from '../lib/sound';
  import { track, localStats, streak, remoteDays } from '../lib/track';
  import { checkNewBadges, type Badge } from '../lib/progress';
  import { shuffle } from '../lib/answer';
  import { CREDITS } from '../lib/credits';
  import PrintButtons from '../lib/PrintButtons.svelte';

  const NAME = (import.meta.env.VITE_ALUMNA as string | undefined)?.trim() ?? '';

  type View = 'home' | 'desk' | 'subject' | 'lesson' | 'practice' | 'test' | 'faq' | 'review' | 'logros' | 'video';
  type Mode = 'learn' | 'practice' | 'faq' | null;

  let view = $state<View>('home');
  let mode = $state<Mode>(null);
  let pickSubject = $state(false);
  let subject = $state<Subject | null>(null);
  let topic = $state<Topic | null>(null);
  let reviewQs = $state<(TestQ & { from?: string })[]>([]);
  let showMotivation = $state(false);
  let toast = $state<Badge | null>(null);
  let remote = $state<string[]>([]);
  let streakDays = $state(0);
  let winKey = $state(0); // fuerza la animación de apertura

  // ── Color del entorno según asignatura ──
  $effect(() => {
    const c = subject ?? NEUTRAL;
    const r = document.documentElement.style;
    r.setProperty('--accent', c.color);
    r.setProperty('--accent-soft', c.soft);
    r.setProperty('--accent-ink', c.deep);
  });

  // ── Pop-up motivador cada 20 min ──
  let lastMot = 0;
  $effect(() => {
    if (clock.motivate > lastMot) { lastMot = clock.motivate; showMotivation = true; }
  });

  onMount(() => {
    startClock();
    track({ type: 'session_start', data: { w: innerWidth, h: innerHeight } });
    refreshStreak();
    remoteDays().then((d) => { remote = d; refreshStreak(); });
    const t = setInterval(badges, 60_000);
    return () => clearInterval(t);
  });

  function refreshStreak() { streakDays = streak([...new Set([...localStats().days, ...remote])]); }

  function badges() {
    refreshStreak();
    const fresh = checkNewBadges();
    if (fresh.length) {
      toast = fresh[0];
      sfx.pop();
      setTimeout(() => (toast = null), 4500);
    }
  }

  function open(v: View) { sfx.open(); winKey++; view = v; }

  function goHome() { subject = null; topic = null; mode = null; pickSubject = false; setSubject(null); open('home'); }

  function goSubject(id: string) {
    subject = subjectById(id) ?? null;
    topic = null;
    setSubject(id);
    open('subject');
  }

  function goTopic(t: Topic, v: View) {
    topic = t;
    if (!subject || subject.id !== t.subject) { subject = subjectById(t.subject) ?? null; setSubject(t.subject); }
    open(v);
  }

  function startReview(onlySubject?: string) {
    const pool = TOPICS.filter((t) => !onlySubject || t.subject === onlySubject)
      .flatMap((t) => t.test.map((q) => ({ ...q, from: t.subject })));
    reviewQs = shuffle(pool).slice(0, 8);
    open('review');
  }

  function choose(m: Mode | 'subjects' | 'review') {
    sfx.click();
    if (m === 'review') return startReview(subject?.id);
    mode = m === 'subjects' ? null : m;
    pickSubject = true;
  }

  const hour = clock.now.getHours();
  const saludo = hour < 6 ? '¡Hola, búho nocturno' : hour < 14 ? '¡Buenos días' : hour < 21 ? '¡Buenas tardes' : '¡Buenas noches';
  const greeting = $derived.by(() => {
    const t = clock.todayTotal;
    return `${saludo}${NAME ? `, **${NAME}**` : ''}! Soy JARVIS, tu tutor. Hoy es **${fmtDate(new Date())}** y son las **${fmtTime(new Date())}**. ` +
      (t > 60 ? `Hoy ya llevas **${fmtDuration(t)}** estudiando. ` : 'Acabamos de empezar: llevamos **0 minutos** de estudio. ') +
      '¿Qué te apetece hacer?';
  });
  // El saludo se calcula una vez al entrar (para que el texto no se reescriba cada segundo)
  let homeText = $state('');
  $effect(() => { if (view === 'home' && !pickSubject) homeText = greeting.replace(/\*\*\d+.*?estudiando\*\*/, (m) => m); });
  let greetOnce = '';
  const homeSay = $derived.by(() => {
    if (pickSubject) return mode === 'learn' ? '¿De qué asignatura quieres **entender un tema**?' : mode === 'practice' ? '¿De qué asignatura quieres **practicar**?' : mode === 'faq' ? '¿En qué asignatura tienes la **duda**?' : 'Elige una asignatura:';
    if (!greetOnce) greetOnce = homeText;
    return greetOnce || homeText;
  });

  const subjTopics = $derived(subject ? topicsOf(subject.id) : []);
  const subjSay = $derived.by(() => {
    if (!subject) return '';
    if (!subjTopics.length) return `Todavía no hay temas de **${subject.name}**. En cuanto Arturo me pase las páginas del libro, los preparo. 😴`;
    if (mode === 'learn') return 'Elige el tema que quieres **entender** y abro la pizarra.';
    if (mode === 'practice') return 'Elige el tema para **practicar**. ¡Folio y lápiz a mano! ✏️';
    if (mode === 'faq') return 'Elige el tema de tu duda.';
    return `Estos son los temas de **${subject.name}** que tenemos preparados. ¿Por cuál empezamos?`;
  });

  function topicClick(t: Topic) {
    if (mode === 'learn') goTopic(t, 'lesson');
    else if (mode === 'practice') goTopic(t, t.exercises.length ? 'practice' : 'test');
    else if (mode === 'faq') goTopic(t, 'faq');
  }

  const title = $derived.by(() => {
    switch (view) {
      case 'home': return 'JARVIS — Inicio';
      case 'subject': return subject?.name ?? '';
      case 'lesson': return `Pizarra · ${topic?.title}`;
      case 'practice': return `Práctica · ${topic?.title}`;
      case 'test': return `Test · ${topic?.title}`;
      case 'video': return `Vídeo · ${topic?.title}`;
      case 'faq': return topic ? `Dudas · ${topic.title}` : 'Dudas';
      case 'review': return 'Minitest de repaso';
      case 'logros': return 'Mis logros';
      default: return '';
    }
  });
  const info = $derived.by(() => {
    if (view === 'subject') return `${subjTopics.length} ${subjTopics.length === 1 ? 'tema' : 'temas'}  ·  2.º ESO`;
    if (topic && ['lesson', 'practice', 'test', 'faq', 'video'].includes(view)) return `${subject?.name}  ·  ${topic.unit}`;
    return '';
  });

  function closeWin() {
    if (view === 'home') { view = 'desk'; return; }
    if (view === 'subject' || view === 'logros' || view === 'review') return goHome();
    if (subject) { setTimeout(badges, 300); goSubject(subject.id); } else goHome();
  }
</script>

<div class="screen">
  <MenuBar onsubject={(id) => { mode = null; goSubject(id); }} onhome={goHome} onreview={() => startReview()} onlogros={() => open('logros')} {streakDays} />

  <main class="desktop dither">
    <!-- Iconos del escritorio -->
    <div class="icons">
      {#each SUBJECTS as s}
        <button class="dicon" class:active={subject?.id === s.id} onclick={() => { mode = null; sfx.click(); goSubject(s.id); }}>
          <svg viewBox="0 0 16 16" width="48" height="48" shape-rendering="crispEdges">
            <rect x="0" y="0" width="16" height="16" fill={s.color} />
            {#each iconRects(s.icon) as p}<rect x={p.x} y={p.y} width="1" height="1" fill="var(--ink)" />{/each}
          </svg>
          <span>{s.short}</span>
        </button>
      {/each}
      <button class="dicon" onclick={() => { sfx.click(); open('logros'); }}>
        <span class="emoji">🎖️</span><span>Logros</span>
      </button>
    </div>

    <div class="stage">
      {#if view === 'desk'}
        <button class="peek" onclick={goHome}>
          <Jarvis mood="guinando" size={110} name />
          <Bubble side="top" text="¡Aquí sigo! Toca una carpeta o tócame a mí para volver al inicio." />
        </button>
      {:else}
        {#key winKey}
          <Window {title} {info} width={view === 'home' ? 820 : 1080} onclose={closeWin} variant="normal">
            {#if view === 'home'}
              <div class="home">
                <div class="hero">
                  <Jarvis mood={pickSubject ? 'pensativo' : 'contento'} size={150} name />
                  <Bubble side="left" text={homeSay} />
                </div>
                {#if !pickSubject}
                  <div class="choices">
                    <button class="choice" onclick={() => choose('subjects')}><span>📚</span>Elegir asignatura</button>
                    <button class="choice" onclick={() => choose('learn')}><span>💡</span>Entender un tema</button>
                    <button class="choice" onclick={() => choose('practice')}><span>✏️</span>Practicar con ejercicios</button>
                    <button class="choice" onclick={() => choose('faq')}><span>❓</span>Resolver una duda</button>
                    <button class="choice" onclick={() => choose('review')}><span>⚡</span>Minitest de repaso</button>
                  </div>
                {:else}
                  <div class="subjects">
                    {#each SUBJECTS as s, i}
                      <button class="subj" style="--c:{s.color};--d:{i * 0.05}s" onclick={() => goSubject(s.id)}>
                        <svg viewBox="0 0 16 16" width="44" height="44" shape-rendering="crispEdges">
                          {#each iconRects(s.icon) as p}<rect x={p.x} y={p.y} width="1" height="1" fill="#fff" />{/each}
                        </svg>
                        <b>{s.name}</b>
                        <small>{topicsOf(s.id).length} temas</small>
                      </button>
                    {/each}
                  </div>
                  <button class="btn small back" onclick={() => { sfx.back(); pickSubject = false; mode = null; }}>← Volver</button>
                {/if}
                <footer class="credits pixel">
                  {CREDITS.author} · by <a href={CREDITS.url} target="_blank" rel="noopener">{CREDITS.by}</a> · {CREDITS.version}
                </footer>
              </div>

            {:else if view === 'subject' && subject}
              <div class="subject">
                <div class="hero">
                  <Jarvis mood={subjTopics.length ? 'contento' : 'somnoliento'} size={120} />
                  <Bubble side="left" text={subjSay} />
                </div>
                <div class="topics">
                  {#each subjTopics as t, i}
                    <div class="topic" style="--d:{i * 0.05}s">
                      <button class="tmain" onclick={() => (mode ? topicClick(t) : goTopic(t, 'lesson'))}>
                        <svg viewBox="0 0 12 14" width="40" height="46" shape-rendering="crispEdges">
                          <path d="M0 0h8l4 4v10H0z" fill="#fff" stroke="var(--ink)" stroke-width="1" />
                          <path d="M8 0v4h4" fill="var(--accent-soft)" stroke="var(--ink)" stroke-width="1" />
                          <rect x="2" y="6" width="7" height="1" fill="var(--accent)" /><rect x="2" y="8" width="6" height="1" fill="var(--ink)" /><rect x="2" y="10" width="7" height="1" fill="var(--ink)" />
                        </svg>
                        <span><small class="pixel">{t.unit}</small><b>{t.title}</b></span>
                      </button>
                      {#if !mode}
                        <div class="tacts">
                          {#if t.video}<button class="btn small" onclick={() => goTopic(t, 'video')}>🎬 Vídeo</button>{/if}
                          <button class="btn small" onclick={() => goTopic(t, 'lesson')}>💡 Explicación</button>
                          {#if t.exercises.length}<button class="btn small" onclick={() => goTopic(t, 'practice')}>✏️ Practicar</button>{/if}
                          {#if t.test.length}<button class="btn small" onclick={() => goTopic(t, 'test')}>📝 Test</button>{/if}
                          {#if t.faq.length}<button class="btn small" onclick={() => goTopic(t, 'faq')}>❓ Dudas</button>{/if}
                          <PrintButtons topic={t} />
                        </div>
                      {/if}
                    </div>
                  {/each}
                </div>
                {#if subjTopics.length && subjTopics.some((t) => t.test.length)}
                  <div class="foot"><button class="btn" onclick={() => startReview(subject!.id)}>⚡ Minitest de repaso de {subject.short}</button></div>
                {/if}
              </div>

            {:else if view === 'lesson' && topic && subject}
              <Lesson {topic} {subject} onvideo={() => open('video')} onpractice={() => open(topic!.exercises.length ? 'practice' : 'test')} ontest={() => open('test')} onfaq={() => open('faq')} />
            {:else if view === 'video' && topic && subject && topic.video}
              <Video {topic} {subject} onlesson={() => open('lesson')} ontest={() => open('test')} />
            {:else if view === 'practice' && topic && subject}
              <Practice {topic} {subject} ondone={() => { badges(); goSubject(subject!.id); }} ontest={() => open('test')} />
            {:else if view === 'test' && topic && subject}
              <Test questions={topic.test} subject={subject.id} topic={topic.id} title="Test: {topic.title}" ondone={() => { badges(); goSubject(subject!.id); }} />
            {:else if view === 'faq'}
              <Faq topics={topic ? [topic] : subject ? subjTopics : TOPICS} />
            {:else if view === 'review'}
              {#if reviewQs.length}
                <Test questions={reviewQs} subject={subject?.id ?? null} title="Minitest de repaso" ondone={() => { badges(); goHome(); }} />
              {:else}
                <div class="subject"><div class="hero"><Jarvis mood="somnoliento" size={120} /><Bubble side="left" text="Todavía no hay preguntas de repaso. Cuando haya temas con test, aquí te prepararé minitests variados." /></div></div>
              {/if}
            {:else if view === 'logros'}
              <Logros {remote} />
            {/if}
          </Window>
        {/key}
      {/if}
    </div>

    {#if toast}
      <div class="toast"><span>{toast.icon}</span><div><small class="pixel">¡Nueva insignia!</small><b>{toast.name}</b></div></div>
    {/if}
  </main>

  {#if showMotivation}
    <Motivation name={NAME} onclose={() => (showMotivation = false)} />
  {/if}
</div>

<style>
  .screen { height: 100dvh; display: flex; flex-direction: column; }
  .desktop { flex: 1; position: relative; overflow: hidden; display: flex; }
  .stage { flex: 1; display: flex; align-items: flex-start; justify-content: center; padding: 22px 120px 22px 22px; overflow: auto; }
  .icons { position: absolute; right: 14px; top: 10px; bottom: 10px; display: flex; flex-direction: column; gap: 6px; z-index: 5; overflow-y: auto; scrollbar-width: none; }
  .dicon { background: none; border: 0; display: flex; flex-direction: column; align-items: center; gap: 4px; cursor: pointer; padding: 4px; width: 92px; transition: transform 0.12s; }
  .dicon svg { border: 3px solid var(--ink); box-shadow: 3px 3px 0 var(--ink); background: #fff; }
  .dicon span:not(.emoji) { font-family: var(--font-pixel); font-size: 15px; background: var(--paper); border: 2px solid var(--ink); padding: 0 6px; }
  .dicon:hover { transform: translateY(-3px); }
  .dicon:active { transform: scale(0.94); }
  .dicon.active span:not(.emoji) { background: var(--ink); color: var(--paper); }
  .emoji { font-size: 34px; width: 54px; height: 54px; display: grid; place-items: center; background: var(--paper); border: 3px solid var(--ink); box-shadow: 3px 3px 0 var(--ink); }

  .home, .subject { padding: 26px 30px 30px; }
  .hero { display: flex; gap: 34px; align-items: center; margin-bottom: 26px; }
  .hero :global(.bubble) { flex: 1; font-size: 19px; }
  .choices { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; }
  .choice {
    display: flex; align-items: center; gap: 14px; padding: 16px 18px; background: #fff; border: var(--border); border-radius: 12px;
    box-shadow: var(--shadow); cursor: pointer; font-family: var(--font-pixel); font-size: 19px; text-align: left;
    transition: transform 0.1s, box-shadow 0.1s, background 0.15s; animation: pop-in 0.35s backwards;
  }
  .choice span { font-size: 30px; }
  .choice:hover { background: var(--accent-soft); transform: translate(-2px, -2px); box-shadow: 7px 7px 0 var(--ink); }
  .choice:active { transform: translate(5px, 5px); box-shadow: 0 0 0 var(--ink); }
  .choice:nth-child(2) { animation-delay: 0.04s; } .choice:nth-child(3) { animation-delay: 0.08s; } .choice:nth-child(4) { animation-delay: 0.12s; } .choice:nth-child(5) { animation-delay: 0.16s; }
  .subjects { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 14px; }
  .subj {
    background: var(--c); color: #fff; border: var(--border); border-radius: 12px; box-shadow: var(--shadow); cursor: pointer;
    display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 18px 10px; text-shadow: 1px 1px 0 var(--ink);
    animation: pop-in 0.35s var(--d) backwards; transition: transform 0.12s;
  }
  .subj b { font-family: var(--font-pixel); font-weight: 400; font-size: 18px; }
  .subj:hover { transform: rotate(-2deg) scale(1.04); }
  .subj:active { transform: scale(0.95); }
  .back { margin-top: 18px; }
  .credits { margin-top: 22px; padding-top: 10px; border-top: 2px dotted #1b191740; font-size: 12px; text-align: center; opacity: 0.75; }
  .credits a { color: var(--claude); }
  .topics { display: grid; gap: 12px; }
  .topic { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; background: #fff; border: var(--border); border-radius: 12px; padding: 12px 16px; box-shadow: 4px 4px 0 var(--ink); animation: pop-in 0.3s var(--d) backwards; }
  .tmain { display: flex; gap: 14px; align-items: center; background: none; border: 0; cursor: pointer; text-align: left; padding: 0; }
  .tmain:hover svg { animation: wiggle 0.4s; }
  .tmain span { display: flex; flex-direction: column; }
  .tmain small { color: var(--accent-ink); }
  .tmain b { font-size: 19px; }
  .tacts { display: flex; gap: 8px; flex-wrap: wrap; }
  .foot { margin-top: 18px; display: flex; justify-content: center; }
  .peek { margin-top: 12vh; background: none; border: 0; display: flex; flex-direction: column; align-items: center; gap: 16px; cursor: pointer; max-width: 360px; }
  .peek :global(.name) { background: var(--paper); border: 2px solid var(--ink); padding: 2px 8px; }
  .toast {
    position: absolute; left: 22px; bottom: 22px; display: flex; gap: 12px; align-items: center; background: var(--paper);
    border: var(--border); box-shadow: var(--shadow); padding: 10px 16px; animation: pop-in 0.35s; z-index: 30;
  }
  .toast span { font-size: 34px; animation: wiggle 0.6s 2; }
  .toast div { display: flex; flex-direction: column; }
  .toast small { color: var(--claude); }
  /* ── Tablet vertical y móvil: los iconos pasan a un dock inferior ── */
  @media (max-width: 900px) {
    .desktop { flex-direction: column; }
    .stage { order: 1; flex: 1; min-height: 0; padding: 14px; }
    .icons {
      order: 2; position: static; flex-direction: row; justify-content: safe center; gap: 4px;
      padding: 6px 10px calc(6px + env(safe-area-inset-bottom)); overflow-x: auto; overflow-y: hidden;
      background: var(--paper); border-top: var(--border); flex: none;
    }
    .dicon { width: 74px; flex: none; padding: 2px; }
    .dicon svg { width: 40px; height: 40px; box-shadow: 2px 2px 0 var(--ink); border-width: 2px; }
    .dicon span:not(.emoji) { font-size: 12px; padding: 0 4px; border-width: 1px; }
    .emoji { font-size: 26px; width: 40px; height: 40px; border-width: 2px; box-shadow: 2px 2px 0 var(--ink); }
    .dicon:hover { transform: translateY(-4px) scale(1.08); }
    .toast { bottom: 100px; }
    .peek { margin-top: 6vh; }
  }

  /* ── Móvil ── */
  @media (max-width: 640px) {
    .stage { padding: 8px 8px 10px; }
    .home, .subject { padding: 16px 14px 20px; }
    .hero { gap: 14px; margin-bottom: 18px; }
    .home .hero { flex-direction: column; }
    .home .hero :global(.face) { width: 104px; height: auto; }
    .home .hero :global(.bubble.left::before), .home .hero :global(.bubble.left::after) { display: none; }
    .subject .hero :global(.face) { width: 72px; height: auto; }
    .hero :global(.bubble) { font-size: 16px; }
    .choices { grid-template-columns: 1fr 1fr; gap: 10px; }
    .choice { flex-direction: column; text-align: center; gap: 6px; padding: 12px 8px; font-size: 15px; box-shadow: 4px 4px 0 var(--ink); }
    .choice span { font-size: 26px; }
    .choice:last-child { grid-column: 1 / -1; flex-direction: row; justify-content: center; }
    .subjects { grid-template-columns: 1fr 1fr; gap: 10px; }
    .subj { padding: 12px 8px; }
    .topic { padding: 10px 12px; }
    .tmain b { font-size: 17px; }
    .tacts { width: 100%; }
    .tacts .btn { flex: 1 1 auto; }
    .icons { justify-content: space-between; gap: 0; padding-left: 4px; padding-right: 4px; }
    .dicon { width: auto; flex: 1 1 0; min-width: 46px; }
    .dicon svg, .emoji { width: 36px; height: 36px; }
    .emoji { font-size: 22px; }
    .dicon span:not(.emoji) { font-size: 10px; padding: 0 2px; }
  }
</style>
