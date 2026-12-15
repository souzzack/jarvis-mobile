// Elias — protagonista da série nova. Corpo 3D com sombreado de desenho (toon + contorno),
// rosto desenhado em 2D e trocado por expressão. Referência: ficha do usuário (Elias, working title).
import * as THREE from 'three';

// ---------- materiais de desenho
const grad = (() => { const d = new Uint8Array([70, 70, 70, 255, 160, 160, 160, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 3, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: grad, ...extra });
const INK = 0x2a1f2c;
function contorno(mesh, esp = 0.012) {
  const m = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
  const s = Math.min(mesh.scale.x, mesh.scale.y, mesh.scale.z) || 1;
  m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normal * ${(esp / s).toFixed(5)};`); };
  const o = new THREE.Mesh(mesh.geometry, m); o.raycast = () => {}; o.userData.contorno = true; mesh.add(o); return mesh;
}
const malha = (geo, mat, esp = 0.012) => contorno(new THREE.Mesh(geo, mat), esp);

// ---------- texturas pintadas (tecido com remendos)
function tela(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function manchas(g, w, h, base, n = 900, a = 0.06) {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '20,10,40'},${a * r()})`; g.beginPath(); g.ellipse(r() * w, r() * h, 6 + r() * 30, 4 + r() * 16, r() * 3, 0, 7); g.fill(); }
}
function remendo(g, x, y, w, h, cor, rot = 0, desenho) {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.fillStyle = cor; g.fillRect(-w / 2, -h / 2, w, h);
  if (desenho) desenho(g, w, h);
  g.strokeStyle = '#2a1f2c'; g.lineWidth = 3; g.strokeRect(-w / 2, -h / 2, w, h);
  g.strokeStyle = '#e9dcc4'; g.lineWidth = 3; // pontos de costura em X
  const pts = []; for (let i = -w / 2 + 8; i < w / 2; i += 16) pts.push([i, -h / 2], [i, h / 2]); for (let j = -h / 2 + 8; j < h / 2; j += 16) pts.push([-w / 2, j], [w / 2, j]);
  for (const [px, py] of pts) { g.beginPath(); g.moveTo(px - 4, py - 4); g.lineTo(px + 4, py + 4); g.moveTo(px + 4, py - 4); g.lineTo(px - 4, py + 4); g.stroke(); }
  g.restore();
}
const dobras = (g, w, h, n, cor = 'rgba(30,20,50,0.35)') => { g.strokeStyle = cor; g.lineWidth = 3; let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20 - r() * 40, y + 30, x + 10 - r() * 20, y + 50 + r() * 40); g.stroke(); } };
const nuvem = (g, x, y, s) => { g.fillStyle = '#e8e2d6'; g.strokeStyle = '#2a1f2c'; g.lineWidth = 3; g.beginPath(); for (const [dx, dy, r] of [[-30, 6, 20], [-8, -10, 26], [20, -2, 22], [38, 10, 15], [0, 12, 22]]) g.moveTo(x + (dx + r) * s, y + dy * s), g.arc(x + dx * s, y + dy * s, r * s, 0, 7); g.fill(); g.stroke(); g.fill(); };

