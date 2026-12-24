/*
 * Mini Kauan em pixel art.
 *  - Parado: respira e pisca.
 *  - Clique: levanta as mãos e ergue um escudo de magia verde.
 *  - Segurar e arrastar: voa com propulsão de energia nos pés.
 * O desenho é o mesmo dos sprites de referência (sprite.py / lancando.py / voando.py).
 */

import { t } from './i18n.js';

const W = 84, H = 76;          // tamanho lógico (em "pixels de pixel art")
const CX = 42, TOP = 15;       // centro e topo do corpo

const P = {
  K: [18, 18, 20], G: [31, 61, 42], g: [52, 92, 64], d: [16, 34, 24],
  S: [226, 178, 142], s: [192, 140, 106], H: [40, 28, 22], B: [52, 38, 30],
  e: [45, 30, 22], W: [250, 250, 250], R: [206, 122, 112], p: [168, 96, 88],
  M: [205, 210, 215], m: [140, 146, 152], n: [75, 80, 88],
  C: [100, 106, 112], c: [150, 156, 162], L: [26, 26, 28],
  V: [52, 140, 72], v: [30, 88, 46], Z: [150, 255, 170],
};

const cloak = (inner, n) => 'K' + 'G'.repeat(n - 1) + 'g' + inner + 'g' + 'G'.repeat(n - 1) + 'K';

const HEAD = [
  'KKKKKKKK',
  'KKGGGGGGGGKK',
  'KGGggggggggGGK',
  'KGGgHHHHHHHHgGGK',
  'KGGgHHHHHHHHHHgGGK',
  'KGGgHSSSSSSSSHgGGK',
  'KGGgSHHHSSHHHSgGGK',
  'KGGgSWeSSSSeWSgGGK',
  'KGGgSSSSssSSSSgGGK',
  'KGGgSSBBBBBBSSgGGK',
  'KGGgSSSpRRpSSSgGGK',
  'KGGgsSSSSSSSSsgGGK',
  'KGGGgsSBBBBSsgGGGK',
  'KGGGGgsBBBBsgGGGGK',
  'KGGGGGGgnmmngGGGGGGK',
  'KKGGGGGGgCCCCgGGGGGGKK',
  'KGGGGMMMgCCCCCCgMMMGGGGK',
];
const EYE_ROW = 7;

const LEGS = [
  cloak('dddKMMmnKddKMMmnKddd', 5),
  cloak('dddKMMmnKddKMMmnKddd', 5),
  cloak('dddKnMMnKddKnMMnKddd', 6),
  cloak('dddKMMmnKddKMMmnKddd', 6),
  cloak('dddKMMmnKddKMMmnKddd', 6),
  cloak('ddKMMMmnKddKMMMmnKdd', 6),
  cloak('dKMMMMmnnKKMMMmmnnKd', 6),
  'K'.repeat(34),
];

// Braços abaixados (pose parada)
const IDLE_BODY = [
  ...HEAD,
  'KGGGMMnMMCCcCCcCCMMnMMGGGK',
  cloak('CcCKcCcCcCcCcCKCcC', 4),
  cloak('cCcKCcCcCcCcCcKcCc', 4),
  cloak('CcCKcCcCcCcCcCKCcC', 4),
  cloak('MMnKcCcCcCcCcCKnMM', 4),
  cloak('MmnKCcCcCcCcCcKnmM', 4),
  cloak('MmnKcCcCcCcCcCKnmM', 4),
  cloak('MmnKLLLLMMLLLLKnmM', 4),
  cloak('MmnKLLLMLLMLLLKnmM', 4),
  cloak('nMMKLLLLMMLLLLKMMn', 4),
  cloak('nmmKddddKdddddKmmn', 4),
  cloak('dKKdddddKddddddKKd', 4),
  cloak('GgddddddKdddddddgG', 5),
  cloak('GgddddddKdddddddgG', 5),
  cloak('GgddddddKdddddddgG', 6),
  ...LEGS,
];

