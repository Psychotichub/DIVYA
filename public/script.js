const points = [
  { x: 22, y: 10, z: 12 },
  { x: 22, y: 60, z: -10 },
  { x: 22, y: 110, z: 14 },
  { x: 56, y: 104, z: -8 },
  { x: 81, y: 80, z: 16 },
  { x: 81, y: 40, z: -14 },
  { x: 56, y: 16, z: 6 },
];

const texts = [
  ['Your presence', 'Somehow, even an ordinary day feels different when you are part of it.'],
  ['Your little details', 'The small things that make you you are often the things I find most lovely.'],
  ['Your place in my heart', 'You have a place in my thoughts that no one else could simply take.'],
  ['Something about you', 'It is not only how beautiful you are. It is the way your presence can turn an ordinary moment into one I want to keep.'],
  ["Things I don't always say", 'Even when I cannot find the perfect words, please never mistake my silence for a lack of feeling.'],
  ['The quiet things', 'Remembering, checking in, wanting to hear about your day, and hoping life is gentle with you.'],
  ['A thought to keep', 'I want to love the quiet afternoons, the silly conversations, the imperfect days, and all the little chapters in between.'],
];

const qs = [
  'Distance only decides where our hands are. It has no say over where our hearts are.',
  'Every message from you crosses a whole map to reach me, and still lands softly.',
  'I have never held your hand, and still I know how it would feel to come home to you.',
  'We are proof that two people can be close without sharing a room.',
  'The miles are only a number. The way you matter to me is not.',
  'Somewhere there is a day I will finally see you in person, and I am already looking forward to it.',
  'We are building something real out of words, patience and time. That is what makes it strong.',
  'Missing you is just love with nowhere to go yet.',
  'Same moon, different window.',
];

// Motion preference & visible Pause/Play control (WCAG 2.2.2)
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const motionToggle = document.getElementById('motion-toggle');
let motionPaused = reducedMotionQuery.matches;

