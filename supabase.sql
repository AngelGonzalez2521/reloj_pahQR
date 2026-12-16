create table if not exists docs (
  col text not null,
  id text not null,
  data jsonb not null default '{}',
  primary key (col, id)
);
alter table docs replica identity full;
alter table docs enable row level security;

-- la tablet puede leer todo menos los descuentos, y solo puede escribir marcadas
drop policy if exists leer on docs;
create policy leer on docs for select using (col <> 'disc');
drop policy if exists marcar_insert on docs;
create policy marcar_insert on docs for insert with check (col = 'marks');
drop policy if exists marcar_update on docs;
create policy marcar_update on docs for update using (col = 'marks') with check (col = 'marks');
-- CAMBIAR por tu correo de administrador:
drop policy if exists admin_todo on docs;
create policy admin_todo on docs for all to authenticated
  using ((auth.jwt() ->> 'email') = 'TU_CORREO@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'TU_CORREO@gmail.com');

alter publication supabase_realtime add table docs;
