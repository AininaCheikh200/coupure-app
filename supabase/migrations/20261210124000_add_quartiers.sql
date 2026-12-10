-- Quartiers de chaque moughataa (liste modifiable dans Table Editor)

create table public.quartiers (
  id bigint generated always as identity primary key,
  moughataa text not null check (moughataa in (
    'Arafat', 'Dar Naïm', 'El Mina', 'Ksar', 'Riyad',
    'Sebkha', 'Tevragh Zeina', 'Teyarett', 'Toujounine'
  )),
  name text not null check (char_length(name) between 2 and 40),
  unique (moughataa, name)
);

alter table public.quartiers enable row level security;

create policy "Tout le monde peut voir les quartiers"
  on public.quartiers for select
  to anon, authenticated
  using (true);

grant select on public.quartiers to anon, authenticated;

insert into public.quartiers (moughataa, name) values
  ('Arafat', 'Carrefour'), ('Arafat', 'Centre'), ('Arafat', 'Autre quartier'),
  ('Dar Naïm', 'Centre'), ('Dar Naïm', 'Autre quartier'),
  ('El Mina', 'Sixième'), ('El Mina', 'Kebba El Mina'), ('El Mina', 'Centre'), ('El Mina', 'Autre quartier'),
  ('Ksar', 'Ksar ancien'), ('Ksar', 'Cité SMAR'), ('Ksar', 'Socogim Ksar'), ('Ksar', 'Autre quartier'),
  ('Riyad', 'PK 7'), ('Riyad', 'PK 10'), ('Riyad', 'PK 12'), ('Riyad', 'Tarhil'), ('Riyad', 'Autre quartier'),
  ('Sebkha', 'Cinquième'), ('Sebkha', 'Centre'), ('Sebkha', 'Autre quartier'),
  ('Tevragh Zeina', 'Las Palmas'), ('Tevragh Zeina', 'Ilot K'), ('Tevragh Zeina', 'Socogim PS'),
  ('Tevragh Zeina', 'Tensoueilim'), ('Tevragh Zeina', 'Autre quartier'),
  ('Teyarett', 'Centre'), ('Teyarett', 'Autre quartier'),
  ('Toujounine', 'Centre'), ('Toujounine', 'Autre quartier')
on conflict do nothing;

-- Chaque signalement pointe vers un quartier de sa moughataa
alter table public.reports add column quartier text;

alter table public.reports
  add constraint reports_quartier_fkey
  foreign key (moughataa, quartier) references public.quartiers (moughataa, name)
  on update cascade;

create index reports_moughataa_quartier_idx on public.reports (moughataa, quartier);

grant insert (quartier) on public.reports to authenticated;