function syncMotionUI() {
  document.body.classList.toggle('motion-paused', motionPaused);
  motionToggle.textContent = motionPaused ? 'Play motion' : 'Pause motion';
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
// 3D Starfield Canvas + Shooting Stars + Stardust Bursts
// ------------------------------------------------------------
const canvas = document.getElementById('starfield');
const ctx = canvas.getContext('2d');
let viewW = window.innerWidth;
let viewH = window.innerHeight;
let dpr = Math.min(window.devicePixelRatio || 1, 2);

const STAR_COUNT = 160;
const STAR_COLORS = ['#ffffff', '#fff3cf', '#ff9fb2', '#d6ccff'];
const HEART_COUNT = 26;
const HEART_COLORS = ['#ff9fb2', '#ffd0da', '#fff3cf', '#e4d4ff'];
const bgStars = Array.from({ length: STAR_COUNT }, () => makeStar(true));
const hearts = Array.from({ length: HEART_COUNT }, () => makeHeart(true));
const bursts = [];
const meteors = [];

function makeStar(randomZ = false) {
  return {
    x: (Math.random() - 0.5) * 1600,
    y: (Math.random() - 0.5) * 1100,
    z: randomZ ? Math.random() * 900 + 80 : 980,
    size: Math.random() * 1.6 + 0.5,
    color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
    twinkleOffset: Math.random() * Math.PI * 2,
    twinkleSpeed: Math.random() * 0.0014 + 0.0006,
  };
}

function makeHeart(randomZ = false) {
  return {
    x: (Math.random() - 0.5) * 1500,
    y: (Math.random() - 0.5) * 1100,
    z: randomZ ? 120 + Math.random() * 780 : 980,
    size: 12 + Math.random() * 16,
    spin: Math.random() * Math.PI * 2,
    spinSpeed: (0.006 + Math.random() * 0.014) * (Math.random() < 0.5 ? 1 : -1),
    tilt: (Math.random() - 0.5) * 0.8,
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
  const size = Math.min(46, Math.max(6, h.size * scale));
  const turn = Math.cos(h.spin);
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(h.tilt);
  if (Math.abs(turn) < 0.12) {
    ctx.globalAlpha = alpha * 0.45;
    ctx.strokeStyle = h.color;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.55);
    ctx.lineTo(0, size * 0.38);
    ctx.stroke();
    ctx.restore();
    return;
  }
  ctx.scale(turn, 1);
  ctx.fillStyle = h.color;
  ctx.globalAlpha = alpha * 0.22;
  ctx.beginPath();
  traceHeart(size * 1.85);
  ctx.fill();
  ctx.globalAlpha = alpha * (0.55 + 0.45 * Math.abs(turn));
  ctx.beginPath();
  traceHeart(size);
  ctx.fill();
  ctx.globalAlpha = alpha * 0.4;
  ctx.fillStyle = '#fff6f8';
  ctx.beginPath();
  ctx.ellipse(-size * 0.2, -size * 0.3, size * 0.11, size * 0.06, -0.6, 0, Math.PI * 2);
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
      h.z -= 0.22;
      h.y -= 0.36;
      h.spin += h.spinSpeed;
      if (h.z < 80 || h.y < -780) {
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
    paintHeart(h, sx, sy, scale, 0.22 + depthFade * 0.48);
  }
  ctx.globalAlpha = 1;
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

function spawnBurst(screenX, screenY, count = 26, palette = ['#fff3cf', '#ff9fb2', '#e9d5ff']) {
  if (motionPaused) return;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 3.4 + 0.8;
    const depth = Math.random() * 0.8 + 0.4;
    bursts.push({
      x: screenX,
      y: screenY,
      vx: Math.cos(angle) * speed * depth,
      vy: Math.sin(angle) * speed * depth - 0.4,
      size: Math.random() * 2.6 + 1.1,
      alpha: 1,
      decay: Math.random() * 0.018 + 0.011,
      color: palette[Math.floor(Math.random() * palette.length)],
    });
  }
}

function maybeSpawnMeteor() {
  if (meteors.length > 1 || Math.random() > 0.006) return;
  meteors.push({
    x: Math.random() * viewW * 0.8,
    y: Math.random() * viewH * 0.32,
    vx: 6 + Math.random() * 4,
    vy: 2.2 + Math.random() * 1.8,
    len: 90 + Math.random() * 70,
    alpha: 0.9,
  });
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
    ctx.globalAlpha = Math.min(0.85, (1 - s.z / 1000) * 0.9);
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
  const driftX = px * 55;
  const driftY = py * 40;

  for (let i = 0; i < bgStars.length; i++) {
    const s = bgStars[i];
    s.z -= 0.42;
    if (s.z <= 40) {
      bgStars[i] = makeStar(false);
      continue;
    }

    const scale = fov / s.z;
    const sx = cx + (s.x - driftX) * scale;
    const sy = cy + (s.y - driftY) * scale;
    if (sx < -10 || sx > viewW + 10 || sy < -10 || sy > viewH + 10) continue;

    const twinkle = 0.65 + 0.35 * Math.sin(now * s.twinkleSpeed + s.twinkleOffset);
    const depthFade = Math.min(1, (1 - s.z / 1000) * 1.25);
    const r = Math.max(0.45, s.size * scale);

    ctx.globalAlpha = depthFade * twinkle * 0.9;
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();

    // Soft halo for closest stars
    if (r > 1.8) {
      ctx.globalAlpha = depthFade * twinkle * 0.22;
      ctx.beginPath();
      ctx.arc(sx, sy, r * 3.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  renderHearts(driftX, driftY, true);

  maybeSpawnMeteor();
  for (let i = meteors.length - 1; i >= 0; i--) {
    const m = meteors[i];
    m.x += m.vx;
    m.y += m.vy;
    m.alpha -= 0.015;
    if (m.alpha <= 0) {
      meteors.splice(i, 1);
      continue;
    }
    const tailX = m.x - m.vx * (m.len / 10);
    const tailY = m.y - m.vy * (m.len / 10);
    const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
    grad.addColorStop(0, `rgba(255, 243, 207, ${m.alpha})`);
    grad.addColorStop(0.4, `rgba(255, 159, 178, ${m.alpha * 0.45})`);
    grad.addColorStop(1, 'rgba(255, 159, 178, 0)');
    ctx.globalAlpha = 1;
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.6;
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
    ctx.arc(p.x, p.y, p.size * p.alpha + 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1;
}

// ------------------------------------------------------------
// 3D Interactive Constellation Projection
// ------------------------------------------------------------
const sky = document.getElementById('sky');
const armillary = sky.querySelector('.armillary');
const svg = sky.querySelector('svg');
const words = document.getElementById('words');
const end = document.getElementById('end');
const countEl = document.getElementById('count');
const allBtn = document.getElementById('all');
const lit = new Set();

let skyW = sky.clientWidth || 400;
let skyH = sky.clientHeight || 480;
const skyObserver = new ResizeObserver((entries) => {
  for (const entry of entries) {
    skyW = entry.contentRect.width || 400;
    skyH = entry.contentRect.height || 480;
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
  b.append(glyph);
  b.setAttribute('aria-label', 'Star ' + (i + 1));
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
    l.setAttribute('stroke-opacity', String(Math.max(0.45, Math.min(1, 0.78 + avgZ / 60))));
  }

  for (let i = 0; i < stars.length; i++) {
    const pt = projected[i];
    const s = stars[i];
    const px = (pt.x / 100) * skyW;
    const py = (pt.y / 120) * skyH;
    const depthScale = Math.max(0.76, Math.min(1.24, pt.scale));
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
  spawnBurst(cx, cy, 48, ['#fff3cf', '#ff9fb2', '#c4b5fd', '#ffffff']);
  setTimeout(() => spawnBurst(cx - 70, cy - 40, 26), 180);
  setTimeout(() => spawnBurst(cx + 70, cy + 30, 26), 340);
}

function light(i) {
  const alreadyLit = lit.has(i);
  const wasComplete = lit.size === points.length;

  lit.add(i);
  stars[i].classList.add('on');
  lines.forEach((l, j) => l.classList.toggle('on', lit.has(j) && lit.has((j + 1) % points.length)));

  const heading = document.createElement('h2');
  heading.textContent = texts[i][0];
  words.replaceChildren(heading, document.createTextNode(texts[i][1]));

  countEl.textContent =
    lit.size === points.length
      ? 'Your constellation is complete. Scroll down.'
      : `${lit.size} of ${points.length} stars lit`;

  if (!alreadyLit) {
    const r = stars[i].getBoundingClientRect();
    spawnBurst(r.left + r.width / 2, r.top + r.height / 2, 22);
  }

  if (lit.size === points.length && !wasComplete) {
    end.hidden = false;
    allBtn.hidden = true;
    celebrateCompletion();
  }
}

allBtn.addEventListener('click', () => points.forEach((_, i) => light(i)));

document.getElementById('open').addEventListener('click', function () {
  const secret = document.getElementById('secret');
  secret.hidden = false;
  this.hidden = true;
  const r = secret.getBoundingClientRect();
  spawnBurst(r.left + r.width / 2, r.top + r.height / 2, 36);
});

let qi = 0;
const qe = document.getElementById('quote');
document.getElementById('nextq').addEventListener('click', () => {
  qe.style.opacity = 0;
  setTimeout(() => {
    qi = (qi + 1) % qs.length;
    qe.textContent = qs[qi];
    qe.style.opacity = 1;
  }, 300);
});

document.querySelectorAll('.env').forEach((envBtn) => {
  envBtn.addEventListener('click', () => envBtn.classList.toggle('open'));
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
    card.style.setProperty('--rx', `${(-ny * 6).toFixed(2)}deg`);
    card.style.setProperty('--ry', `${(nx * 7).toFixed(2)}deg`);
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
// Unified Animation Loop
// ------------------------------------------------------------
let rafId = null;

function frame(now) {
  if (motionPaused) {
    rafId = null;
    return;
  }

  const ambientY = Math.sin(now * 0.0005) * 0.11;
  const ambientX = Math.cos(now * 0.00038) * 0.07;
  targetRotY = Math.max(-0.38, Math.min(0.38, pointerNormX * 0.24 + ambientY));
  targetRotX = Math.max(-0.3, Math.min(0.3, -pointerNormY * 0.18 + ambientX));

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