// Braços erguidos (magia / voo): o corpo não tem braços, eles são desenhados à parte
const CAST_BODY = [
  ...HEAD,
  'KGGGMMnMMMcMcMcMMMMnMMGGGK',
  cloak('GgCcCcCcCcCcCcCcgG', 4),
  cloak('GgcCcCcCcCcCcCcCgG', 4),
  cloak('GgCcCcCcCcCcCcCcgG', 4),
  cloak('GgcCcCcCcCcCcCcCgG', 4),
  cloak('GgCcCcCcCcCcCcCcgG', 4),
  cloak('GGLLLLLLMMLLLLLLGG', 4),
  cloak('GGLLLLLMLLMLLLLLGG', 4),
  cloak('GGLLLLLLMMLLLLLLGG', 4),
  cloak('GgddddddKdddddddgG', 4),
  cloak('GgddddddKdddddddgG', 4),
  cloak('GgddddddKdddddddgG', 5),
  cloak('GgddddddKdddddddgG', 5),
  cloak('GgddddddKdddddddgG', 6),
  ...LEGS,
];
const BODY_H = CAST_BODY.length;

const HAND_L = [
  '.K.K.K...',
  'KVKVKVK..',
  'KVKVKVK..',
  'KVKVKVK.K',
  'KVVVVVKKV',
  'KVVVVVVVK',
  'KvVVVVVK.',
  '.KvvvvK..',
];
const HAND_R = HAND_L.map((r) => [...r].reverse().join(''));

/* ---------- Montagem das figuras ---------- */
const key = (x, y) => y * W + x;

function linePts(x0, y0, x1, y1) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push([Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n)]);
  return pts;
}

function placeBody(fig, rows) {
  rows.forEach((r, y) => {
    const x0 = CX - r.length / 2;
    [...r].forEach((ch, x) => fig.set(key(x0 + x, TOP + y), ch));
  });
}

function buildIdle() {
  const fig = new Map();
  placeBody(fig, IDLE_BODY);
  return { fig, hands: [], palms: null };
}

function buildCast() {
  const fig = new Map();
  const arm = [];
  const hands = [];

  const seg = (a, b, kind, side) => {
    for (const [x, y] of linePts(a[0], a[1], b[0], b[1])) {
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          const px = x + ox, py = y + oy;
          const ch = kind === 'malha' ? ((px + py) % 2 ? 'C' : 'c') : { '-1': 'n', 0: 'm', 1: 'M' }[ox * side];
          fig.set(key(px, py), ch);
          arm.push([px, py]);
        }
      }
    }
  };
  const drawArm = (side) => {
    const sh = [CX + side * 9, TOP + 17];
    const el = [CX + side * 16, TOP + 20];
    const wr = [CX + side * 21, TOP + 10];
    seg(sh, el, 'malha', side);
    seg(el, wr, 'manopla', side);
    fig.set(key(el[0], el[1]), 'K');
    for (const dx of [-1, 0, 1]) fig.set(key(wr[0] + dx, wr[1] + 1), 'W');
    return wr;
  };
  const stamp = (rows, x0, y0) =>
    rows.forEach((r, y) =>
      [...r].forEach((ch, x) => {
        if (ch === '.') return;
        fig.set(key(x0 + x, y0 + y), ch);
        hands.push([x0 + x, y0 + y]);
      })
    );

  const wl = drawArm(-1);
  const wr = drawArm(1);
  stamp(HAND_L, wl[0] - 4, wl[1] - 8);
  stamp(HAND_R, wr[0] - 4, wr[1] - 8);

  for (const [x, y] of arm) {
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = key(x + dx, y + dy);
      if (!fig.has(k)) fig.set(k, 'K');
    }
  }
  placeBody(fig, CAST_BODY);
  return { fig, hands, palms: { '-1': [wl[0], wl[1] - 4], 1: [wr[0], wr[1] - 4] } };
}

