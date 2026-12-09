"""Build the home page map layers from a story's land.js.

Usage: python3 -I tools/build_home_map.py 1821/data/land.js assets/greece.svg

Writes two files: greece.svg (graticule and the shallow-water glow, under the land) and
coast.svg next to it (the coastline, over the land). Between them the page shows
assets/relief.webp, the 1821 story's own hillshade, so the home map looks like the story map.
An SVG shown with <img> cannot load other images, hence three layers.

To rebuild relief.webp after the land changes: open /1821/ in a browser, run in its console
  const d = {W, H, K, paths: Object.values(POLYS).map(pathOf), mountains: MOUNTAINS.map(([lo, la, r]) => [...P(lo, la), r])};
  const c = document.createElement('canvas'); reliefPaint(c, d); c.toBlob(b => open(URL.createObjectURL(b)));
save the PNG, then: cwebp -q 82 -alpha_q 90 -m 6 relief.png -o assets/relief.webp

Same box and projection as the 1821 map (lon 19.3–29.3, lat 34.8–41.85, x scaled by cos 38.3°),
so a story's point on the home page sits at x=(lon-19.3)/10, y=(41.85-lat)/7.05 of the image.
"""
import json
import math
import re
import sys

LON0, LON1, LAT0, LAT1 = 19.3, 29.3, 34.8, 41.85
KX = 100 * math.cos(math.radians(38.3))
TOL = 0.9       # Douglas–Peucker tolerance, in SVG units
MIN_AREA = 4    # drop islets smaller than this


def project(lon, lat):
    return ((lon - LON0) * KX, (LAT1 - lat) * 100)


def dp(pts, tol):
    if len(pts) < 3:
        return pts
    (x1, y1), (x2, y2) = pts[0], pts[-1]
    dx, dy = x2 - x1, y2 - y1
    norm = math.hypot(dx, dy) or 1e-9
    best, idx = -1, 0
    for i in range(1, len(pts) - 1):
        x, y = pts[i]
        d = abs(dy * x - dx * y + x2 * y1 - y2 * x1) / norm
        if d > best:
            best, idx = d, i
    if best <= tol:
        return [pts[0], pts[-1]]
    return dp(pts[:idx + 1], tol)[:-1] + dp(pts[idx:], tol)


def simplify_ring(pts, tol):
    # A closed ring starts and ends on the same point, so split it at its farthest point first.
    x0, y0 = pts[0]
    far = max(range(len(pts)), key=lambda i: (pts[i][0] - x0) ** 2 + (pts[i][1] - y0) ** 2)
    return dp(pts[:far + 1], tol)[:-1] + dp(pts[far:], tol)


def area(pts):
    return abs(sum(pts[i][0] * pts[i - 1][1] - pts[i - 1][0] * pts[i][1] for i in range(len(pts)))) / 2


def main(src, out):
    text = open(src, encoding='utf-8').read()
    start = text.index('[', text.index('LAND'))
    body = text[start:text.index('\n]', start) + 2]
    rings = json.loads(re.sub(r'\s+', '', body))
    paths = []
    for flat in rings:
        pts = [project(flat[i], flat[i + 1]) for i in range(0, len(flat) - 1, 2)]
        if len(pts) < 4 or area(pts) < MIN_AREA:
            continue
        s = simplify_ring(pts, TOL)
        r = []
        for x, y in s:
            p = (round(x), round(y))
            if not r or r[-1] != p:
                r.append(p)
        if len(r) < 3:
            continue
        paths.append('M' + 'L'.join(f'{x} {y}' for x, y in r) + 'Z')
    d = ''.join(paths)
    head = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 785 705">'
    # Same look as the story map (1821/index.html): faint graticule, then glow along the coasts
    # in widths scaled from the story's 110 units per degree to this map's 100.
    grid = ''.join(f'M{round(project(lo, 0)[0], 1)} 0V705' for lo in range(20, 30))
    grid += ''.join(f'M0 {round(project(0, la)[1], 1)}H785' for la in range(35, 42))
    glow = ''.join(f'<use href="#l" stroke-width="{w}" stroke-opacity="{o}"/>'
                   for w, o in [(31, .035), (20, .05), (11, .08), (4.5, .16)])
    under = (head + f'<path d="{grid}" stroke="#8cbeff" stroke-opacity=".07" stroke-width=".4"/>'
             f'<defs><path id="l" d="{d}"/></defs>'
             f'<g fill="none" stroke="#5fc8ff" stroke-linejoin="round">{glow}</g></svg>\n')
    over = (head + f'<path d="{d}" fill="none" stroke="#c8e6ff" stroke-opacity=".55" '
            'stroke-width=".45" stroke-linejoin="round"/></svg>\n')
    coast = out.rsplit('/', 1)[0] + '/coast.svg' if '/' in out else 'coast.svg'
    for path, svg in ((out, under), (coast, over)):
        with open(path, 'w', encoding='utf-8') as fh:
            fh.write(svg)
    print(f'{len(paths)} rings, {len(d)} bytes of path -> {out}, {coast}')


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
