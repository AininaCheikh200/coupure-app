-- Données de démo (relançable sans risque)

insert into auth.users (
  id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
  created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
  confirmation_token, recovery_token, email_change_token_new, email_change
)
select md5(e)::uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
  e, '', now(), now(), now(), '{"provider":"email","providers":["email"]}', '{}', '', '', '', ''
from unnest(array[
  'aicha@example.com', 'moussa@example.com', 'fatimetou@example.com',
  'sidi@example.com', 'mariem@example.com'
]) as e
on conflict (id) do nothing;

delete from public.reports
where user_id in (
  select md5(e)::uuid from unnest(array[
    'aicha@example.com', 'moussa@example.com', 'fatimetou@example.com',
    'sidi@example.com', 'mariem@example.com'
  ]) as e
);

insert into public.reports (user_id, kind, moughataa, note, created_at, resolved_at) values
  (md5('fatimetou@example.com')::uuid, 'electricite', 'Teyarett', 'Coupure près du marché, les frigos sont à l''arrêt.', now() - interval '12 minutes', null),
  (md5('mariem@example.com')::uuid, 'eau', 'Teyarett', null, now() - interval '25 minutes', null),
  (md5('aicha@example.com')::uuid, 'electricite', 'Tevragh Zeina', 'Plus de courant depuis 10 h, toute la rue est touchée.', now() - interval '35 minutes', null),
  (md5('mariem@example.com')::uuid, 'electricite', 'Ksar', 'Courant coupé dans tout le quartier.', now() - interval '50 minutes', null),
  (md5('sidi@example.com')::uuid, 'electricite', 'Riyad', 'Plus de courant depuis une heure.', now() - interval '70 minutes', null),
  (md5('sidi@example.com')::uuid, 'eau', 'Dar Naïm', 'L''eau ne coule plus depuis ce matin.', now() - interval '2 hours', null),
  (md5('moussa@example.com')::uuid, 'eau', 'Arafat', 'Pas d''eau au robinet depuis hier soir.', now() - interval '3 hours', null),
  (md5('moussa@example.com')::uuid, 'electricite', 'El Mina', 'Coupure depuis 8 h, sans prévenir.', now() - interval '4 hours', null),
  (md5('fatimetou@example.com')::uuid, 'eau', 'Toujounine', 'Plus d''eau dans tout le quartier.', now() - interval '4 hours 30 minutes', null),
  (md5('aicha@example.com')::uuid, 'eau', 'Sebkha', 'Pas d''eau depuis ce matin.', now() - interval '5 hours', null),
  (md5('moussa@example.com')::uuid, 'electricite', 'Tevragh Zeina', 'Coupure ce matin.', now() - interval '6 hours', now() - interval '4 hours'),
  (md5('sidi@example.com')::uuid, 'eau', 'Ksar', 'Pas d''eau toute la nuit.', now() - interval '9 hours', now() - interval '5 hours');
