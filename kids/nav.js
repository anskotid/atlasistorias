// Keys and the screen number in the address. Plain globals; tested in tools/test/kids_nav.test.mjs.
// Presentation clickers send PageDown / PageUp.
const NAV_KEYS = {
  ArrowRight: 'next', ArrowDown: 'next', PageDown: 'next', ' ': 'next',
  ArrowLeft: 'prev', ArrowUp: 'prev', PageUp: 'prev',
  Home: 'first', End: 'last', f: 'full', F: 'full'
};

function keyAction(key) { return NAV_KEYS[key] || null; }

// '#7' is the 7th screen (index 6). Out of range is clamped; anything else opens the first screen.
function parseHash(hash, count) {
  const m = /^#(\d+)$/.exec(hash || '');
  if (!m) return 0;
  return Math.min(Math.max(+m[1] - 1, 0), count - 1);
}

function formatHash(index) { return '#' + (index + 1); }

// What «next» does. A clicker has no other button, so on a quiz the first «next» shows the answer
// and the second moves on, like a build step in a slide show.
function nextStep(kind, revealed) { return kind === 'quiz' && !revealed ? 'reveal' : 'next'; }
