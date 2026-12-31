// Henter Premier League-tabellen og Uniteds kampe og skriver stilling.json.
// Går noget galt, beholdes den seneste stilling, og siden bliver stadig udgivet.
import { readFile, writeFile, appendFile } from 'node:fs/promises';

const FIL = new URL('../stilling.json', import.meta.url);
const URL_API = process.env.API_URL || 'https://api.football-data.org/v4/competitions/PL/standings';
const URL_KAMPE = process.env.API_KAMPE || 'https://api.football-data.org/v4/competitions/PL/matches';
const URL_HOLD = process.env.API_HOLD || 'https://api.football-data.org/v4/competitions/PL/teams';
const URL_SCORERE = process.env.API_SCORERE || 'https://api.football-data.org/v4/competitions/PL/scorers?limit=400';
const URL_KORT = process.env.API_KORT || 'https://raw.githubusercontent.com/datasets/football-datasets/main/datasets/premier-league/season-';
const UNITED = 66; // Manchester Uniteds id hos football-data.org
const kortNavn = t => NAVNE[t?.id] ?? t?.shortName ?? t?.name;
const NAVNE = { 66: 'Man. United', 65: 'Man. City', 351: 'Nottingham Forest', 397: 'Brighton' }; // egne navne: id -> navn

// Stadion, hvor football-data.org har et gammelt navn (tjekket 31-12-2026 hos premierleague.com)
const STADION = { 62: 'Hill Dickinson Stadium', 67: 'St James\' Park', 322: 'MKM Stadium', 349: 'Portman Road', 351: 'City Ground', 397: 'American Express Stadium', 402: 'Gtech Community Stadium' };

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

// Stadion: står det ikke ved kampen, bruges hjemmeholdets stadion. Mangler begge, vises intet stadion.
async function hentStadion() {
  const svar = await fetch(URL_HOLD, { headers: { 'X-Auth-Token': token }, signal: AbortSignal.timeout(20000) });
  if (!svar.ok) throw new Error(`football-data.org svarede ${svar.status}`);
  return Object.fromEntries(((await svar.json()).teams ?? []).map(t => [t.id, STADION[t.id] ?? t.venue]));
}
let stadion = STADION;
try { stadion = await hentStadion(); } catch (fejl) { console.log(`::warning::Stadion blev ikke hentet (${fejl.message}).`); }

