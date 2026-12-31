-- Databasen bag afstemningen "Er United cooked?". Kør den i et tomt Supabase-projekt.
-- Der gemmes kun et antal pr. dag og svar. Ingen IP-adresser, navne eller tidspunkter for den enkelte stemme.
create schema if not exists privat;
revoke all on schema privat from public, anon, authenticated;

create table privat.stemmer (
  dag date not null default (now() at time zone 'Europe/Copenhagen')::date,
  ja boolean not null,
  antal bigint not null default 0,
  primary key (dag, ja)
);
-- Bremse: højst 300 stemmer i minuttet i alt, så ingen kan fylde stemmeboksen med et script på et øjeblik
create table privat.bremse (id boolean primary key default true check (id), minut timestamptz not null, antal int not null);
insert into privat.bremse (minut, antal) values (date_trunc('minute', now()), 0);
alter table privat.stemmer enable row level security;
alter table privat.bremse enable row level security;

create function public.resultat() returns json language sql stable security definer set search_path = '' as $$
  select json_build_object('ja', coalesce(sum(antal) filter (where ja), 0), 'nej', coalesce(sum(antal) filter (where not ja), 0)) from privat.stemmer;
$$;

create function public.stem(ja boolean) returns json language plpgsql volatile security definer set search_path = '' as $$
declare n int;
begin
  if stem.ja is null then raise exception 'mangler svar'; end if;
  update privat.bremse b set
    antal = case when b.minut = date_trunc('minute', now()) then b.antal + 1 else 1 end,
    minut = date_trunc('minute', now())
  where b.id
  returning b.antal into n;
  if n > 300 then raise exception 'for mange stemmer lige nu'; end if;
  insert into privat.stemmer as s (ja, antal) values (stem.ja, 1)
    on conflict on constraint stemmer_pkey do update set antal = s.antal + 1;
  return public.resultat();
end $$;

revoke all on function public.resultat() from public;
revoke all on function public.stem(boolean) from public;
grant execute on function public.resultat(), public.stem(boolean) to anon, authenticated;
