"""Beregner tallene i dengang/index.html (konstanten S).
Kilde: https://github.com/datasets/football-datasets (public domain).
Brug: python3 scripts/dengang.py <mappe med season-9394.csv osv.> <sidste startår>"""
import csv, collections, json, sys
ud = {}
for y in range(1993, int(sys.argv[2]) + 1):
    raekker = [r for r in csv.DictReader(open(f"{sys.argv[1]}/season-{y%100:02d}{(y+1)%100:02d}.csv", encoding="utf-8-sig")) if r["FTR"]]
    raekker.sort(key=lambda r: r["Date"])
    p, maal, scoret, forloeb = collections.Counter(), collections.Counter(), collections.Counter(), []
    for r in raekker:
        h, u, a, b = r["HomeTeam"], r["AwayTeam"], int(r["FTHG"]), int(r["FTAG"])
        p[h] += 3 * (a > b) + (a == b); p[u] += 3 * (b > a) + (a == b)
        maal[h] += a - b; maal[u] += b - a; scoret[h] += a; scoret[u] += b
        if "Man United" in (h, u): forloeb.append(p["Man United"])
    tabel = sorted(p, key=lambda n: (-p[n], -maal[n], -scoret[n]))
    ud[y] = [tabel.index("Man United") + 1, p["Man United"], forloeb]
print(json.dumps(ud, separators=(",", ":")))