const IDLE = buildIdle();
const CAST = buildCast();

/* ---------- Framebuffer com pixels nítidos ---------- */
const img = new ImageData(W, H);
const data = img.data;

function px(x, y, c, a = 255) {
  x = Math.round(x); y = Math.round(y);
  if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return;
  const i = (y * W + x) * 4;
  const sa = a / 255, da = data[i + 3] / 255;
  const oa = sa + da * (1 - sa);
  for (let k = 0; k < 3; k++) data[i + k] = (c[k] * sa + data[i + k] * da * (1 - sa)) / oa;
  data[i + 3] = oa * 255;
}
const ring = (cx, cy, r, c, a) => {
  const steps = Math.max(12, Math.round(r * 7));
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    px(cx + Math.cos(t) * r, cy + Math.sin(t) * r, c, a);
  }
};
const disc = (cx, cy, r, c, a) => {
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) px(cx + x, cy + y, c, a);
};
const tri = (x0, x1, yTop, tipY, c, a) => {
  // triângulo apontando para baixo: base em yTop de x0 a x1, ponta em tipY
  for (let y = yTop; y <= tipY; y++) {
    const k = 1 - (y - yTop) / Math.max(1, tipY - yTop);
    const mid = (x0 + x1) / 2, half = ((x1 - x0) / 2) * k;
    for (let x = Math.round(mid - half); x <= Math.round(mid + half); x++) px(x, y, c, a);
  }
};

function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

const GREEN = [80, 220, 120], GREEN_D = [60, 170, 95], GREEN_DD = [50, 130, 80];
const GLOW = [110, 255, 150], CORE = [230, 255, 235], RUNE = [140, 255, 160], SPARK = [160, 255, 180];
const GLYPHS = [['Z.Z', '.Z.', 'Z.Z'], ['ZZ.', '.Z.', '.ZZ'], ['.Z.', 'ZZZ', '.Z.'], ['Z..', 'ZZZ', '..Z'], ['ZZZ', 'Z..', 'Z..'], ['.ZZ', 'Z.Z', 'ZZ.']];

function drawFig(model, dy, { blink = false, glow = false, f = 0 } = {}) {
  for (const [k, ch0] of model.fig) {
    const x = k % W, y = (k - x) / W;
    let ch = ch0;
    if (blink && y === TOP + EYE_ROW && (ch === 'W' || ch === 'e')) ch = 'H';
    if (glow && ch === 'V' && (x + y + f) % 3 === 0) ch = 'Z';
    const c = P[ch];
    if (c) px(x, y + dy, c);
  }
}

function magicCircle(cy, f, scale, alpha) {
  const pulse = f % 2;
  ring(CX, cy, (27 + pulse) * scale, GREEN, 255 * alpha);
  ring(CX, cy, 21 * scale, GREEN_D, 255 * alpha);
  ring(CX, cy, 14 * scale, GREEN_DD, 200 * alpha);
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * Math.PI * 2 + f * 0.12;
    const gx = Math.round(CX + Math.cos(a) * 24 * scale - 1);
    const gy = Math.round(cy + Math.sin(a) * 24 * scale - 1);
    GLYPHS[k % GLYPHS.length].forEach((r, yy) =>
      [...r].forEach((ch, xx) => ch === 'Z' && px(gx + xx, gy + yy, RUNE, 255 * alpha))
    );
  }
}

function sparkles(f, n, alpha = 1) {
  const r = rng(f * 31 + 5);
  for (let i = 0; i < n; i++) px(Math.floor(r() * W), Math.floor(r() * (H - 8)), SPARK, [90, 180, 255][Math.floor(r() * 3)] * alpha);
}

