"""Build 1821/data/regions_geo.js: the land regions of the control zones, as unions of today's municipalities.

Inputs (not stored in the repo):
  1. geoBoundaries GRC ADM3, simplified (326 municipalities, Kallikratis 2010, CC0):
     https://www.geoboundaries.org/api/current/gbOpen/GRC/ADM3/
  2. Raw wikitext of el.wikipedia «Πρόγραμμα Καλλικράτης», which lists every municipality under its regional unit:
     https://el.wikipedia.org/w/index.php?title=Πρόγραμμα_Καλλικράτης&action=raw
  3. Raw wikitext of en.wikipedia "List of municipalities of Greece (2011)", which gives each municipality's
     English name next to its official Greek name («Δήμος …»); it bridges (2) to the English names in (1):
     https://en.wikipedia.org/w/index.php?title=List_of_municipalities_of_Greece_(2011)&action=raw

Usage: python3 -I tools/build_regions.py <adm3.geojson> <kallikratis.wiki> <municipalities.wiki> 1821/data/regions_geo.js

Each map region is a set of regional units, with a few municipalities moved (Mani) or dropped (northern Fthiotida).
These are today's borders used as a documented stand-in; the regions of 1821 had no fixed lines.
"""
import difflib, json, math, re, sys, unicodedata

# region key -> (regional units, extra municipalities, municipalities to leave out); Greek genitive names as in (2)
REGIONS = {
    'achaia':    (['Αχαΐας'], [], []),
    'ilia':      (['Ηλείας'], [], []),
    'messinia':  (['Μεσσηνίας'], [], ['Δυτικής Μάνης']),
    'mani':      ([], ['Δυτικής Μάνης', 'Ανατολικής Μάνης'], []),
    'lakonia':   (['Λακωνίας'], [], ['Ανατολικής Μάνης']),
    'arkadia':   (['Αρκαδίας'], [], []),
    'argolida':  (['Αργολίδας'], ['Τροιζηνίας-Μεθάνων'], []),
    'korinthia': (['Κορινθίας'], [], []),
    'dytiki':    (['Αιτωλοακαρνανίας'], [], []),
    'evrytania': (['Ευρυτανίας'], [], []),
    'fokida':    (['Φωκίδας'], [], []),
    # south of the Spercheios and Lokris only: Lamia, Stylida, Makrakomi and Domokos stayed Ottoman
    'fthiotida': ([], ['Λοκρών', 'Αμφίκλειας-Ελάτειας', 'Μώλου-Αγίου Κωνσταντίνου'], []),
    'viotia':    (['Βοιωτίας'], [], []),
    'attiki':    (['Κεντρικού Τομέα Αθηνών', 'Βόρειου Τομέα Αθηνών', 'Νοτίου Τομέα Αθηνών', 'Δυτικού Τομέα Αθηνών',
                   'Πειραιώς', 'Ανατολικής Αττικής', 'Δυτικής Αττικής'], [], []),
}


# English names in (3) that geoBoundaries spells differently, checked by hand: (3) name -> geoBoundaries shapeName
ALIAS = {'Archaia Olympia': 'Olympia'}
# Municipalities whose Greek name in (2) is spelled differently in (3), checked by hand: (2) name -> geoBoundaries shapeName
GREEK_SHAPE = {
    'Τριφυλίας': 'Trifylia', 'Ιεράς Πόλεως Μεσολογγίου': 'Missolonghi', 'Μώλου-Αγίου Κωνσταντίνου': 'Molos-Agios Konstantinos',
    'Αλιάρτου-Θεσπιέων': 'Aliartos', 'Διστόμου-Αράχωβας-Αντίκυρας': 'Distomo-Arachova-Antikyra', 'Βύρωνα': 'Vyronas',
    'Ηλιούπολης': 'Ilioupoli', 'Νέας Φιλαδέλφειας-Νέας Χαλκηδόνας': 'Filadelfeia-Chalkidona', 'Πετρούπολης': 'Petroupoli',
    'Πειραιά': 'Pireas',
}
# Names that two regional units share in (2), checked by hand: (unit, name) -> geoBoundaries shapeName
UNIT_SHAPE = {('Βόρειου Τομέα Αθηνών', 'Ηρακλείου'): 'Irakleio'}


def norm(s):
    """Greek name compared without accents, with one kind of hyphen and no spaces around it"""
    s = ''.join(c for c in unicodedata.normalize('NFD', s.strip()) if unicodedata.category(c) != 'Mn')
    return re.sub(r'\s*[-−–]\s*', '-', s)


def key(s):
    return re.sub(r'[^a-z]', '', s.lower())


def units(wiki):
    """[(municipality (Greek genitive), regional unit)] from (2); checks each unit's count against its rowspan"""
    out, unit, want, bad = [], None, {}, []
    for line in wiki.splitlines():
        # a regional unit starts a rowspan row; the article links some as «Περιφερειακή Ενότητα …», others as «Νομός …»
        # the rowspan's quotes are optional: the article writes «rowspan=5» for Έβρου
        m = re.search(r'rowspan="?(\d+)"?\s*\|\s*\[\[[^|\]]*\|([^\]]+)\]\]', line)
        if m:
            unit = m.group(2).strip()
            want[unit] = int(m.group(1))
            continue
        # a unit with a single municipality has no rowspan: its link stands alone on its row
        m = re.match(r'\|\s*\[\[[^|\]]*\|([^\]]+)\]\]\s*$', line)
        if m:
            unit = m.group(1).strip()
            want[unit] = 1
            continue
        # a municipality row: its link (to «Δήμος …» or to a town's section) and then its area after ||
        m = re.match(r'\|\s*\[\[[^|\]]*\|([^\]]+)\]\]\s*\|\|', line)
        if m and unit:
            out.append((norm(m.group(1)), unit))
    for u, n in want.items():
        got = sum(1 for _, x in out if x == u)
        if got != n:
            bad.append(f'{u}: {got} of {n}')
    if bad:
        sys.exit('municipality rows not parsed:\n  ' + '\n  '.join(bad))
    return out


