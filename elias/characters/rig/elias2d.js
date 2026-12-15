// Elias 2D — desenhado em SVG, peça por peça, pronto para rig.
// Coordenadas da pose neutra de frente num quadro 1080×1920 (centro x = 540, chão y ≈ 1835).
// Cada parte é um <g id> com pivô próprio; o rig gira/move os grupos (ver PIVOS).

export const COR = {
  tinta: '#17131c',
  pele: '#eadbc8', peleSombra: '#c7b0a6', bochecha: '#d99a9e',
  cabelo: '#2b2329', cabeloSombra: '#181317', cabeloLuz: '#54454f',
  moletom: '#475475', moletomSombra: '#343e5a', moletomLuz: '#5a6890',
  roxo: '#746783', lavanda: '#a69bad', bege: '#e9dfcf', begeSombra: '#c4b8a6',
  calca: '#272534', calcaSombra: '#18171f', calcaLuz: '#34324a',
  tenis: '#2b2a38', tenisSombra: '#1b1a24',
  ouro: '#ffd575', noite: '#202337',
};

// ---------- utilidades de caminho
const espelha = d => { let i = 0; return d.replace(/-?\d+(\.\d+)?/g, n => (i++ % 2 === 0 ? String(1080 - +n) : n)); };
let semente = 11; const rnd = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
// mecha de cabelo: raiz → ponta, com largura e curva
function mecha(rx, ry, tx, ty, w, curva = 0) {
  const dx = tx - rx, dy = ty - ry, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  const aX = rx + nx * w / 2, aY = ry + ny * w / 2, bX = rx - nx * w / 2, bY = ry - ny * w / 2;
  const c1X = rx + dx * 0.55 + nx * (w * 0.42 + curva), c1Y = ry + dy * 0.55 + ny * (w * 0.42 + curva);
  const c2X = rx + dx * 0.6 - nx * (w * 0.18 - curva), c2Y = ry + dy * 0.6 - ny * (w * 0.18 - curva);
  const f = v => v.toFixed(1);
  return `M ${f(aX)} ${f(aY)} Q ${f(c1X)} ${f(c1Y)} ${f(tx)} ${f(ty)} Q ${f(c2X)} ${f(c2Y)} ${f(bX)} ${f(bY)} Q ${f(rx - dx * 0.15)} ${f(ry - dy * 0.15)} ${f(aX)} ${f(aY)} Z`;
}

