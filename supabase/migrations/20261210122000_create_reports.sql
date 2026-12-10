-- Coupure App : signalements de coupures d'eau et d'électricité à Nouakchott

create table public.reports (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('eau', 'electricite')),
  moughataa text not null check (moughataa in (
    'Arafat', 'Dar Naïm', 'El Mina', 'Ksar', 'Riyad',
    'Sebkha', 'Tevragh Zeina', 'Teyarett', 'Toujounine'
  )),
  note text check (note is null or char_length(note) between 1 and 140),
  created_at timestamptz not null default now(),
  resolved_at timestamptz check (resolved_at is null or resolved_at >= created_at)
);

-- Une seule coupure en cours par personne, par type et par moughataa
create unique index reports_one_open_per_user
  on public.reports (user_id, kind, moughataa)
  where resolved_at is null;

create index reports_user_id_idx on public.reports (user_id);
create index reports_created_at_idx on public.reports (created_at desc);

alter table public.reports enable row level security;

create policy "Tout le monde peut voir les signalements"
  on public.reports for select
  to anon, authenticated
  using (true);

create policy "Un utilisateur connecté peut signaler"
  on public.reports for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "L'auteur peut clore sa coupure"
  on public.reports for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

grant select on public.reports to anon, authenticated;
grant insert (kind, moughataa, note) on public.reports to authenticated;
grant update (resolved_at) on public.reports to authenticated;