def english(wiki):
    """municipality (Greek genitive) -> English name, from (3)"""
    out = {}
    for row in wiki.split('|- valign=top')[1:]:
        lines = [l for l in row.split('\n') if l.startswith('|')]
        m = re.match(r'\|\s*\[\[(?:[^|\]]*\|)?([^\]]+)\]\]', lines[0])
        g = re.search(r'\(Δήμος ([^)]+)\)', lines[1]) if len(lines) > 1 else None
        if m and g:
            out[norm(g.group(1))] = re.sub(r'\s*\(.*\)', '', m.group(1)).strip()
    return out


def simplify(pts, tol):
    if len(pts) < 3:
        return pts
    (x1, y1), (x2, y2) = pts[0], pts[-1]
    dx, dy = x2 - x1, y2 - y1
    L = math.hypot(dx, dy) or 1e-12
    i, dmax = 0, 0
    for k in range(1, len(pts) - 1):
        d = abs(dy * (pts[k][0] - x1) - dx * (pts[k][1] - y1)) / L
        if d > dmax:
            i, dmax = k, d
    if dmax <= tol:
        return [pts[0], pts[-1]]
    return simplify(pts[:i + 1], tol)[:-1] + simplify(pts[i:], tol)


def ring(r, tol=.004):
    r = [tuple(p) for p in r]
    if r[0] == r[-1]:
        r = r[:-1]
    k = max(range(len(r)), key=lambda i: math.hypot(r[i][0] - r[0][0], r[i][1] - r[0][1]))
    out = simplify(r[:k + 1], tol)[:-1] + simplify(r[k:] + [r[0]], tol)[:-1]
    return [[round(x, 3), round(y, 3)] for x, y in out] if len(out) >= 3 else None


def main(gj_path, kall_path, list_path, out_path):
    feats = json.load(open(gj_path, encoding='utf-8'))['features']
    shapes = {key(f['properties']['shapeName']): f for f in feats}
    muni_unit = units(open(kall_path, encoding='utf-8').read())
    en = english(open(list_path, encoding='utf-8').read())
    region_munis, out, notes, missing = {}, {}, [], []
    for reg, (us, extra, drop) in REGIONS.items():
        extra, drop = [norm(g) for g in extra], [norm(g) for g in drop]
        us = [norm(u) for u in us]
        ms = [(g, u) for g, u in muni_unit if norm(u) in us and g not in drop] + [(g, None) for g in extra]
        rings = []
        fixed = {norm(g): v for g, v in GREEK_SHAPE.items()}
        by_unit = {(norm(u), norm(n)): v for (u, n), v in UNIT_SHAPE.items()}
        shared = {n for _, n in by_unit}
        for g, u in ms:
            own = by_unit.get((norm(u or ''), g))
            name = own or fixed.get(g) or en.get(g)
            if g in shared and not own:
                missing.append(f'{reg}: {g} (name shared by two units)'); continue
            if name is None:
                missing.append(f'{reg}: {g} (no English name)'); continue
            k = key(name)
            if k not in shapes:   # spelling differs (Megalopoli / Megalopolis): accept only a close match
                close = [key(ALIAS[name])] if name in ALIAS else difflib.get_close_matches(k, shapes, n=1, cutoff=.75)
                if not close or close[0] not in shapes:
                    missing.append(f'{reg}: {g} ({name})'); continue
                notes.append(f'{g} ({name}) -> {shapes[close[0]]["properties"]["shapeName"]}')
                k = close[0]
            geom = shapes[k]['geometry']
            for poly in geom['coordinates'] if geom['type'] == 'MultiPolygon' else [geom['coordinates']]:
                r = ring(poly[0])
                if r:
                    rings.append(r)
        region_munis[reg], out[reg] = [g for g, _ in ms], rings
    if missing:
        sys.exit('no shape for:\n  ' + '\n  '.join(missing))
    for n in notes:
        print('close match:', n, file=sys.stderr)
    with open(out_path, 'w', encoding='utf-8') as fh:
        fh.write('// Generated by tools/build_regions.py from geoBoundaries GRC ADM3 (CC0) and the Wikipedia municipality lists.\n')
        fh.write("// Land regions of the 1821–1829 control zones as today's municipalities: a documented stand-in, not the borders of 1821.\n")
        fh.write('const REGION_MUNIS = ' + json.dumps(region_munis, ensure_ascii=False) + ';\n')
        fh.write('const REGION_SHAPES = ' + json.dumps(out, separators=(',', ':')) + ';\n')
    print(f'wrote {out_path}: ' + ', '.join(f'{k} {len(region_munis[k])} municipalities' for k in out), file=sys.stderr)


if __name__ == '__main__':
    main(*sys.argv[1:5])
