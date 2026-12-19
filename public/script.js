const points = [
  { x: 22, y: 12, z: 12 },
  { x: 22, y: 60, z: -10 },
  { x: 22, y: 108, z: 14 },
  { x: 56, y: 102, z: -8 },
  { x: 80, y: 78, z: 16 },
  { x: 80, y: 40, z: -14 },
  { x: 56, y: 18, z: 6 },
];

const texts = [
  ['Your presence', 'Somehow, even an ordinary day feels softer and brighter when you are part of it.'],
  ['Your little details', 'The small things that make you who you are are often the things I find most lovely.'],
  ['Your place in my heart', 'You have a quiet, safe place in my thoughts that no one else could simply take.'],
  ['Something about you', 'It is not only how beautiful you are — it is the way your presence turns an ordinary moment into one I want to keep.'],
  ["Things I don't always say", 'Even when I cannot find the perfect words, please never mistake my silence for a lack of feeling.'],
  ['The quiet things', 'Remembering, checking in, wanting to hear about your day, and hoping life is always gentle with you.'],
  ['A thought to keep', 'I want to love the quiet afternoons, the silly conversations, the imperfect days, and every little chapter in between.'],
];

const quotes = [
  'Distance only decides where our hands are. It has no say over where our hearts are.',
  'Every message from you crosses a whole map to reach me, and still lands softly.',
  'I have never held your hand, and still I know how it would feel to come home to you.',
  'We are proof that two people can be close without sharing a room.',
  'The miles are only a number. The way you matter to me is not.',
  'Somewhere there is a day I will finally see you in person, and I am already looking forward to it.',
  'We are building something real out of words, patience, and time. That is what makes it strong.',
  'Missing you is just love with nowhere to go yet.',
  'Same moon, different window.',
];

const heartReplies = [
  'Caught it. Holding onto that one.',
  'Two hearts across the night sky.',
  'You just made this corner of the universe glow brighter.',
  'Safe and sound right here with me.',
  'Keeping every single one in a little jar of starlight.',
];

// ------------------------------------------------------------
// Motion Preference & Pause/Play Control (WCAG 2.2.2)
// ------------------------------------------------------------
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const motionToggle = document.getElementById('motion-toggle');
const bridgeSvg = document.querySelector('.bridge-card svg');
let motionPaused = reducedMotionQuery.matches;

function syncMotionUI() {
  document.body.classList.toggle('motion-paused', motionPaused);
  motionToggle.textContent = motionPaused ? 'Play motion' : 'Pause motion';
  if (bridgeSvg && typeof bridgeSvg.pauseAnimations === 'function') {
    if (motionPaused) bridgeSvg.pauseAnimations();
    else bridgeSvg.unpauseAnimations();
  }
  if (motionPaused) {
    targetRotX = 0;
    targetRotY = 0;
    currentRotX = 0;
    currentRotY = 0;
    renderConstellation();
    renderStarfieldStatic();
  } else {
    startLoop();
  }
}

motionToggle.addEventListener('click', () => {
  motionPaused = !motionPaused;
  syncMotionUI();
});

reducedMotionQuery.addEventListener('change', (e) => {
  motionPaused = e.matches;
  syncMotionUI();
});

// ------------------------------------------------------------
// Velvet Twilight Starfield + Soft Floating Hearts + Stardust
// ------------------------------------------------------------
const canvas = document.getElementById('starfield');
const ctx = canvas.getContext('2d');
let viewW = window.innerWidth;
let viewH = window.innerHeight;
let dpr = Math.min(window.devicePixelRatio || 1, 2);

const STAR_COUNT = 155;
const STAR_COLORS = ['#ffffff', '#fff2d6', '#ffb6c8', '#d8ceff'];
const HEART_COUNT = 22;
const HEART_COLORS = ['#ffb6c8', '#ffd0dd', '#fff2d6', '#e4d8ff'];
const bgStars = Array.from({ length: STAR_COUNT }, () => makeStar(true));
const hearts = Array.from({ length: HEART_COUNT }, () => makeHeart(true));
const bursts = [];
const floatingHearts = [];
const meteors = [];

