// Klon: högen av gosedjur, gripet, gunget och luckan. Ren simulering i bildpunkter, utan skärm och utan slump.
// Utfallet avgörs bara av var klon släpps och hur lugnt den styrs. Ingen dold chans finns, och pengar ändrar ingenting här.
import { LADA, KLOR } from './balans.js';

const DT = 1 / 120, G = 420, HALV = Math.PI / 2;
const klamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export class Maskin {
  // djur = [{id, r, tung, spanne}], klo = nyckel i KLOR
  constructor({ djur = [], klo = 'massing', slump = Math.random } = {}) {
    this.slump = slump; this.djur = []; this.vunna = []; this.handelser = []; this.kvar = 0; this.still = 0; this.t = 0;
    this.byt(klo); this.x = LADA.hem; this.y = LADA.uppe; this.vx = 0; this.mal = null; this.at = 0; this.lage = 'sikta'; this.gap = 1; this.tag = []; this.vinkel = 0; this.vv = 0;
    djur.forEach((d, i) => this.fyllPa(d, 16 + (i * 37) % (LADA.vagg - 34), LADA.h - 20 - Math.floor(i / 5) * 24)); for (let i = 0; i < 260; i++) this.fysik(DT * 1.5); for (const d of this.djur) { d.vx = d.vy = 0; } this.handelser.length = 0;
  }
  byt(klo) { this.kloNamn = klo; this.klo = KLOR[klo]; }
  fyllPa(d, x = 20 + this.slump() * (LADA.vagg - 44), y = -14) { const q = { ...d, x, y, px: x, py: y, vx: 0, vy: 0, v: (this.slump() - 0.5) * 0.7, m: d.r * d.r * (d.tung ? 1.7 : 1) }; this.djur.push(q); this.still = 0; return q; }
  sag(vad, d) { this.handelser.push([vad, d]); }
  // ---------- spelarens knappar ----------
  styr(at) { this.at = at; if (at) this.mal = null; }
  dra(x) { this.mal = klamp(x, LADA.min, LADA.max); }
  slapp() { if (this.lage !== 'sikta') return false; this.lage = 'ner'; this.at = 0; this.mal = null; this.vx = 0; this.sag('ner'); return true; }
  get bar() { return this.tag[0] || null; }
  // var skuggan ligger: översta ytan rakt under klon
  marken(x = this.x) { let y = LADA.h; for (const d of this.djur) { const dx = Math.abs(d.x - x); if (dx < d.r && !this.tag.includes(d)) y = Math.min(y, d.y - Math.sqrt(d.r * d.r - dx * dx)); } return y; }
  // ---------- ett steg ----------
  steg(dt) { this.kvar = Math.min(0.1, this.kvar + dt); while (this.kvar >= DT) { this.kvar -= DT; this.t += DT; this.klon(DT); this.fysik(DT); } const h = this.handelser; this.handelser = []; return h; }
  sidled(dt, fart, gas) {
    let vill = this.at * fart; if (this.mal != null) { const d = this.mal - this.x; vill = Math.abs(d) < 0.4 ? 0 : Math.sign(d) * Math.min(fart, Math.sqrt(2 * gas * 0.55 * Math.abs(d))); }
    const f = this.vx; this.vx += klamp(vill - this.vx, -gas * dt, gas * dt); this.x += this.vx * dt; if (this.x < LADA.min || this.x > LADA.max) { this.x = klamp(this.x, LADA.min, LADA.max); this.vx = 0; } return (this.vx - f) / dt;
  }
  klon(dt) {
    const K = this.klo; let a = 0;
    if (this.lage === 'sikta') a = this.sidled(dt, LADA.siktfart, LADA.siktgas);
    else if (this.lage === 'ner') {
      this.y += LADA.nerfart * dt; const stopp = Math.min(this.marken(), this.marken(this.x - 4), this.marken(this.x + 4)) - LADA.kropp;
      if (this.y >= Math.min(stopp, LADA.h - LADA.arm - 3)) { this.lage = 'grip'; this.vila = 0.42; this.sag('stang'); this.ta(); }
    } else if (this.lage === 'grip') {
      this.gap = Math.max(0, this.gap - dt / 0.34); this.vila -= dt; if (this.vila <= 0) this.lage = 'upp';
    } else if (this.lage === 'upp') {
      this.y -= LADA.uppfart * dt; if (this.y <= LADA.uppe) { this.y = LADA.uppe; if (this.tag.length) { this.lage = 'bar'; this.barT = 0; this.sag('bar'); } else { this.lage = 'hem'; } }
      this.slit(dt, 0.5);
    } else if (this.lage === 'bar') {
      this.barT += dt; if (this.barT > LADA.sjalv && !this.at && this.mal == null) this.mal = LADA.lucka; a = this.sidled(dt, LADA.barfart * (K.fart || 1), LADA.bargas); this.slit(dt, 1);
      if (!this.tag.length) { this.lage = 'hem'; this.vila = 0.35; } else if (this.x >= LADA.lucka - 1.5) { this.oppna(); }
    } else if (this.lage === 'oppen') { this.gap = Math.min(1, this.gap + dt / 0.2); this.vila -= dt; if (this.vila <= 0) this.lage = 'hem'; } else if (this.lage === 'hem') {
      this.gap = Math.min(1, this.gap + dt / 0.3); this.mal = LADA.hem; a = this.sidled(dt, LADA.siktfart * 1.3, LADA.siktgas);
      if (Math.abs(this.x - LADA.hem) < 1) { this.vx = 0; this.mal = null; this.at = 0; this.lage = 'sikta'; this.sag('klar'); }
    }
    // gunget: en pendel som drivs av klons egna ryck
    const L = LADA.arm + 3; this.vv += (-(G / L) * Math.sin(this.vinkel) * 0.62 - (a / L) * Math.cos(this.vinkel) * (K.gung || 1)) * dt; this.vv *= Math.exp(-(this.lage === 'bar' || this.lage === 'upp' ? LADA.dampning : 6) * dt); this.vinkel = klamp(this.vinkel + this.vv * dt, -1.25, 1.25);
    this.tag.forEach((d, i) => { const n = this.tag.length > 1 ? (i ? 7 : -7) : 0, vx = this.x + Math.sin(this.vinkel) * L + n + (d.sned || 0) * 0.5, vy = this.y + Math.cos(this.vinkel) * L; const f = Math.min(1, dt * (this.lage === 'grip' ? 5 : 14)); d.px = d.x; d.py = d.y; d.x += (vx - d.x) * f; d.y += (vy - d.y) * f; if (this.lage === 'bar') { d.x = vx; d.y = vy; } d.v += (this.vinkel * -0.8 - d.v) * f; });
  }
  // vilka gosedjur hamnar mellan klorna? Mitt i klon = fast grepp, ute i kanten = löst
  ta() {
    const K = this.klo, nara = this.djur.map((d) => ({ d, dx: Math.abs(d.x - this.x), magnet: K.magnet && d.spanne ? K.magnet : 0 })).filter((q) => q.d.y - this.y < LADA.arm + 11 && q.d.y > this.y && q.dx <= K.rack + q.magnet).sort((p, q) => p.dx - p.magnet - (q.dx - q.magnet)).slice(0, K.antal || 1);
    this.tag = nara.map((q) => q.d); if (!nara.length) { this.sag('tom'); return; }
    this.grepp = Math.min(...nara.map((q) => Math.max(0.06, 1 - 0.9 * (Math.max(0, q.dx - q.magnet - (K.plan || 0)) / (K.rack - (K.plan || 0))) ** 1.2 - (q.d.tung ? K.tungt ?? 0.14 : 0)))); this.hall = 0.12 + this.grepp * 0.88; for (const q of nara) q.d.sned = q.d.x - this.x; this.sag('tog', { grepp: this.grepp, antal: nara.length });
  }
  // priset glider när klon gungar mer än greppet tål. Mätaren visar exakt det här talet
  slit(dt, k) {
    if (!this.tag.length) return; const tal = LADA.tal[0] + LADA.tal[1] * this.grepp + (this.klo.tal || 0); this.hall -= (Math.max(0, Math.abs(this.vinkel) - tal) * LADA.slit + (this.grepp < 0.24 ? 0.34 : 0)) * k * dt;
    if (this.hall <= 0) { for (const d of this.tag) { d.vx = this.vx * 0.6; d.vy = 0; } this.still = 0; this.sag('tappade', this.tag[0]); this.tag = []; this.gap = 0.5; if (this.lage === 'bar') { this.lage = 'hem'; } }
  }
  oppna() { this.still = 0; for (const d of this.tag) { d.vx = 0; d.vy = 10; d.x = klamp(d.x, LADA.vagg + d.r - 2, LADA.b - d.r + 2); d.vinst = 1; } this.tag = []; this.lage = 'oppen'; this.vila = 0.7; this.at = 0; this.mal = null; this.vx = 0; this.sag('oppnar'); }
  // ---------- högen: cirklar med friktion ----------
  // ligger allt stilla och ingen klo är nere vilar högen, så att telefonen slipper räkna på den
  fysik(dt) {
    if (this.lage === 'ner' || this.lage === 'grip' || this.lage === 'upp') this.still = 0; else if (this.still > 24) return;
    const D = this.djur, fri = (d) => !this.tag.includes(d); for (const d of D) if (fri(d)) { d.vy += G * dt; d.px = d.x; d.py = d.y; d.x += d.vx * dt; d.y += d.vy * dt; }
    const klor = this.lage === 'ner' || this.lage === 'grip' || this.lage === 'upp' ? [-1, 1].map((s) => ({ x: this.x + s * (4 + this.gap * (this.klo.halv - 4)), y: this.y + LADA.arm + 3, r: 1.8 })) : [];
    for (let n = 0; n < 6; n++) {
      for (let i = 0; i < D.length; i++) for (let j = i + 1; j < D.length; j++) {
        const a = D[i], b = D[j], dx = b.x - a.x, dy = b.y - a.y, r = a.r + b.r - 1; if (dx > r || dx < -r || dy > r || dy < -r) continue; const l2 = dx * dx + dy * dy; if (l2 >= r * r || l2 < 1e-6) continue;
        const l = Math.sqrt(l2), o = r - l, nx = dx / l, ny = dy / l, wa = fri(a) ? 1 / a.m : 0, wb = fri(b) ? 1 / b.m : 0, w = wa + wb; if (!w) continue; a.x -= nx * o * wa / w; a.y -= ny * o * wa / w; b.x += nx * o * wb / w; b.y += ny * o * wb / w;
        const tx = -ny, ty = nx, glid = ((b.x - b.px) - (a.x - a.px)) * tx + ((b.y - b.py) - (a.y - a.py)) * ty, f = klamp(glid, -o * 1.2 - 0.02, o * 1.2 + 0.02) * 0.6; a.x += tx * f * wa / w; a.y += ty * f * wa / w; b.x -= tx * f * wb / w; b.y -= ty * f * wb / w; a.v += f * 0.03 * (wa ? 1 : 0); b.v += f * 0.03 * (wb ? 1 : 0);
      }
      for (const d of D) {
        if (!fri(d)) continue; for (const k of klor) { const dx = d.x - k.x, dy = d.y - k.y, r = d.r + k.r - 2; if (dx * dx + dy * dy < r * r) { const l = Math.hypot(dx, dy) || 1; d.x += dx / l * (r - l) * 0.5; d.y += dy / l * (r - l) * 0.5; } }
        const iLuckan = d.vinst || d.x > LADA.vagg; if (!iLuckan && d.y > LADA.h - d.r) { d.y = LADA.h - d.r; d.x -= (d.x - d.px) * 0.35; } if (d.x < d.r) d.x = d.r; if (d.x > LADA.b - d.r) d.x = LADA.b - d.r;
        const topp = LADA.h - LADA.kant; if (d.y > topp) { if (iLuckan) { if (d.x < LADA.vagg + d.r - 2) d.x = LADA.vagg + d.r - 2; } else if (d.x > LADA.vagg - d.r) d.x = LADA.vagg - d.r; } else { const dx = d.x - LADA.vagg, dy = d.y - topp; if (dx * dx + dy * dy < d.r * d.r) { const l = Math.hypot(dx, dy) || 1; d.x += dx / l * (d.r - l); d.y += dy / l * (d.r - l); } }
      }
    }
    let fart = 0; for (const d of D) if (fri(d)) { d.vx = (d.x - d.px) / dt * 0.992; d.vy = (d.y - d.py) / dt * 0.996; const s = Math.hypot(d.vx, d.vy); if (s > fart) fart = s; if (s < 5) { d.vx *= 0.7; d.vy *= 0.7; } if (s > 420) { d.vx *= 420 / s; d.vy *= 420 / s; } d.v = klamp(d.v, -HALV * 0.8, HALV * 0.8); }
    this.still = fart < 6 ? this.still + 1 : 0; for (let i = D.length - 1; i >= 0; i--) if (D[i].y > LADA.h + 24) { const [d] = D.splice(i, 1); this.sag('vinst', d); }
  }
}