// Kampene er ekstra: kan de ikke hentes, opdateres tabellen stadig, og de seneste kampe bliver stående.
async function hentKampe() {
  const svar = await fetch(URL_KAMPE, { headers: { 'X-Auth-Token': token }, signal: AbortSignal.timeout(20000) });
  if (!svar.ok) throw new Error(`football-data.org svarede ${svar.status}`);
  const alle = ((await svar.json()).matches ?? [])
    .filter(k => [k.homeTeam?.id, k.awayTeam?.id].includes(UNITED))
    .sort((a, b) => a.utcDate.localeCompare(b.utcDate));
  if (!alle.length) throw new Error('ingen United-kampe i svaret');
  const kort = k => {
    const hjemme = k.homeTeam.id === UNITED, sted = k.venue || stadion[k.homeTeam.id];
    return { start: k.utcDate, runde: k.matchday, hjemme, modstander: kortNavn(hjemme ? k.awayTeam : k.homeTeam), ...(sted && { sted }) };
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
  forloeb = spillede.map(k => ({ m: k.modstander, h: k.hjemme, f: k.for, i: k.imod }));
  nuller = { kampe: spillede.length, antal: spillede.filter(k => k.imod === 0).length };
  return { seneste: spillede.at(-1) ?? null, sejr: spillede.findLast(k => k.for > k.imod) ?? null, naeste };
}
let nuller = null, forloeb = null; // forloeb = alle spillede kampe i rækkefølge, til pointgrafen på forsiden
let kampe = gammel.kampe;
try { kampe = await hentKampe(); } catch (fejl) { console.log(`::warning::Kampene blev ikke hentet (${fejl.message}). De seneste bliver stående.`); }

// Tal til Dengang-maskinen. Hver del er ekstra: fejler den, bliver de seneste tal stående.
const raekke = tabel.find(r => r.team?.id === UNITED);
const start = Number(data.season?.startDate?.slice(0, 4));
const samme = gammel.saeson?.start === start ? gammel.saeson : {}; // genbrug aldrig tal fra en gammel sæson
const saeson = { ...samme, start };
const heltal = l => l.every(Number.isInteger);
if (heltal([raekke.playedGames, raekke.won, raekke.goalsFor, raekke.goalsAgainst])) {
  Object.assign(saeson, { kampe: raekke.playedGames, sejre: raekke.won, maal: raekke.goalsFor, imod: raekke.goalsAgainst });
  // Rene bure og forløbet tælles i kampene og vises kun, når kampene og tabellen er lige langt
  if (nuller?.kampe === raekke.playedGames) Object.assign(saeson, { nuller: nuller.antal, forloeb });
  else { delete saeson.nuller; delete saeson.forloeb; }
}
async function hentStraffe() {
  const svar = await fetch(URL_SCORERE, { headers: { 'X-Auth-Token': token }, signal: AbortSignal.timeout(20000) });
  if (!svar.ok) throw new Error(`football-data.org svarede ${svar.status}`);
  const d = await svar.json(), alle = d.scorers ?? [], vores = alle.filter(s => s.team?.id === UNITED);
  const maal = vores.reduce((n, s) => n + (s.goals ?? 0), 0);
  console.log(`Målscorere: ${alle.length} i alt, ${vores.length} fra United med ${maal} af ${saeson.maal} mål.`);
  if (!vores.length) throw new Error('ingen United-spillere i svaret');
  return vores.reduce((n, s) => n + (s.penalties ?? 0), 0);
}
try { saeson.straffe = await hentStraffe(); } catch (fejl) { console.log(`::warning::Straffespark blev ikke hentet (${fejl.message}).`); }
async function hentKort() {
  const svar = await fetch(`${URL_KORT}${String(start).slice(2)}${String(start + 1).slice(2)}.csv`, { signal: AbortSignal.timeout(20000) });
  if (!svar.ok) throw new Error(`kilden svarede ${svar.status}`);
  const [hoved, ...linjer] = (await svar.text()).replace(/^\uFEFF/, '').trim().split(/\r?\n/).map(l => l.split(','));
  const felt = (l, navn) => l[hoved.indexOf(navn)];
  const vores = linjer.filter(l => felt(l, 'FTR') && [felt(l, 'HomeTeam'), felt(l, 'AwayTeam')].includes('Man United'));
  const sum = (hjemme, ude) => vores.reduce((n, l) => n + parseInt(felt(l, felt(l, 'HomeTeam') === 'Man United' ? hjemme : ude), 10), 0);
  const kort = { kampe: vores.length, hjoerne: sum('HC', 'AC'), gule: sum('HY', 'AY') };
  if (!vores.length || !heltal(Object.values(kort))) throw new Error('tallene så forkerte ud');
  return kort;
}
try { saeson.kort = await hentKort(); } catch (fejl) { console.log(`::warning::Hjørnespark og kort blev ikke hentet (${fejl.message}).`); }

const aendret = JSON.stringify([gammel.hold, gammel.kampe, gammel.saeson]) !== JSON.stringify([hold, kampe, saeson]);
// Gem mindst hver 14. dag: GitHub stopper planlagte jobs i offentlige repos efter 60 dage uden aktivitet.
const forgammel = !(Date.now() - new Date(gammel.tjekket) < 14 * 864e5);

await writeFile(FIL, JSON.stringify({ tjekket: new Date().toISOString(), hold, kampe, saeson }, null, 1) + '\n');
if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `gem=${aendret || forgammel}\n`);
const u = hold.find(h => h.united);
console.log(`United er nr. ${u.plads} med ${u.point} point efter ${u.kampe} kampe. ${aendret ? 'Nyt siden sidst.' : 'Ingen ændring.'}`);
