// The kids' story engine: draws the screens of data/screens.js on a 1600x900 stage.
// Needs, loaded before it: kids/map.js (KIDS_LAND), kids/geo.js, kids/nav.js, the story's data/screens.js
// (STORY, SIDES, PLACES, GLOSSARY, SCREENS).
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const N = SCREENS.length;
  const LAYOUT = { intro: 'intro', event: 'event', end: 'event' };   // screens that show the map, and where
  const BOX = { intro: [680, 520], event: [752, 590] };
  const TWEEN_MS = 700;
  const SVGNS = 'http://www.w3.org/2000/svg';

  // ---- the stage -------------------------------------------------------------------------------
  document.title = `${STORY.title} · Άτλας Ιστορίας`;
  const stage = document.createElement('div');
  stage.id = 'stage';
  stage.innerHTML = `
    <header class="bar">
      <a class="home" href="../">← Άτλας Ιστορίας</a>
      <span class="brand">${esc(STORY.title)}</span>
      <nav class="dots" aria-label="Οθόνες">${SCREENS.map((s, i) =>
        `<button class="k-${s.kind}" data-i="${i}" aria-label="Οθόνη ${i + 1}"><i></i></button>`).join('')}</nav>
      <span class="count"></span>
      <button class="full" aria-label="Πλήρης οθόνη" title="Πλήρης οθόνη (F)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6"/></svg></button>
    </header>
    <div class="map" aria-hidden="true">
      <svg class="base"><path class="halo" d="${KIDS_LAND}"/><path class="land" d="${KIDS_LAND}"/></svg>
      <svg class="over"></svg>
      <div class="key">${Object.values(SIDES).map(s => `<span><i style="background:${s.color}"></i>${esc(s.name)}</span>`).join('')}</div>
    </div>
    <main class="pane"></main>
    <div class="nav"><button class="btn prev" aria-label="Προηγούμενο">◀</button><button class="btn next">Επόμενο ▶</button></div>`;
  document.body.appendChild(stage);
  const $ = s => stage.querySelector(s);
  const pane = $('.pane'), mapEl = $('.map'), base = $('.map .base'), over = $('.map .over');
  const halo = $('.map .halo'), land = $('.map .land');

  function fit() {
    const { s, x, y } = stageScale(innerWidth, innerHeight);
    stage.style.transform = `translate(${x}px,${y}px) scale(${s})`;
  }
  addEventListener('resize', fit);
  fit();

  // ---- the map ---------------------------------------------------------------------------------
  let view = null, boxKind = null, tween = 0, drawn = -1;

  function setView(v) {
    view = v;
    const [w, h] = BOX[boxKind];
    const vb = viewBox(v, w / h);
    base.setAttribute('viewBox', vb.join(' '));
    // keep the coastline width the same on screen at every zoom
    const k = vb[2] / w;
    land.style.strokeWidth = 1.2 * k;
    halo.style.strokeWidth = 9 * k;
    return vb;
  }

  // map units to pixels of the map box, for the current view
  function toBox(lon, lat) {
    const [w, h] = BOX[boxKind];
    const vb = viewBox(view, w / h);
    const [x, y] = project(lon, lat);
    return [(x - vb[0]) / vb[2] * w, (y - vb[1]) / vb[3] * h];
  }

  const place = k => {
    const p = PLACES[k];
    if (!p) throw new Error(`unknown place ${k}`);
    return p;
  };

  // Smooth curve through points (Catmull-Rom as cubic Béziers), in box pixels.
  function curve(pts) {
    if (pts.length < 3) return 'M' + pts.map(p => p.join(' ')).join('L');
    let d = `M${pts[0].join(' ')}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += `C${c1.join(' ')} ${c2.join(' ')} ${p2.join(' ')}`;
    }
    return d;
  }

  const ICON = {
    fleet: '<path d="M-18 0H18L11 10H-11Z M0 0V-20L13 -4H0Z"/>',
    army: '<path d="M-14 6C-14 -8 -8 -16 0 -16S14 -8 14 6H6V0H-6V6Z"/>',
    retreat: '<path d="M-14 6C-14 -8 -8 -16 0 -16S14 -8 14 6H6V0H-6V6Z"/>'
  };

  // Draws markers, labels and arrows of screen s in box pixels. Rebuilt on every frame of a glide,
  // which is cheap (a few dozen elements). `arrows` is false during the glide: they draw in at the end.
  function drawOver(s, arrows) {
    const [w, h] = BOX[boxKind];
    over.setAttribute('viewBox', `0 0 ${w} ${h}`);
    let out = '';
    const boxes = [];                     // placed labels and markers, to keep labels apart
    const hit = (a) => boxes.some(b => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]);
    const inside = (x, y) => x > -40 && y > -40 && x < w + 40 && y < h + 40;

    if (arrows) (s.moves || []).forEach((m, i) => {
      const pts = m.via.map(p => toBox(p[0], p[1]));
      // stop short of the last point, so the head is not hidden under a place marker there
      const [p1, p2] = pts.slice(-2), len = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) || 1, cut = Math.min(30, len / 3);
      pts[pts.length - 1] = [p2[0] - (p2[0] - p1[0]) / len * cut, p2[1] - (p2[1] - p1[1]) / len * cut];
      const col = SIDES[m.who].color;
      const d = curve(pts);
      const [a, b] = [pts[pts.length - 2], pts[pts.length - 1]];
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
      out += `<g class="mv" data-m="${i}">
        <path class="line ${m.kind}" d="${d}" stroke="${col}"/>
        <path class="head" d="M-4 -16L26 0L-4 16Z" fill="${col}" transform="translate(${b.join(' ')}) rotate(${ang})" opacity="${reduce.matches ? 1 : 0}"/>
        <g class="icon" fill="${col}" stroke="#fff" stroke-width="2.5" opacity="${reduce.matches ? 1 : 0}">${ICON[m.kind] || ''}</g>
        ${m.label ? `<text class="lab mvlab" fill="${col}"></text>` : ''}
      </g>`;
    });

    const pts = [];
    const ids = [...new Set([...(s.places || []), ...(s.at ? [s.at] : [])])];
    for (const k of ids) {
      const [lon, lat, name] = place(k);
      const [x, y] = toBox(lon, lat);
      if (!inside(x, y)) continue;
      const here = k === s.at;
      const r = here ? 13 : 8;
      boxes.push([x - r, y - r, x + r, y + r]);
      pts.push({ x, y, r, name, here });
    }
    for (const p of pts) out += `<circle class="mk${p.here ? ' here' : ''}" cx="${p.x}" cy="${p.y}" r="${p.r}"/>`;
    // labels: try right, left, above, below; first spot that is clear and inside the box
    for (const p of pts) {
      const fs = p.here ? 26 : 21, tw = p.name.length * fs * .64, g = p.r + 7;
      const spots = [[p.x + g, p.y + fs * .35, 'start'], [p.x - g, p.y + fs * .35, 'end'],
                     [p.x, p.y - g - 4, 'middle'], [p.x, p.y + g + fs * .8, 'middle']];
      let pick = spots[0];
      for (const sp of spots) {
        const x0 = sp[2] === 'start' ? sp[0] : sp[2] === 'end' ? sp[0] - tw : sp[0] - tw / 2;
        const bx = [x0 - 3, sp[1] - fs * .8, x0 + tw + 3, sp[1] + fs * .25];
        if (!hit(bx) && bx[0] > 4 && bx[2] < w - 4 && bx[1] > 4 && bx[3] < h - 60) { pick = sp; boxes.push(bx); break; }
      }
      out += `<text class="lab${p.here ? ' here' : ''}" x="${pick[0]}" y="${pick[1]}" text-anchor="${pick[2]}">${esc(p.name)}</text>`;
    }
    for (const [lon, lat, name] of s.labels || []) {
      const [x, y] = toBox(lon, lat);
      name.split('\n').forEach((line, j) =>
        out += `<text class="lab region" x="${x}" y="${y + j * 26}" text-anchor="middle">${esc(line)}</text>`);
    }
    over.innerHTML = out;

    if (!arrows) return;
    // icons and move labels sit half way along each line
    over.querySelectorAll('.mv').forEach(g => {
      const m = s.moves[+g.dataset.m];
      const line = g.querySelector('.line'), L = line.getTotalLength();
      const at = line.getPointAtLength(L * (m.at ?? .5));
      g.querySelector('.icon').setAttribute('transform', `translate(${at.x} ${at.y}) scale(1.5)`);
      const t = g.querySelector('.mvlab');
      if (t) { t.textContent = m.label; t.setAttribute('x', at.x + 22); t.setAttribute('y', at.y - 16); }
    });
    if (reduce.matches) return;
    // Draw in: the line grows along its own points, so a dotted fleet line keeps its dots,
    // then the head and icon fade in. (A mask with an animated dash does not repaint in Chrome.)
    over.querySelectorAll('.mv').forEach((g, i) => {
      const line = g.querySelector('.line'), L = line.getTotalLength(), n = Math.max(2, Math.ceil(L / 5));
      const P = Array.from({ length: n + 1 }, (_, k) => { const q = line.getPointAtLength(L * k / n); return `${q.x.toFixed(1)} ${q.y.toFixed(1)}`; });
      line.setAttribute('d', '');
      const t0 = performance.now() + i * 250, dur = 900;
      const frame = now => {
        if (!g.isConnected) return;
        const t = Math.max(0, Math.min(1, (now - t0) / dur)), k = Math.round(ease(t) * n);
        line.setAttribute('d', k ? 'M' + P.slice(0, k + 1).join('L') : '');
        if (t < 1) requestAnimationFrame(frame);
        else g.querySelectorAll('.head,.icon').forEach(e => e.setAttribute('opacity', 1));
      };
      requestAnimationFrame(frame);
    });
  }

  function showMap(s, instant) {
    const kind = LAYOUT[s.kind];
    cancelAnimationFrame(tween);
    if (!kind || !s.view) { mapEl.classList.remove('on'); return; }
    mapEl.className = `map on L-${kind}`;
    const target = s.view;
    if (boxKind !== kind || !view || instant || reduce.matches) {
      boxKind = kind;
      setView(target); drawOver(s, true); return;
    }
    const from = view, t0 = performance.now();
    const step = now => {
      const t = Math.min(1, (now - t0) / TWEEN_MS);
      setView(lerpView(from, target, ease(t)));
      if (t < 1) { drawOver(s, false); tween = requestAnimationFrame(step); }
      else drawOver(s, true);
    };
    tween = requestAnimationFrame(step);
  }

  // ---- screens ---------------------------------------------------------------------------------
  const eventScreens = SCREENS.map((s, i) => [s, i]).filter(([s]) => s.kind === 'event');
  const word = k => {
    if (!k) return '';
    const g = GLOSSARY[k];
    return g ? `<div class="word"><b>${esc(g[0])}:</b> ${esc(g[1])}</div>` : '';
  };
  // pos: which part of a picture the crop keeps (CSS object-position), when the middle is not the subject
  const pic = p => !p ? '' : p.todo
    ? `<div class="pic todo"><span>Εικόνα: ${esc(p.todo)}</span></div>`
    : `<figure class="pic" style="margin:0"><img src="${esc(p.src)}" alt="${esc(p.alt || p.caption)}"${p.pos ? ` style="object-position:${esc(p.pos)}"` : ''}>
        <figcaption class="cap">${esc(p.caption)}${p.credit ? `<small>${esc(p.credit)}</small>` : ''}</figcaption></figure>`;

  const R = {
    intro: s => `<section class="intro">
      <div class="hero"><div class="kick">${esc(STORY.kicker)}</div><h1>${esc(STORY.title)}</h1><p class="lead">${esc(STORY.lead)}</p></div>
      <button class="btn next start" data-go="1">Ξεκινάμε ▶</button>
      <div class="tl"><div class="barline"></div>${eventScreens.map(([e, i], j) =>
        `<button data-go="${i}" style="left:${(j + .5) / eventScreens.length * 100}%"><b>${esc(e.year.replace(' π.Χ.', ''))}</b><i></i><span>${esc(e.short || e.title)}</span></button>`).join('')}</div>
    </section>`,
    // Map on the left, picture on the right, one line under them: the teacher tells the story.
    event: s => `<section class="ev">
      <div class="head"><span class="date">${esc(s.year || '')}</span><h2 class="title">${esc(s.title)}</h2></div>
      ${pic(s.pic)}<p class="line">${esc(s.line)}</p></section>`,
    end: s => R.event(s),
    video: s => `<section class="vid">
      <div class="box"><button class="play" aria-label="Παίξε το βίντεο"${s.yt ? '' : ' disabled'}></button>
        <div class="vt">${esc(s.title || 'Βίντεο')}</div><div class="vm">${s.yt ? `${esc(s.source)} · ${esc(s.length)}` : 'Βίντεο: θα προστεθεί'}</div></div>
      <p class="note">Το βίντεο φορτώνει μόνο όταν πατήσετε ▶. Μέχρι τότε η σελίδα δεν στέλνει τίποτα στο YouTube.</p>
      <div class="side"><div class="date">Πριν δείτε</div><h2 class="title">${esc(s.heading || '')}</h2>${s.ask ? `<p class="text">${esc(s.ask)}</p>` : ''}${word(s.word)}</div>
    </section>`,
    quiz: s => {
      const qi = SCREENS.filter(x => x.kind === 'quiz').indexOf(s), qn = SCREENS.filter(x => x.kind === 'quiz').length;
      return `<section class="quiz"><div class="qq"><div class="qn">Ερώτηση ${qi + 1} από ${qn}</div>
        <div class="qt">${esc(s.q || 'Ερώτηση: θα γραφτεί μετά την έρευνα.')}</div>
        <div class="ans">${(s.answers || ['', '', '']).map((a, i) => `<div class="an${i === s.ok ? ' ok' : ''}"><span>${'ΑΒΓ'[i]}</span>${esc(a)}</div>`).join('')}</div>
        <div class="why">${esc(s.why)}</div></div>
        <button class="btn prev show">Δείξε την απάντηση</button></section>`;
    }
  };

  // ---- navigation ------------------------------------------------------------------------------
  let cur = -1;
  const seen = new Set();
  const prevB = $('.nav .prev'), nextB = $('.nav .next');

  function go(i, instant) {
    i = Math.max(0, Math.min(N - 1, i));
    if (i === cur) return;
    cur = i; seen.add(i);
    const s = SCREENS[i];
    pane.innerHTML = R[s.kind](s);              // also removes any video player of the last screen
    pane.classList.toggle('out', !instant && !reduce.matches);
    requestAnimationFrame(() => pane.classList.remove('out'));
    showMap(s, instant);
    stage.querySelectorAll('.dots button').forEach((b, j) => {
      b.classList.toggle('now', j === i); b.classList.toggle('seen', seen.has(j));
      if (j === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    $('.count').textContent = `${i + 1} / ${N}`;
    prevB.disabled = i === 0;
    const last = i === N - 1;
    nextB.textContent = last ? 'Ξανά από την αρχή ↺' : 'Επόμενο ▶';
    $('.nav').style.display = s.kind === 'intro' ? 'none' : '';
    if (location.hash !== formatHash(i)) history.replaceState(null, '', formatHash(i));
  }

  function act(a) {
    if (a === 'next') {
      const q = pane.querySelector('.quiz');
      if (nextStep(SCREENS[cur].kind, !!q?.classList.contains('reveal')) === 'reveal') q.classList.add('reveal');
      else go(cur === N - 1 ? 0 : cur + 1);
    }
    else if (a === 'prev') go(cur - 1);
    else if (a === 'first') go(0);
    else if (a === 'last') go(N - 1);
    else if (a === 'full') toggleFull();
  }

  function toggleFull() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  }

  addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const a = keyAction(e.key);
    if (!a) return;
    // Space and Enter on a focused button press the button; let the browser do that.
    if (e.key === ' ' && e.target.closest?.('button')) return;
    e.preventDefault();
    act(a);
  });

  stage.addEventListener('click', e => {
    const t = e.target.closest('button');
    if (!t) { window.focus(); return; }         // gives the keys back after the video had focus
    // A mouse click leaves the button focused, and Space would press it again instead of «next».
    // Keyboard users who Tab to a button (detail 0) keep it.
    if (e.detail > 0) t.blur();
    if (t.matches('.nav .next')) act('next');
    else if (t.matches('.nav .prev')) act('prev');
    else if (t.matches('.full')) toggleFull();
    else if (t.dataset.i) go(+t.dataset.i);
    else if (t.dataset.go) go(+t.dataset.go);
    else if (t.matches('.show')) t.closest('.quiz').classList.toggle('reveal');
    else if (t.matches('.play')) playVideo(SCREENS[cur], t.closest('.box'));
  });

  addEventListener('hashchange', () => go(parseHash(location.hash, N)));

  // ---- video -----------------------------------------------------------------------------------
  // Nothing is requested from the video host until ▶ is pressed.
  function playVideo(s, box) {
    if (!s.yt) return;
    if (!navigator.onLine) {
      if (!box.querySelector('.msg')) box.insertAdjacentHTML('beforeend', '<div class="msg">Το βίντεο χρειάζεται σύνδεση στο διαδίκτυο</div>');
      return;
    }
    const q = new URLSearchParams({ autoplay: 1, rel: 0, start: s.start || 0 });
    if (s.end) q.set('end', s.end);
    box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(s.yt)}?${q}"
      title="${esc(s.title)}" allow="autoplay; fullscreen; encrypted-media" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    pane.querySelector('.note').textContent = 'Πατήστε στη σελίδα, έξω από το βίντεο, για να συνεχίσετε με τα πλήκτρα.';
  }

  go(parseHash(location.hash, N), true);
})();
