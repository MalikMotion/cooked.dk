-- Starter .github/workflows/opdater.yml hvert 15. minut fra Supabase, fordi GitHub springer mange planlagte kørsler over.
-- Nøglen ligger krypteret i Supabase Vault under navnet github_actions og må aldrig stå i koden.
-- Det er en fine-grained token til kun dette repo med Actions: Read and write. Den udløber efter et år og skal så laves igen.
-- Findes nøglen ikke, sker der ingenting. Se svarene fra GitHub: select status_code, content from net._http_response order by id desc limit 5;
create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;
create or replace function privat.start_opdatering() returns bigint
language plpgsql security definer set search_path = '' as $$
declare noegle text;
begin
  select decrypted_secret into noegle from vault.decrypted_secrets where name = 'github_actions';
  if noegle is null then return null; end if;
  return net.http_post(
    url := 'https://api.github.com/repos/MalikMotion/cooked.dk/actions/workflows/opdater.yml/dispatches',
    body := '{"ref":"main"}'::jsonb,
    headers := jsonb_build_object('Content-Type','application/json','Accept','application/vnd.github+json','User-Agent','cooked.dk','X-GitHub-Api-Version','2022-11-28','Authorization','Bearer '||trim(noegle)),
    timeout_milliseconds := 10000);
end $$;
revoke all on function privat.start_opdatering() from public, anon, authenticated;
select cron.schedule('opdater-stillingen','3,18,33,48 * * * *','select privat.start_opdatering()');
select cron.schedule('ryd-cron-log','20 4 * * *',$$delete from cron.job_run_details where end_time < now() - interval '7 days'$$);
