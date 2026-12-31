-- Bremsen bag AI-chatten: højst 20 svar i minuttet og 900 i døgnet i alt, så den bliver inden for det gratis hos Cloudflare.
-- Der gemmes kun to tal. Ingen beskeder, IP-adresser eller navne.
create table privat.chat_bremse (
  id boolean primary key default true check (id),
  minut timestamptz not null, i_minuttet int not null,
  dag date not null, i_dag int not null
);
insert into privat.chat_bremse values (true, date_trunc('minute', now()), 0, (now() at time zone 'utc')::date, 0);
alter table privat.chat_bremse enable row level security;

create function public.chat_plads() returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare m timestamptz := date_trunc('minute', now()); d date := (now() at time zone 'utc')::date;
begin
  update privat.chat_bremse b set
    i_minuttet = case when b.minut = m then b.i_minuttet else 0 end + 1,
    i_dag = case when b.dag = d then b.i_dag else 0 end + 1,
    minut = m, dag = d
  where b.id
    and (b.minut <> m or b.i_minuttet < 20)
    and (b.dag <> d or b.i_dag < 900);
  return found;
end $$;
-- Kun serverfunktionen må bruge en plads, ikke browseren
revoke all on function public.chat_plads() from public, anon, authenticated;
grant execute on function public.chat_plads() to service_role;