function palmOrbs(dy, charge) {
  for (const side of [-1, 1]) {
    const [x, y] = CAST.palms[side];
    const r = 2 + Math.round(3 * charge);
    disc(x, y + dy, r + 2, [70, 200, 110], 90);
    disc(x, y + dy, r, GLOW, 170);
    if (r > 2) disc(x, y + dy, r - 2, CORE, 255);
  }
}

function bolts(dy, f, cast) {
  const r = rng(f * 17 + 3);
  for (const side of [-1, 1]) {
    const [sx, sy] = CAST.palms[side];
    const L = Math.max(2, Math.round(cast * 14));
    for (const spread of [-0.7, 0.05, 0.6]) {
      let x = sx + side * 5, y = sy + dy;
      for (let i = 0; i < L; i++) {
        const nx = x + side * (r() < 0.66 ? 1 : 2);
        const ny = y + [-1, 0, 0, 1][Math.floor(r() * 4)] + spread;
        for (const [qx, qy] of linePts(x, Math.round(y), nx, Math.round(ny))) {
          px(qx, qy - 1, [80, 230, 120], 110);
          px(qx, qy + 1, [80, 230, 120], 110);
          px(qx, qy, [220, 255, 225], 255);
        }
        x = nx; y = ny;
      }
    }
  }
}

function jets(dy, f, power) {
  const r = rng(f * 13 + 7);
  const fy = TOP + BODY_H + dy;
  for (const bx of [CX - 5, CX + 4]) {
    const ln = Math.round((8 + Math.floor(r() * 5)) * power);
    if (ln < 2) continue;
    tri(bx - 4, bx + 4, fy, fy + ln + 3, [70, 200, 110], 120);
    tri(bx - 2, bx + 2, fy, fy + ln, [150, 255, 170], 240);
    for (let y = fy; y <= fy + ln - 2; y++) px(bx, y, [235, 255, 240]);
  }
}

function cloakHem(dy, f) {
  const fy = TOP + BODY_H - 1 + dy;
  const x0 = CX - 17;
  for (let i = 0; i < 34; i++) {
    if (i >= 10 && i < 24) continue;
    const h = 1 + Math.round(1.5 + 1.5 * Math.sin(i * 0.7 + f * 1.3));
    for (let y = fy; y < fy + h; y++) px(x0 + i, y, P.G);
    px(x0 + i, fy + h, P.K);
  }
}

function shadow(alpha, width) {
  const y = TOP + BODY_H + 2;
  for (let x = -width; x <= width; x++) {
    const a = alpha * (1 - Math.abs(x) / (width + 1));
    px(CX + x, y, [0, 0, 0], a * 255);
    if (Math.abs(x) < width - 3) px(CX + x, y + 1, [0, 0, 0], a * 160);
  }
}

/* ---------- Elemento na página ---------- */
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Tamanho pequeno (cabe na barra do topo). Escolhe uma escala que dê um número
// inteiro de pixels reais por pixel do desenho, para continuar nítido.
const scaleFor = () => {
  const dpr = window.devicePixelRatio || 1;
  return Math.max(1, Math.round(1.3 * dpr)) / dpr;
};
let S = scaleFor();

const wrap = document.createElement('div');
wrap.className = 'buddy';
wrap.innerHTML = `
  <canvas class="buddy-canvas" width="${W}" height="${H}"></canvas>
  <div class="buddy-hit" role="button" tabindex="0" aria-label="${t('buddy.label')}"></div>
  <div class="buddy-hint mono" aria-hidden="true">${t('buddy.hint')}</div>`;
document.body.appendChild(wrap);

const canvas = wrap.querySelector('canvas');
const ctx = canvas.getContext('2d');
const hit = wrap.querySelector('.buddy-hit');
const hint = wrap.querySelector('.buddy-hint');
window.addEventListener('lang:change', () => {
  hit.setAttribute('aria-label', t('buddy.label'));
  hint.textContent = t('buddy.hint');
});