function makeStar(randomZ = false) {
  return {
    x: (Math.random() - 0.5) * 1600,
    y: (Math.random() - 0.5) * 1100,
    z: randomZ ? Math.random() * 900 + 80 : 980,
    size: Math.random() * 1.55 + 0.45,
    color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
    twinkleOffset: Math.random() * Math.PI * 2,
    twinkleSpeed: Math.random() * 0.0014 + 0.00055,
  };
}

function makeHeart(randomZ = false) {
  return {
    x: (Math.random() - 0.5) * 1500,
    y: (Math.random() - 0.5) * 1100,
    z: randomZ ? 140 + Math.random() * 780 : 980,
    size: 10 + Math.random() * 13,
    spin: Math.random() * Math.PI * 2,
    spinSpeed: (0.005 + Math.random() * 0.011) * (Math.random() < 0.5 ? 1 : -1),
    tilt: (Math.random() - 0.5) * 0.7,
    color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
  };
}

function traceHeart(size) {
  ctx.moveTo(0, size * 0.32);
  ctx.bezierCurveTo(-size * 0.02, size * 0.08, -size * 0.52, size * 0.02, -size * 0.52, -size * 0.28);
  ctx.bezierCurveTo(-size * 0.52, -size * 0.62, -size * 0.16, -size * 0.7, 0, -size * 0.36);
  ctx.bezierCurveTo(size * 0.16, -size * 0.7, size * 0.52, -size * 0.62, size * 0.52, -size * 0.28);
  ctx.bezierCurveTo(size * 0.52, size * 0.02, size * 0.02, size * 0.08, 0, size * 0.32);
}

function paintHeart(h, sx, sy, scale, alpha) {
  const size = Math.min(38, Math.max(5.5, h.size * scale));
  const turn = Math.cos(h.spin);
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(h.tilt);
  if (Math.abs(turn) < 0.12) {
    ctx.globalAlpha = alpha * 0.4;
    ctx.strokeStyle = h.color;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.52);
    ctx.lineTo(0, size * 0.35);
    ctx.stroke();
    ctx.restore();
    return;
  }
  ctx.scale(turn, 1);
  ctx.fillStyle = h.color;
  ctx.globalAlpha = alpha * 0.18;
  ctx.beginPath();
  traceHeart(size * 1.8);
  ctx.fill();
  ctx.globalAlpha = alpha * (0.45 + 0.4 * Math.abs(turn));
  ctx.beginPath();
  traceHeart(size);
  ctx.fill();
  ctx.globalAlpha = alpha * 0.34;
  ctx.fillStyle = '#fff8fa';
  ctx.beginPath();
  ctx.ellipse(-size * 0.2, -size * 0.3, size * 0.1, size * 0.055, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function renderHearts(driftX, driftY, advance) {
  const cx = viewW / 2;
  const cy = viewH / 2;
  const fov = 420;
  for (let i = 0; i < hearts.length; i++) {
    const h = hearts[i];
    if (advance) {
      h.z -= 0.18;
      h.y -= 0.3;
      h.spin += h.spinSpeed;
      if (h.z < 90 || h.y < -780) {
        hearts[i] = makeHeart(false);
        hearts[i].y = 680;
        continue;
      }
    }
    const scale = fov / h.z;
    const sx = cx + (h.x - driftX) * scale;
    const sy = cy + (h.y - driftY) * scale;
    if (sx < -48 || sx > viewW + 48 || sy < -48 || sy > viewH + 48) continue;
    const depthFade = Math.min(1, (1 - h.z / 1280) * 1.15);
    paintHeart(h, sx, sy, scale, 0.18 + depthFade * 0.38);
  }
  ctx.globalAlpha = 1;
}

function spawnHeartShower(originX, originY, count = 12) {
  if (motionPaused) return;
  for (let i = 0; i < count; i++) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.35;
    const speed = 1.6 + Math.random() * 2.4;
    floatingHearts.push({
      x: originX + (Math.random() - 0.5) * 26,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.6,
      size: 10 + Math.random() * 11,
      tilt: (Math.random() - 0.5) * 0.5,
      alpha: 0.95,
      decay: 0.011 + Math.random() * 0.008,
      color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
    });
  }
}

