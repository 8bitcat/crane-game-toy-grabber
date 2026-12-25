// Ritbordet: allt i Toy Grabber ritas här i bildpunkter. En bildpunkt är alltid 2×2 skärmpunkter. Ljuset kommer uppifrån vänster.
export const KANT = 0x2a1c1e;
export const F = {
  tra: [0xe8b878, 0xc98e52, 0xa46a3a, 0x7c4a2a, 0x56321e], rod: [0xe08a68, 0xc8644a, 0xa8503f, 0x843834, 0x5c2630], plommon: [0x7a4a62, 0x5a3450, 0x482a40, 0x3a2230, 0x281722],
  gradde: [0xfff8ec, 0xfff0d2, 0xecd6ae, 0xc8aa82, 0x9a7a5c], guld: [0xfff2b0, 0xf8d468, 0xf2b440, 0xc4822e, 0x8a5424], hav: [0x9ce0cc, 0x62bcaa, 0x3f9c94, 0x2c7078, 0x204c58],
  sten: [0xd8d0c0, 0xb0a898, 0x8a8278, 0x645e58, 0x443e3c], bla: [0xc4e2f6, 0x86b8e4, 0x5a90cc, 0x3d6ca4, 0x284a78], rosa: [0xffd0cc, 0xf4a0a4, 0xdc7084, 0xb04c68, 0x7a3250], gron: [0xc8e07c, 0x94c25a, 0x67a04a, 0x48783e, 0x305434], lila: [0xdcc0ee, 0xb48ed8, 0x8a64b8, 0x644690, 0x442e66],
};
const klamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const blanda = (a, b, t) => { let ut = 0; for (const s of [16, 8, 0]) { const x = (a >> s) & 255, y = (b >> s) & 255; ut |= Math.round(x + (y - x) * t) << s; } return ut; };
export const css = (c) => '#' + c.toString(16).padStart(6, '0');
export const brus = (x, y = 0, s = 0) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
// en ramp i fem toner ur nyans, mättnad och ljushet: ljuset dras mot gult och skuggan mot lila
export function ramp(h, s, l) { const ut = []; for (const [dh, ds, dl] of [[0.22, -4, 15], [0.1, 0, 7], [0, 0, 0], [-0.12, 3, -13], [-0.24, 2, -27]]) { const mot = dh >= 0 ? 50 : 285, d = ((mot - h + 540) % 360) - 180; ut.push(hsl(h + d * Math.abs(dh), klamp(s + ds, 0, 92), klamp(l + dl, 9, 95))); } return ut; }
function hsl(h, s, l) { h = ((h % 360) + 360) % 360; s /= 100; l /= 100; const a = s * Math.min(l, 1 - l), f = (n) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return (f(0) << 16) | (f(8) << 8) | f(4); }