const texMoletom = () => tela(1024, 512, (g, w, h) => {
  manchas(g, w, h, '#5d6a93');
  // u: 0 costas, .25 lado direito dele, .5 frente, .75 lado esquerdo
  remendo(g, w * 0.36, h * 0.25, 120, 110, '#8a6aa8', 0.1);
  remendo(g, w * 0.62, h * 0.7, 90, 80, '#6f8f8a', -0.15);
  remendo(g, w * 0.08, h * 0.4, 100, 90, '#7d7a9a', 0.2);
  g.strokeStyle = 'rgba(42,31,44,0.55)'; g.lineWidth = 3; // bolso canguru
  g.beginPath(); g.moveTo(w * 0.4, h * 0.95); g.lineTo(w * 0.43, h * 0.62); g.lineTo(w * 0.57, h * 0.62); g.lineTo(w * 0.6, h * 0.95); g.stroke();
  dobras(g, w, h, 26);
});
const texManga = (lado) => tela(512, 512, (g, w, h) => {
  manchas(g, w, h, '#5b6890', 500);
  if (lado < 0) nuvem(g, w * 0.3, h * 0.62, 1.5); // nuvem na manga direita, por fora
  else remendo(g, w * 0.7, h * 0.55, 110, 95, '#7e9a8f', 0.12);
  dobras(g, w, h, 18);
});
const texCalca = (lado, parte) => tela(512, 512, (g, w, h) => {
  manchas(g, w, h, '#4b4359', 500);
  if (lado < 0 && parte === 'coxa') remendo(g, w * 0.5, h * 0.4, 120, 130, '#3f3a52', -0.08, (gg) => { gg.fillStyle = '#e3b24a'; gg.beginPath(); gg.arc(0, 0, 36, 0, 7); gg.fill(); gg.fillStyle = '#3f3a52'; gg.beginPath(); gg.arc(14, -10, 32, 0, 7); gg.fill(); });
  else if (lado > 0 && parte === 'canela') remendo(g, w * 0.62, h * 0.5, 110, 120, '#6b6280', 0.05, (gg, ww, hh) => { for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) { gg.fillStyle = '#4b4359'; gg.fillRect(-ww / 2 + i * ww / 6, -hh / 2 + j * hh / 6, ww / 6, hh / 6); } });
  dobras(g, w, h, 22);
});