// ---------- peças: contorno + cor + sombra de cel (deslocada) + linhas internas
let uid = 0;
function peca(d, cor, sombra, { dx = 16, dy = 12, linhas = '', traco = 4.2, extra = '', luz = null } = {}) {
  const id = 'c' + (uid++);
  return `<g>
  <clipPath id="${id}"><path d="${d}"/></clipPath>
  <g clip-path="url(#${id})">
    <path d="${d}" fill="${sombra}"/>
    <path d="${d}" fill="${cor}" transform="translate(${-dx} ${-dy})"/>
    ${luz ? `<path d="${d}" fill="${luz}" transform="translate(${-dx * 2.4} ${-dy * 2.4})" opacity=".0"/>` : ''}
    ${extra}
    ${linhas ? `<g fill="none" stroke="${COR.tinta}" stroke-width="2.6" stroke-linecap="round" opacity=".75">${linhas}</g>` : ''}
  </g>
  <path d="${d}" fill="none" stroke="${COR.tinta}" stroke-width="${traco}" stroke-linejoin="round"/>
  <path d="${d}" fill="none" stroke="${COR.tinta}" stroke-width="${traco * 0.6}" stroke-linejoin="round" transform="translate(1.6 2)" opacity=".85"/>
</g>`;
}
// remendo costurado
function remendo(x, y, w, h, rot, cor) {
  const j = () => (rnd() - 0.5) * 9; const d = `M ${x - w / 2 + j()} ${y - h / 2 + j()} L ${x + w / 2 + j()} ${y - h / 2 + j()} L ${x + w / 2 + j()} ${y + h / 2 + j()} L ${x - w / 2 + j()} ${y + h / 2 + j()} Z`;
  let pontos = '';
  for (let i = 0; i < 4; i++) { const t = (i + 0.5) / 4; const px = x - w / 2 + w * t; pontos += `M ${px - 4} ${y - h / 2 - 4} L ${px + 4} ${y - h / 2 + 5} M ${px - 3} ${y + h / 2 - 5} L ${px + 4} ${y + h / 2 + 4} `; }
  for (let i = 0; i < 3; i++) { const t = (i + 0.5) / 3; const py = y - h / 2 + h * t; pontos += `M ${x - w / 2 - 5} ${py - 3} L ${x - w / 2 + 4} ${py + 4} M ${x + w / 2 - 4} ${py - 4} L ${x + w / 2 + 5} ${py + 3} `; }
  return `<g transform="rotate(${rot} ${x} ${y})"><path d="${d}" fill="${cor}" stroke="${COR.tinta}" stroke-width="3" stroke-linejoin="round"/>
  <path d="${d}" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="10" transform="translate(4 4)" clip-path="none" opacity="0"/>
  <path d="${pontos}" stroke="${COR.bege}" stroke-width="2.6" stroke-linecap="round" fill="none"/></g>`;
}
function estrela(x, y, r) {
  let d = ''; for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i * Math.PI / 4, rr = i % 2 ? r * 0.22 : r * (i % 4 === 0 ? 1.15 : 0.8); d += (i ? 'L' : 'M') + ` ${(x + Math.cos(a) * rr).toFixed(1)} ${(y + Math.sin(a) * rr).toFixed(1)} `; }
  return `<g filter="url(#brilho)"><path d="${d}Z" fill="${COR.ouro}" stroke="#c98d2e" stroke-width="2"/></g>`;
}

// ---------- expressões (rosto)
export const EXPRESSOES = {
  neutro:   { lid: 0.40, slant: 0.18, olhar: [0, 0.1], sobr: [0.15, 0], boca: 'reta', blush: 0.1, bags: 1 },
  cansaco:  { lid: 0.55, slant: 0.3, olhar: [0, 0.3], sobr: [0.2, -0.1], boca: 'baixa', blush: 0, bags: 1.3 },
  tristeza: { lid: 0.45, slant: 0.55, olhar: [-0.1, 0.45], sobr: [0.8, -0.2], boca: 'triste', blush: 0.2, bags: 1.2 },
  ansiedade:{ lid: 0.05, slant: 0.2, olhar: [0.25, 0], sobr: [0.9, 0.2], boca: 'tremida', blush: 0.25, bags: 1.1, pupila: 0.75, suor: true },
  inseguranca: { lid: 0.35, slant: 0.4, olhar: [-0.6, 0.35], sobr: [0.6, 0], boca: 'torta', blush: 0.35, bags: 1 },
  choro:    { lid: 0.5, slant: 0.6, olhar: [0, 0.4], sobr: [1, -0.15], boca: 'choro', blush: 0.6, bags: 1.1, lagrima: 1 },
  reflexao: { lid: 0.5, slant: 0.1, olhar: [0.6, -0.35], sobr: [0.25, 0.1], boca: 'reta', blush: 0.1, bags: 1 },
  surpresa: { lid: 0, slant: 0, olhar: [0, 0], sobr: [1, 0.7], boca: 'o', blush: 0.2, bags: 0.8, pupila: 0.8 },
  oracao:   { fechado: 'leve', sobr: [0.45, 0.05], boca: 'reta', blush: 0.25, bags: 0.9 },
  alivio:   { fechado: 'feliz', sobr: [0.35, 0.1], boca: 'sorriso', blush: 0.45, bags: 0.8 },
  sorriso:  { lid: 0.42, slant: 0.05, olhar: [0.15, 0.1], sobr: [0.3, 0.15], boca: 'sorriso', blush: 0.45, bags: 0.85 },
  alegria:  { lid: 0.15, slant: -0.1, olhar: [0, 0], sobr: [0.55, 0.4], boca: 'aberta', blush: 0.6, bags: 0.7, brilho: true },
};

