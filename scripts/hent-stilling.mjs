// Henter Premier League-tabellen og Uniteds kampe og skriver stilling.json.
// Går noget galt, beholdes den seneste stilling, og siden bliver stadig udgivet.
import { readFile, writeFile, appendFile } from 'node:fs/promises';

const FIL = new URL('../stilling.json', import.meta.url);
const URL_API = process.env.API_URL || 'https://api.football-data.org/v4/competitions/PL/standings';
const URL_KAMPE = process.env.API_KAMPE || 'https://api.football-data.org/v4/competitions/PL/matches';
const UNITED = 66; // Manchester Uniteds id hos football-data.org
const kortNavn = t => NAVNE[t?.id] ?? t?.shortName ?? t?.name;
const NAVNE = { 66: 'Man. United', 65: 'Man. City', 351: 'Nottingham Forest', 397: 'Brighton' }; // egne navne: id -> navn

const behold = grund => { console.log(`::warning::${grund} Den seneste stilling bliver stående.`); process.exit(0); };

const token = process.env.FOOTBALL_DATA_TOKEN;
if (!token) behold('FOOTBALL_DATA_TOKEN mangler under Settings > Secrets and variables > Actions.');

let data;
try {
  const svar = await fetch(URL_API, { headers: { 'X-Auth-Token': token }, signal: AbortSignal.timeout(20000) });
  if (!svar.ok) behold(`football-data.org svarede ${svar.status}.`);
  data = await svar.json();
} catch (fejl) {
  behold(`Kunne ikke hente stillingen (${fejl.message}).`);
}

const tabel = data.standings?.find(s => s.type === 'TOTAL')?.table ?? [];
const hold = tabel.map(r => ({
  plads: r.position,
  navn: kortNavn(r.team),
  kampe: r.playedGames,
  point: r.points,
  ...(r.team?.id === UNITED && { united: true }),
}));

const gyldig = hold.length === 20 && hold.every(h => h.navn && [h.plads, h.kampe, h.point].every(Number.isInteger));
if (!gyldig) behold('Tabellen så forkert ud.');
if (!hold.some(h => h.united)) behold('Manchester United er ikke i Premier League-tabellen.');

const gammel = JSON.parse(await readFile(FIL, 'utf8').catch(() => '{}'));

// Kampene er ekstra: kan de ikke hentes, opdateres tabellen stadig, og de seneste kampe bliver stående.
async function hentKampe() {
  const svar = await fetch(URL_KAMPE, { headers: { 'X-Auth-Token': token }, signal: AbortSignal.timeout(20000) });
  if (!svar.ok) throw new Error(`football-data.org svarede ${svar.status}`);
  const alle = ((await svar.json()).matches ?? [])
    .filter(k => [k.homeTeam?.id, k.awayTeam?.id].includes(UNITED))
    .sort((a, b) => a.utcDate.localeCompare(b.utcDate));
  if (!alle.length) throw new Error('ingen United-kampe i svaret');
  const kort = k => {
    const hjemme = k.homeTeam.id === UNITED;
    return { start: k.utcDate, runde: k.matchday, hjemme, modstander: kortNavn(hjemme ? k.awayTeam : k.homeTeam) };
  };
  const spillede = alle
    .filter(k => ['FINISHED', 'AWARDED'].includes(k.status)
      && Number.isInteger(k.score?.fullTime?.home) && Number.isInteger(k.score?.fullTime?.away))
    .map(k => {
      const { home, away } = k.score.fullTime, s = kort(k);
      return { ...s, for: s.hjemme ? home : away, imod: s.hjemme ? away : home };
    });
  const naeste = alle
    .filter(k => ['SCHEDULED', 'TIMED', 'IN_PLAY', 'PAUSED'].includes(k.status) && Date.now() - new Date(k.utcDate) < 864e5)
    .slice(0, 4)
    .map(k => ({ ...kort(k), fast: k.status !== 'SCHEDULED' })); // SCHEDULED = tidspunktet er ikke fastlagt endnu
  // sejr = den seneste vundne ligakamp i sæsonen. Bruges af hybrisbeviset, også efter et nederlag.
  return { seneste: spillede.at(-1) ?? null, sejr: spillede.findLast(k => k.for > k.imod) ?? null, naeste };
}
let kampe = gammel.kampe;
try { kampe = await hentKampe(); } catch (fejl) { console.log(`::warning::Kampene blev ikke hentet (${fejl.message}). De seneste bliver stående.`); }

const aendret = JSON.stringify([gammel.hold, gammel.kampe]) !== JSON.stringify([hold, kampe]);
// Gem mindst hver 14. dag: GitHub stopper planlagte jobs i offentlige repos efter 60 dage uden aktivitet.
const forgammel = !(Date.now() - new Date(gammel.tjekket) < 14 * 864e5);

await writeFile(FIL, JSON.stringify({ tjekket: new Date().toISOString(), hold, kampe }, null, 1) + '\n');
if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `gem=${aendret || forgammel}\n`);
const u = hold.find(h => h.united);
console.log(`United er nr. ${u.plads} med ${u.point} point efter ${u.kampe} kampe. ${aendret ? 'Nyt siden sidst.' : 'Ingen ændring.'}`);
