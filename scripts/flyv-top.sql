-- Top 10 i Flyv fra ansvaret. Der gemmes kun navn, point og tidspunkt, og alt bliver slettet 1. juli, når sæsonen er slut.
-- Et navn står kun én gang med sit bedste resultat. Fjern et navn: delete from privat.flyv_point where noegle = 'navnet med småt';
create table privat.flyv_point (
  noegle text primary key,
  navn text not null check (char_length(navn) between 1 and 16),
  point int not null check (point between 0 and 300),
  tid timestamptz not null default now()
);
create table privat.flyv_bremse (id boolean primary key default true check (id), minut timestamptz not null, antal int not null);
insert into privat.flyv_bremse (minut, antal) values (date_trunc('minute', now()), 0);
alter table privat.flyv_point enable row level security;
alter table privat.flyv_bremse enable row level security;

create function public.flyv_top() returns json language plpgsql volatile security definer set search_path = '' as $$
begin
  delete from privat.flyv_point where tid < (date_trunc('year', (now() at time zone 'Europe/Copenhagen') - interval '6 months') + interval '6 months') at time zone 'Europe/Copenhagen'; -- seneste 1. juli
  return (select coalesce(json_agg(json_build_object('navn', t.navn, 'point', t.point) order by t.point desc, t.tid), '[]'::json)
    from (select navn, point, tid from privat.flyv_point order by point desc, tid limit 10) t);
end $$;

create function public.flyv_gem(navn text, point int) returns json language plpgsql volatile security definer set search_path = '' as $$
declare
  n text := btrim(regexp_replace(coalesce(flyv_gem.navn, ''), '\s+', ' ', 'g'));
  k text; rent text; p int; t timestamptz; antal_nu int;
begin
  if flyv_gem.point is null or flyv_gem.point < 0 or flyv_gem.point > 300 then raise exception 'point'; end if;
  if char_length(n) not between 1 and 16 or n !~ '^[[:alnum:]][[:alnum:] .''-]*$' then raise exception 'navn'; end if;
  k := lower(n);
  -- Filter mod grimme navne. Det fanger de groveste, også med tal i stedet for bogstaver.
  rent := regexp_replace(translate(k, '0134578', 'oieastb'), '[^[:alpha:]]', '', 'g');
  if rent = '' and k !~ '^[0-9 ]+$' then raise exception 'navn'; end if;
  if rent ~ '(nigg|neger|perker|faggot|bøsserøv|kanake|paki$|hitler|nazi|holocaust|voldt|rapist|pædofil|paedofil|pedofil|f[uva]ck|fisse|kusse|luder|cunt|whore|bitch|pikke|pikhoved|kælling|penis|vagina|porno|retard|spasser|mongol|selvmord|suicide|munich58|hillsborough)'
     or rent in ('pik', 'dick', 'cock', 'sex', 'anal', 'kkk', 'manchesterunited', 'manunited', 'united') then raise exception 'navn'; end if;
  update privat.flyv_bremse b set
    antal = case when b.minut = date_trunc('minute', now()) then b.antal + 1 else 1 end, minut = date_trunc('minute', now())
  where b.id returning b.antal into antal_nu;
  if antal_nu > 60 then raise exception 'optaget'; end if;
  insert into privat.flyv_point as f (noegle, navn, point) values (k, n, flyv_gem.point)
    on conflict on constraint flyv_point_pkey do update set
      tid = case when excluded.point > f.point then now() else f.tid end,
      navn = excluded.navn, point = greatest(f.point, excluded.point)
    returning f.point, f.tid into p, t;
  return json_build_object('navn', n, 'point', p, 'top', public.flyv_top(),
    'plads', (select count(*) + 1 from privat.flyv_point f where f.point > p or (f.point = p and f.tid < t)));
end $$;

revoke all on function public.flyv_top() from public;
revoke all on function public.flyv_gem(text, int) from public;
grant execute on function public.flyv_top(), public.flyv_gem(text, int) to anon, authenticated;
select cron.schedule('ryd-top-10', '10 3 * * *', 'select public.flyv_top()'); -- sletter til tiden, også uden besøg (kræver pg_cron, se start-opdatering.sql)
