-- ════════════════════════════════════════════════════════════
--  JARVIS · ジャーヴィス — base de datos de progreso
--  Pegar entero en Supabase → SQL Editor → Run
-- ════════════════════════════════════════════════════════════

-- 1) Tabla única de eventos (estudio, ejercicios, tests…)
create table if not exists public.events (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  device     text,
  type       text not null,
  subject    text,
  topic      text,
  item       text,
  correct    boolean,
  score      numeric,
  total      numeric,
  seconds    integer,
  data       jsonb not null default '{}'::jsonb
);

create index if not exists events_created_idx on public.events (created_at desc);
create index if not exists events_type_idx    on public.events (type, subject);

-- 2) Seguridad: la web (anónima) SOLO puede escribir; solo tú (con login) puedes leer
alter table public.events enable row level security;

grant insert on public.events to anon, authenticated;
grant select on public.events to authenticated;

drop policy if exists "la web registra eventos" on public.events;
create policy "la web registra eventos" on public.events
  for insert to anon, authenticated
  with check (
    type in ('session_start','time','lesson_step','lesson_done','exercise','test','faq','motivation','badge')
    and coalesce(seconds, 0) between 0 and 3600
    and pg_column_size(data) < 4000
  );

drop policy if exists "solo el tutor lee" on public.events;
create policy "solo el tutor lee" on public.events
  for select to authenticated
  using (true);

-- 3) Días estudiados (solo fechas) para la racha 🔥, visible desde la web
create or replace function public.study_days()
returns table(day date)
language sql
security definer
set search_path = public
as $$
  select distinct (created_at at time zone 'Europe/Madrid')::date as day
  from public.events
  where type = 'time'
  order by 1 desc
  limit 400;
$$;

revoke all on function public.study_days() from public;
grant execute on function public.study_days() to anon, authenticated;
