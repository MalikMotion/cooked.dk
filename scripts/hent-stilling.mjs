// Henter Premier League-tabellen og skriver stilling.json.
// Går noget galt, beholdes den seneste stilling, og siden bliver stadig udgivet.
import { readFile, writeFile, appendFile } from 'node:fs/promises';

const FIL = new URL('../stilling.json', import.meta.url);
const URL_API = process.env.API_URL || 'https://api.football-data.org/v4/competitions/PL/standings';
const UNITED = 66; // Manchester Uniteds id hos football-data.org
const NAVNE = { 66: 'Man. United', 65: 'Man. City', 351: 'Nottingham Forest' }; // egne navne: id -> navn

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
  navn: NAVNE[r.team?.id] ?? r.team?.shortName ?? r.team?.name,
  kampe: r.playedGames,
  point: r.points,
  ...(r.team?.id === UNITED && { united: true }),
}));

const gyldig = hold.length === 20 && hold.every(h => h.navn && [h.plads, h.kampe, h.point].every(Number.isInteger));
if (!gyldig) behold('Tabellen så forkert ud.');
if (!hold.some(h => h.united)) behold('Manchester United er ikke i Premier League-tabellen.');

const gammel = JSON.parse(await readFile(FIL, 'utf8').catch(() => '{}'));
const aendret = JSON.stringify(gammel.hold) !== JSON.stringify(hold);
// Gem mindst hver 14. dag: GitHub stopper planlagte jobs i offentlige repos efter 60 dage uden aktivitet.
const forgammel = !(Date.now() - new Date(gammel.tjekket) < 14 * 864e5);

await writeFile(FIL, JSON.stringify({ tjekket: new Date().toISOString(), hold }, null, 1) + '\n');
if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `gem=${aendret || forgammel}\n`);
const u = hold.find(h => h.united);
console.log(`United er nr. ${u.plads} med ${u.point} point efter ${u.kampe} kampe. ${aendret ? 'Ny stilling.' : 'Ingen ændring.'}`);