function spawnBurst(screenX, screenY, count = 24, palette = ['#fff2d6', '#ffb6c8', '#e6dcff']) {
  if (motionPaused) return;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 3.2 + 0.7;
    const depth = Math.random() * 0.8 + 0.4;
    bursts.push({
      x: screenX,
      y: screenY,
      vx: Math.cos(angle) * speed * depth,
      vy: Math.sin(angle) * speed * depth - 0.35,
      size: Math.random() * 2.5 + 1.0,
      alpha: 1,
      decay: Math.random() * 0.017 + 0.011,
      color: palette[Math.floor(Math.random() * palette.length)],
    });
  }
}

function maybeSpawnMeteor() {
  if (meteors.length > 1 || Math.random() > 0.0055) return;
  meteors.push({
    x: Math.random() * viewW * 0.78,
    y: Math.random() * viewH * 0.3,
    vx: 5.5 + Math.random() * 3.8,
    vy: 2.0 + Math.random() * 1.7,
    len: 95 + Math.random() * 75,
    alpha: 0.85,
  });
}

function resizeCanvas() {
  viewW = window.innerWidth;
  viewH = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(viewW * dpr);
  canvas.height = Math.round(viewH * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (motionPaused) renderStarfieldStatic();
}

function renderStarfieldStatic() {
  ctx.clearRect(0, 0, viewW, viewH);
  const cx = viewW / 2;
  const cy = viewH / 2;
  const fov = 420;
  for (const s of bgStars) {
    const scale = fov / s.z;
    const sx = cx + s.x * scale;
    const sy = cy + s.y * scale;
    if (sx < -4 || sx > viewW + 4 || sy < -4 || sy > viewH + 4) continue;
    const r = Math.max(0.4, s.size * scale);
    ctx.globalAlpha = Math.min(0.8, (1 - s.z / 1000) * 0.86);
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  renderHearts(0, 0, false);
  ctx.globalAlpha = 1;
}

function updateAndRenderStarfield(now, px, py) {
  ctx.clearRect(0, 0, viewW, viewH);
  const cx = viewW / 2;
  const cy = viewH / 2;
  const fov = 420;
  const driftX = px * 50;
  const driftY = py * 36;

  for (let i = 0; i < bgStars.length; i++) {
    const s = bgStars[i];
    s.z -= 0.36;
    if (s.z <= 40) {
      bgStars[i] = makeStar(false);
      continue;
    }

    const scale = fov / s.z;
    const sx = cx + (s.x - driftX) * scale;
    const sy = cy + (s.y - driftY) * scale;
    if (sx < -10 || sx > viewW + 10 || sy < -10 || sy > viewH + 10) continue;

    const twinkle = 0.65 + 0.35 * Math.sin(now * s.twinkleSpeed + s.twinkleOffset);
    const depthFade = Math.min(1, (1 - s.z / 1000) * 1.2);
    const r = Math.max(0.42, s.size * scale);

    ctx.globalAlpha = depthFade * twinkle * 0.88;
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();

    if (r > 1.75) {
      ctx.globalAlpha = depthFade * twinkle * 0.2;
      ctx.beginPath();
      ctx.arc(sx, sy, r * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  renderHearts(driftX, driftY, true);

  maybeSpawnMeteor();
  for (let i = meteors.length - 1; i >= 0; i--) {
    const m = meteors[i];
    m.x += m.vx;
    m.y += m.vy;
    m.alpha -= 0.014;
    if (m.alpha <= 0) {
      meteors.splice(i, 1);
      continue;
    }
    const tailX = m.x - m.vx * (m.len / 10);
    const tailY = m.y - m.vy * (m.len / 10);
    const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
    grad.addColorStop(0, `rgba(255, 242, 214, ${m.alpha})`);
    grad.addColorStop(0.42, `rgba(255, 182, 200, ${m.alpha * 0.42})`);
    grad.addColorStop(1, 'rgba(255, 182, 200, 0)');
    ctx.globalAlpha = 1;
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(m.x, m.y);
    ctx.lineTo(tailX, tailY);
    ctx.stroke();
  }

  for (let i = bursts.length - 1; i >= 0; i--) {
    const p = bursts[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vx *= 0.97;
    p.vy *= 0.97;
    p.alpha -= p.decay;
    if (p.alpha <= 0) {
      bursts.splice(i, 1);
      continue;
    }
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * p.alpha + 0.35, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = floatingHearts.length - 1; i >= 0; i--) {
    const h = floatingHearts[i];
    h.x += h.vx;
    h.y += h.vy;
    h.vy -= 0.015;
    h.vx *= 0.985;
    h.alpha -= h.decay;
    if (h.alpha <= 0) {
      floatingHearts.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.translate(h.x, h.y);
    ctx.rotate(h.tilt);
    ctx.globalAlpha = h.alpha;
    ctx.fillStyle = h.color;
    ctx.beginPath();
    traceHeart(h.size);
    ctx.fill();
    ctx.restore();
  }

  ctx.globalAlpha = 1;
}

// ------------------------------------------------------------
// Interactive 7-Star Constellation
// ------------------------------------------------------------
const sky = document.getElementById('sky');
const armillary = sky.querySelector('.armillary');
const svg = sky.querySelector('svg');
const noteCard = document.querySelector('.note-card');
const noteMeta = document.getElementById('note-meta');
const noteTitle = document.getElementById('note-title');
const noteBody = document.getElementById('note-body');
const starDotsWrap = document.getElementById('star-dots');
const topProgressText = document.getElementById('top-progress-text');
const countEl = document.getElementById('count');
const allBtn = document.getElementById('all');
const jumpBtn = document.getElementById('jump-to-letter');
const end = document.getElementById('end');
const lit = new Set();

const progressDots = points.map(() => {
  const dot = document.createElement('span');
  dot.className = 'progress-dot';
  starDotsWrap.append(dot);
  return dot;
});

let skyW = sky.clientWidth || 340;
let skyH = sky.clientHeight || 408;
const skyObserver = new ResizeObserver((entries) => {
  for (const entry of entries) {
    skyW = entry.contentRect.width || 340;
    skyH = entry.contentRect.height || 408;
  }
  renderConstellation();
});
skyObserver.observe(sky);

const lines = points.map(() => {
  const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  svg.append(l);
  return l;
});

const stars = points.map((_, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'star';

  const glyph = document.createElement('span');
  glyph.className = 'star-glyph';
  glyph.textContent = '✦';
  glyph.setAttribute('aria-hidden', 'true');

  const num = document.createElement('span');
  num.className = 'star-num';
  num.textContent = String(i + 1);
  num.setAttribute('aria-hidden', 'true');

  b.append(glyph, num);
  b.setAttribute('aria-label', `Star ${i + 1}: ${texts[i][0]}`);
  b.addEventListener('click', () => light(i));
  sky.append(b);
  return b;
});

let pointerNormX = 0;
let pointerNormY = 0;
let targetRotX = 0;
let targetRotY = 0;
let currentRotX = 0;
let currentRotY = 0;

function projectPoint(p, rx, ry) {
  const x0 = p.x - 50;
  const y0 = p.y - 60;
  const z0 = p.z;

  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x1 = x0 * cosY + z0 * sinY;
  const z1 = -x0 * sinY + z0 * cosY;

  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y2 = y0 * cosX - z1 * sinX;
  const z2 = y0 * sinX + z1 * cosX;

  const focal = 175;
  const scale = focal / (focal - z2);
  return {
    x: 50 + x1 * scale,
    y: 60 + y2 * scale,
    z: z2,
    scale,
  };
}

function renderConstellation() {
  const projected = points.map((p) => projectPoint(p, currentRotX, currentRotY));

  for (let i = 0; i < projected.length; i++) {
    const a = projected[i];
    const b = projected[(i + 1) % projected.length];
    const l = lines[i];
    l.setAttribute('x1', a.x.toFixed(2));
    l.setAttribute('y1', a.y.toFixed(2));
    l.setAttribute('x2', b.x.toFixed(2));
    l.setAttribute('y2', b.y.toFixed(2));
    const avgZ = (a.z + b.z) * 0.5;
    l.setAttribute('stroke-opacity', String(Math.max(0.45, Math.min(1, 0.8 + avgZ / 60))));
  }

  for (let i = 0; i < stars.length; i++) {
    const pt = projected[i];
    const s = stars[i];
    const px = (pt.x / 100) * skyW;
    const py = (pt.y / 120) * skyH;
    const depthScale = Math.max(0.78, Math.min(1.22, pt.scale));
    s.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) scale(${depthScale.toFixed(3)})`;
    s.style.zIndex = String(Math.round(pt.z + 40));
  }

  const degX = (currentRotX * 180) / Math.PI;
  const degY = (currentRotY * 180) / Math.PI;
  armillary.style.transform = `rotateX(${degX.toFixed(2)}deg) rotateY(${degY.toFixed(2)}deg)`;
}

function celebrateCompletion() {
  const rect = sky.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  spawnBurst(cx, cy, 46, ['#fff2d6', '#ffb6c8', '#d8ceff', '#ffffff']);
  spawnHeartShower(cx, cy, 10);
  setTimeout(() => spawnBurst(cx - 72, cy - 36, 22), 180);
  setTimeout(() => spawnBurst(cx + 72, cy + 28, 22), 340);
}

let swapTimer = null;
function showNote(index) {
  noteCard.classList.add('is-swapping');
  clearTimeout(swapTimer);
  swapTimer = setTimeout(() => {
    noteMeta.textContent = `Star ${index + 1} of ${points.length}`;
    noteTitle.textContent = texts[index][0];
    noteBody.textContent = texts[index][1];
    noteCard.classList.remove('is-swapping');
  }, 120);
}

function light(i, silent = false) {
  const alreadyLit = lit.has(i);
  const wasComplete = lit.size === points.length;

  lit.add(i);
  stars.forEach((s, idx) => s.classList.toggle('active', idx === i));
  stars[i].classList.add('on');
  progressDots[i].classList.add('lit');
  lines.forEach((l, j) => l.classList.toggle('on', lit.has(j) && lit.has((j + 1) % points.length)));

  showNote(i);

  topProgressText.textContent = `${lit.size} / ${points.length}`;
  countEl.textContent =
    lit.size === points.length
      ? 'Your constellation is complete — scroll down for your letter.'
      : `${lit.size} of ${points.length} stars lit`;

  if (!alreadyLit && !silent) {
    const r = stars[i].getBoundingClientRect();
    spawnBurst(r.left + r.width / 2, r.top + r.height / 2, 22);
  }

  if (lit.size === points.length && !wasComplete) {
    end.hidden = false;
    allBtn.hidden = true;
    jumpBtn.hidden = false;
    celebrateCompletion();
    observeFallbackReveals();
  }
}

allBtn.addEventListener('click', () => {
  points.forEach((_, i) => light(i, i !== points.length - 1));
});

// ------------------------------------------------------------
// Quote Deck (Previous / Next)
// ------------------------------------------------------------
let qi = 0;
const quoteEl = document.getElementById('quote');
const quoteCountEl = document.getElementById('quote-count');

function updateQuote(delta) {
  quoteEl.style.opacity = '0';
  setTimeout(() => {
    qi = (qi + delta + quotes.length) % quotes.length;
    quoteEl.textContent = quotes[qi];
    quoteCountEl.textContent = `${qi + 1} of ${quotes.length}`;
    quoteEl.style.opacity = '1';
  }, 220);
}

document.getElementById('prevq').addEventListener('click', () => updateQuote(-1));
document.getElementById('nextq').addEventListener('click', () => updateQuote(1));

// ------------------------------------------------------------
// Open When Envelopes (<details>) + Expand/Collapse All
// ------------------------------------------------------------
const openWhenSection = document.getElementById('open-when');
const toggleAllEnvBtn = document.getElementById('toggle-all-env');
const envelopes = Array.from(openWhenSection.querySelectorAll(':scope > details'));

function syncToggleAllState() {
  const allOpen = envelopes.every((d) => d.open);
  toggleAllEnvBtn.setAttribute('aria-expanded', String(allOpen));
}

toggleAllEnvBtn.addEventListener('click', () => {
  const expand = toggleAllEnvBtn.getAttribute('aria-expanded') !== 'true';
  envelopes.forEach((d) => {
    d.open = expand;
  });
  syncToggleAllState();
});

openWhenSection.addEventListener(
  'toggle',
  (event) => {
    if (event.target.matches('details.envelope')) {
      syncToggleAllState();
    }
  },
  { capture: true },
);

// ------------------------------------------------------------
// Final Wax-Sealed Message & "Send a tiny heart back"
// ------------------------------------------------------------
document.getElementById('open').addEventListener('click', function () {
  const secret = document.getElementById('secret');
  secret.hidden = false;
  this.hidden = true;
  const r = secret.getBoundingClientRect();
  spawnBurst(r.left + r.width / 2, r.top + r.height / 2, 34);
  spawnHeartShower(r.left + r.width / 2, r.top + r.height / 2, 12);
});

let heartsSent = 0;
const heartStatusEl = document.getElementById('heart-status');
document.getElementById('send-heart').addEventListener('click', function () {
  heartsSent += 1;
  const r = this.getBoundingClientRect();
  spawnHeartShower(r.left + r.width / 2, r.top + 8, 11);
  spawnBurst(r.left + r.width / 2, r.top + r.height / 2, 16, ['#ffb6c8', '#fff2d6', '#ffd0dd']);
  const reply = heartReplies[(heartsSent - 1) % heartReplies.length];
  heartStatusEl.textContent = `${heartsSent} ${heartsSent === 1 ? 'heart' : 'hearts'} sent across the sky — ${reply}`;
});

// ------------------------------------------------------------
// Pointer Parallax & 3D Tilt Glass Cards
// ------------------------------------------------------------
window.addEventListener(
  'pointermove',
  (e) => {
    pointerNormX = (e.clientX / viewW) * 2 - 1;
    pointerNormY = (e.clientY / viewH) * 2 - 1;
  },
  { passive: true },
);

document.querySelectorAll('.tilt-card').forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    if (motionPaused) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const nx = (x / rect.width) * 2 - 1;
    const ny = (y / rect.height) * 2 - 1;
    card.style.setProperty('--rx', `${(-ny * 4.5).toFixed(2)}deg`);
    card.style.setProperty('--ry', `${(nx * 5.5).toFixed(2)}deg`);
    card.style.setProperty('--mx', `${((x / rect.width) * 100).toFixed(1)}%`);
    card.style.setProperty('--my', `${((y / rect.height) * 100).toFixed(1)}%`);
    card.style.setProperty('--shine-opacity', '1');
  });

  card.addEventListener('pointerleave', () => {
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
    card.style.setProperty('--shine-opacity', '0');
  });
});

// ------------------------------------------------------------
// Scroll-Driven Reveal Fallback (when view() timeline unsupported)
// ------------------------------------------------------------
let revealObserver = null;
function observeFallbackReveals() {
  if (
    CSS.supports('(animation-timeline: view()) and (animation-range: entry)') ||
    !window.matchMedia('(prefers-reduced-motion: no-preference)').matches ||
    revealObserver
  ) {
    return;
  }

  const targets = document.querySelectorAll('.depth-reveal');
  targets.forEach((el) => {
    el.style.transition = 'opacity 0.55s ease, transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)';
    el.style.opacity = '0';
    el.style.transform = 'translateY(22px)';
  });

  revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          revealObserver.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12 },
  );

  targets.forEach((el) => revealObserver.observe(el));
}

// ------------------------------------------------------------
// Unified Animation Loop
// ------------------------------------------------------------
let rafId = null;

function frame(now) {
  if (motionPaused) {
    rafId = null;
    return;
  }

  const ambientY = Math.sin(now * 0.00048) * 0.1;
  const ambientX = Math.cos(now * 0.00036) * 0.065;
  targetRotY = Math.max(-0.34, Math.min(0.34, pointerNormX * 0.22 + ambientY));
  targetRotX = Math.max(-0.28, Math.min(0.28, -pointerNormY * 0.16 + ambientX));

  currentRotX += (targetRotX - currentRotX) * 0.06;
  currentRotY += (targetRotY - currentRotY) * 0.06;

  updateAndRenderStarfield(now, pointerNormX, pointerNormY);
  renderConstellation();

  rafId = requestAnimationFrame(frame);
}

function startLoop() {
  if (rafId !== null || motionPaused) return;
  rafId = requestAnimationFrame(frame);
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();
renderConstellation();
syncMotionUI();