function olho(cx, cy, lado, P) {
  const RX = 38, RY = 44, t = COR.tinta;
  const bags = P.bags ?? 1;
  let s = `<path d="M ${cx - 34} ${cy + 30} Q ${cx} ${cy + 62} ${cx + 36} ${cy + 28} Q ${cx} ${cy + 50} ${cx - 34} ${cy + 30} Z" fill="${COR.roxo}" opacity="${0.5 * bags}" filter="url(#suave)"/>`;
  s += `<path d="M ${cx - 26} ${cy + 46} Q ${cx + 2} ${cy + 60} ${cx + 28} ${cy + 42}" stroke="${COR.roxo}" stroke-width="3" fill="none" opacity="${0.8 * bags}" stroke-linecap="round"/>`;
  if (P.fechado) {
    const curva = P.fechado === 'feliz' ? `M ${cx - 34} ${cy + 8} Q ${cx} ${cy - 22} ${cx + 34} ${cy + 8}` : `M ${cx - 34} ${cy + 4} Q ${cx} ${cy + 26} ${cx + 34} ${cy + 4}`;
    s += `<path d="${curva}" stroke="${t}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M ${cx + lado * 32} ${cy + 6} L ${cx + lado * 46} ${cy - 2}" stroke="${t}" stroke-width="4" stroke-linecap="round"/>`;
    return s;
  }
  const id = 'olho' + (uid++);
  const px = cx + (P.olhar?.[0] ?? 0) * 16, py = cy + (P.olhar?.[1] ?? 0) * 16, pr = 15 * (P.pupila ?? 1);
  const yl = x => cy - RY + 2 * RY * P.lid + P.slant * RY * 0.55 * ((x - cx) / RX) * lado;
  let palp = `M ${cx - RX - 4} ${cy - RY - 6}`; for (let x = cx - RX - 4; x <= cx + RX + 4; x += 6) palp += ` L ${x} ${yl(x).toFixed(1)}`; palp += ` L ${cx + RX + 4} ${cy - RY - 6} Z`;
  let linha = ''; for (let x = cx - RX - 2; x <= cx + RX + 2; x += 6) linha += (linha ? ' L ' : 'M ') + `${x} ${yl(x).toFixed(1)}`;
  s += `<clipPath id="${id}"><ellipse cx="${cx}" cy="${cy}" rx="${RX}" ry="${RY}"/></clipPath>
  <g clip-path="url(#${id})">
    <ellipse cx="${cx}" cy="${cy}" rx="${RX}" ry="${RY}" fill="#f6f1e8"/>
    <ellipse cx="${cx + 6}" cy="${cy + 10}" rx="${RX}" ry="${RY}" fill="#ddd3cc" transform="translate(0 ${RY * 0.55})"/>
    <ellipse cx="${px}" cy="${py}" rx="${pr}" ry="${pr * 1.15}" fill="#16111b"/>
    <circle cx="${px - 5}" cy="${py - 7}" r="${4.5 * (P.pupila ?? 1)}" fill="#fff"/>
    ${P.brilho ? `<circle cx="${px + 6}" cy="${py + 6}" r="2.5" fill="#fff"/>` : ''}
    <path d="${palp}" fill="${COR.pele}"/>
    <path d="${palp}" fill="${COR.peleSombra}" opacity=".35"/>
  </g>
  <path d="M ${cx - RX * 0.8} ${cy + RY * 0.62} Q ${cx} ${cy + RY * 1.02} ${cx + RX * 0.8} ${cy + RY * 0.6}" stroke="${t}" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="${linha}" stroke="${t}" stroke-width="7.5" fill="none" stroke-linecap="round"/>
  <path d="M ${cx + lado * RX * 0.95} ${(yl(cx + lado * RX) + 2).toFixed(1)} L ${cx + lado * (RX + 14)} ${(yl(cx + lado * RX) - 9).toFixed(1)}" stroke="${t}" stroke-width="4.5" stroke-linecap="round"/>`;
  if (P.lid < 0.12) s += `<path d="M ${cx - RX + 4} ${cy - RY * 0.55} Q ${cx} ${cy - RY - 8} ${cx + RX - 4} ${cy - RY * 0.55}" stroke="${t}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  return s;
}
function rosto(P) {
  const t = COR.tinta;
  let s = '';
  // olhos
  s += olho(492, 522, -1, P) + olho(590, 522, 1, P);
  // sobrancelhas finas (parcialmente sob a franja): [interno, externo]
  for (const [cx, lado] of [[492, -1], [590, 1]]) {
    const yi = 462 - (P.sobr?.[0] ?? 0) * 18, yo = 466 - (P.sobr?.[1] ?? 0) * 18;
    s += `<path d="M ${cx - lado * 30} ${yi} Q ${cx} ${Math.min(yi, yo) - 6} ${cx + lado * 34} ${yo}" stroke="${t}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  }
  // nariz e bochechas
  s += `<path d="M 548 566 Q 556 584 542 590" stroke="${COR.peleSombra}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  if (P.blush) s += `<g filter="url(#suave)" opacity="${P.blush}"><ellipse cx="462" cy="582" rx="26" ry="11" fill="${COR.bochecha}"/><ellipse cx="620" cy="582" rx="26" ry="11" fill="${COR.bochecha}"/></g>`;
  s += `<g stroke="${COR.bochecha}" stroke-width="2.4" opacity="${P.blush > 0.3 ? 0.8 : 0}" stroke-linecap="round"><path d="M 452 584 l 6 -8 M 464 586 l 6 -8 M 612 584 l 6 -8 M 624 586 l 6 -8"/></g>`;
  // boca
  const B = { reta: 'M 528 612 Q 541 609 554 613', baixa: 'M 526 615 Q 541 607 556 615', triste: 'M 524 618 Q 541 604 558 618', torta: 'M 526 612 Q 540 614 556 606',
    tremida: 'M 522 614 L 529 609 L 536 615 L 543 609 L 550 615 L 557 610', sorriso: 'M 522 606 Q 541 624 560 605' }[P.boca];
  if (B) s += `<path d="${B}" stroke="${t}" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (P.boca === 'o') s += `<ellipse cx="541" cy="614" rx="9" ry="12" fill="#5b2a35" stroke="${t}" stroke-width="4"/>`;
  if (P.boca === 'aberta') s += `<path d="M 518 604 Q 541 606 564 603 Q 556 634 541 634 Q 526 634 518 604 Z" fill="#5b2a35" stroke="${t}" stroke-width="4" stroke-linejoin="round"/><path d="M 530 626 Q 541 620 552 626" fill="#d77a86"/>`;
  if (P.boca === 'choro') s += `<path d="M 520 620 Q 530 602 541 608 Q 552 602 562 620 Q 541 628 520 620 Z" fill="#5b2a35" stroke="${t}" stroke-width="4" stroke-linejoin="round"/>`;
  if (P.lagrima) s += `<g opacity="${0.9 * P.lagrima}"><path d="M 470 548 Q 462 590 468 640 Q 478 646 482 636 Q 480 590 486 550 Z" fill="#a9d4f2" stroke="#4d7fae" stroke-width="2.5"/><path d="M 612 550 Q 618 585 612 625 Q 620 632 626 622 Q 630 585 626 552 Z" fill="#a9d4f2" stroke="#4d7fae" stroke-width="2.5"/><path d="M 490 560 Q 500 566 492 572" stroke="#fff" stroke-width="2" fill="none"/></g>`;
  if (P.suor) s += `<path d="M 648 470 Q 640 490 648 498 Q 658 490 648 470 Z" fill="#cfe8fb" stroke="#4d7fae" stroke-width="2.5"/>`;
  return s;
}

