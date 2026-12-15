-- =====================================================================
-- UT3 · Tabla de telemetría en Supabase
-- Ejecutar en Supabase > SQL Editor > New query > Run
-- =====================================================================

create table if not exists public.telemetria (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),   -- la marca de tiempo la pone el servidor
  pareja      text        not null,
  temp        real        not null,                  -- °C
  lux         smallint    not null check (lux between 0 and 255),
  acc         integer     not null,                  -- mg
  alert       smallint    not null check (alert in (0, 1))
);

-- Seguridad a nivel de fila (RLS): sin políticas, nadie puede leer ni escribir
alter table public.telemetria enable row level security;

-- La clave pública (rol anon) solo puede INSERTAR y LEER, nunca borrar ni modificar
create policy "anon_insert_telemetria" on public.telemetria
  for insert to anon with check (true);

create policy "anon_select_telemetria" on public.telemetria
  for select to anon using (true);

-- Consulta de comprobación (últimos 20 registros)
-- select * from public.telemetria order by created_at desc limit 20;
