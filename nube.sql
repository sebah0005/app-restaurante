-- Conexión entre la app de pedidos y el panel en varios aparatos.
-- Pégalo completo en Supabase > SQL Editor > Run. Se puede ejecutar más de una vez.
--
-- Nadie lee ni escribe las tablas directamente: todo pasa por las funciones rest_*.
-- El panel demuestra quién es con la clave de su local. El cliente solo puede crear
-- un pedido y consultar los suyos, porque cada pedido tiene un código imposible de adivinar.

create table if not exists public.rest_locales (
  id      text primary key,
  clave   text not null,                      -- sha256 de la clave del panel
  publico jsonb not null default '{}',        -- agotados, abierto, nombre y color
  creado  timestamptz not null default now()
);
create table if not exists public.rest_sucesos (
  seq   bigint generated always as identity primary key,
  local text not null references public.rest_locales(id) on delete cascade,
  id    text not null,
  proto text not null,
  tipo  text not null,
  ref   text not null default '',
  data  jsonb not null default '{}',
  at    timestamptz not null default now(),
  unique (local, id)
);
create index if not exists rest_sucesos_leer   on public.rest_sucesos (local, seq);
create index if not exists rest_sucesos_seguir on public.rest_sucesos (local, ref);

alter table public.rest_locales enable row level security;
alter table public.rest_sucesos enable row level security;
revoke all on public.rest_locales, public.rest_sucesos from anon, authenticated;

create or replace function public.rest_huella(p text) returns text
language sql immutable set search_path = '' as $$ select encode(sha256(convert_to(p, 'UTF8')), 'hex') $$;

-- Comprueba la clave y bloquea el local: así los números de suceso salen siempre en orden.
create or replace function public.rest_abrir(p_local text, p_clave text, p_bloquear boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare v text;
begin
  if p_bloquear then select clave into v from public.rest_locales where id = p_local for update;
  else select clave into v from public.rest_locales where id = p_local; end if;
  if v is null or v <> public.rest_huella(coalesce(p_clave, '')) then
    raise exception 'Este panel ya no tiene permiso para este local.' using errcode = '28000';
  end if;
end $$;

create or replace function public.rest_crear(p_clave text) returns text
language plpgsql security definer set search_path = '' as $$
declare v text := left(replace(gen_random_uuid()::text, '-', ''), 12);
begin
  if length(coalesce(p_clave, '')) < 20 then raise exception 'Clave muy corta.'; end if;
  if (select count(*) from public.rest_locales where creado > now() - interval '1 hour') >= 30 then
    raise exception 'Se crearon muchos locales seguidos. Intenta en una hora.';
  end if;
  insert into public.rest_locales (id, clave) values (v, public.rest_huella(p_clave));
  return v;
end $$;

create or replace function public.rest_enviar(p_local text, p_clave text, p_sucesos jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.rest_abrir(p_local, p_clave, true);
  if jsonb_typeof(p_sucesos) <> 'array' or jsonb_array_length(p_sucesos) > 100 or length(p_sucesos::text) > 600000 then
    raise exception 'Demasiados datos juntos.';
  end if;
  insert into public.rest_sucesos (local, id, proto, tipo, ref, data, at)
  select p_local, e->>'id', e->>'proto', e->>'tipo', coalesce(e->>'ref', ''), coalesce(e->'data', '{}'),
         now() - make_interval(secs => least(greatest(coalesce((e->>'hace')::numeric, 0), 0), 2592000000) / 1000.0)
  from jsonb_array_elements(p_sucesos) with ordinality as t(e, n) order by n
  on conflict (local, id) do nothing;
end $$;

create or replace function public.rest_leer(p_local text, p_clave text, p_desde bigint) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v jsonb;
begin
  perform public.rest_abrir(p_local, p_clave, false);
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'seq', seq, 'proto', proto, 'tipo', tipo, 'ref', ref, 'data', data,
           'at', floor(extract(epoch from at) * 1000)) order by seq), '[]') into v
  from (select * from public.rest_sucesos where local = p_local and seq > p_desde order by seq limit 500) s;
  return jsonb_build_object('ahora', floor(extract(epoch from clock_timestamp()) * 1000), 'sucesos', v);
end $$;

create or replace function public.rest_publicar(p_local text, p_clave text, p_publico jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.rest_abrir(p_local, p_clave, false);
  if length(p_publico::text) > 40000 then raise exception 'Demasiados datos.'; end if;
  update public.rest_locales set publico = p_publico where id = p_local;
end $$;

-- Lo único que puede escribir un cliente: un pedido nuevo.
create or replace function public.rest_pedir(p_local text, p_suceso jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.rest_locales where id = p_local for update;
  if not found then raise exception 'Este enlace ya no pertenece a ningún restaurante.'; end if;
  if length(coalesce(p_suceso->>'ref', '')) <> 24 or p_suceso->>'id' is distinct from p_suceso->>'ref'
     or length(coalesce(p_suceso->>'proto', '')) not between 1 and 20
     or jsonb_typeof(p_suceso->'data') is distinct from 'object' or length(p_suceso::text) > 12000 then
    raise exception 'El pedido no es válido.';
  end if;
  if (select count(*) from public.rest_sucesos where local = p_local and tipo = 'pedido' and at > now() - interval '10 minutes') >= 80 then
    raise exception 'El restaurante recibió muchos pedidos seguidos. Intenta en unos minutos.';
  end if;
  insert into public.rest_sucesos (local, id, proto, tipo, ref, data)
  values (p_local, p_suceso->>'ref', p_suceso->>'proto', 'pedido', p_suceso->>'ref', p_suceso->'data')
  on conflict (local, id) do nothing;
end $$;

-- El cliente solo ve si su pedido se empezó, se terminó o se canceló; no ve facturas ni otros pedidos.
create or replace function public.rest_seguir(p_local text, p_refs text[]) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'publico', coalesce((select publico from public.rest_locales where id = p_local), '{}'),
    'sucesos', coalesce((select jsonb_agg(jsonb_build_object('ref', ref, 'tipo', tipo, 'at', floor(extract(epoch from at) * 1000),
        'data', jsonb_build_object('a', data->'a', 'motivo', data->'motivo')) order by seq)
      from public.rest_sucesos where local = p_local and tipo = 'estado' and ref = any(p_refs[1:20]) and length(ref) = 24), '[]'))
$$;

revoke execute on function public.rest_huella(text), public.rest_abrir(text, text, boolean) from public, anon, authenticated;
revoke execute on function public.rest_crear(text), public.rest_enviar(text, text, jsonb), public.rest_leer(text, text, bigint),
  public.rest_publicar(text, text, jsonb), public.rest_pedir(text, jsonb), public.rest_seguir(text, text[]) from public;
grant execute on function public.rest_crear(text), public.rest_enviar(text, text, jsonb), public.rest_leer(text, text, bigint),
  public.rest_publicar(text, text, jsonb), public.rest_pedir(text, jsonb), public.rest_seguir(text, text[]) to anon, authenticated;

-- Limpieza opcional: borra los locales de prueba con más de 60 días.
-- delete from public.rest_locales where creado < now() - interval '60 days';
