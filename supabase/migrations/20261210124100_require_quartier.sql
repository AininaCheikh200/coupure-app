-- Le quartier devient obligatoire (après remplissage des données de démo)
alter table public.reports alter column quartier set not null;