const pos = { x: 0, y: 0 };
const BODY_BOX = { x: CX - 17, y: TOP - 1, w: 34, h: BODY_H + 2 };

function applySize() {
  S = scaleFor();
  wrap.style.width = `${W * S}px`;
  wrap.style.height = `${H * S}px`;
  Object.assign(hit.style, {
    left: `${BODY_BOX.x * S}px`, top: `${BODY_BOX.y * S}px`,
    width: `${BODY_BOX.w * S}px`, height: `${BODY_BOX.h * S}px`,
  });
  hint.style.top = `${(BODY_BOX.y + BODY_BOX.h + 6) * S}px`;
}

function clampPos() {
  const vw = document.documentElement.clientWidth;
  const minX = -BODY_BOX.x * S, maxX = vw - (BODY_BOX.x + BODY_BOX.w) * S;
  const minY = -BODY_BOX.y * S, maxY = window.innerHeight - (BODY_BOX.y + BODY_BOX.h) * S;
  pos.x = Math.min(Math.max(pos.x, minX), maxX);
  pos.y = Math.min(Math.max(pos.y, minY), maxY);
}
function placeAt() {
  wrap.style.transform = `translate(${pos.x}px, ${pos.y}px) rotate(${tilt.toFixed(1)}deg)`;
}

// Lugar dele: ao lado do logo "kauan.dev", centralizado na barra do topo
const logo = document.querySelector('.nav .logo');
const nav = document.querySelector('.nav');
const home = { x: 0, y: 0 };
function computeHome() {
  const lr = logo.getBoundingClientRect();
  const nr = nav.getBoundingClientRect();
  home.x = lr.right + 6 - BODY_BOX.x * S;
  home.y = nr.top + nr.height / 2 - (BODY_BOX.y + BODY_BOX.h / 2) * S;
}

applySize();
computeHome();
pos.x = home.x;
pos.y = home.y;
let tilt = 0, tiltTarget = 0;
placeAt();
try { localStorage.removeItem('buddy-pos'); } catch {} // posição salva da versão antiga

window.addEventListener('resize', () => {
  applySize();
  computeHome();
  if (state === 'idle' || state === 'defend') { pos.x = home.x; pos.y = home.y; }
  placeAt();
});
document.fonts?.ready.then(() => { computeHome(); if (state === 'idle') { pos.x = home.x; pos.y = home.y; } });

/* ---------- Estado e interação ---------- */
let state = 'idle';        // idle | defend | fly | return | land
let stateStart = performance.now();
const setState = (s) => { state = s; stateStart = performance.now(); wrap.dataset.state = s; };
setState('idle');

function defend() {
  setState('defend');
  hideHint();
  const r = hit.getBoundingClientRect();
  window.dispatchEvent(new CustomEvent('buddy:click', { detail: { x: r.left + r.width / 2, y: r.top + r.height / 2 } }));
}
// Usado pelo easter egg para fazer ele soltar a magia
window.addEventListener('buddy:cast', () => setState('defend'));

// O logo muda de tamanho no modo Destino: ele voa até o novo lugar ao lado do logo
function rehome() {
  computeHome();
  if (!drag && Math.hypot(home.x - pos.x, home.y - pos.y) > 1.5) setState('return');
}
window.addEventListener('doom:change', () => {
  requestAnimationFrame(rehome);
  document.fonts?.ready.then(() => setTimeout(rehome, 50));
  setTimeout(rehome, 2100); // de novo quando a tela para de tremer
});

