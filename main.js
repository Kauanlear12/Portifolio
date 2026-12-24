import * as THREE from 'three';

/* ================= Tema ================= */
const root = document.documentElement;
const toggle = document.getElementById('theme-toggle');

const PALETTES = {
  dark: {
    bg: new THREE.Color('#07080d'),
    points: new THREE.Color('#22d3ee'),
    pointsOpacity: 0.5,
    shape: new THREE.Color('#a78bfa'),
    shapeOpacity: 0.55,
    blending: THREE.AdditiveBlending,
  },
  light: {
    bg: new THREE.Color('#fafaf9'),
    points: new THREE.Color('#9a9aa2'),
    pointsOpacity: 0.7,
    shape: new THREE.Color('#111114'),
    shapeOpacity: 0.35,
    blending: THREE.NormalBlending,
  },
  // Easter egg: modo Destino (verde esmeralda + aço)
  doom: {
    bg: new THREE.Color('#040805'),
    points: new THREE.Color('#3ddc6b'),
    pointsOpacity: 0.6,
    shape: new THREE.Color('#c3cbd0'),
    shapeOpacity: 0.65,
    blending: THREE.AdditiveBlending,
  },
};

toggle.addEventListener('click', () => {
  // No modo Destino, o botão de tema serve para sair dele
  if (root.dataset.doom) { window.dispatchEvent(new CustomEvent('doom:exit')); return; }
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  localStorage.setItem('theme', next);
  applyTheme(next);
});

/* ================= Cena ================= */
const canvas = document.getElementById('bg');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 0, 9);

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// --- Malha de partículas em onda ---
const COLS = 120;
const ROWS = 60;
const SPACING = 0.35;
const gridPositions = new Float32Array(COLS * ROWS * 3);
for (let i = 0; i < COLS; i++) {
  for (let j = 0; j < ROWS; j++) {
    const k = (i * ROWS + j) * 3;
    gridPositions[k] = (i - COLS / 2) * SPACING;
    gridPositions[k + 1] = 0;
    gridPositions[k + 2] = (j - ROWS / 2) * SPACING;
  }
}
const gridGeo = new THREE.BufferGeometry();
gridGeo.setAttribute('position', new THREE.BufferAttribute(gridPositions, 3));

const pointsMat = new THREE.PointsMaterial({
  size: 0.045,
  transparent: true,
  depthWrite: false,
  sizeAttenuation: true,
});
const grid = new THREE.Points(gridGeo, pointsMat);
grid.position.set(0, -3.2, -4);
grid.rotation.x = 0.15;
scene.add(grid);

// --- Forma central: icosaedro em wireframe + núcleo de pontos ---
const shapeGroup = new THREE.Group();
scene.add(shapeGroup);

const icoGeo = new THREE.IcosahedronGeometry(2, 1);
const wireMat = new THREE.LineBasicMaterial({ transparent: true, depthWrite: false });
const wire = new THREE.LineSegments(new THREE.WireframeGeometry(icoGeo), wireMat);
shapeGroup.add(wire);

const innerGeo = new THREE.IcosahedronGeometry(1.2, 3);
const innerMat = new THREE.PointsMaterial({ size: 0.035, transparent: true, depthWrite: false });
const inner = new THREE.Points(innerGeo, innerMat);
shapeGroup.add(inner);

// --- Estrelas soltas ---
const STARS = 400;
const starPos = new Float32Array(STARS * 3);
for (let i = 0; i < STARS; i++) {
  starPos[i * 3] = (Math.random() - 0.5) * 40;
  starPos[i * 3 + 1] = (Math.random() - 0.5) * 30;
  starPos[i * 3 + 2] = -Math.random() * 20 - 2;
}
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
const starMat = new THREE.PointsMaterial({ size: 0.03, transparent: true, depthWrite: false });
const stars = new THREE.Points(starGeo, starMat);
scene.add(stars);

/* ============ Transição de tema suave ============ */
const current = {
  bg: new THREE.Color(),
  points: new THREE.Color(),
  shape: new THREE.Color(),
  pointsOpacity: 0,
  shapeOpacity: 0,
};
let target = PALETTES[root.dataset.theme] || PALETTES.dark;

window.addEventListener('doom:change', () => applyTheme(root.dataset.theme));

function applyTheme(name, instant = false) {
  target = root.dataset.doom ? PALETTES.doom : PALETTES[name];
  for (const m of [pointsMat, wireMat, innerMat, starMat]) {
    m.blending = target.blending;
    m.needsUpdate = true;
  }
  if (instant) {
    current.bg.copy(target.bg);
    current.points.copy(target.points);
    current.shape.copy(target.shape);
    current.pointsOpacity = target.pointsOpacity;
    current.shapeOpacity = target.shapeOpacity;
  }
}
applyTheme(root.dataset.theme, true);