// ---------- rosto desenhado
const PELE = '#f2e5d9';
const EXPR = {
  neutro: { lid: 0.42, slant: 0.25, look: [0.1, -0.35], brow: [0.25, 0.0], mouth: 'baixa', blush: 0, tears: 0, bags: 1 },
  sobrecarregado: { lid: 0.45, slant: 0.45, look: [-0.55, -0.5], brow: [0.75, -0.25], mouth: 'tremida', blush: 0.15, tears: 0, bags: 1.25, rabisco: true },
  falando: { lid: 0.0, slant: 0.0, look: [0.0, 0.85], brow: [0.7, 0.45], mouth: 'o', blush: 0.2, tears: 0, bags: 0.85 },
  machucado: { closed: 'aperto', brow: [1.0, -0.3], mouth: 'choro', blush: 0.8, tears: 1, bags: 1 },
  esperancoso: { lid: 0.52, slant: 0.1, look: [0.3, 0.25], brow: [0.45, 0.15], mouth: 'sorriso', blush: 0.5, tears: 0, bags: 0.8 },
  piscando: { closed: 'leve', brow: [0.25, 0], mouth: 'baixa', blush: 0, tears: 0, bags: 1 },
};
// canvas 1024²: x = ângulo em volta da cabeça (126° de abertura), y = da testa ao queixo
function desenhaRosto(g, P) {
  const W = 1024; g.clearRect(0, 0, W, W);
  const EY = 468, EX = 178, RX = 100, RY = 118;
  const tinta = '#2a1f2c';
  for (const s of [-1, 1]) {
    const cx = 512 + s * EX, cy = EY;
    // olheira
    g.save(); g.filter = 'blur(10px)'; g.fillStyle = `rgba(92,62,110,${0.42 * (P.bags ?? 1)})`;
    g.beginPath(); g.ellipse(cx + s * 6, cy + RY * 0.78, RX * 1.02, RY * 0.42, 0, 0, Math.PI); g.fill(); g.restore();
    g.strokeStyle = `rgba(70,45,85,${0.55 * (P.bags ?? 1)})`; g.lineWidth = 4;
    g.beginPath(); g.ellipse(cx + s * 4, cy + RY * 0.92, RX * 0.8, RY * 0.22, 0, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    if (P.closed) {
      g.strokeStyle = tinta; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath();
      if (P.closed === 'aperto') { g.moveTo(cx - RX, cy + 10 - s * 16); g.quadraticCurveTo(cx, cy - 26, cx + RX, cy + 10 + s * 16); }
      else { g.moveTo(cx - RX, cy + 18); g.quadraticCurveTo(cx, cy + 46, cx + RX, cy + 18); }
      g.stroke();
      g.lineWidth = 6; g.beginPath(); g.moveTo(cx + s * RX * 0.95, cy + 14); g.lineTo(cx + s * (RX + 22), cy + 2); g.stroke();
    } else {
      g.save(); g.beginPath(); g.ellipse(cx, cy, RX, RY, 0, 0, 7); g.clip();
      g.fillStyle = '#fbf8f1'; g.fillRect(cx - RX, cy - RY, 2 * RX, 2 * RY);
      const px = cx + P.look[0] * RX * 0.45, py = cy - P.look[1] * RY * 0.5;
      g.fillStyle = '#16101a'; g.beginPath(); g.ellipse(px, py, 32, 38, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(px - 10, py - 13, 8, 0, 7); g.fill();
      // pálpebra superior: pele cobrindo o topo, mais baixa no canto de fora quando triste
      const yl = x => cy - RY + 2 * RY * P.lid + P.slant * RY * 0.5 * ((x - cx) / RX) * s;
      g.fillStyle = PELE; g.beginPath(); g.moveTo(cx - RX - 2, cy - RY - 2);
      for (let x = cx - RX - 2; x <= cx + RX + 2; x += 8) g.lineTo(x, yl(x)); g.lineTo(cx + RX + 2, cy - RY - 2); g.fill();
      g.strokeStyle = tinta; g.lineWidth = 11; g.beginPath();
      for (let x = cx - RX; x <= cx + RX; x += 8) x === cx - RX ? g.moveTo(x, yl(x)) : g.lineTo(x, yl(x)); g.stroke();
      g.restore();
      g.strokeStyle = tinta; g.lineWidth = 6; g.beginPath(); g.ellipse(cx, cy, RX, RY, 0, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke();
      g.lineWidth = 10; g.beginPath(); g.ellipse(cx, cy, RX, RY, 0, 1.12 * Math.PI, 1.88 * Math.PI); if (P.lid < 0.15) g.stroke();
      g.lineWidth = 6; g.beginPath(); g.moveTo(cx + s * RX * 0.92, cy - RY * 0.45 + 2 * RY * P.lid * 0.5); g.lineTo(cx + s * (RX + 24), cy - RY * 0.62 + 2 * RY * P.lid * 0.5); g.stroke();
    }
    // sobrancelha fina: [interno, externo], 1 = alta
    const bi = EY - RY - 34 - P.brow[0] * 46, bo = EY - RY - 30 - P.brow[1] * 46;
    g.strokeStyle = tinta; g.lineWidth = 10; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx - s * RX * 0.75, bi); g.quadraticCurveTo(cx, Math.min(bi, bo) - 14, cx + s * RX * 0.85, bo); g.stroke();
  }
  // nariz: um traço
  g.strokeStyle = 'rgba(120,80,80,0.7)'; g.lineWidth = 5; g.beginPath(); g.moveTo(520, 600); g.quadraticCurveTo(534, 640, 512, 650); g.stroke();
  // bochechas
  if (P.blush) { g.save(); g.filter = 'blur(14px)'; g.fillStyle = `rgba(232,120,135,${0.45 * P.blush})`; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(512 + s * 230, 640, 70, 34, 0, 0, 7); g.fill(); } g.restore(); }
  // boca
  g.strokeStyle = tinta; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round';
  const MY = 760;
  if (P.mouth === 'baixa') { g.beginPath(); g.moveTo(482, MY + 6); g.quadraticCurveTo(512, MY - 8, 542, MY + 6); g.stroke(); }
  if (P.mouth === 'tremida') { g.beginPath(); g.moveTo(466, MY + 8); for (let i = 1; i <= 8; i++) g.lineTo(466 + i * 11.5, MY + (i % 2 ? -4 : 6) - Math.sin(i / 8 * Math.PI) * 8); g.stroke(); }
  if (P.mouth === 'o') { g.fillStyle = '#5a2430'; g.beginPath(); g.ellipse(512, MY, 20, 26, 0, 0, 7); g.fill(); g.stroke(); }
  if (P.mouth === 'sorriso') { g.beginPath(); g.moveTo(470, MY - 10); g.quadraticCurveTo(512, MY + 26, 556, MY - 12); g.stroke(); }
  if (P.mouth === 'choro') {
    g.fillStyle = '#5a2430'; g.beginPath(); g.moveTo(452, MY + 22);
    for (let i = 0; i <= 6; i++) g.lineTo(452 + i * 20, MY - 14 + (i % 2 ? -8 : 4)); g.quadraticCurveTo(512, MY + 52, 452, MY + 22); g.fill(); g.stroke();
    g.fillStyle = '#f4f0e6'; g.fillRect(478, MY - 18, 68, 9);
  }
  // lágrimas escorrendo
  if (P.tears) {
    g.save(); g.globalAlpha = 0.9 * P.tears;
    for (const s of [-1, 1]) {
      const x0 = 512 + s * (EX - 40);
      const gr = g.createLinearGradient(0, EY, 0, 900); gr.addColorStop(0, '#d8f0ff'); gr.addColorStop(1, '#7fb6e8');
      g.fillStyle = gr; g.strokeStyle = '#4a78a8'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(x0 - 14, EY + 30); g.quadraticCurveTo(x0 - 26 - s * 6, 700, x0 - 10, 880); g.lineTo(x0 + 16, 880); g.quadraticCurveTo(x0 + 22, 700, x0 + 18, EY + 30); g.closePath(); g.fill(); g.stroke();
    }
    g.restore();
  }
}

const queixo = geo => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / (geo.parameters.radius || 1); if (y < 0) { const k = 1 - 0.24 * Math.pow(-y, 1.4); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * (1 - 0.1 * -y)); } } geo.computeVertexNormals(); return geo; };
// ---------- o personagem
export function createElias() {
  const skinM = toon(0xf2e5d9), hairM = toon(0x3b2a24), creme = toon(0xe9dfcc), solaM = toon(0xe8dcc4), tenisM = toon(0x3c3550);
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const hipY = 1.26;

  // pernas: calça larga que cai sobre tênis grandes
  const legs = [];
  for (const s of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(s * 0.19, hipY, 0); body.add(hip);
    const calca = toon(0xffffff, { map: texCalca(s, 'coxa') }), calca2 = toon(0xffffff, { map: texCalca(s, 'canela') });
    const coxa = malha(new THREE.CylinderGeometry(0.18, 0.2, 0.66, 20, 1, false, Math.PI), calca); coxa.position.y = -0.3; hip.add(coxa);
    const knee = new THREE.Group(); knee.position.y = -0.62; hip.add(knee);
    const canela = malha(new THREE.CylinderGeometry(0.2, 0.26, 0.44, 20, 1, false, Math.PI), calca2); canela.position.y = -0.22; knee.add(canela);
    const barra = malha(new THREE.TorusGeometry(0.24, 0.05, 8, 20), calca); barra.rotation.x = Math.PI / 2; barra.scale.set(1, 1.1, 0.8); barra.position.y = -0.42; knee.add(barra);
    const shoe = new THREE.Group(); shoe.position.set(0, -0.53, 0.1); shoe.scale.setScalar(1.3); knee.add(shoe);
    const cab = malha(new THREE.SphereGeometry(1, 24, 16), tenisM); cab.scale.set(0.17, 0.11, 0.29); cab.position.y = 0.04; shoe.add(cab);
    const bico = malha(new THREE.SphereGeometry(1, 20, 14), creme); bico.scale.set(0.16, 0.08, 0.13); bico.position.set(0, 0.0, 0.18); shoe.add(bico);
    const sola = malha(new THREE.CylinderGeometry(1, 1, 1, 24), solaM); sola.scale.set(0.18, 0.06, 0.32); sola.position.y = -0.05; shoe.add(sola);
    for (let i = 0; i < 3; i++) { const cad = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.012, 0.018), creme); cad.position.set(0, 0.13 - i * 0.012, 0.02 + i * 0.05); cad.rotation.x = -0.5; shoe.add(cad); }
    const laco = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.15, 0.0), new THREE.Vector3(s * 0.12, 0.08, 0.05), new THREE.Vector3(s * 0.16, -0.06, 0.12)]), 12, 0.01, 5), creme); shoe.add(laco);
    legs.push({ hip, knee });
  }

  // moletom largo (torneado), camiseta aparecendo na barra
  const pts = [[0.36, 0], [0.4, 0.04], [0.39, 0.1], [0.37, 0.4], [0.37, 0.7], [0.39, 0.86], [0.36, 0.95], [0.24, 1.0], [0.12, 1.03]].map(([r, y]) => new THREE.Vector2(r, y));
  const mol = toon(0xffffff, { map: texMoletom() });
  const tronco = malha(new THREE.LatheGeometry(pts, 32, Math.PI), mol); tronco.scale.z = 0.66; tronco.position.y = hipY - 0.12; body.add(tronco);
  const barraM = malha(new THREE.CylinderGeometry(0.4, 0.38, 0.09, 32), toon(0x55628a)); barraM.scale.z = 0.66; barraM.position.y = hipY - 0.1; body.add(barraM);
  const camiseta = malha(new THREE.CylinderGeometry(0.35, 0.36, 0.08, 32), creme); camiseta.scale.z = 0.62; camiseta.position.y = hipY - 0.17; body.add(camiseta);
  const topo = hipY - 0.12 + 1.03;
  // capuz caído atrás do pescoço
  const capuz = malha(new THREE.TorusGeometry(0.2, 0.085, 10, 24), toon(0x56638b)); capuz.rotation.x = Math.PI / 2 - 0.45; capuz.position.set(0, topo - 0.03, -0.06); body.add(capuz);
  const capuzC = malha(new THREE.SphereGeometry(1, 20, 14), toon(0x56638b)); capuzC.scale.set(0.24, 0.17, 0.12); capuzC.position.set(0, topo - 0.12, -0.27); body.add(capuzC);
  // cordões
  for (const s of [-1, 1]) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.4, 6), creme); c.position.set(s * 0.08, topo - 0.27, 0.27); c.rotation.x = 0.08; body.add(c);
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.05, 8), toon(0xcfc3ae)); p.position.set(s * 0.08, topo - 0.48, 0.285); body.add(p);
  }
  // estrela no peito (esperança / presença de Deus)
  const est = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = Math.PI / 2 + i * Math.PI / 4, r = i % 2 ? 0.022 : 0.085; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? est.lineTo(x, y) : est.moveTo(x, y); }
  const estrela = new THREE.Mesh(new THREE.ExtrudeGeometry(est, { depth: 0.01, bevelEnabled: false }), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffcf55).multiplyScalar(1.3), toneMapped: false }));
  estrela.position.set(0.15, topo - 0.28, 0.255); estrela.rotation.y = 0.25; body.add(estrela);
  const pesc = malha(new THREE.CylinderGeometry(0.06, 0.07, 0.34, 12), skinM); pesc.position.y = topo + 0.12; body.add(pesc);

  // braços: mangas largas, mãos saindo do punho
  const arms = {};
  for (const s of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(s * 0.35, topo - 0.1, 0); body.add(sh);
    const manga = toon(0xffffff, { map: texManga(s) });
    const ombro = malha(new THREE.SphereGeometry(0.135, 16, 12), manga); sh.add(ombro);
    const sup = malha(new THREE.CylinderGeometry(0.125, 0.14, 0.46, 16, 1, false, Math.PI), manga); sup.position.y = -0.23; sh.add(sup);
    const elbow = new THREE.Group(); elbow.position.y = -0.46; sh.add(elbow);
    const cot = malha(new THREE.SphereGeometry(0.14, 16, 12), manga); elbow.add(cot);
    const ant = malha(new THREE.CylinderGeometry(0.14, 0.16, 0.42, 16, 1, false, Math.PI), manga); ant.position.y = -0.21; elbow.add(ant);
    const punho = malha(new THREE.CylinderGeometry(0.13, 0.13, 0.07, 16), toon(0x55628a)); punho.position.y = -0.44; elbow.add(punho);
    const hand = new THREE.Group(); hand.position.y = -0.5; elbow.add(hand);
    const palma = malha(new THREE.SphereGeometry(1, 14, 10), skinM); palma.scale.set(0.075, 0.09, 0.05); hand.add(palma);
    const ded = malha(new THREE.SphereGeometry(1, 12, 8), skinM); ded.scale.set(0.068, 0.05, 0.045); ded.position.y = -0.07; hand.add(ded);
    const pol = malha(new THREE.SphereGeometry(1, 10, 8), skinM); pol.scale.set(0.025, 0.045, 0.025); pol.position.set(-s * 0.06, -0.02, 0.02); pol.rotation.z = s * 0.5; hand.add(pol);
    sh.rotation.z = s * 0.1;
    arms[s < 0 ? 'R' : 'L'] = { sh, elbow, hand };
  }

  // cabeça
  const head = new THREE.Group(); head.position.y = topo + 0.52; body.add(head);
  const S = new THREE.Vector3(0.34, 0.38, 0.32);
  const cranio = malha(queixo(new THREE.SphereGeometry(1, 40, 30)), skinM, 0.012); cranio.scale.copy(S); head.add(cranio);
  for (const s of [-1, 1]) { const o = malha(new THREE.SphereGeometry(1, 12, 10), skinM); o.scale.set(0.04, 0.07, 0.05); o.position.set(s * 0.33, -0.02, -0.02); head.add(o); }
  const faceCanvas = document.createElement('canvas'); faceCanvas.width = faceCanvas.height = 1024;
  const faceTex = new THREE.CanvasTexture(faceCanvas); faceTex.colorSpace = THREE.SRGBColorSpace; faceTex.anisotropy = 8;
  const rosto = new THREE.Mesh(queixo(new THREE.SphereGeometry(1.006, 48, 40, Math.PI / 2 - 1.1, 2.2, 0.75, 1.6)), toon(0xffffff, { map: faceTex, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }));
  rosto.scale.copy(S); head.add(rosto);

  // cabelo bagunçado: casco + mechas pontudas + franja + antena
  const capH = malha(new THREE.SphereGeometry(1.05, 32, 20, 0, Math.PI * 2, 0, 1.68), hairM); capH.scale.copy(S); capH.rotation.x = -0.55; head.add(capH);
  const coroa = malha(new THREE.SphereGeometry(1.06, 28, 12, 0, Math.PI * 2, 0, 1.0), hairM); coroa.scale.copy(S); head.add(coroa);
  let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const cone = new THREE.ConeGeometry(1, 1, 7);
  const mecha = (th, ph, len, rad, down = 0.6, twist = 0) => {
    const u = new THREE.Vector3(Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph));
    const p = u.clone().multiply(S).multiplyScalar(1.0);
    const n = new THREE.Vector3(u.x / S.x, u.y / S.y, u.z / S.z).normalize();
    const d = n.clone().add(new THREE.Vector3(0, -down, 0)).normalize();
    const m = malha(cone, hairM, 0.01); m.scale.set(rad, len, rad * 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); m.rotateY(twist);
    m.position.copy(p).addScaledVector(d, len * 0.42); head.add(m);
  };
  for (let i = 0; i < 70; i++) { const ph = Math.PI * (0.3 + rnd() * 1.4), th = 0.6 + rnd() * 1.25; mecha(th, ph, 0.1 + rnd() * 0.13, 0.065 + rnd() * 0.035, 1.0 + rnd() * 1.2, rnd() * 3); }
  for (let i = 0; i < 22; i++) { const ph = (rnd() - 0.5) * 2 * Math.PI, th = 0.2 + rnd() * 0.55; mecha(th, ph, 0.07 + rnd() * 0.08, 0.07, 0.1 + rnd() * 0.5, rnd() * 3); }
  for (let i = 0; i < 13; i++) { const ph = -0.95 + i * 0.16 + (rnd() - 0.5) * 0.08, th = 0.82 + rnd() * 0.12; mecha(th, ph, 0.13 + rnd() * 0.12 + (Math.abs(ph) > 0.6 ? 0.1 : 0), 0.06 + rnd() * 0.02, 1.6, rnd()); }
  const antena = malha(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.33, 0.02], [0.02, 0.48, 0.05], [0.09, 0.58, 0.02], [0.15, 0.55, -0.01], [0.12, 0.5, 0], [0.08, 0.53, 0.0]].map(a => new THREE.Vector3(...a))), 30, 0.016, 6), hairM, 0.006); head.add(antena);

  // auréola-balão: a conversa com Deus
  const halo = new THREE.Group(); halo.position.set(0, 0.66, -0.03); halo.rotation.set(Math.PI / 2 - 0.32, 0, 0.06); head.add(halo);
  const luz = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffc94d).multiplyScalar(1.25), toneMapped: false });
  halo.add(new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.02, 10, 64), luz));
  const rabo = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.13, 3), luz); rabo.position.set(0.17, -0.27, 0.0); rabo.rotation.set(0, 0, -0.5); rabo.scale.set(1, 1, 0.35); halo.add(rabo);

  // rabisco de "tudo demais" (só no sobrecarregado)
  const rab = new THREE.Sprite(new THREE.SpriteMaterial({ map: tela(256, 256, (g) => { g.strokeStyle = '#2a1f2c'; g.lineWidth = 4; g.beginPath(); let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; g.moveTo(128, 128); for (let i = 0; i < 70; i++) g.quadraticCurveTo(60 + r() * 136, 60 + r() * 136, 70 + r() * 116, 70 + r() * 116); g.stroke(); }), transparent: true }));
  rab.scale.set(0.38, 0.38, 1); rab.position.set(0.42, 0.42, 0); rab.visible = false; head.add(rab);

  root.traverse(o => { if (o.isMesh && !o.userData.contorno) { o.castShadow = true; o.receiveShadow = true; } });
  const api = { root, body, head, arms, legs, hipY, halo, estrela, rosto, faceTex, faceCanvas, rabisco: rab, cache: new Map() };
  setExpr(api, 'neutro');
  return api;
}

