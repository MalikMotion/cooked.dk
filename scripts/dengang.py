"""Beregner tallene i dengang/index.html (konstanten S).
Kilde: https://github.com/datasets/football-datasets (public domain).
Brug: python3 scripts/dengang.py <mappe med season-9394.csv osv.> <sidste startår>
Hver sæson: [slutplacering, mål, mål imod, hjørnespark, gule kort].
De fire sidste er tekster med ét tegn pr. kamp (0-9, a-z, A-Z = 0-61). Hjørnespark og kort findes først fra 2000."""
import csv, collections, json, sys
TEGN = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
ud = {}
for y in range(1993, int(sys.argv[2]) + 1):
    raekker = [r for r in csv.DictReader(open(f"{sys.argv[1]}/season-{y%100:02d}{(y+1)%100:02d}.csv", encoding="utf-8-sig")) if r["FTR"]]
    raekker.sort(key=lambda r: r["Date"])
    p, maal, scoret, felter = collections.Counter(), collections.Counter(), collections.Counter(), ["", "", "", ""]
    for r in raekker:
        h, u, a, b = r["HomeTeam"], r["AwayTeam"], int(r["FTHG"]), int(r["FTAG"])
        p[h] += 3 * (a > b) + (a == b); p[u] += 3 * (b > a) + (a == b)
        maal[h] += a - b; maal[u] += b - a; scoret[h] += a; scoret[u] += b
        if "Man United" in (h, u):
            hjemme = h == "Man United"
            for i, (x, z) in enumerate([("FTHG", "FTAG"), ("FTAG", "FTHG"), ("HC", "AC"), ("HY", "AY")]):
                v = r[x if hjemme else z]
                if v != "": felter[i] += TEGN[int(v)]
    tabel = sorted(p, key=lambda n: (-p[n], -maal[n], -scoret[n]))
    ud[y] = [tabel.index("Man United") + 1, *felter]
print(json.dumps(ud, separators=(",", ":")))
