create table docs (
  col text not null,
  id text not null,
  data jsonb not null default '{}',
  primary key (col, id)
);
alter table docs replica identity full;
alter table docs enable row level security;

-- Cuentas autorizadas: rol 'admin' o 'tablet' (correo en minusculas)
create table cuentas (
  email text primary key,
  rol text not null check (rol in ('admin','tablet'))
);
alter table cuentas enable row level security;

create function mi_rol() returns text language sql stable security definer set search_path = public as $$
  select rol from cuentas where email = lower(auth.jwt() ->> 'email')
$$;

create policy admin_todo on docs for all to authenticated
  using (mi_rol() = 'admin') with check (mi_rol() = 'admin');

-- Marcar: la hora la pone el servidor
create function marcar(num text) returns text language plpgsql security definer set search_path = public as $$
declare
  st jsonb; m record; d date; au boolean; inw boolean;
  t timestamptz := now();
  ahora bigint := floor(extract(epoch from now()) * 1000);
  hoy date := (now() at time zone 'America/Montevideo')::date;
  s timestamptz; e timestamptz; ini time; fin time; mid text;
begin
  if coalesce(mi_rol(), '') not in ('admin','tablet') then raise exception 'sin permiso'; end if;
  select data into st from docs where col = 'staff' and data ->> 'num' = trim(num);
  if st is null then return 'bad'; end if;
  perform pg_advisory_xact_lock(hashtext(st ->> 'id'));
  ini := (st ->> 'start')::time; fin := (st ->> 'end')::time;

  select id, data into m from docs where col = 'marks' and data ->> 'sid' = st ->> 'id'
    and data ? 'in' and not data ? 'out' and ahora - (data ->> 'in')::bigint < 72000000
    order by (data ->> 'in')::bigint desc limit 1;
  if found then
    d := (m.data ->> 'date')::date;
    e := ((d + fin) + case when fin <= ini then interval '1 day' else interval '0' end) at time zone 'America/Montevideo';
    au := exists (select 1 from docs where col = 'auth' and id = (st ->> 'id') || '_' || d);
    update docs set data = data || jsonb_build_object('out', ahora, 'late',
      not au and t > e + interval '10 min' and not coalesce((data ->> 'extra')::boolean, false))
      where col = 'marks' and id = m.id;
    return 'out';
  end if;

  foreach d in array array[hoy, hoy - 1] loop
    mid := (st ->> 'id') || '_' || d;
    continue when exists (select 1 from docs where col = 'marks' and id = mid);
    au := exists (select 1 from docs where col = 'auth' and id = mid);
    s := (d + ini) at time zone 'America/Montevideo';
    e := ((d + fin) + case when fin <= ini then interval '1 day' else interval '0' end) at time zone 'America/Montevideo';
    inw := not coalesce(st -> 'rest', '[]') @> to_jsonb(extract(dow from d)::int)
      and t >= s - interval '10 min' and t <= e + interval '10 min';
    if (au and d = hoy) or inw then
      insert into docs values ('marks', mid, jsonb_build_object('sid', st ->> 'id', 'date', d::text, 'in', ahora, 'extra', au and not inw));
      return 'in';
    end if;
  end loop;
  return 'no';
end $$;

revoke execute on function marcar(text) from public, anon;
grant execute on function marcar(text) to authenticated;

alter publication supabase_realtime add table docs;
