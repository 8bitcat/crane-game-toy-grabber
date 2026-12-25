// Klomaskinen på skärmen: markisen med lamporna, glaset, klon, luckan och golvet framför där Marlo står och hejar.
import { LADA, KLOR } from './balans.js';
import { Ark, F, KANT, bild, blanda, brus, ramp, css } from './rita.js';
import { djurbild } from './gosedjur.js';
import { marlo, gast, hatt } from './prylar.js';

const SKAL = { massing: F.guld, mint: ramp(158, 40, 62), korall: ramp(10, 66, 62), natt: ramp(240, 34, 40), regnbage: null, is: ramp(200, 60, 76), guld: [0xffffff, 0xfff2b0, 0xf8d468, 0xd89a30, 0x8a5424] };
const REGN = [F.rod, F.guld, F.gron, F.hav, F.bla, F.lila];
// bakväggen i maskinen: tapeterna
export function tapet(namn, w, h) {
  return bild(`tap:${namn}:${w}:${h}`, w, h, (A) => {
    const bas = { trad: 0x3c5a6c, randig: 0x7c4a5c, prickig: 0x3f7a78, vagor: 0x2c6484, stjarnor: 0x2e2a54, rutig: 0x8a5a3c, bubblor: 0x2c8094, godis: 0xc4708c, dack: 0x5a4a70 }[namn] || 0x3c5a6c, ljus = blanda(bas, 0xfff0d2, 0.14), mork = blanda(bas, KANT, 0.24); A.ruta(0, 0, w, h, bas);
    if (namn === 'trad') { for (let x = 0; x < w; x += 22) { A.ruta(x, 0, 1, h, mork); A.ruta(x + 1, 0, 1, h, ljus); } for (let i = 0; i < 9; i++) { const x = 10 + i * 20, y = 34 + (i % 3) * 22; A.ruta(x, y, 3, 1, ljus); A.ruta(x + 1, y - 1, 1, 3, ljus); } }
    if (namn === 'randig') for (let x = 0; x < w; x += 16) A.ruta(x, 0, 8, h, ljus); if (namn === 'prickig') for (let j = 0; j < h; j += 12) for (let i = (j / 12) % 2 ? 6 : 0; i < w; i += 14) A.rund(i, j, 4, 4, ljus);
    if (namn === 'vagor') for (let j = 8; j < h; j += 13) for (let x = 0; x < w; x++) A.ruta(x, j + Math.round(Math.sin(x / 5 + j) * 2), 1, 2, ljus); if (namn === 'stjarnor') for (let i = 0; i < 46; i++) { const x = brus(i, 1) * w, y = brus(i, 2) * h, c = i % 5 ? 0x8a7cc0 : F.guld[1]; A.satt(x, y, c); if (i % 5 === 0) { A.satt(x - 1, y, c); A.satt(x + 1, y, c); A.satt(x, y - 1, c); A.satt(x, y + 1, c); } }
    if (namn === 'rutig') for (let j = 0; j < h; j += 10) for (let i = (j / 10) % 2 ? 10 : 0; i < w; i += 20) A.ruta(i, j, 10, 10, ljus);
    if (namn === 'bubblor') { for (let i = 0; i < 26; i++) { const x = brus(i, 3) * w, y = brus(i, 4) * h, r = 2 + brus(i, 5) * 4; A.boll(x, y, r, r, [0, 0, ljus], { platt: 2 }); A.boll(x, y, r - 1, r - 1, [0, 0, bas], { platt: 2 }); A.satt(x - r / 2, y - r / 2, 0xd4f4f6); } for (const x of [12, 40, 118, 150]) for (let j = 0; j < 44; j++) A.ruta(x + Math.sin(j / 5 + x) * 3, h - j, 3, 1, j % 9 < 4 ? 0x3f9c74 : 0x2c7c64); }
    if (namn === 'godis') { for (let i = -h; i < w; i += 20) for (let j = 0; j < h; j++) A.ruta(i + j, j, 9, 1, blanda(bas, 0xfff0d2, 0.32)); for (let i = 0; i < 9; i++) { const x = 12 + i * 20, y = 26 + (i % 3) * 28; A.boll(x, y, 5, 5, [F.rosa, F.hav, F.guld][i % 3]); A.boll(x, y, 2, 2, F.gradde, { platt: 1 }); } }
    if (namn === 'dack') { for (let j = 0; j < h; j++) A.ruta(0, j, w, 1, blanda(0x3a2f62, 0xd87a6a, Math.floor(j / h * 7) / 8)); for (let i = 0; i < 26; i++) A.satt(brus(i, 1) * w, brus(i, 2) * h * 0.5, 0xfff0d2); A.boll(w * 0.72, 34, 10, 10, F.guld, { platt: 1 }); for (let x = 0; x < w; x++) A.ruta(x, 96 + Math.sin(x / 9) * 2, 1, 14, 0x4a3a68); }
    for (let j = 0; j < 16; j++) A.ruta(0, j, w, 1, KANT, 70 - j * 4); A.ruta(0, 0, 3, h, KANT, 60);
  });
}
// klon: ledad i toppen, tre fingrar. gap 0 = stängd, 1 = öppen
export function klobild(skal, klo, gap, v) {
  const g = Math.round(gap * 5), s = Math.round(v / 0.0873); return bild(`klo:${skal}:${klo}:${g}:${s}`, 76, 60, (A) => {
    const a = s * 0.0873, co = Math.cos(a), si = Math.sin(a), R = (i) => SKAL[skal] || REGN[i % 6], cx = 38, cy = 6, X = (x, y) => cx + x * co + y * si, Y = (x, y) => cy - x * si + y * co, halv = KLOR[klo].halv, stans = klo === 'tvilling' ? [-11, 11] : [0];
    const p = (l, c) => A.fyrkant(l.map(([x, y]) => [X(x, y), Y(x, y)]), c), str = (x0, y0, x1, y1, c, t) => A.linje(X(x0, y0), Y(x0, y0), X(x1, y1), Y(x1, y1), c, t);
    p([[-3, -4], [3, -4], [3, 2], [-3, 2]], R(0)[3]); if (stans.length > 1) p([[-14, 1], [14, 1], [14, 5], [-14, 5]], R(1)[2]);
    for (const o of stans) { const w = stans.length > 1 ? 8 : halv, o1 = 4 + (g / 5) * (w - 4); p([[o - 6, 2], [o + 6, 2], [o + 5, 9], [o - 5, 9]], R(1)[2]); p([[o - 6, 2], [o - 3, 2], [o - 2, 9], [o - 5, 9]], R(1)[1]); p([[o - 6, 2], [o + 6, 2], [o + 6, 3.4], [o - 6, 3.4]], R(2)[0]); if (klo === 'magnet') { p([[o - 4, 9], [o + 4, 9], [o + 4, 13], [o - 4, 13]], F.rod[2]); p([[o - 4, 11], [o - 1, 11], [o - 1, 13], [o - 4, 13]], F.gradde[1]); p([[o + 1, 11], [o + 4, 11], [o + 4, 13], [o + 1, 13]], F.gradde[1]); } else A.boll(X(o, 9), Y(o, 9), 2.4, 2.4, R(3));
      for (const d of [-1, 1]) { const c = R(d < 0 ? 4 : 5); str(o + d * 3, 7, o + d * (o1 + 3), 13, c[d < 0 ? 1 : 2], 2); str(o + d * (o1 + 3), 13, o + d * (o1 + 2), 20, c[2], 2); str(o + d * (o1 + 2), 20, o + d * (o1 - 2), 24, c[3], 2); if (klo === 'gummi') A.boll(X(o + d * (o1 - 2), 24), Y(o + d * (o1 - 2), 24), 2, 2, F.rod); else if (klo === 'bred') str(o + d * (o1 + 1), 21, o + d * (o1 - 4), 25, c[2], 2); } str(o, 9, o, 15, R(2)[3], 1); if (klo === 'fjader') for (let i = 0; i < 4; i++) str(o - 3, -8 + i * 3, o + 3, -7 + i * 3, F.sten[1], 1); }
    A.kontur();
  });
}
const PENNOR = [F.rod, F.hav, F.guld, F.rosa, F.bla];
function rummet(W, H, golv) { return bild(`vagg:${W}:${H}:${golv}`, W, H, (A) => {
  A.ruta(0, 0, W, golv, 0x6e4450); for (let x = 0; x < W; x += 12) A.ruta(x, 0, 6, golv, 0x7a4c56); for (let y = 0; y < 26; y++) A.ruta(0, y, W, 1, KANT, 80 - y * 3); A.ruta(0, golv - 12, W, 12, F.tra[3]); A.ruta(0, golv - 12, W, 1, F.tra[1]); A.ruta(0, golv - 2, W, 2, F.tra[4]);
  for (let y = golv, r = 0; y < H; y += 9, r++) { A.ruta(0, y, W, 9, r % 2 ? 0xb47a48 : 0xbe8450); A.ruta(0, y, W, 1, 0x8c5a36); for (let x = (r * 37) % 46; x < W; x += 46) A.ruta(x, y, 1, 9, 0x8c5a36); for (let i = 0; i < 5; i++) A.ruta(brus(i, r) * W, y + 3 + brus(i, r, 2) * 4, 7, 1, 0xa87040); } }); }
