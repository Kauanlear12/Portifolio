/*
 * Easter egg: clique 7 vezes seguidas no mini Kauan.
 * A tela explode em pixels e o site entra no "modo Destino"
 * (verde esmeralda, aço e fonte de monarca). 7 cliques de novo, ou o botão
 * de tema, voltam ao normal.
 */

import { lang } from './i18n.js';

const root = document.documentElement;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const CLICKS_NEEDED = 7;
const CLICK_GAP_MS = 1500; // tempo máximo entre um clique e outro

/* ---------------- Textos do modo Destino ---------------- */
const DOOM_TEXT_PT = [
  ['.nav .logo', 'dr.<span>kauan</span>'],
  ['.nav nav a[href="#sobre"]', 'Soberano'],
  ['.nav nav a[href="#stack"]', 'Arsenal'],
  ['.nav nav a[href="#projetos"]', 'Conquistas'],
  ['.nav nav a[href="#contato"]', 'Súplica'],
  ['.hero .eyebrow', 'Curvem-se diante de'],
  ['.hero .lead', 'Soberano do <strong>C# .NET</strong> e do <strong>SQL Server</strong>. Nenhum bug escapa ao meu domínio, e nenhuma query ousa ser lenta.'],
  ['.cta .btn.primary', 'Ver conquistas'],
  ['.cta .btn.ghost', 'Enviar súplica'],
  ['#sobre h2', '<span class="mono num">01.</span> O Soberano'],
  ['#stack h2', '<span class="mono num">02.</span> Arsenal'],
  ['#projetos h2', '<span class="mono num">03.</span> Conquistas'],
  ['#contato h2', '<span class="mono num">04.</span> Envie sua súplica'],
  ['.contact .lead', 'Deseja uma audiência com o soberano? Sua mensagem será analisada… com benevolência.'],
  ['.footer [data-i18n="footer.made"]', 'reinando com three.js'],
];
const DOOM_TEXT_EN = [
  ['.nav .logo', 'dr.<span>kauan</span>'],
  ['.nav nav a[href="#sobre"]', 'Sovereign'],
  ['.nav nav a[href="#stack"]', 'Arsenal'],
  ['.nav nav a[href="#projetos"]', 'Conquests'],
  ['.nav nav a[href="#contato"]', 'Plea'],
  ['.hero .eyebrow', 'Kneel before'],
  ['.hero .lead', 'Sovereign of <strong>C# .NET</strong> and <strong>SQL Server</strong>. No bug escapes my domain, and no query dares to be slow.'],
  ['.cta .btn.primary', 'View conquests'],
  ['.cta .btn.ghost', 'Send a plea'],
  ['#sobre h2', '<span class="mono num">01.</span> The Sovereign'],
  ['#stack h2', '<span class="mono num">02.</span> Arsenal'],
  ['#projetos h2', '<span class="mono num">03.</span> Conquests'],
  ['#contato h2', '<span class="mono num">04.</span> Send your plea'],
  ['.contact .lead', 'Seeking an audience with the sovereign? Your message will be reviewed… with benevolence.'],
  ['.footer [data-i18n="footer.made"]', 'reigning with three.js'],
];
const MSG = {
  pt: {
    title: 'Dr. Kauan · Soberano do .NET',
    on: ['Modo Destino', 'Kauan Leardini Garcia agora reina sobre este site.'],
    off: ['Paz restaurada', 'O soberano concedeu sua clemência.'],
  },
  en: {
    title: 'Dr. Kauan · Sovereign of .NET',
    on: ['Doom Mode', 'Kauan Leardini Garcia now rules over this site.'],
    off: ['Peace restored', 'The sovereign has granted mercy.'],
  },
};
const msg = () => MSG[lang] || MSG.pt;
const originals = new Map();
let originalTitle = document.title;

function swapTexts(toDoom) {
  if (toDoom) originals.clear(); // sempre guarda os textos atuais (no idioma atual)
  for (const [sel, html] of (lang === 'en' ? DOOM_TEXT_EN : DOOM_TEXT_PT)) {
    const el = document.querySelector(sel);
    if (!el) continue;
    if (toDoom) {
      if (!originals.has(sel)) originals.set(sel, el.innerHTML);
      el.innerHTML = html;
    } else if (originals.has(sel)) {
      el.innerHTML = originals.get(sel);
    }
  }
  if (toDoom) { originalTitle = document.title; document.title = msg().title; }
  else document.title = originalTitle;
}

