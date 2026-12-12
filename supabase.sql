create table docs (
  col text not null,
  id text not null,
  data jsonb not null default '{}',
  primary key (col, id)
);
alter table docs replica identity full;
alter table docs enable row level security;

create policy leer on docs for select using (true);
create policy marcar_insert on docs for insert with check (col = 'marks');
create policy marcar_update on docs for update using (col = 'marks') with check (col = 'marks');
-- CAMBIAR por tu correo de administrador:
create policy admin_todo on docs for all to authenticated
  using ((auth.jwt() ->> 'email') = 'TU_CORREO@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'TU_CORREO@gmail.com');

alter publication supabase_realtime add table docs;
