-- =====================================================================
-- UT3 · Esquema inicial de telemetría en Supabase (monitor-iot-ut3)
-- =====================================================================

create table if not exists public.telemetria (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  pareja      text        not null,
  temp        real        not null,
  lux         smallint    not null check (lux between 0 and 255),
  acc         integer     not null,
  alert       smallint    not null check (alert in (0, 1))
);

alter table public.telemetria enable row level security;

drop policy if exists "anon_insert_telemetria" on public.telemetria;
create policy "anon_insert_telemetria" on public.telemetria
  for insert to anon with check (true);

drop policy if exists "anon_select_telemetria" on public.telemetria;
create policy "anon_select_telemetria" on public.telemetria
  for select to anon using (true);
