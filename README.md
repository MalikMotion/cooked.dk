# cooked.dk

Manchester United Survival Watch. Udgives med GitHub Pages på https://cooked.dk.

## Stillingen
`.github/workflows/opdater.yml` henter Premier League-tabellen fra football-data.org op til hvert 15. minut (startes af Supabase, se `scripts/start-opdatering.sql`, fordi GitHub springer mange planlagte kørsler over), skriver `stilling.json` og udgiver siden.

- **Settings > Secrets and variables > Actions:** nøglen skal ligge som `FOOTBALL_DATA_TOKEN`. Skriv den aldrig i en fil.
- **Settings > Pages > Source:** skal stå på **GitHub Actions**.
- Kan stillingen ikke hentes, viser siden den seneste, og jobbet får en gul advarsel.

## Ret i siden
- **Forside:** `index.html`. Find `TEKSTER` for de tre sæt tekster: `over`, `nede` og `sikker`.
- **Undskyldninger:** listen øverst i scriptet i `undskyldning/index.html`.
- **Ny underside:** føj også mappen til trinnet "Saml siden" i `opdater.yml`, ellers bliver den ikke udgivet.

## Den falske live chat
`assets/chat.js` giver de tre foreslåede spørgsmål hver sit faste svar (`FORSLAG`). Skriver man selv, kommer `FOERST` først og derefter tilfældigt fra `SVAR`, uden gentagelser før alle er brugt. Ret dem øverst i filen. Intet bliver sendt eller gemt.

## Næste kamp og jokes
Samme job henter Uniteds ligakampe (kun Premier League). `kampe` i `stilling.json` styrer nedtællingen og dommen over den seneste kamp. `sted` er hjemmeholdets stadion fra football-data.org. Gamle navne derfra bliver rettet i `STADION` i `scripts/hent-stilling.mjs`, som skal ses efter hver sommer. Ved hjemmekampe vises en joke fra `HJEMME` i `index.html`.
Jokes står i `JOKES` i `index.html`, delt op efter resultat. Tilføj en ny linje til en liste, så kommer den med i rotationen.

## Hybrisbeviset
`hybris/` er Runes idé til de dage, hvor United vinder. Citaterne står i `TRIN` i `hybris/index.html`, delt op i fem trin.
Efter en sejr rykker kortet øverst på forsiden. Nye undersider skal også tilføjes i trinnet "Saml siden" i `opdater.yml`.

## Tudekiks
`assets/tudekiks.js` viser boksen på forsiden. Tekster og de to svar står øverst i filen. Den sætter ingen cookies. Når man svarer eller lukker, skriver den `tudekiks` i browserens localStorage, så boksen ikke kommer igen. Svaret bliver hverken gemt eller sendt.

## Spillet
`spil/index.html`. Dommene står i `DOMME` og hændelserne i `HAENDELSER` øverst i scriptet. Links som `spil/#23` udfordrer en ven til at slå 23 point.

## Flyv fra ansvaret
Efter et uheld kan man bruge en undskyldning og flyve videre, tre gange om dagen (`ANTAL`). Dato og antal ligger i browserens localStorage, bliver først skrevet ved tryk og bliver aldrig sendt.

Top 10 ligger i Supabase (`scripts/flyv-top.sql`): kun navn, point og tidspunkt, slettet 1. juli, når sæsonen er slut. United står på listen med sine point fra `stilling.json`. Sådan fjerner man et navn: se øverst i sql-filen.

`flyv/index.html`. Flappy-spil, hvor hver mur er en undskyldning. Teksterne ligger i `assets/undskyldninger.js` og deles med undskyldningshjulet. Links som `flyv/#12` udfordrer en ven. Hullerne er mål med net (`maalnet`). Taber man, falder bolden gennem nedrykningsstregen (`fald`, `streg`), og ordet Nedrykning glider ind. Ansigterne står i `ANSIGTER` og `ansigtet`, hoppet i `flap`, og festen for hvert 5. mål (`RYK`) i `fejr`. Trykker man hurtigt i over et sekund, snurrer bolden (`presset`).

## Bliver United mestre i år?
`assets/mester.js`. "Ja" flytter sig altid. Hvert forsøg giver en ny kommentar fra `DRILLERI` øverst i filen. Linket `/#mester` går direkte til spørgsmålet.