let themeBefore = null;
function setDoom(on) {
  // O modo Destino é construído sobre o tema escuro; ao sair, volta ao tema anterior
  if (on) {
    themeBefore = root.dataset.theme;
    root.dataset.theme = 'dark';
    root.dataset.doom = '1';
  } else {
    delete root.dataset.doom;
    if (themeBefore) root.dataset.theme = themeBefore;
  }
  swapTexts(on);
  window.dispatchEvent(new CustomEvent('doom:change', { detail: { on } }));
}

/* ---------------- Faixa com o título ---------------- */
function toast(title, sub) {
  const el = document.createElement('div');
  el.className = 'doom-toast';
  el.setAttribute('role', 'status');
  el.innerHTML = `<strong>${title}</strong><span>${sub}</span>`;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => el.classList.remove('show'), 3200);
  setTimeout(() => el.remove(), 4000);
}

function flash(color, ms = 600) {
  const el = document.createElement('div');
  el.className = 'doom-flash';
  el.style.background = color;
  el.style.animationDuration = `${ms}ms`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), ms + 50);
}

/* ---------------- Explosão em pixel art ---------------- */
const PIX = 4; // cada "pixel" da explosão tem 4px de tela
const COLORS = ['#ffffff', '#e6fff0', '#9dffb5', '#3ddc6b', '#1f7a3d', '#c3cbd0'];

function explode(cx, cy, onBoom, onEnd) {
  const cvs = document.createElement('canvas');
  cvs.className = 'doom-canvas';
  const w = Math.ceil(window.innerWidth / PIX), h = Math.ceil(window.innerHeight / PIX);
  cvs.width = w; cvs.height = h;
  document.body.appendChild(cvs);
  const ctx = cvs.getContext('2d');

  const ox = cx / PIX, oy = cy / PIX;
  const CHARGE = 750;                 // energia se acumulando
  const TOTAL = CHARGE + 1900;
  const maxR = Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy));

  // partículas que são sugadas para o boneco durante a carga
  const inward = Array.from({ length: 90 }, () => {
    const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 90;
    return { a, d, s: 0.6 + Math.random() * 0.8, c: COLORS[2 + Math.floor(Math.random() * 3)] };
  });
  // estilhaços da explosão
  const debris = Array.from({ length: 320 }, () => {
    const a = Math.random() * Math.PI * 2, v = 0.15 + Math.random() * 0.55;
    return {
      x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.08,
      size: 1 + Math.floor(Math.random() * 3), c: COLORS[Math.floor(Math.random() * COLORS.length)],
      life: 900 + Math.random() * 900,
    };
  });

  const ring = (r, thick, color, alpha) => {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    const steps = Math.max(24, Math.round(r * 6));
    for (let t = 0; t < thick; t++) {
      for (let i = 0; i < steps; i++) {
        const ang = (i / steps) * Math.PI * 2;
        ctx.fillRect(Math.round(ox + Math.cos(ang) * (r - t)), Math.round(oy + Math.sin(ang) * (r - t)), 1, 1);
      }
    }
  };
  const disc = (r, color, alpha) => {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    for (let y = -r; y <= r; y++) {
      const half = Math.round(Math.sqrt(r * r - y * y));
      ctx.fillRect(Math.round(ox - half), Math.round(oy + y), half * 2 + 1, 1);
    }
  };

  let boomed = false;
  const start = performance.now();
  let last = start;

  function frame(now) {
    const t = now - start, dt = Math.min(40, now - last);
    last = now;
    ctx.clearRect(0, 0, w, h);

    if (t < CHARGE) {
      const k = t / CHARGE;
      // escurece a tela e puxa energia
      ctx.globalAlpha = 0.45 * k;
      ctx.fillStyle = '#020403';
      ctx.fillRect(0, 0, w, h);
      for (const p of inward) {
        const d = p.d * (1 - Math.min(1, k * p.s * 1.3));
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = p.c;
        ctx.fillRect(Math.round(ox + Math.cos(p.a + k * 2) * d), Math.round(oy + Math.sin(p.a + k * 2) * d), 1, 1);
      }
      disc(Math.round(2 + k * 7), '#3ddc6b', 0.5);
      disc(Math.round(1 + k * 4), '#e6fff0', 1);
      root.style.setProperty('--shake', `${(k * 4).toFixed(1)}px`);
    } else {
      if (!boomed) { boomed = true; onBoom(); }
      const e = t - CHARGE;
      root.style.setProperty('--shake', `${Math.max(0, 10 - e / 60).toFixed(1)}px`);

      // ondas de choque
      [0, 140, 300].forEach((delay, i) => {
        const te = e - delay;
        if (te < 0) return;
        const r = (te / 900) * maxR * (1 - i * 0.15);
        const a = Math.max(0, 1 - te / 1100);
        ring(r, 3, i === 0 ? '#ffffff' : '#3ddc6b', a);
        ring(r - 3, 2, '#1f7a3d', a * 0.7);
      });
      // bola de fogo verde no centro
      if (e < 500) {
        const k = e / 500;
        disc(Math.round(10 + k * 26), '#3ddc6b', 0.6 * (1 - k));
        disc(Math.round(6 + k * 14), '#e6fff0', 1 - k);
      }
      // estilhaços com gravidade
      for (const p of debris) {
        if (e > p.life) continue;
        p.vy += 0.0009 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        ctx.globalAlpha = Math.max(0, 1 - e / p.life);
        ctx.fillStyle = p.c;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
    }

    if (t < TOTAL) requestAnimationFrame(frame);
    else {
      cvs.remove();
      root.style.removeProperty('--shake');
      root.classList.remove('doom-shaking');
      onEnd();
    }
  }
  root.classList.add('doom-shaking');
  requestAnimationFrame(frame);
}

