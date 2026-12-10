// Map and stage geometry for the kids' stories. Plain globals; tested in tools/test/kids_geo.test.mjs.
// Projection as the home map and kids/map.js: x = (lon - 19.3) * KX, y = (41.85 - lat) * 100.
const KX = 100 * Math.cos(38.3 * Math.PI / 180);
const STAGE_W = 1600, STAGE_H = 900;

function project(lon, lat) { return [(lon - 19.3) * KX, (41.85 - lat) * 100]; }

// view = [lonCentre, latCentre, widthInDegrees of longitude]; aspect = width / height of the map box.
function viewBox(view, aspect) {
  const [cx, cy] = project(view[0], view[1]);
  const w = view[2] * KX, h = w / aspect;
  return [cx - w / 2, cy - h / 2, w, h];
}

// Centre moves linearly; width changes geometrically, so a zoom feels even all the way.
function lerpView(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] * Math.pow(b[2] / a[2], t)];
}

function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

// Scale of the 1600x900 stage in a window, and the letterbox offsets.
function stageScale(winW, winH) {
  const s = Math.min(winW / STAGE_W, winH / STAGE_H);
  return { s, x: (winW - STAGE_W * s) / 2, y: (winH - STAGE_H * s) / 2 };
}
