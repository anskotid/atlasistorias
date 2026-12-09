"""Build 1912/data/regions_geo.js: the land regions of the 1912–1913 control zones, from today's borders.

Inputs (not stored in the repo):
  1-3. The three inputs of tools/build_regions.py (geoBoundaries GRC ADM3, CC0, and the two Wikipedia municipality
       lists); see that file's header for where to get them.
  4. Natural Earth 10m admin-1 states and provinces (public domain), for the units outside Greece:
     https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson
  5. docs/1912/regions.json: each region key -> Greek regional units (genitive, as in (2)), municipalities to add or drop,
     and admin-1 units as [country code, name] pairs (Natural Earth `adm0_a3` and `name`).

Usage: python3 -I tools/build_regions_1912.py <adm3.geojson> <kallikratis.wiki> <municipalities.wiki> \
           <ne_10m_admin_1_states_provinces.geojson> docs/1912/regions.json 1912/data/regions_geo.js

Today's borders stand in for the zones of 1912–1913, which had no fixed lines; the page says so.
"""
import importlib.util
import json
import os
import sys

# reuse the Greek-municipality matching of the 1821 tool as it is (python -I leaves the script folder off sys.path)
_spec = importlib.util.spec_from_file_location('build_regions', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build_regions.py'))
br = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(br)


# Municipalities the 1821 tool never needed, whose names differ between the lists, checked by hand:
# (2) name without accents -> geoBoundaries shapeName
SHAPE_1912 = {
    'Κερκυρας': 'Corfu', 'Παξων': 'Paxos', 'Κεφαλονιας': 'Cephalonia', 'Στυλιδας': 'Stylida', 'Κυθηρων': 'Kythira',
    'Σαλαμινας': 'Salamina', 'Συρου-Ερμουπολης': 'Syros', 'Αργους Ορεστικου': 'Orestida', 'Σερβιων-Βελβεντου': 'Servia-Velventos',
    'Ηρωικης Πολης Ναουσας': 'Naousa', 'Πυδνας-Αιγινιου': 'Pydna - Kolindros', 'Παγγαιου': 'Pangeou', 'Αβδηρων': 'Avdiron',
    'Λεσβου': 'Lesbos', 'Σαμου': 'Samos', 'Σουφλιου': 'Soufliou',
    # Ios has no shape in geoBoundaries (a close match would wrongly take Ziros in Preveza): left out, a small gap
    'Ιητων': None,
}


def greek_rings(reg, spec, ctx, missing, notes):
    us = [br.norm(u) for u in spec.get('units', [])]
    drop = [br.norm(g) for g in spec.get('drop_municipalities', [])]
    extra = [br.norm(g) for g in spec.get('add_municipalities', [])]
    ms = [(g, u) for g, u in ctx['muni_unit'] if br.norm(u) in us and g not in drop] + [(g, None) for g in extra]
    if us and not any(br.norm(u) in us for _, u in ctx['muni_unit']):
        missing.append(f'{reg}: no regional unit named {spec["units"]}')
    fixed = {br.norm(g): v for g, v in {**br.GREEK_SHAPE, **SHAPE_1912}.items()}
    by_unit = {(br.norm(u), br.norm(n)): v for (u, n), v in br.UNIT_SHAPE.items()}
    shared = {n for _, n in by_unit}
    rings, names = [], []
    for g, u in ms:
        own = by_unit.get((br.norm(u or ''), g))
        if fixed.get(g, '') is None:
            notes.append(f'{g}: no shape, left out'); continue
        name = own or fixed.get(g) or ctx['en'].get(g)
        if g in shared and not own:
            missing.append(f'{reg}: {g} (name shared by two units)'); continue
        if name is None:
            missing.append(f'{reg}: {g} (no English name)'); continue
        k = br.key(name)
        if k not in ctx['shapes']:
            close = [br.key(br.ALIAS[name])] if name in br.ALIAS else br.difflib.get_close_matches(k, ctx['shapes'], n=1, cutoff=.75)
            if not close or close[0] not in ctx['shapes']:
                missing.append(f'{reg}: {g} ({name})'); continue
            notes.append(f'{g} ({name}) -> {ctx["shapes"][close[0]][0]["properties"]["shapeName"]}')
            k = close[0]
        for f in ctx['shapes'][k]:
            rings += polys(f['geometry'])
        names.append(g)
    return rings, names


def polys(geom):
    out = []
    for poly in geom['coordinates'] if geom['type'] == 'MultiPolygon' else [geom['coordinates']]:
        r = br.ring(poly[0])
        if r:
            out.append(r)
    return out


def main(gj_path, kall_path, list_path, adm1_path, spec_path, out_path):
    spec = json.load(open(spec_path, encoding='utf-8'))
    # a few shapeNames occur twice in geoBoundaries (Oraiokastro): keep every feature under a name, so none is lost
    shapes = {}
    for f in json.load(open(gj_path, encoding='utf-8'))['features']:
        shapes.setdefault(br.key(f['properties']['shapeName']), []).append(f)
    ctx = {
        'shapes': shapes,
        # some municipality names carry wiki italics (''Κέρκυρας'')
        'muni_unit': [(g.replace("''", ''), u) for g, u in br.units(open(kall_path, encoding='utf-8').read())],
        'en': br.english(open(list_path, encoding='utf-8').read()),
    }
    # a name can belong to several features (Serbia has two «Pomoravski» in Natural Earth): keep them all
    adm1 = {}
    for f in json.load(open(adm1_path, encoding='utf-8'))['features']:
        adm1.setdefault((f['properties']['adm0_a3'], f['properties']['name']), []).append(f)
    out, members, missing, notes = {}, {}, [], []
    for reg, s in spec.items():
        if reg.startswith('_'):
            continue
        rings, names = greek_rings(reg, s, ctx, missing, notes) if s.get('units') or s.get('add_municipalities') else ([], [])
        for cc, name in s.get('admin1', []):
            fs = adm1.get((cc, name))
            if not fs:
                missing.append(f'{reg}: admin-1 {cc} {name}'); continue
            for f in fs: rings += polys(f['geometry'])
            names.append(f'{cc} {name}')
        if not rings:
            missing.append(f'{reg}: no shapes')
        out[reg], members[reg] = rings, names
    if missing:
        sys.exit('no shape for:\n  ' + '\n  '.join(missing))
    for n in notes:
        print('close match:', n, file=sys.stderr)
    with open(out_path, 'w', encoding='utf-8') as fh:
        fh.write('// Generated by tools/build_regions_1912.py from geoBoundaries GRC ADM3 (CC0), the Wikipedia municipality lists\n')
        fh.write('// and Natural Earth admin-1 (public domain). Regions as docs/1912/regions.json defines them: today\'s borders as a\n')
        fh.write('// documented stand-in for the zones of 1912–1913.\n')
        fh.write('const REGION_MUNIS = ' + json.dumps(members, ensure_ascii=False) + ';\n')
        fh.write('const REGION_SHAPES = ' + json.dumps(out, separators=(',', ':')) + ';\n')
    for k in out:
        print(f'{k}: {len(members[k])} units, {len(out[k])} rings', file=sys.stderr)


if __name__ == '__main__':
    main(*sys.argv[1:7])