// ---------- o personagem inteiro
export const PIVOS = {
  cabeca: [540, 650], tronco: [540, 1130], braco_d: [398, 758], ante_d: [372, 950], braco_e: [682, 758], ante_e: [708, 950],
  perna_d: [478, 1150], perna_e: [602, 1150], aureola: [540, 300],
};
export function desenhaElias(opts = {}) {
  semente = 11; uid = 0;
  const P = { ...EXPRESSOES.neutro, ...(EXPRESSOES[opts.expressao] || {}), ...(opts.rosto || {}) };
  if (!EXPRESSOES[opts.expressao]?.fechado) delete P.fechado;
  const R = opts.rig || {}; // { cabeca: graus, tronco: graus, braco_d: graus, ... , respira: 0..1 }
  const rot = (nome, extra = '') => { const a = R[nome] || 0; const [x, y] = PIVOS[nome]; return `transform="rotate(${a} ${x} ${y}) ${extra}"`; };
  const C = COR;

  // --- pernas
  const coxaD = 'M 398 1132 L 536 1132 C 540 1250 538 1350 532 1452 L 404 1462 C 398 1360 396 1250 398 1132 Z';
  const canelaD = 'M 404 1452 L 532 1444 C 540 1560 552 1680 560 1768 C 500 1798 424 1798 378 1774 C 386 1680 396 1560 404 1452 Z';
  const bolsoD = 'M 390 1300 L 420 1296 L 424 1420 L 394 1426 Z';
  const dobrasD = 'M 420 1690 Q 460 1700 470 1740 M 500 1700 Q 515 1735 540 1748 M 412 1520 Q 440 1530 446 1560 M 470 1180 Q 480 1230 474 1280 M 505 1600 Q 520 1630 518 1660';
  const perna = (lado) => {
    const m = lado > 0 ? espelha : (d => d);
    const tenis = `M 372 1758 C 360 1790 366 1828 408 1838 L 510 1840 C 552 1840 566 1818 556 1792 C 546 1764 470 1750 372 1758 Z`;
    const bico = `M 380 1792 C 378 1822 400 1834 440 1836 L 500 1836 C 536 1836 548 1822 544 1804 C 520 1792 430 1786 380 1792 Z`;
    const sola = `M 366 1818 C 368 1840 392 1848 420 1849 L 516 1850 C 552 1850 566 1840 562 1822 C 540 1838 420 1838 366 1818 Z`;
    const cadarco = `M 430 1768 L 490 1782 M 432 1782 L 488 1768 M 440 1756 L 484 1770 M 442 1770 L 482 1758`;
    return `<g id="perna_${lado > 0 ? 'e' : 'd'}" ${rot(lado > 0 ? 'perna_e' : 'perna_d')}>
      ${peca(m(coxaD), C.calca, C.calcaSombra, { dx: lado * -14, linhas: m('M 470 1180 Q 480 1230 474 1280 M 520 1150 Q 512 1200 520 1250') })}
      ${peca(m(bolsoD), C.calcaLuz, C.calcaSombra, { dx: 4, dy: 6, traco: 3 })}
      ${peca(m(canelaD), C.calca, C.calcaSombra, { dx: lado * -14, linhas: m(dobrasD) })}
      ${lado < 0 ? remendo(468, 1610, 70, 62, -6, C.roxo) : ''}
      <g>${peca(m(tenis), C.tenis, C.tenisSombra, { dx: 8, dy: 6 })}
      ${peca(m(bico), C.bege, C.begeSombra, { dx: 6, dy: 6, traco: 3.4 })}
      ${peca(m(sola), C.bege, C.begeSombra, { dx: 4, dy: 4, traco: 3.4 })}
      <path d="${m(cadarco)}" stroke="${C.bege}" stroke-width="4" stroke-linecap="round"/>
      <path d="${m('M 400 1812 L 410 1810 M 520 1814 L 530 1812')}" stroke="${C.tinta}" stroke-width="2.4" opacity=".6"/></g>
    </g>`;
  };

  // --- braços
  const supD = 'M 384 736 C 338 758 322 830 320 906 L 326 960 L 416 964 L 420 880 C 422 820 426 776 414 748 Z';
  const anteD = 'M 326 940 C 310 1010 300 1092 310 1162 C 350 1176 390 1176 420 1166 C 422 1090 422 1012 416 946 Z';
  const punhoD = 'M 318 1154 C 350 1166 390 1166 416 1158 L 408 1194 C 384 1202 348 1202 326 1192 Z';
  const maoD = 'M 348 1190 C 344 1216 354 1238 370 1242 C 388 1240 398 1218 394 1192 Z';
  const dedosD = 'M 362 1226 L 364 1240 M 376 1228 L 377 1242';
  const braco = (lado) => {
    const m = lado > 0 ? espelha : (d => d), nome = lado > 0 ? 'e' : 'd';
    return `<g id="braco_${nome}" ${rot('braco_' + nome)}>
      ${peca(m(supD), C.moletom, C.moletomSombra, { dx: lado * -14, linhas: m('M 360 820 Q 372 850 364 880 M 395 900 Q 388 930 398 950') })}
      <g id="ante_${nome}" ${rot('ante_' + nome)}>
        ${peca(m(anteD), C.moletom, C.moletomSombra, { dx: lado * -14, linhas: m('M 350 1010 Q 366 1030 356 1060 M 392 1060 Q 384 1100 396 1130 M 340 1100 Q 352 1110 346 1130') })}
        ${lado > 0 ? remendo(espelha('370 1050').split(' ').map(Number)[0], 1050, 52, 58, -7, C.lavanda) : `<path d="M 340 1030 C 330 1010 352 996 366 1006 C 372 990 398 994 398 1012 C 414 1012 414 1034 398 1036 L 344 1038 C 334 1038 332 1030 340 1030 Z" fill="${C.bege}" stroke="${C.tinta}" stroke-width="3"/>`}
        <g id="mao_${nome}">${peca(m(maoD), C.pele, C.peleSombra, { dx: lado * -6, dy: 6, linhas: m(dedosD), traco: 3.6 })}</g>
        ${peca(m(punhoD), C.moletomLuz, C.moletomSombra, { dx: lado * -8, dy: 6, linhas: m('M 346 1146 L 346 1182 M 368 1148 L 368 1184 M 390 1148 L 390 1184'), traco: 3.6 })}
      </g>
    </g>`;
  };

  // --- tronco (moletom)
  const tronco = 'M 470 690 C 428 700 398 714 384 752 C 386 880 390 1000 394 1120 C 470 1138 610 1138 686 1120 C 690 1000 694 880 696 752 C 682 714 652 700 610 690 Z';
  const barra = 'M 392 1104 C 470 1122 610 1122 688 1104 L 690 1162 C 610 1178 470 1178 390 1162 Z';
  const bolso = 'M 452 958 C 500 948 580 948 628 958 L 612 1072 L 468 1072 Z';
  const capuzTras = 'M 414 748 C 396 664 452 604 540 600 C 628 604 684 664 666 748 Z';
  const rolo = 'M 446 708 C 458 662 512 648 540 652 C 516 676 514 730 532 776 C 494 768 456 742 446 708 Z';
  const pescoco = 'M 514 600 L 510 712 L 570 712 L 566 600 Z';
  const cordoes = `M 520 752 Q 512 810 516 862 M 560 752 Q 570 816 566 872`;
  const troncoSVG = `<g id="tronco" ${rot('tronco')}>
    ${peca(tronco, C.moletom, C.moletomSombra, { dx: -18, dy: 10, linhas: 'M 430 780 Q 445 830 436 880 M 650 800 Q 640 860 652 910 M 440 1010 Q 452 1050 446 1090 M 520 880 Q 540 892 560 880 M 660 1000 Q 650 1040 660 1080' })}
    ${peca(barra, C.moletomLuz, C.moletomSombra, { dx: -10, dy: 8, linhas: 'M 420 1116 L 420 1166 M 460 1122 L 460 1172 M 500 1124 L 500 1176 M 540 1125 L 540 1177 M 580 1124 L 580 1176 M 620 1122 L 620 1172 M 660 1116 L 660 1166', traco: 3.8 })}
    ${peca(bolso, C.moletom, C.moletomSombra, { dx: -8, dy: 10, traco: 3.4 })}
    ${remendo(446, 830, 58, 52, -8, C.roxo)}
    ${estrela(606, 812, 30)}
  </g>`;
  const pescocoSVG = `${peca(capuzTras, C.moletomSombra, '#2b3249', { dx: -8, dy: 8 })}
    ${peca(pescoco, C.pele, C.peleSombra, { dx: -10, dy: -30 })}
    ${peca(rolo, C.moletomLuz, C.moletomSombra, { dx: -8, dy: 10, linhas: 'M 470 690 Q 486 712 504 724' })}${peca(espelha(rolo), C.moletomLuz, C.moletomSombra, { dx: 8, dy: 10, linhas: espelha('M 470 690 Q 486 712 504 724') })}
    <path d="${cordoes}" stroke="${C.tinta}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="${cordoes}" stroke="${C.bege}" stroke-width="5" fill="none" stroke-linecap="round"/>
    <rect x="509" y="858" width="14" height="22" rx="3" fill="${C.begeSombra}" stroke="${C.tinta}" stroke-width="3"/><rect x="559" y="868" width="14" height="22" rx="3" fill="${C.begeSombra}" stroke="${C.tinta}" stroke-width="3"/>`;

  // --- cabeça: cabelo de trás, rosto, cabelo da frente, auréola
  const face = 'M 432 468 C 430 560 470 626 540 650 C 610 626 652 560 650 468 C 650 400 602 360 541 360 C 480 360 432 400 432 468 Z';
  const orelhas = ['M 436 490 C 414 482 410 520 424 538 C 432 546 440 540 440 530 Z', 'M 646 490 C 668 482 672 520 658 538 C 650 546 642 540 642 530 Z'];
  // volume de trás, maior que a cabeça
  const volume = 'M 388 600 C 352 500 366 360 470 326 C 520 308 590 310 640 336 C 730 380 736 520 700 612 C 680 560 662 520 650 500 L 440 500 C 420 530 402 560 388 600 Z';
  let tras = peca(volume, C.cabelo, C.cabeloSombra, { dx: 12, dy: 8, traco: 4 });
  const lados = [[420, 470, 372, 640, 54, -12], [430, 520, 398, 676, 46, -6], [440, 440, 358, 560, 50, -8], [652, 470, 712, 630, 56, 12], [645, 520, 684, 668, 46, 8], [640, 440, 726, 548, 50, 10], [660, 500, 700, 690, 36, 14]];
  for (const m of lados) tras += peca(mecha(...m), C.cabelo, C.cabeloSombra, { dx: 10, dy: 8, traco: 3.6 });
  // tufos no contorno de cima: curtos e de base larga (fofo, não espetado)
  // contorno de cima em ondas fofas, com algumas pontas soltas
  let ond = '', pts = [];
  for (let i = 0; i <= 16; i++) { const a = Math.PI * (1.02 + i * 0.96 / 16); const r = 1 + (rnd() - 0.5) * 0.05; pts.push([540 + Math.cos(a) * 160 * r, 470 + Math.sin(a) * 152 * r, a]); }
  ond = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const [x1, y1] = pts[i - 1], [x2, y2, a2] = pts[i], am = (pts[i - 1][2] + a2) / 2;
    const ponta = i % 4 === 2, R = ponta ? 1.3 + rnd() * 0.1 : 1.1 + rnd() * 0.05, tang = ponta ? 0.22 : 0;
    const cx = 540 + Math.cos(am + tang) * 160 * R, cy = 470 + Math.sin(am + tang) * 152 * R;
    ond += ponta ? ` L ${cx.toFixed(1)} ${cy.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}` : ` Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }
  ond += ' L 660 500 C 600 470 480 470 420 500 Z';
  let topo = peca(ond, C.cabelo, C.cabeloSombra, { dx: 10, dy: -10, traco: 4, linhas: 'M 470 360 Q 488 390 480 420 M 560 344 Q 570 380 556 410 M 620 372 Q 624 400 610 424 M 430 410 Q 446 430 440 452' });
  const massa = 'M 412 520 C 392 410 452 344 544 340 C 640 344 694 410 676 524 C 662 456 612 416 541 414 C 472 416 424 456 412 520 Z';
  let franja = '';
  const franjaM = [[446, 404, 424, 556, 54, -10], [470, 408, 462, 520, 44, -4], [494, 410, 500, 552, 42, 8], [520, 410, 518, 492, 40, -2], [544, 408, 554, 528, 44, -8], [570, 408, 584, 500, 40, 4], [596, 406, 606, 546, 44, 10], [622, 404, 648, 532, 46, 8], [646, 404, 676, 566, 44, 12], [470, 386, 410, 466, 46, -12], [616, 384, 680, 470, 46, 12], [530, 392, 486, 470, 40, -6]];
  for (const m of franjaM) franja += peca(mecha(...m), C.cabelo, C.cabeloSombra, { dx: 8, dy: 10, traco: 3.4 });
  const brilhos = `<g stroke="${C.cabeloLuz}" stroke-width="5" stroke-linecap="round" fill="none" opacity=".9"><path d="M 470 372 Q 500 356 530 360"/><path d="M 560 358 Q 590 354 612 368"/><path d="M 486 420 Q 492 440 488 462"/><path d="M 596 418 Q 604 438 600 460"/></g>`;
  const antena = 'M 536 336 C 526 290 546 252 578 256 C 608 262 606 300 580 302 C 562 302 560 284 572 280';
  const cabeca = `<g id="cabeca" ${rot('cabeca')}>
    <g id="cabelo_tras">${tras}</g>
    ${orelhas.map(o => peca(o, C.pele, C.peleSombra, { dx: -4, dy: 4, traco: 3.4 })).join('')}
    <g id="rosto_base">${peca(face, C.pele, C.peleSombra, { dx: -16, dy: 4 })}
</g>
    <g id="feicoes">${rosto(P)}</g>
    <g id="cabelo_topo">${topo}</g>
    <g id="franja">${franja}${brilhos}</g>
    <g id="antena"><path d="${antena}" stroke="${C.tinta}" stroke-width="15" fill="none" stroke-linecap="round"/><path d="${antena}" stroke="${C.cabelo}" stroke-width="8" fill="none" stroke-linecap="round"/></g>
    <g id="aureola" ${rot('aureola')} filter="url(#brilho)">
      <ellipse cx="540" cy="282" rx="104" ry="27" fill="none" stroke="${C.ouro}" stroke-width="10"/>
      <path d="M 598 302 L 612 334 L 620 300" fill="${C.ouro}" stroke="${C.ouro}" stroke-width="4" stroke-linejoin="round"/>
      <ellipse cx="540" cy="282" rx="104" ry="27" fill="none" stroke="#fff3c4" stroke-width="3" opacity=".8"/>
    </g>
  </g>`;

  const respira = R.respira || 0;
  return `<g id="elias" transform="translate(${opts.x || 0} ${opts.y || 0}) scale(${opts.escala || 1})">
    <ellipse cx="540" cy="1846" rx="230" ry="26" fill="#000" opacity=".28" filter="url(#suave)"/>
    <g id="corpo" filter="url(#traco)">
      ${perna(-1)}${perna(1)}
      <g transform="translate(0 ${(-4 * respira).toFixed(2)})">
        ${braco(-1)}${braco(1)}
        ${troncoSVG}
        <g transform="translate(0 ${(-2 * respira).toFixed(2)})">${pescocoSVG}${cabeca}</g>
      </g>
    </g>
  </g>`;
}

// filtros compartilhados: traço orgânico, brilho dourado, desfoque suave, papel
export const DEFS = `<defs>
  <filter id="traco" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="brilho" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur in="SourceGraphic" stdDeviation="9" result="b"/><feColorMatrix in="b" type="matrix" values="1 0 0 0 0.1  0 1 0 0 0.05  0 0 1 0 0  0 0 0 1.6 0" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="suave"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="papel" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="2"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 0.16"/></feComponentTransfer></filter>
</defs>`;