function updateColors(t) {
  current.bg.lerp(target.bg, t);
  current.points.lerp(target.points, t);
  current.shape.lerp(target.shape, t);
  current.pointsOpacity += (target.pointsOpacity - current.pointsOpacity) * t;
  current.shapeOpacity += (target.shapeOpacity - current.shapeOpacity) * t;

  renderer.setClearColor(current.bg);
  pointsMat.color.copy(current.points);
  pointsMat.opacity = current.pointsOpacity;
  starMat.color.copy(current.points);
  starMat.opacity = current.pointsOpacity * 0.6;
  // No celular a forma fica atrás do texto: apaga conforme rola
  const fade = shapeGroup.userData.mobile
    ? Math.max(0.12, 1 - window.scrollY / (window.innerHeight * 0.6))
    : 1;
  wireMat.color.copy(current.shape);
  wireMat.opacity = current.shapeOpacity * fade;
  innerMat.color.copy(current.points);
  innerMat.opacity = current.pointsOpacity * 0.8 * fade;
}

/* ================= Interação ================= */
const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
window.addEventListener('pointermove', (e) => {
  mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.ty = -(e.clientY / window.innerHeight) * 2 + 1;
});

let scrollProgress = 0;
function onScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  scrollProgress = max > 0 ? window.scrollY / max : 0;
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

function layout() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  // No celular a forma fica centralizada e menor; no desktop, à direita.
  const mobile = w < 760;
  shapeGroup.userData.baseX = mobile ? 0 : 3.6;
  shapeGroup.userData.baseY = mobile ? 2.2 : 0.3;
  shapeGroup.userData.mobile = mobile;
  shapeGroup.scale.setScalar(mobile ? 0.6 : 1);
}
window.addEventListener('resize', layout);
layout();

/* ================= Loop ================= */
const clock = new THREE.Clock();

function animate() {
  const t = reduceMotion ? 0 : clock.getElapsedTime();

  // Onda nas partículas
  const pos = gridGeo.attributes.position.array;
  for (let i = 0; i < COLS; i++) {
    for (let j = 0; j < ROWS; j++) {
      const k = (i * ROWS + j) * 3;
      const x = pos[k];
      const z = pos[k + 2];
      pos[k + 1] =
        Math.sin(x * 0.35 + t * 0.9) * 0.45 +
        Math.cos(z * 0.45 + t * 0.7) * 0.35 +
        Math.sin((x + z) * 0.15 + t * 0.5) * 0.3;
    }
  }
  gridGeo.attributes.position.needsUpdate = true;

  // Suaviza o mouse
  mouse.x += (mouse.tx - mouse.x) * 0.05;
  mouse.y += (mouse.ty - mouse.y) * 0.05;

  // Forma central gira, segue o mouse e reage ao scroll
  wire.rotation.x = t * 0.15 + mouse.y * 0.4;
  wire.rotation.y = t * 0.2 + mouse.x * 0.6 + scrollProgress * Math.PI * 2;
  inner.rotation.x = -t * 0.25;
  inner.rotation.y = -t * 0.3 - scrollProgress * Math.PI;
  const pulse = 1 + Math.sin(t * 1.5) * 0.04;
  inner.scale.setScalar(pulse);

  shapeGroup.position.x = shapeGroup.userData.baseX + mouse.x * 0.3;
  shapeGroup.position.y = shapeGroup.userData.baseY + mouse.y * 0.3 + scrollProgress * 2.5;

  stars.rotation.y = t * 0.01;

  // Câmera se move levemente com o scroll
  camera.position.y = -scrollProgress * 2;
  camera.position.x = mouse.x * 0.4;
  camera.lookAt(0, camera.position.y * 0.5, 0);

  updateColors(0.06);
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();

/* ================= Revelar seções ================= */
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add('visible')),
  { threshold: 0.15 }
);
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

document.getElementById('year').textContent = new Date().getFullYear();

/* ================= Abas da janela de código ================= */
document.querySelectorAll('.code-tabs button').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.code-tabs button').forEach((b) => {
      b.classList.toggle('active', b === btn);
      b.setAttribute('aria-selected', b === btn);
    });
    document.querySelectorAll('.code[data-panel]').forEach((p) => (p.hidden = p.dataset.panel !== btn.dataset.tab));
  });
});

/* ================= Nome sendo digitado ================= */
(function typeName() {
  const lines = [...document.querySelectorAll('.typewriter .tw-line')];
  if (!lines.length || reduceMotion) return; // sem animação: nome aparece completo

  const caret = document.createElement('span');
  caret.className = 'caret typing';
  caret.setAttribute('aria-hidden', 'true');
  lines.forEach((l) => (l.textContent = ''));

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  (async () => {
    await sleep(500); // pequena pausa depois do "Olá, eu sou"
    for (const line of lines) {
      line.after(caret);
      for (const ch of line.dataset.text) {
        line.textContent += ch;
        // ritmo levemente irregular, como alguém digitando de verdade
        await sleep(ch === ' ' ? 140 : 70 + Math.random() * 70);
      }
      await sleep(250);
    }
    caret.classList.remove('typing'); // cursor continua piscando no final
  })();
})();
