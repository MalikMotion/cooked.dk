# cooked.dk

Manchester United Survival Watch. Udgives med GitHub Pages på https://cooked.dk.

## Stillingen
`.github/workflows/opdater.yml` henter Premier League-tabellen fra football-data.org hver time, skriver `stilling.json` og udgiver siden.

- **Settings > Secrets and variables > Actions:** nøglen skal ligge som `FOOTBALL_DATA_TOKEN`. Skriv den aldrig i en fil.
- **Settings > Pages > Source:** skal stå på **GitHub Actions**.
- Kan stillingen ikke hentes, viser siden den seneste, og jobbet får en gul advarsel.

## Ret i siden
- **Forside:** `index.html`. Find `TEKSTER` for de tre sæt tekster: `over`, `nede` og `sikker`.
- **Undskyldninger:** listen øverst i scriptet i `undskyldning/index.html`.
- **Ny underside:** føj også mappen til trinnet "Saml siden" i `opdater.yml`, ellers bliver den ikke udgivet.

## Den falske live chat
`assets/chat.js` svarer altid med de samme tre beskeder i samme rækkefølge. Ret dem i `SVAR` øverst i filen. Intet bliver sendt eller gemt.