// En datorspelare med mänskliga fel. fel = hur snett den siktar (bildpunkter), lugn = hur mjukt den styr (0–1). Används av balansmätningen och proven
export function spelaGrepp(m, { fel = 3, lugn = 0.7, val = null } = {}) {
  const S = m.slump, gauss = () => (S() + S() + S() + S() - 2) * 1.22, D = m.djur.filter((d) => d.x < LADA.vagg - 6 && !m.djur.some((e) => e !== d && e.y < d.y - 8 && Math.abs(e.x - d.x) < 10)); if (!D.length) return { vinster: [], tid: 1 };
  const d = (val && val(D)) || D[Math.floor(S() * D.length)]; m.dra(d.x + gauss() * fel); let t = 0, sl = 0; const vinster = []; let tog = null;
  const kor = () => { for (const [h, x] of m.steg(1 / 60)) { if (h === 'vinst') vinster.push(x); if (h === 'tog') tog = x; } t += 1 / 60; };
  while (t < 6 && Math.abs(m.x - m.mal) > 0.5) kor(); m.slapp();
  while (t < 40) { kor(); if (m.lage === 'bar') { sl += 1 / 60; const trygg = LADA.tal[0] + LADA.tal[1] * m.grepp; if (Math.abs(m.vinkel) > trygg * (1.25 - lugn * 0.55)) m.styr(0); else m.styr(1); if (sl > 9) m.styr(1); } else if (m.lage === 'sikta') break; }
  for (let i = 0; i < 30; i++) kor(); return { vinster, tid: t, tog };
}