## Dengang-maskinen
`dengang/index.html`. Tallene (`S`) er beregnet af `scripts/dengang.py` ud fra public domain-data fra [football-datasets](https://github.com/datasets/football-datasets). Jokes står i `JOKES`, én pr. sæson. Når en sæson er slut, skal den tilføjes i `S`, `JOKES` og `POKALER`.

## Slutlinjen

Den gule linje nederst på forsiden ("It's going to be okay.") kommer ét ord ad gangen, tvivlen kommer bagefter, og det sidste ord skrider til sidst. Teksterne ligger i `index.html` ved `ok` og `okS` og skifter med Uniteds placering. Animationen starter forfra, hver gang man ruller ned til den, og er slået fra for folk, der har bedt om mindre bevægelse.

## Bevægelser

`assets/bevaegelse.js` giver tekster en kort bevægelse, når de skifter, og bruges på alle sider. Skal en ny tekst med, så tilføj dens id i en af listerne øverst i filen. Hurtige skift springes over, og alt er slået fra for folk, der har bedt om mindre bevægelse.

## Tal i Dengang-maskinen

Man kan vælge mellem point, sejre, mål, mål imod, rene bure, hjørnespark og gule kort. Tallene for de gamle sæsoner er regnet ud af `scripts/dengang.py`. Årets tal ligger under `saeson` i `stilling.json` og hentes hver time af `scripts/hent-stilling.mjs`:

- Point, sejre, mål, mål imod, rene bure og mål på straffespark kommer fra football-data.org.
- Hjørnespark og gule kort kommer fra https://github.com/datasets/football-datasets og kan være et par dage bagud. Derfor har de deres eget antal kampe.

Kan et tal ikke hentes, bliver det seneste stående, og mangler det helt, kan det ikke vælges i listen.

## Pointgrafen

"Kampen mod de 38 point" på forsiden viser Uniteds point kamp for kamp mod ét point pr. kamp. Den ligger i `assets/pointgraf.js` og bruger `saeson.forloeb` i `stilling.json`, så den følger selv med efter hver kamp. Kurven er grøn for vundne, gul for uafgjorte og rød for tabte kampe (`UDFALD`).

## Menuen

`assets/menu.js` sætter knappen "Menu" øverst til højre på alle sider. Navne og links står i listen `PUNKTER` øverst i filen, og jokes om Trofæskabet i `SKAB`. Links som `/#guide`, `/#krammer` og `/#chat` åbner den rigtige boks på forsiden. Spillene holder pause, mens menuen er åben.

Under pointgrafen er der en slider med en bold (`assets/pointgraf.js`). Den følger grafens x-akse og stopper ved den seneste spillede kamp.

## Ikon og fejlside

Ikonet er tegnet i `assets/ikon.svg`. `favicon.ico` og `assets/ikon-180.png` (hjemmeskærm på iPhone) er lavet ud fra det. `404.html` vises for alle forkerte links. Forklaringerne står i `FORKLARINGER` nederst i filen.

## Kampdag

`assets/kampdag.js` giver forsiden en særlig udgave på dage, hvor United spiller i Premier League. Den følger kun uret: før kampen, den sidste time, under kampen, pausen, ventetiden og efter resultatet. Målene kendes ikke undervejs. Teksterne står øverst i filen. Se den på en anden dag med `/?kampdag=foer`, `lige`, `under`, `pause`, `venter` eller `efter`.

Mens kampen er i gang (også i pausen), er tøjsnoren tom, og der hænger en seddel med en joke. Teksterne står i `SEDLER`.

## Sidekort

`sidekort/` viser alle sider og bokse, hvordan man kommer dertil, og hvordan forsiden skifter på en kampdag. Kortet er skrevet i hånden: ret det, når en side eller funktion kommer til. Billederne ligger i `sidekort/img/`.

## Dansk og engelsk

`assets/sprog.js` vælger sproget: `?lang=da` eller `?lang=en` i adressen vinder, ellers dansk ved dansk tidszone og engelsk i resten af verden. Der bruges ingen cookies, ingen sporing og ingen opslag af IP-adresser. De danske tekster står i koden, og de engelske står i `assets/en.js` med den danske tekst som nøgle. Rettes en dansk tekst, skal nøglen i `en.js` rettes, ellers vises den danske tekst også på engelsk. Skriv `sprogMangler` i browserens konsol på en engelsk side for at se tekster uden oversættelse.

## Afstemningen

"Er United cooked?" ligger i `assets/afstemning.js`. Stemmerne tælles i Supabase-projektet "cooked.dk" (gratis plan). `scripts/afstemning.sql` er hele databasen: den gemmer kun et antal pr. dag og svar. Nøglen i koden er offentlig og kan kun stemme og læse resultatet. Siden husker ikke, hvem der har stemt, så man kan stemme igen ved næste besøg. Det timelige job læser resultatet, så databasen ikke går i dvale.

Nulstil stemmerne i Supabase med `delete from privat.stemmer;`.

## Privatliv
`privatliv/index.html` fortæller, hvad GitHub og Supabase registrerer. Ret den, hver gang siden begynder at sende eller gemme noget nyt.

### Støt siden

Sektionen `#stoet` nederst på forsiden. Linket er Runes MobilePay Box. Knappen og QR-koden kan begge trykkes på. Skifter linket, skal `assets/mobilepay-qr.svg` laves igen, for QR-koden indeholder det samme link.

### Kogebogen

`kogebog/index.html`. Uniteds seneste kamp i Premier League vælger retten. Hvilken ret der hører til hvilket resultat, står i `RETTER` og `retFor` i `assets/ret.js`, som også bruges på forsiden. Opskrifter og jokes står i `OPSKRIFTER`, tegningerne i `TEGNING`, og æggeurets kommentarer i `SNAK` og `SLUT`. Opskrifterne skal kunne laves rigtigt, så ret mængder, tider og `ur` (minutter) med omtanke. `ekstra` er den ingrediens, målene bestemmer mængden af. `/kogebog/#suppe` åbner en bestemt ret.

### Køresimulatoren

`koer/index.html` og `assets/koer.js`. Man kører fra Old Trafford til en af næste sæsons udebaner i rigtig tid. Byer og køretid står i `RUTE` i `assets/rutekort.js` (tid fra rome2rio.com, slået op 31-12-2026).

`koer/ruter/*.json` er de rigtige veje fra OpenStreetMap via Overture Maps (ODbL, kilden skal stå på siden): `p` er vejens punkter i decimeter fra hinanden, `veje` er [meter, type, mph, navn], `rund` er rundkørsler og `lys` er lyskryds. `scripts/ruter/` laver dem. Skifter et hold liga, skal filen laves igen.

`assets/grafik.js` tegner alt, man ser: himmel, huse (rigtige kasser med facaden mod vejen), hække, træer, biler, kabine og chauffør. `krop` er bilens affjedring, som får udsigten, hovederne og duftgranen til at svinge med.

`assets/koe.js` er køen ved lyskrydsene, og det føreren gør, når den forreste ikke kører ved grønt: dytter, bander i symboler og fægter med armene. Nye armbevægelser skrives i `GESTIK`. Hornet laves af `scripts/radio/dyt.py`.

`assets/gps.js` er telefonen hos føreren. Sidevejene i `koer/ruter/*-kort.json` er også de rigtige og laves af `scripts/ruter/7-sideveje.py`; mangler filen, viser kortet kun ruten. Batteriet går fra 9 til 1 procent på turen. Chaufførens øjne i bakspejlet ligger i `assets/spejl.js`: `SPIL` er manuskriptet, og `FJEDER` er tempoet.

`assets/gpsstemme.js` er GPS'ens stemme: sving, rundkørsler og afkørsler i god tid og igen lige før, og en joke (`GPSJOKES`, `GPSEFTER`), når der er langt til næste sving. Den bruger kun stemmer, der ligger på enheden, så intet bliver sendt; mangler der en, står der bare tekst. Højttalerknappen slår stemme og horn fra. Udkørslens nummer er 8. felt i `rund` og laves af `scripts/ruter/8-udkoersler.py` (0 = ukendt, så siges retningen).

`plan` finder svingene og sætter farten, så turen varer lige så længe som i virkeligheden. Fartgrænsen bliver aldrig overskredet. Hvilke lys der er røde, og hvor længe, er opdigtet. Bilen kører selv, man styrer kun til højre og venstre. Det regner altid (`regn` og `rude`). Skjuler man fanen, holder bilen stille. Handskerummet ligger i `assets/handskerum.js`: de seks ting står i `TING` (navn, tekst, tegning), og den engelske tekst i `en.js`. Man kan skifte plads (`assets/pladser.js`): føreren styrer, på forsædet er der handskerum og radio, og på bagsædet kan man kun spørge chaufføren (`SPORG`). Radioens kanaler står i `KANALER`, skærmen tegnes af `assets/radioskaerm.js`, og `scripts/radio/lav.py` laver sangene. Ingen optagelser er hentet udefra, og sangene hentes først, når man trykker på en kanal. Hvor langt man er, står kun i adressen. `?time=22` viser natten. `bus/` sender videre til `koer/`, fordi siden først lå der.