/* ---------------- Gatilho: 7 cliques ---------------- */
let count = 0, lastClick = 0, busy = false;

function trigger(x, y) {
  busy = true;
  const entering = !root.dataset.doom;
  window.dispatchEvent(new CustomEvent('buddy:cast'));

  if (reduceMotion) {
    flash(entering ? '#3ddc6b' : '#ffffff', 500);
    setDoom(entering);
    toast(...(entering ? msg().on : msg().off));
    busy = false;
    return;
  }

  explode(x, y, () => {
    flash(entering ? '#e6fff0' : '#ffffff', 700);
    setTimeout(() => setDoom(entering), 120);
    setTimeout(() => toast(...(entering ? msg().on : msg().off)), 350);
  }, () => { busy = false; });
}

window.addEventListener('buddy:click', (e) => {
  if (busy) return;
  const now = performance.now();
  if (now - lastClick > CLICK_GAP_MS) count = 0;
  lastClick = now;
  count++;

  // a partir do 3º clique a tela começa a tremer um pouco: uma pista
  if (count >= 3 && count < CLICKS_NEEDED && !reduceMotion) {
    root.style.setProperty('--shake', `${(count - 2) * 0.8}px`);
    root.classList.add('doom-shaking');
    clearTimeout(window.__doomTremor);
    window.__doomTremor = setTimeout(() => {
      root.classList.remove('doom-shaking');
      root.style.removeProperty('--shake');
    }, 350);
  }

  if (count >= CLICKS_NEEDED) {
    count = 0;
    clearTimeout(window.__doomTremor);
    trigger(e.detail.x, e.detail.y);
  }
});

// Sair pelo botão de tema
window.addEventListener('doom:exit', () => {
  if (busy) return;
  flash('#3ddc6b', 500);
  setDoom(false);
});

// Trocou o idioma com o modo Destino ativo: reaplica os textos de vilão no novo idioma
window.addEventListener('lang:change', () => {
  if (!root.dataset.doom) return;
  // elementos sem tradução (logo, "Stack") não foram refeitos pelo i18n: volta o original antes
  for (const [sel, html] of originals) {
    const el = document.querySelector(sel);
    if (el && !el.hasAttribute('data-i18n')) el.innerHTML = html;
  }
  swapTexts(true);
});
