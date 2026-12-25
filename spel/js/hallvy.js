// Hallen snett uppifrån: fem salar i rad som man sveper mellan, maskinerna, inredningen och gästerna som går omkring.
import { F, KANT, bild, blanda, brus, css, ramp } from './rita.js';
import { pryl, gast, marlo } from './prylar.js';
import { djurbild } from './gosedjur.js';
import { MASKINER, KOP, SALAR, OPPNAR } from './balans.js';

// var allt står: [del av bredden, del av golvets höjd]
export const PLATS = [
  { klassisk: [0.18, 0.24], kula: [0.5, 0.2], korsbar: [0.82, 0.24], torn: [0.24, 0.62], flipper: [0.76, 0.6], jukebox: [0.5, 0.58], vaxter: [0.9, 0.86] },
  { neon: [0.18, 0.24], foto: [0.5, 0.2], ankor: [0.8, 0.25], hockey: [0.27, 0.62], kiosk: [0.74, 0.64], akvarium: [0.5, 0.84], vaxter: [0.08, 0.9] },
  { vinter: [0.24, 0.26], scen: [0.68, 0.24], dans: [0.68, 0.66], vaxter: [0.14, 0.76] }, { djup: [0.5, 0.34], vaxter: [0.86, 0.72] }, { hjul: [0.5, 0.42], vaxter: [0.12, 0.8] },
];
const BILD = { vaxter: 'vaxt' }, GOLV = [[0xbe8450, 0xb47a48, 0x8c5a36], [0x5c3c74, 0x523468, 0x7a4c98], [0xd4e4ec, 0xc4d8e4, 0xa4c0d4], [0x3c8494, 0x36788a, 0x2a6074], [0xb88a5c, 0xac7e52, 0x84583a]], VAGG = [[0x8c4c50, 0x9a585a], [0x3c2658, 0x4a3068], [0x7aa4c4, 0x8ab4d0], [0x1e5870, 0x266a82], null];
export const VAGGH = 66;
function rum(i, W, H, matta, skylt, lampor) {
  return bild(`rum:${i}:${W}:${H}:${matta}:${skylt}:${lampor}`, W, H, (A) => {
    const [a, b, fog] = GOLV[i], V = VAGG[i];
    if (V) { A.ruta(0, 0, W, VAGGH, V[0]); for (let x = 0; x < W; x += 14) A.ruta(x, 0, 7, VAGGH, V[1]); for (let y = 0; y < 14; y++) A.ruta(0, y, W, 1, KANT, 78 - y * 5); A.ruta(0, VAGGH - 13, W, 13, i === 2 ? F.gradde[2] : F.tra[3]); for (let x = 3; x < W; x += 18) A.ruta(x, VAGGH - 10, 13, 7, i === 2 ? F.gradde[1] : F.tra[2]); A.ruta(0, VAGGH - 13, W, 1, i === 2 ? F.gradde[0] : F.tra[1]); A.ruta(0, VAGGH - 1, W, 1, KANT); }
    else { for (let y = 0; y < VAGGH; y++) A.ruta(0, y, W, 1, blanda(0x4c4478, 0xf0a070, Math.floor(y / VAGGH * 8) / 8)); for (let n = 0; n < 24; n++) A.satt(brus(n, 1) * W, brus(n, 2) * 30, 0xfff0d2); A.boll(W * 0.8, 40, 9, 9, F.guld, { platt: 1 }); A.ruta(0, 46, W, 20, F.bla[3]); for (let n = 0; n < 40; n++) A.ruta(brus(n, 3) * W, 47 + brus(n, 4) * 14, 5, 1, brus(n, 5) > 0.5 ? F.bla[2] : 0xd89a80); A.ruta(0, 54, W, 2, F.gradde[2]); A.ruta(0, 54, W, 1, F.gradde[0]); for (let x = 4; x < W; x += 16) A.lada(x, 52, 3, 14, F.gradde, 1); }
    if (i === 0 || i === 1 || i === 2) for (const x of [0.06, 0.8]) { const X = Math.round(x * W), c = i === 1 ? [0x2c2452, 0x6a4c98] : [0x4c5488, 0xf0a878]; A.lada(X - 1, 13, 28, 32, i === 2 ? F.gradde : F.tra, 1); for (let y = 0; y < 28; y++) A.ruta(X + 1, 15 + y, 24, 1, blanda(c[0], c[1], Math.floor(y / 28 * 6) / 6)); A.ruta(X + 1, 34, 24, 9, F.bla[3]); A.ruta(X + 5, 37, 8, 1, F.bla[1]); A.ruta(X + 13, 40, 6, 1, F.bla[1]); A.ruta(X + 12, 15, 2, 28, i === 2 ? F.gradde[2] : F.tra[2]); if (i === 2) A.ruta(X - 2, 43, 30, 3, 0xffffff); }
    if (i === 3) for (const x of [0.2, 0.52, 0.84]) { const X = Math.round(x * W); A.boll(X, 28, 15, 15, F.guld); A.boll(X, 28, 12, 12, [0, 0, 0x3a94b4], { platt: 2 }); A.boll(X, 28, 12, 12, [0, 0, 0x5cb4cc], { platt: 2, klipp: (_, y) => y < -5 }); A.boll(X + 3, 30, 3, 2, x < 0.5 ? F.guld : F.rod); A.fyrkant([[X, 30], [X - 4, 27], [X - 4, 33]], x < 0.5 ? F.guld[2] : F.rod[2]); A.satt(X + 5, 29, KANT); A.linje(X - 7, 37, X - 6, 30, F.gron[2]); }
    if (i === 1) { for (const [x, c] of [[0.36, 0xff7ab8], [0.5, 0x62e0d0], [0.64, 0xf8d468]]) { const X = Math.round(x * W); for (let n = 0; n < 40; n++) { const v = n / 40 * Math.PI * 2; A.satt(X + Math.cos(v) * 9, 28 + Math.sin(v) * 9, c); } A.fyrkant([[X - 4, 32], [X + 4, 32], [X, 24]], c); } }
    if (skylt && i === 0) { const w = 108, X = Math.round(W / 2 - w / 2); A.lada(X, 3, w, 37, F.plommon, 1); A.ruta(X + 2, 5, w - 4, 1, F.guld[2]); A.ruta(X + 2, 37, w - 4, 1, F.guld[2]); for (let n = 0; n < Math.min(9, skylt + 1); n++) { const x = X + w / 2 + (n - (Math.min(9, skylt + 1) - 1) / 2) * 10; A.fyrkant([[x, 24], [x + 3, 29], [x, 34], [x - 3, 29]], [F.guld[1], F.rosa[2], F.hav[1]][n % 3]); } }
    // golvet
    if (i === 1 || i === 2) { const s = i === 1 ? 14 : 16; for (let y = VAGGH; y < H; y += s) for (let x = 0; x < W; x += s) { A.ruta(x, y, s, s, ((x + y - VAGGH) / s) % 2 ? a : b); if (i === 1 && brus(x, y) > 0.72) A.ruta(x + 5, y + 5, 2, 2, [0xff7ab8, 0x62e0d0][Math.floor(brus(x, y, 2) * 2)]); if (i === 2) { A.ruta(x, y, s, 1, 0xe8f4f8); if (brus(x, y) > 0.7) A.linje(x + 3, y + 10, x + 8, y + 5, 0xf4fcff); } } } else for (let y = VAGGH, r = 0; y < H; y += 10, r++) { A.ruta(0, y, W, 10, r % 2 ? a : b); A.ruta(0, y, W, 1, fog); for (let x = (r * 37) % 50; x < W; x += 50) A.ruta(x, y, 1, 10, fog); for (let n = 0; n < 4; n++) A.ruta(brus(n, r) * W, y + 3 + brus(n, r, 2) * 4, 7, 1, blanda(a, fog, 0.35)); }
    for (let y = 0; y < 6; y++) A.ruta(0, VAGGH + y, W, 1, KANT, 66 - y * 10);
    if (matta) { const r = [F.rod, F.hav, F.bla, F.plommon, F.rod][i], w = Math.min(W - 40, 70 + matta * 9), h = Math.min(H - VAGGH - 40, 62 + matta * 9), X = Math.round((W - w) / 2), Y = Math.round(VAGGH + (H - VAGGH) * 0.44 - h / 2) + 6; A.rund(X, Y, w, h, r[3]); A.rund(X + 2, Y + 2, w - 4, h - 4, F.guld[2]); A.rund(X + 4, Y + 4, w - 8, h - 8, r[2]); for (let y = Y + 12; y < Y + h - 10; y += 14) for (let x = X + 12 + ((y - Y) % 28 > 13 ? 7 : 0); x < X + w - 10; x += 14) { A.satt(x, y - 1, r[1]); A.ruta(x - 1, y, 3, 1, r[1]); A.satt(x, y + 1, r[1]); } for (let x = X + 2; x < X + w - 2; x += 3) { A.ruta(x, Y - 2, 1, 2, F.guld[1]); A.ruta(x, Y + h, 1, 2, F.guld[2]); } }
  });
}
// ---------- gästerna ----------
let nr = 1; const slump = (a, b) => a + Math.random() * (b - a);
export class Folket {
  constructor() { this.l = []; this.vanta = 0; }
  steg(dt, hall, sal, W, H, T) {
    const platser = Object.entries(PLATS[sal]).filter(([k]) => hall.igang(k) || (k === 'korsbar' && hall.S.har.korsbar)).map(([k, p]) => ({ k, x: p[0] * W, y: VAGGH + p[1] * (H - VAGGH) + 12 })), tak = Math.min(7, 2 + platser.length); this.vanta -= dt; const har = this.l.filter((g) => g.sal === sal);
    if (this.vanta <= 0 && har.length < tak && platser.length) { this.vanta = slump(0.7, 2.6); const fran = Math.random() < 0.5 ? -14 : W + 14; this.l.push({ nr: (nr = nr * 7 + 3 & 1023), sal, x: fran, y: slump(VAGGH + (H - VAGGH) * 0.5, H - 16), gor: 'ga', mal: platser[Math.floor(Math.random() * platser.length)], fart: slump(20, 30), t: 0, varv: 1 + Math.floor(Math.random() * 3), glad: 0 }); }
    for (const g of [...this.l]) {
      if (g.sal !== sal) { this.l.splice(this.l.indexOf(g), 1); continue; } g.t += dt; g.glad = Math.max(0, g.glad - dt);
      if (g.gor === 'ga') { const dx = g.mal.x + (g.sida ??= slump(-7, 7)) - g.x, dy = g.mal.y - g.y, l = Math.hypot(dx, dy); if (l < 2) { if (g.mal.ut) { this.l.splice(this.l.indexOf(g), 1); continue; } g.gor = 'spela'; g.kvar = slump(4, 9); } else { g.x += dx / l * g.fart * dt; g.y += dy / l * g.fart * dt; g.upp = dy < -Math.abs(dx); } }
      else if (g.gor === 'spela') { g.kvar -= dt; if (g.kvar <= 0) { if (Math.random() < 0.55) g.glad = 1.3; g.gor = 'ga'; g.sida = undefined; g.varv--; g.mal = g.varv > 0 && platser.length ? platser[Math.floor(Math.random() * platser.length)] : { x: Math.random() < 0.5 ? -16 : W + 16, y: slump(VAGGH + (H - VAGGH) * 0.6, H - 12), ut: 1 }; } }
    } if (this.l.length > 12) this.l.length = 12;
  }
}
const klocka = (g, x, y, w, del) => { g.fillStyle = css(KANT); g.fillRect(x - 1, y - 1, w + 2, 6); g.fillStyle = css(F.plommon[2]); g.fillRect(x, y, w, 4); g.fillStyle = css(F.guld[2]); g.fillRect(x, y, Math.round(w * del), 4); g.fillStyle = css(F.guld[0]); g.fillRect(x, y, Math.round(w * del), 1); };
// ritar en sal vid x-läget ox. Svarar med tryckytorna: [{k, x, y, w, h, slag}]
export function ritaSal(g, i, ox, oy, W, H, hall, folk, T, nu = Date.now()) {
  const ytor = [], oppen = i < hall.salar, bl = Math.floor(T * 2.2) % 2, S = hall.S, golv = H - VAGGH; g.drawImage(rum(i, W, H, Math.min(8, (hall.igang('matta') ? hall.steg('matta') : 0)) - i > 0 ? Math.min(8, (hall.igang('matta') ? hall.steg('matta') : 0)) - i : 0, (hall.igang('skylt') ? hall.steg('skylt') : 0), 0), ox, oy);
  const L = (hall.igang('lampor') ? hall.steg('lampor') : 0); if (L && oppen) for (let x = 0; x < W; x += 9) { const y = 5 + Math.round(Math.sin(x / W * Math.PI * 3) * 3 + 3); g.fillStyle = css(F.plommon[4]); g.fillRect(ox + x, oy + y, 9, 1); const c = [F.guld, F.rosa, F.hav, F.bla][(x / 9) % Math.min(4, 1 + (L >> 1))]; g.fillStyle = css((x / 9 + bl) % 2 ? c[0] : c[2]); g.fillRect(ox + x + 3, oy + y + 1, 3, 3); }
  const saker = [];
  for (const [k, p] of Object.entries(PLATS[i])) {
    const M = MASKINER[k], har = k === 'korsbar' ? S.har.korsbar : hall.steg(k); if (!har && !(M && hall.lage(k) === 'kop') && !(M && k !== 'korsbar' && oppen && M.sal === i && KOP[k][1].s - hall.stjarnor < 14)) continue; const x = Math.round(p[0] * W), y = Math.round(VAGGH + p[1] * golv), lagas = hall.lagas(k); saker.push({ y, rita: () => {
      if (!har || lagas) { const b = pryl(har ? k : 'lucka', 0, 1); if (har) { g.globalAlpha = 0.45; } g.drawImage(b, ox + x - (b.width >> 1), oy + y - b.height); g.globalAlpha = 1; if (har) { const l = pryl('lucka'); g.drawImage(l, ox + x - (l.width >> 1), oy + y - l.height + 2); klocka(g, ox + x - 14, oy + y - l.height - 6, 28, Math.max(0, Math.min(1, (nu - lagas.start) / (lagas.slut - lagas.start)))); } ytor.push({ k, slag: har ? 'lagas' : 'kop', x: x - 18, y: y - 42, w: 36, h: 46 }); return; }
      const b = pryl(BILD[k] || k, M || k === 'korsbar' ? (Math.floor(T * 2.2 + x) % 2) : Math.floor(T * 1.3 + x) % 2, har); g.fillStyle = 'rgba(30,16,24,.28)'; g.fillRect(ox + x - (b.width >> 1) + 2, oy + y - 2, b.width - 2, 4); g.drawImage(b, ox + x - (b.width >> 1), oy + y - b.height);
      if (S.lager[k] > 0) { const d = djurbild(['puddle.0', 'crumb.3', 'moth.2'][x % 3], 0); g.drawImage(d, ox + x + (b.width >> 1) - 16, oy + y - 22); }
      if (k in hall.del) { const n = hall.iLadan(k), del = n / (hall.inkomst * hall.del[k] * 3.4); if (del > 0.12) { const h = Math.min(4, 1 + Math.floor(del * 3)), gx = ox + x - 6, gy = oy + y - b.height - 7 - Math.round(Math.abs(Math.sin(T * 2.6 + x)) * 2); for (let j = 0; j < h; j++) g.drawImage(mynt(j === h - 1 ? Math.floor(T * 6 + x) % 6 : 0), gx + (j % 2), gy - j * 3); } ytor.push({ k, slag: 'maskin', x: x - Math.max(22, b.width >> 1), y: y - b.height - 12, w: Math.max(44, b.width), h: b.height + 14, mynt: del > 0.12 }); } else ytor.push({ k, slag: 'inredning', x: x - 22, y: y - 44, w: 44, h: 46 });
    } });
  }
  if (folk) for (const q of folk.l) if (q.sal === i) saker.push({ y: q.y, rita: () => { const b = gast(q.nr, q.gor === 'ga' ? Math.floor(q.t * 7) % 4 : 0, q.gor === 'spela' ? q.glad <= 0 : q.upp, q.glad > 0); g.fillStyle = 'rgba(30,16,24,.25)'; g.fillRect(Math.round(ox + q.x - 6), Math.round(oy + q.y - 1), 12, 2); g.drawImage(b, Math.round(ox + q.x - 10), Math.round(oy + q.y - 28)); } });
  // gästen som önskar sig ett gosedjur står längst fram i första salen
  const v = S.onskan.vem; if (i === 0 && v) { const x = Math.round(W * 0.5), y = H - 14; saker.push({ y, rita: () => { const kan = hall.kanGe(), b = gast(v.gast + 40, 0, false, kan && bl > 0); g.fillStyle = 'rgba(30,16,24,.25)'; g.fillRect(ox + x - 6, oy + y - 1, 12, 2); g.drawImage(b, ox + x - 10, oy + y - 28); const p = bild(`bubbla:${kan}`, 38, 40, (A) => { A.rund(1, 1, 36, 33, kan ? F.gron[1] : F.gradde[0]); A.rund(3, 3, 32, 29, F.gradde[0]); A.fyrkant([[14, 33], [23, 33], [18, 38]], kan ? F.gron[1] : F.gradde[0]); A.kontur(); }), py = oy + y - 68 - (kan ? bl : 0); g.drawImage(p, ox + x + 2, py); g.drawImage(djurbild(v.id, 0), ox + x + 5, py + 2); } }); ytor.push({ k: 'onskan', slag: 'onskan', x: x - 14, y: y - 70, w: 58, h: 74 }); }
  saker.sort((a, b) => a.y - b.y).forEach((s) => s.rita());
  if (!oppen) { g.fillStyle = 'rgba(40,22,34,.74)'; g.fillRect(ox, oy, W, H); const y = oy + Math.round(VAGGH + golv * 0.46); for (const x of [0.12, 0.5, 0.88]) { const X = ox + Math.round(x * W); g.fillStyle = css(F.guld[3]); g.fillRect(X - 2, y - 22, 4, 26); g.fillStyle = css(F.guld[1]); g.fillRect(X - 3, y - 25, 6, 4); g.fillRect(X - 5, y + 3, 10, 2); } g.fillStyle = css(F.rod[1]); for (let x = 0.12 * W; x < 0.88 * W; x++) { const t = ((x / W - 0.12) % 0.38) / 0.38; g.fillRect(Math.round(ox + x), Math.round(y - 18 + Math.sin(t * Math.PI) * 9), 1, 3); } }
  return ytor;
}
export const mynt = (r = 0) => bild(`mynt:${r}`, 13, 13, (A) => { const w = [5, 4, 2.4, 1, 2.4, 4][r]; A.boll(6.5, 6.5, w, 5, F.guld); if (w > 2) { A.ruta(6, 4, 1, 5, F.guld[3]); A.ruta(5, 4, 1, 5, F.guld[0]); } A.kontur(); });
export { marlo };