// ordnar måtten: X0/Y0 = glasets hörn i bildpunkter
export function matt(W, H, topp, botten) { const X0 = Math.floor((W - LADA.b) / 2), fri = botten - topp, mark = fri > 262 ? 26 : 20, Y0 = topp + mark + 3 + Math.min(14, Math.max(0, Math.floor((fri - 262) * 0.3))); return { W, H, X0, Y0, mark, panel: Y0 + LADA.h + 5, golv: Math.min(botten - 10, Y0 + LADA.h + 62) }; }
export function rita(g, M, m, S) {      // M = måtten, m = Maskinen, S = {t, skal, tapet, min, kast, fest, bollar}
  const { W, H, X0, Y0, mark } = M, B = LADA.b, h = LADA.h, bl = Math.floor(S.t * 3) % 2, x0 = X0 - 5, w = B + 10; g.drawImage(rummet(W, H, M.golv), 0, 0);
  // vimplar ovanför maskinen
  for (let i = 0; i * 13 < W; i++) { const x = i * 13, y = Y0 - mark - 15 + Math.round(Math.sin(i / 2.2) * 2 + Math.sin(S.t + i) * 0.6); if (y > 2) { g.fillStyle = css(PENNOR[i % 5][2]); for (let j = 0; j < 7; j++) g.fillRect(x + (j >> 1), y + j, 9 - (j >> 1) * 2, 1); g.fillStyle = css(F.gradde[2]); g.fillRect(x - 2, y - 1, 13, 1); } }
  // skåpet
  g.fillStyle = css(KANT); g.fillRect(x0 - 1, Y0 - 4, w + 2, M.golv + 8 - Y0); g.fillStyle = css(F.rod[2]); g.fillRect(x0, Y0 - 3, w, M.golv + 6 - Y0); g.fillStyle = css(F.rod[1]); g.fillRect(x0, Y0 - 3, 2, M.golv + 6 - Y0); g.fillStyle = css(F.rod[3]); g.fillRect(x0 + w - 2, Y0 - 3, 2, M.golv + 6 - Y0);
  g.drawImage(tapet(S.tapet, B, h), X0, Y0); g.fillStyle = css(F.tra[3]); g.fillRect(X0, Y0 + h - 3, LADA.vagg, 3);
  // luckans schakt, vägg och pil
  const vx = X0 + LADA.vagg, vy = Y0 + h - LADA.kant; g.fillStyle = css(F.plommon[4]); g.fillRect(vx + 2, vy, B - LADA.vagg - 2, LADA.kant); g.fillStyle = css(F.plommon[2]); g.fillRect(vx + 2, vy, B - LADA.vagg - 2, 3);
  g.fillStyle = css(bl ? F.guld[0] : F.guld[2]); const py = vy - 16 + bl; for (let i = 0; i < 5; i++) g.fillRect(X0 + LADA.lucka - 4 + i, py + i + 5, 9 - i * 2, 1); g.fillRect(X0 + LADA.lucka - 1, py, 3, 5); g.drawImage(bild('vagglucka', 5, LADA.kant + 2, (A) => { A.lada(0, 0, 4, LADA.kant + 2, F.guld, 1); }), vx - 2, vy - 1);
  // skuggan visar var klon landar
  const sikt = m.lage === 'sikta' || m.lage === 'ner'; if (sikt) { const my = m.marken(), sx = Math.round(X0 + m.x); g.fillStyle = 'rgba(255,240,210,.34)'; for (let y = m.y + 34; y < my - 2; y += 6) g.fillRect(sx, Math.round(Y0 + y), 1, 3); }
  // högen
  const tagna = new Set(m.tag); for (const d of m.djur) { if (tagna.has(d)) continue; if (d.vinst && d.y > h - 4) continue; const b = djurbild(d.id, d.v, S.min?.(d) || 'glad'); g.drawImage(b, Math.round(X0 + d.x - b.width / 2), Math.round(Y0 + d.y - b.height / 2)); if (d.dagens && bl) { g.fillStyle = css(F.guld[0]); g.fillRect(Math.round(X0 + d.x + 8), Math.round(Y0 + d.y - 13), 3, 1); g.fillRect(Math.round(X0 + d.x + 9), Math.round(Y0 + d.y - 14), 1, 3); } }
  if (sikt) { const my = m.marken(), sx = Math.round(X0 + m.x), r = m.klo.halv; g.fillStyle = 'rgba(30,16,24,.5)'; for (let i = -1; i <= 1; i++) g.fillRect(sx - r + 3 + Math.abs(i) * 3, Math.round(Y0 + my + i), (r - 3 - Math.abs(i) * 3) * 2, 1); }
  // räls, vagn, kedja, klo och det som hänger i den
  g.fillStyle = css(F.sten[3]); g.fillRect(X0, Y0 + 2, B, 4); g.fillStyle = css(F.sten[1]); g.fillRect(X0, Y0 + 2, B, 1); const kx = Math.round(X0 + m.x), ky = Math.round(Y0 + m.y); g.fillStyle = css(F.guld[3]); g.fillRect(kx - 8, Y0 + 1, 16, 7); g.fillStyle = css(F.guld[1]); g.fillRect(kx - 7, Y0 + 2, 14, 2);
  for (let y = Y0 + 8; y < ky + 2; y += 2) { g.fillStyle = css((y >> 1) % 2 ? F.sten[0] : F.sten[2]); g.fillRect(kx - ((y >> 1) % 2), y, 2, 2); }
  for (const d of m.tag) { const b = djurbild(d.id, d.v, m.hall < 0.3 ? 'forvanad' : 'glad'); g.drawImage(b, Math.round(X0 + d.x - b.width / 2), Math.round(Y0 + d.y - b.height / 2)); } g.drawImage(klobild(S.skal, m.kloNamn, m.gap, m.vinkel), kx - 38, ky - 4);
  // glaset
  g.fillStyle = 'rgba(255,248,236,.09)'; for (let i = 0; i < 74; i++) { g.fillRect(X0 + 14 + i, Y0 + 74 - i, 12, 1); g.fillRect(X0 + 32 + i, Y0 + 74 - i, 4, 1); } g.fillStyle = css(F.guld[3]); g.fillRect(X0 - 2, Y0 - 2, B + 4, 2); g.fillRect(X0 - 2, Y0 + h, B + 4, 2); g.fillRect(X0 - 2, Y0, 2, h); g.fillRect(X0 + B, Y0, 2, h); g.fillStyle = css(F.guld[1]); g.fillRect(X0 - 2, Y0 - 2, B + 4, 1); g.fillRect(X0 - 2, Y0 - 2, 1, h + 4);
  // skylten: lamporna är greppmätaren när något hänger i klon
  const my = Y0 - mark - 3, bar = m.lage === 'bar' || m.lage === 'upp'; g.fillStyle = css(KANT); g.fillRect(x0 - 3, my - 1, w + 6, mark + 2); g.fillStyle = css(F.plommon[2]); g.fillRect(x0 - 2, my, w + 4, mark); g.fillStyle = css(F.guld[2]); g.fillRect(x0 - 2, my, w + 4, 1); g.fillRect(x0 - 2, my + mark - 1, w + 4, 1);
  const n = 22, d = (w - 2) / n; for (let i = 0; i < n; i++) { const pa = bar && m.tag.length ? i / n < m.hall && (m.hall > 0.3 || Math.floor(S.t * 8) % 2) : (i + bl) % 2, c = bar && m.tag.length ? (m.hall > 0.5 ? F.gron : m.hall > 0.25 ? F.guld : F.rod) : S.fest > 0 ? PENNOR[(i + Math.floor(S.t * 9)) % 5] : F.guld; for (const y of [my + 2, my + mark - 5]) { g.fillStyle = css(pa ? c[2] : F.plommon[1]); g.fillRect(Math.round(x0 + 2 + i * d), y, 3, 3); if (pa) { g.fillStyle = css(c[0]); g.fillRect(Math.round(x0 + 2 + i * d), y, 2, 2); } } }
  // luckans dörr där vinsten ramlar ut, och golvet med Marlo och gäster som tittar
  const dy = M.golv - 13, dx = X0 + B - 38; g.fillStyle = css(F.guld[3]); g.fillRect(dx - 2, dy - 2, 40, 18); g.fillStyle = css(F.plommon[4]); g.fillRect(dx, dy, 36, 16); g.fillStyle = css(F.rod[3]); g.fillRect(dx, dy, 36, S.lucka > 0 ? 2 : 6);
  g.fillStyle = 'rgba(30,16,24,.3)'; g.fillRect(x0, M.golv + 6, w, 3); const fy = Math.min(H, M.fot || H); if (fy - M.golv > 26) { const ma = marlo(S.marlo || 'glad'); g.fillStyle = 'rgba(30,16,24,.25)'; g.fillRect(12, fy - 4, 34, 3); g.drawImage(ma, 7, fy - 52); if (S.hatt && S.hatt !== 'ingen') g.drawImage(hatt(S.hatt), 11, fy - (S.hatt === 'fluga' ? 38 : 64)); for (let i = 0; i < 3; i++) { const hopp = S.fest > 0 ? Math.abs(Math.round(Math.sin(S.t * 9 + i) * 3)) : 0, gx = W - 72 + i * 21; g.fillStyle = 'rgba(30,16,24,.25)'; g.fillRect(gx + 4, fy - 3, 12, 2); g.drawImage(gast(S.publik[i], 0, false, S.fest > 0), gx, fy - 30 - hopp); } }
  for (const p of S.bollar) { g.fillStyle = css(p.c); g.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); }
}
