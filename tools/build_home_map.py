"""Build assets/greece.svg, the light map of the home page, from a story's land.js.

Usage: python3 -I tools/build_home_map.py 1821/data/land.js assets/greece.svg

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
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 785 705">'
           '<defs><filter id="g" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="2.2"/></filter>'
           f'<path id="l" d="{d}"/></defs>'
           '<use href="#l" fill="none" stroke="#4da3ff" stroke-opacity=".55" stroke-width="5" filter="url(#g)"/>'
           '<use href="#l" fill="#13202f" stroke="#7fbfff" stroke-opacity=".7" stroke-width=".8" stroke-linejoin="round"/>'
           '</svg>\n')
    with open(out, 'w', encoding='utf-8') as fh:
        fh.write(svg)
    print(f'{len(paths)} rings, {len(d)} bytes of path -> {out}')


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