let drag = null;
hit.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  try { hit.setPointerCapture(e.pointerId); } catch {}
  drag = { sx: e.clientX, sy: e.clientY, ox: pos.x, oy: pos.y, lastX: e.clientX, moving: false };
});
hit.addEventListener('pointermove', (e) => {
  if (!drag) return;
  const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
  if (!drag.moving && Math.hypot(dx, dy) > 6) {
    drag.moving = true;
    setState('fly');
    hideHint();
  }
  if (!drag.moving) return;
  pos.x = drag.ox + dx;
  pos.y = drag.oy + dy;
  clampPos();
  const vx = e.clientX - drag.lastX;
  drag.lastX = e.clientX;
  tiltTarget = Math.max(-22, Math.min(22, vx * 1.6));
});
const endDrag = () => {
  if (!drag) return;
  if (drag.moving) {
    setState('return'); // ao soltar, ele voa de volta para o lado do logo
  } else {
    defend();
  }
  drag = null;
};
hit.addEventListener('pointerup', endDrag);
hit.addEventListener('pointercancel', endDrag);
hit.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); defend(); }
});

/* ---------- Dica na primeira visita ---------- */
function hideHint() {
  hint.classList.remove('show');
  try { sessionStorage.setItem('buddy-hint', '1'); } catch {}
}
if (!sessionStorage.getItem('buddy-hint')) {
  setTimeout(() => hint.classList.add('show'), 3500);
  setTimeout(hideHint, 9000);
}

/* ---------- Loop de animação (~11 fps, ritmo de pixel art) ---------- */
const FRAME_MS = 90;
let lastFrame = 0, f = 0, nextBlink = performance.now() + 2500, blinkUntil = 0;

function render(now) {
  data.fill(0);
  const e = now - stateStart;

  if (state === 'idle') {
    const bob = reduceMotion ? 0 : Math.round(Math.sin(now / 600) * 0.6);
    if (now > nextBlink) { blinkUntil = now + 130; nextBlink = now + 2500 + Math.random() * 3000; }
    shadow(0.28, 15);
    drawFig(IDLE, bob, { blink: now < blinkUntil });
  } else if (state === 'defend') {
    const DUR = 1700;
    if (e > DUR) { setState('idle'); return render(now); }
    const grow = Math.min(1, e / 260);
    const fade = e > DUR - 300 ? (DUR - e) / 300 : 1;
    const charge = Math.min(1, e / 350);
    const cast = e > 350 && e < 1100 ? Math.min(1, (e - 350) / 500) : 0;
    shadow(0.28, 15);
    magicCircle(TOP + 14, f, 0.4 + 0.6 * grow, fade);
    sparkles(f, 40, fade);
    drawFig(CAST, 0, { glow: true, f });
    palmOrbs(0, charge * fade);
    if (cast) bolts(0, f, cast);
  } else if (state === 'fly' || state === 'return' || state === 'land') {
    const LAND = 450;
    if (state === 'land' && e > LAND) { setState('idle'); return render(now); }
    const power = state === 'land' ? 1 - e / LAND : 1;
    const bob = Math.round(Math.sin(f * 0.55) * 1.5);
    magicCircle(TOP + 14 + bob, f, 1, 0.35 * power);
    sparkles(f, 30, power);
    jets(bob, f, power);
    drawFig(CAST, bob, { glow: true, f });
    cloakHem(bob, f);
    palmOrbs(bob, 0.5 * power);
  }
  ctx.putImageData(img, 0, 0);
}

function loop(now) {
  if (state === 'return') {
    const dx = home.x - pos.x, dy = home.y - pos.y;
    const step = 0.12;
    pos.x += dx * step;
    pos.y += dy * step;
    tiltTarget = Math.max(-22, Math.min(22, dx * step * 1.6));
    if (Math.hypot(dx, dy) < 1.5) {
      pos.x = home.x; pos.y = home.y;
      tiltTarget = 0;
      setState('land');
    }
  }
  tilt += (tiltTarget - tilt) * 0.2;
  if (drag?.moving) tiltTarget *= 0.9; // volta ao centro quando o mouse para
  placeAt();
  if (now - lastFrame >= FRAME_MS) {
    lastFrame = now;
    f++;
    render(now);
  }
  requestAnimationFrame(loop);
}
render(performance.now());
requestAnimationFrame(loop);