export class Ark {
  constructor(w, h) { this.w = w; this.h = h; this.p = new Int32Array(w * h).fill(-1); this.a = new Uint8Array(w * h); }
  satt(x, y, c, a = 255) { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h || c < 0) return; const i = y * this.w + x; if (a >= 255 || this.p[i] < 0) { this.p[i] = c; this.a[i] = a; } else this.p[i] = blanda(this.p[i], c, a / 255); }
  las(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? -1 : this.p[y * this.w + x]; }
  sudda(x, y, w = 1, h = 1) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < this.w && j < this.h) { this.p[j * this.w + i] = -1; this.a[j * this.w + i] = 0; } }
  ruta(x, y, w, h, c, a) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.satt(x + i, y + j, c, a); }
  // en låda med ljus kant uppe och till vänster och mörk nere och till höger
  lada(x, y, w, h, r, o = 1) { this.ruta(x, y, w, h, r[o + 1]); this.ruta(x, y, w, 1, r[o]); this.ruta(x, y, 1, h, r[o]); this.ruta(x, y + h - 1, w, 1, r[o + 2]); this.ruta(x + w - 1, y, 1, h, r[o + 2]); }
  rund(x, y, w, h, c) { this.ruta(x + 1, y, w - 2, h, c); this.ruta(x, y + 1, w, h - 2, c); }
  linje(x0, y0, x1, y1, c, tjock = 1) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1, o = Math.floor((tjock - 1) / 2); for (let i = 0; i <= n; i++) this.ruta(Math.round(x0 + (x1 - x0) * i / n) - o, Math.round(y0 + (y1 - y0) * i / n) - o, tjock, tjock, c); }
  // en rund form med platta toner. skilj = mörk linje där formen ligger ovanpå något annat
  boll(cx, cy, rx, ry, r, { vrid = 0, skilj = false, klipp = null, platt = 0 } = {}) {
    const R = Math.ceil(Math.max(rx, ry)) + 1, co = Math.cos(vrid), si = Math.sin(vrid), inne = (x, y) => { const u = (x * co + y * si) / rx, v = (-x * si + y * co) / ry; return u * u + v * v; }, X = Math.floor(cx), Y = Math.floor(cy);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const x = X + i + 0.5 - cx, y = Y + j + 0.5 - cy, d = inne(x, y); if (d > 1 || (klipp && !klipp(x, y))) continue;
      let ton = 2; if (!platt) { const l = (-x / rx * 0.55 - y / ry * 0.8) * 0.72 + (1 - d) * 0.28; ton = l > 0.66 ? 0 : l > 0.36 ? 1 : l > -0.26 ? 2 : l > -0.58 ? 3 : 3; } else ton = platt;
      const c = r[ton]; if (skilj && this.las(X + i, Y + j) >= 0 && (inne(x + 1, y) > 1 || inne(x - 1, y) > 1 || inne(x, y + 1) > 1 || inne(x, y - 1) > 1)) this.satt(X + i, Y + j, blanda(r[4], KANT, 0.15)); else this.satt(X + i, Y + j, c);
    }
  }
  fyrkant(pts, c) { let y0 = 1e9, y1 = -1e9; for (const [, y] of pts) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); } for (let y = Math.floor(y0); y <= y1; y++) { const xs = []; for (let i = 0; i < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length], t = y + 0.5; if ((ay <= t && by > t) || (by <= t && ay > t)) xs.push(ax + (t - ay) / (by - ay) * (bx - ax)); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) this.satt(x, y, typeof c === 'function' ? c(x, y) : c); } }
  // en bildpunkt mörk kant runt allt som är ritat, i en mörkare ton av grannen
  kontur(styrka = 0.42) { const { w, h, p, a } = this, f = p.slice(), g = a.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (f[i] >= 0 && g[i] > 250) continue; for (const [u, v] of [[0, 1], [0, -1], [-1, 0], [1, 0]]) { const X = x + u, Y = y + v; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = Y * w + X; if (f[j] < 0 || g[j] < 250) continue; p[i] = blanda(blanda(0, f[j], styrka), KANT, 0.4); a[i] = 255; break; } } return this; }
  skugga(cx, cy, rx, ry, a = 70) { for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) if ((i * i) / (rx * rx + 0.5) + (j * j) / (ry * ry + 0.5) <= 1) this.satt(cx + i, cy + j, 0x1e1418, a); }
  lagg(ark, x, y, spegel = false) { for (let j = 0; j < ark.h; j++) for (let i = 0; i < ark.w; i++) { const k = j * ark.w + i; if (ark.p[k] >= 0) this.satt(x + (spegel ? ark.w - 1 - i : i), y + j, ark.p[k], ark.a[k]); } return this; }
  duk() { const c = document.createElement('canvas'); c.width = this.w; c.height = this.h; const g = c.getContext('2d'), im = g.createImageData(this.w, this.h); for (let i = 0; i < this.p.length; i++) { const v = this.p[i]; if (v < 0) continue; im.data[i * 4] = v >> 16; im.data[i * 4 + 1] = (v >> 8) & 255; im.data[i * 4 + 2] = v & 255; im.data[i * 4 + 3] = this.a[i]; } g.putImageData(im, 0, 0); return c; }
}
// bilder ritas en gång och sparas. Kartan hålls under ett tak, så att minnet inte växer
const MINNE = new Map(); let tak = 900;
export function bild(nyckel, w, h, rita) { let c = MINNE.get(nyckel); if (c) return c; const A = new Ark(w, h); rita(A); c = A.duk(); if (MINNE.size > tak) for (const k of [...MINNE.keys()].slice(0, 200)) MINNE.delete(k); MINNE.set(nyckel, c); return c; }