export function setExpr(el, nome, extra = {}) {
  const P = { ...EXPR.neutro, ...(EXPR[nome] || {}), ...extra };
  if (nome !== 'machucado' && nome !== 'piscando' && !extra.closed) delete P.closed;
  const g = el.faceCanvas.getContext('2d'); desenhaRosto(g, P); el.faceTex.needsUpdate = true;
  el.rabisco.visible = !!P.rabisco;
}
export const EXPRESSOES = Object.keys(EXPR);

// poses de braço (ombro/cotovelo) — conferir colisão ao usar em cena
const mix = (a, b, t) => a + (b - a) * t;
export function pose(el, nome, a = 1) {
  const { L, R } = el.arms;
  const set = (arm, sx, sy, sz, ex, ey, ez) => { arm.sh.rotation.set(sx, sy, sz); arm.elbow.rotation.set(ex, ey, ez); };
  if (nome === 'parado') { set(R, -0.12, 0, -0.1, -0.25, 0, 0.35); set(L, -0.12, 0, 0.1, -0.25, 0, -0.35); }
  if (nome === 'orando') { set(R, mix(-0.12, -0.42, a), 0.95 * a, mix(-0.1, 0.12, a), -2.15 * a, 0, 0); set(L, mix(-0.12, -0.42, a), -0.95 * a, mix(0.1, -0.12, a), -2.15 * a, 0, 0); }
  if (nome === 'peito') { set(R, -0.12, 0, -0.1, -0.25, 0, 0.35); set(L, mix(-0.12, -0.32, a), -1.05 * a, mix(0.1, -0.12, a), -2.3 * a, 0, 0); }
  if (nome === 'abraco') { set(R, -0.2, 1.15, 0.12, -1.85, 0, 0); set(L, -0.2, -1.15, -0.12, -1.85, 0, 0); }
}
}
