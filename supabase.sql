-- À exécuter UNE FOIS dans Supabase > SQL Editor > New query > Run
create table if not exists public.app_state (
  id int primary key default 1 check (id = 1),
  version bigint not null default 0,
  data jsonb not null default '{}'::jsonb
);
insert into public.app_state (id) values (1) on conflict (id) do nothing;

create table if not exists public.app_licences (
  chauffeur_id bigint primary key,
  image text not null
);

-- Sécurité : seul le serveur (clé secrète / service_role) peut lire ou écrire.
alter table public.app_state    enable row level security;
alter table public.app_licences enable row level security;
revoke all on table public.app_state, public.app_licences from anon, authenticated;
grant  all on table public.app_state, public.app_licences to service_role;

-- Écriture "compare-and-set" : refuse si un autre appareil a écrit entre-temps.
create or replace function public.save_state(expected bigint, new_data jsonb)
returns boolean language plpgsql set search_path = public as $$
declare n int;
begin
  update public.app_state set data = new_data, version = expected + 1
   where id = 1 and version = expected;
  get diagnostics n = row_count;
  return n = 1;
end $$;
revoke all on function public.save_state(bigint, jsonb) from public, anon, authenticated;
grant execute on function public.save_state(bigint, jsonb) to service_role;

-- Rechargement du cache de l'API + vérification (doit afficher les 2 noms de tables)
notify pgrst, 'reload schema';
select to_regclass('public.app_state') as app_state, to_regclass('public.app_licences') as app_licences;
