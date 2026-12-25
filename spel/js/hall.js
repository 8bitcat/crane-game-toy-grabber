// Hallen: mynten, stjärnorna, maskinerna, gosedjuren, önskningarna, gåvorna och allt som väntar. Inget här ritar eller låter.
// säg(händelse, data) berättar vad som hände, så att skärmen och mätningen kan reagera.
import * as B from './balans.js';

const DYGN = 864e5, nollad = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12).getTime();
export const dagNr = (ms = Date.now()) => Math.round(nollad(new Date(ms)) / DYGN);
export const veckoNr = (ms = Date.now()) => Math.floor((dagNr(ms) + 3) / 7);            // ny vecka på måndagar
export const veckodag = (ms = Date.now()) => new Date(ms).getDay();
const slumpAv = (nr) => { let t = Math.imul(nr ^ 0x9E3779B9, 0x85EBCA6B); t ^= t >>> 13; t = Math.imul(t, 0xC2B2AE35); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };
export const FAM = Object.keys(B.FAMILJER);
export const delar = (id) => { const [f, n] = id.split('.'); return { f, n: +n }; };
export const sallsynt = (id) => (delar(id).f === 'gast' || delar(id).f === 'sydd' ? 2 : B.SALLSYNT[delar(id).n]);
export const iHogen = (id) => { const { f, n } = delar(id); return { id, r: B.FAMILJER[f]?.r || 11, tung: B.TUNG.includes(n) && !!B.FAMILJER[f], spanne: B.SPANNE.includes(n) && !!B.FAMILJER[f] }; };

const nytt = () => ({
  v: 1, mynt: B.BORJA.mynt, juvel: B.BORJA.juvel, har: { ...B.BORJAR }, bygger: [], lada: {}, lager: {}, djur: {}, sedda: [], tyg: 0, sydda: [], klo: 'massing', skal: 'massing', tapet: 'trad', hatt: 'ingen', ager: ['massing', 'trad', 'ingen'],
  kopt: [], kvitton: [], niva: 1, familjer: [], senast: Date.now(), gava: { dag: 0, nr: 0, svit: 0 }, lev: { dag: 0, kvar: 0 }, uppdrag: { dag: 0, lista: [] }, onskan: { slut: 0, klara: 0, vem: null }, tavling: { vecka: 0, bast: 0, tagna: 0 }, resenar: { vecka: 0, tagen: 0 },
  fest: { dag: 0, poang: {}, tagna: 0 }, rusning: 0, hoppat: 0, fulla: 0, vinster: 0, grepp: 0, antal: 0, guide: 0, sett: {},
});

export class Hall {
  constructor(sparat, sag = () => {}) { this.sag = sag; const n = nytt(); this.S = sparat && sparat.v === 1 ? { ...n, ...sparat } : n; for (const k of ['gava', 'lev', 'uppdrag', 'onskan', 'tavling', 'resenar', 'fest']) this.S[k] = { ...n[k], ...this.S[k] }; this.sist = Date.now(); this.rakna(); }
  spara() { this.S.senast = Date.now(); return this.S; }

  // ---------- stjärnor, nivå och inkomst ----------
  steg(k) { return this.S.har[k] || 0; }
  lagas(k) { return this.S.bygger.find((b) => b.k === k) || null; }
  igang(k) { return this.steg(k) > 0 && !(this.lagas(k) && this.steg(k) === 1); }
  rakna() {
    const S = this.S; let st = 0; for (const k in B.ALLT) st += Math.max(0, this.steg(k) - (B.BORJAR[k] || 0)); this.stjarnor = st;
    const egen = {}; let alla = 0, maskin = 0; for (const k in B.ALLT) { let s = 0; for (let n = (B.BORJAR[k] || 0) + 1; n <= this.steg(k); n++) if (!(n === 1 && this.lagas(k))) s += B.okning(k, n); alla += s; if (B.MASKINER[k] && this.igang(k)) { egen[k] = s + (k === 'klassisk' ? B.INKOMST : 0); maskin += egen[k]; } }
    this.grund = B.INKOMST + alla; this.bonus = (1 + this.hyllan * B.HYLLBONUS) * (1 + (this.ager('goldenclaw') ? B.KOPEN.goldenclaw.inkomst : 0)) * (S.har.korsbar ? 1 + B.KORSBARSBONUS : 1);
    this.inkomst = this.grund * this.bonus; this.del = {}; for (const k in egen) this.del[k] = egen[k] / maskin; if (S.har.korsbar) { const d = B.KORSBARSBONUS / (1 + B.KORSBARSBONUS); for (const k in this.del) this.del[k] *= 1 - d; this.del.korsbar = d; }
    const n = B.nivaVid(st); while (S.niva < n) { S.niva++; this.farJuvel(B.JUVEL.niva, 'niva'); this.sag('niva', { n: S.niva }); }
  }
  get maskiner() { return Object.keys(this.del); }
  oppet(vad) { return this.stjarnor >= (B.OPPNAR[vad] ?? 0); }
  get salar() { return B.SALAR.filter((s) => this.stjarnor >= s).length; }
  nasta() { const S = this.S, n = S.niva; return n >= B.NIVAER.length ? { fran: B.NIVAER.at(-1), till: B.SISTA, har: this.stjarnor } : { fran: B.NIVAER[n - 1], till: B.NIVAER[n], har: this.stjarnor }; }
  minuter(m) { return Math.max(1, Math.round(this.inkomst * m)); }

  // ---------- valutorna ----------
  farMynt(n, vad) { n = Math.round(n); if (n <= 0) return 0; this.S.mynt += n; this.sag('mynt', { n, vad }); return n; }
  farJuvel(n, vad) { if (n <= 0) return 0; this.S.juvel += n; this.sag('juvel', { n, vad }); return n; }
  betalaJuvel(n, vad) { if (this.S.juvel < n) return false; this.S.juvel -= n; this.sag('juvelut', { n, vad }); return true; }

  // ---------- tiden: lådorna fylls medan spelet är öppet ----------
  tick(nu = Date.now()) {
    const dt = Math.max(0, Math.min(5, (nu - this.sist) / 1000)); this.sist = nu; const S = this.S, tak = this.inkomst * B.BORTA.tak;
    for (const k of this.maskiner) { let f = 1; if (S.lager[k] > 0) { S.lager[k] = Math.max(0, S.lager[k] - dt); f += B.LAGER.okning; } S.lada[k] = Math.min(tak * this.del[k], (S.lada[k] || 0) + this.inkomst * this.del[k] * f * dt / 60); }
    for (const b of [...S.bygger]) if (b.slut <= nu) this.fardig(b); const u = S.onskan; if (!u.vem && this.oppet('onskan') && nu > u.slut) this.nyOnskan();
  }
  fardig(b) { const S = this.S; S.bygger = S.bygger.filter((x) => x !== b); this.rakna(); this.sag('klart', { k: b.k }); }
  iLadan(k) { return Math.floor(this.S.lada[k] || 0); }
  get iLadorna() { return this.maskiner.reduce((s, k) => s + this.iLadan(k), 0); }
  tom(k) { const n = this.iLadan(k); if (n < 1) return 0; this.S.lada[k] = 0; this.gor('lador'); return this.farMynt(n, 'lada'); }
  tomAlla() { let n = 0; for (const k of this.maskiner) { n += this.iLadan(k); this.S.lada[k] = 0; } if (n) { this.gor('lador', this.maskiner.length > 2 ? 2 : 1); this.farMynt(n, 'lada'); } return n; }
  // tillbaka i hallen: lådorna har fyllts i fyra timmar (åtta med nattchefen). ger vad som kom in och vad som inte fick plats
  borta(nu = Date.now()) {
    const S = this.S, h = Math.max(0, nu - S.senast) / 36e5; this.sist = nu; this.nyDag(nu); if (h < 0.05) { this.tick(nu); return { n: 0, missat: 0, full: false }; }
    const chef = this.ager('nightmanager'), max = chef ? B.BORTA.chef : B.BORTA.timmar, t = Math.min(h, max), bas = this.inkomst * B.BORTA.minuter / B.BORTA.timmar; let extra = 0;
    for (const k of this.maskiner) if (S.lager[k] > 0) { extra += this.del[k] * B.LAGER.okning * Math.min(1, S.lager[k] * B.LAGER.borta / B.LAGER.sek / 3600 / t); S.lager[k] = Math.max(0, S.lager[k] - h * 3600 * B.LAGER.sek / B.LAGER.borta); }
    const n = bas * t * (1 + extra); for (const k of this.maskiner) S.lada[k] = (S.lada[k] || 0) + n * this.del[k]; for (const b of [...S.bygger]) if (b.slut <= nu) this.fardig(b);
    const full = !chef && h >= max; if (full) S.fulla++; S.senast = nu; const r = { n: Math.round(n), timmar: t, full, missat: full ? Math.round(bas * Math.min(4, h - max)) : 0 }; this.sag('borta', r); if (chef) { const alla = this.tomAlla(); r.tomt = alla; } return r;
  }

  // ---------- hyllan med köp ----------
  lage(k) { const n = this.steg(k) + 1; if (n > B.topp(k)) return 'max'; if (this.lagas(k)) return 'lagas'; return this.stjarnor >= B.KOP[k][n].s ? 'kop' : 'last'; }
  pris(k) { return B.pris(k, this.steg(k) + 1); }
  kravs(k) { return B.KOP[k][this.steg(k) + 1]?.s ?? Infinity; }
  byggtid(k) { return Math.round((B.ALLT[k].tid || 0) * (1 - B.TEKNIKER * this.steg('tekniker'))); }
  kopa(k, nu = Date.now()) {
    if (this.lage(k) !== 'kop') return null; const S = this.S, p = this.pris(k); if (S.mynt < p) return null; S.mynt -= p; const fore = this.stjarnor, n = (S.har[k] = this.steg(k) + 1);
    if (n === 1 && B.ALLT[k].tid) S.bygger.push({ k, start: nu, slut: nu + this.byggtid(k) * 1000 }); this.rakna(); if (B.KLOR[k] && n === 1) S.klo = k; this.sag('kopt', { k, n, p }); this.oppnat(fore); return { n, p };
  }
  // vad som blev nytt när stjärnorna steg
  oppnat(fore) { for (const [k, s] of Object.entries(B.OPPNAR)) if (s > fore && s <= this.stjarnor) this.sag('oppnar', { vad: k }); for (const f of FAM) if (B.FAMILJER[f].s > fore && B.FAMILJER[f].s <= this.stjarnor) this.sag('oppnar', { vad: 'familj', f }); B.SALAR.forEach((s, i) => { if (i && s > fore && s <= this.stjarnor) this.sag('oppnar', { vad: 'sal', i }); }); }
  hoppPris(b, nu = Date.now()) { return this.S.hoppat ? B.hoppPris((b.slut - nu) / 1000) : 0; }
  hoppa(k, nu = Date.now()) { const b = this.lagas(k); if (!b) return false; const p = this.hoppPris(b, nu); if (p && !this.betalaJuvel(p, 'hopp')) return false; this.S.hoppat++; this.fardig(b); return true; }

  // ---------- gosedjuren ----------
  get hyllan() { return this.S ? Object.keys(this.S.djur).filter((id) => B.FAMILJER[delar(id).f] || delar(id).f === 'gast').length : 0; }
  har(id) { return this.S.djur[id] || 0; }
  dubbletter(id) { return Math.max(0, this.har(id) - 1); }
  get allaDubbletter() { return Object.keys(this.S.djur).reduce((s, id) => s + this.dubbletter(id), 0); }
  get familjer() { return FAM.filter((f) => this.stjarnor >= B.FAMILJER[f].s); }
  // ett nytt djur till högen. Några som saknas på hyllan finns alltid med, så att det alltid lönar sig att spela
  draDjur(slump = Math.random, saknade = false) {
    const f = this.familjer, l = []; for (const q of f) for (let n = 0; n < B.PER_FAMILJ; n++) { const id = `${q}.${n}`; if (!saknade || !this.har(id)) l.push([id, B.VIKT[B.SALLSYNT[n]] * (q === f.at(-1) && f.length > 1 ? 1.6 : 1)]); } if (!l.length) return this.draDjur(slump, false);
    let s = slump() * l.reduce((a, b) => a + b[1], 0); for (const [id, v] of l) if ((s -= v) <= 0) return id; return l.at(-1)[0];
  }
  hogen(antal = B.HOGEN.antal, slump = Math.random) { const l = []; const dag = this.leverans(); if (dag) l.push({ ...iHogen(dag), dagens: 1 }); while (l.length < antal) { const id = this.draDjur(slump, l.length < B.HOGEN.nya); l.push(iHogen(id)); } return l; }
  // dagens låda: ett gosedjur som saknas, med rosett. Missade lådor väntar
  leverans() { if (!this.S.lev.kvar) return null; const l = []; for (const f of this.familjer) for (let n = 0; n < 11; n++) if (!this.har(`${f}.${n}`)) l.push(`${f}.${n}`); return l.length ? l[Math.floor(slumpAv(dagNr() * 7 + this.S.lev.kvar) * l.length)] : null; }
  // ett gosedjur föll ner i luckan
  vann(d, { hall = 0, spel = 'klo' } = {}) {
    const S = this.S, id = d.id, ny = !this.har(id), r = sallsynt(id); S.djur[id] = this.har(id) + 1; S.vinster++; let m = spel === 'klo' ? B.LON.vinst : B.LON.tornmal; if (S.rusning > 0) { m *= B.RUSNING.ganger; S.rusning--; }
    let mynt = this.minuter(m), extra = 0, juvel = 0; if (ny) { extra += this.minuter(B.LON.ny); if (r >= 2) juvel += r === 3 ? B.JUVEL.guld : B.JUVEL.sallsynt; if (r === 3) extra += this.minuter(B.LON.guld); } if (d.dagens) { S.lev.kvar = Math.max(0, S.lev.kvar - 1); }
    this.farMynt(mynt + extra, 'vinst'); if (juvel) this.farJuvel(juvel, 'gosedjur'); if (ny) this.sag('nyttdjur', { id }); this.gor('vinst'); if (ny) this.gor('nya'); if (hall > 0.5) this.gor('lugnt'); this.rakna(); const familj = this.kollaFamilj(delar(id).f); return { id, ny, r, mynt: mynt + extra, juvel, familj };
  }
  kollaFamilj(f) { const S = this.S; if (!B.FAMILJER[f] || S.familjer.includes(f)) return null; for (let n = 0; n < B.PER_FAMILJ; n++) if (!this.har(`${f}.${n}`)) return null; S.familjer.push(f); this.farMynt(this.minuter(B.LON.familj), 'familj'); this.farJuvel(B.JUVEL.familj, 'familj'); this.sag('familj', { f }); return f; }
  // en dubblett i en maskin lockar fler gäster en stund
  basta() { let bast = null; for (const id in this.S.djur) if (this.dubbletter(id) && (!bast || this.dubbletter(id) > this.dubbletter(bast)) && this.S.onskan.vem?.id !== id) bast = id; return bast; }
  fyllMaskin(k) { const S = this.S; if (!(k in this.del) || (S.lager[k] || 0) > B.LAGER.sek * (B.LAGER.max - 1)) return null; const id = this.basta(); if (!id) return null; S.djur[id]--; S.lager[k] = (S.lager[k] || 0) + B.LAGER.sek; this.gor('lager'); return id; }
  fyllAlla() { let n = 0; for (const k of this.maskiner) if (!(this.S.lager[k] > B.LAGER.sek * 0.5) && this.fyllMaskin(k)) n++; return n; }

  // ---------- gästernas önskningar ----------
  nyOnskan(slump = Math.random) { const S = this.S, f = this.familjer, l = []; for (const q of f) for (let n = 0; n < 9; n++) l.push(`${q}.${n}`); const dub = l.filter((id) => this.dubbletter(id)), ur = dub.length && slump() < 0.6 ? dub : l.filter((id) => B.SALLSYNT[delar(id).n] < 1); S.onskan.vem = { id: ur[Math.floor(slump() * ur.length)], gast: Math.floor(slump() * 12) }; this.sag('onskar', S.onskan.vem); }
  kanGe() { const v = this.S.onskan.vem; return !!v && this.dubbletter(v.id) > 0; }
  ge(nu = Date.now()) { if (!this.kanGe()) return null; const S = this.S, v = S.onskan.vem; S.djur[v.id]--; S.onskan.vem = null; S.onskan.slut = nu + B.ONSKAN.vila * 1000; S.onskan.klara++; const mynt = this.farMynt(this.minuter(B.LON.onskan), 'onskan'), juvel = S.onskan.klara % B.JUVEL.onskan ? 0 : this.farJuvel(1, 'onskan'); this.gor('onskan'); return { id: v.id, gast: v.gast, mynt, juvel }; }

  // ---------- varje dag ----------
  nyDag(nu = Date.now()) {
    const S = this.S, d = dagNr(nu); if (S.lev.dag !== d) { S.lev.kvar = Math.min(B.LEVERANS.max, S.lev.dag ? S.lev.kvar + Math.max(1, Math.min(3, d - S.lev.dag)) : 0); S.lev.dag = d; }
    if (S.uppdrag.dag !== d) { const kan = Object.keys(B.UPPDRAG).filter((k) => ({ onskan: this.oppet('onskan'), torn: this.igang('torn'), ankor: this.igang('ankor') })[k] ?? true); const l = []; let n = d * 3; while (l.length < 3) { const k = kan[Math.floor(slumpAv(++n) * kan.length)]; if (!l.some((q) => q.k === k)) l.push({ k, n: 0, till: B.UPPDRAG[k], tagen: 0 }); } S.uppdrag = { dag: d, lista: l }; }
    const v = veckoNr(nu); if (S.tavling.vecka !== v) S.tavling = { vecka: v, bast: 0, tagna: 0 }; if (S.resenar.vecka !== v) S.resenar = { vecka: v, tagen: 0 }; if (S.fest.dag !== d) S.fest = { dag: d, poang: {}, tagna: 0 };
  }
  gor(k, n = 1) { if (!this.oppet('uppdrag')) return; for (const u of this.S.uppdrag.lista) if (u.k === k && u.n < u.till) { u.n = Math.min(u.till, u.n + n); if (u.n >= u.till) this.sag('uppdrag', { k }); } }
  taUppdrag(i) { const u = this.S.uppdrag.lista[i]; if (!u || u.tagen || u.n < u.till) return null; u.tagen = 1; return { mynt: this.farMynt(this.minuter(B.LON.uppdrag), 'uppdrag'), juvel: this.farJuvel(B.JUVEL.uppdrag, 'uppdrag') }; }
  get uppdragKlara() { return this.oppet('uppdrag') ? this.S.uppdrag.lista.filter((u) => u.n >= u.till && !u.tagen).length : 0; }
  gavaKlar(nu = Date.now()) { return this.S.gava.dag !== dagNr(nu); }
  gavan(nr = this.S.gava.nr) { const g = B.GAVOR[nr % 7], G = this.S.gava, b = 1 + Math.min(B.SVIT.max, (G.svit + Math.max(0, nr - G.nr)) * B.SVIT.per); return { mynt: g.m ? this.minuter(g.m * b) : 0, juvel: g.j || 0 }; }
  taGava(nu = Date.now()) { if (!this.gavaKlar(nu)) return null; const G = this.S.gava, g = this.gavan(); G.dag = dagNr(nu); G.nr++; G.svit++; if (g.mynt) this.farMynt(g.mynt, 'gava'); if (g.juvel) this.farJuvel(g.juvel, 'gava'); return g; }

  // ---------- tornet, ankorna, tävlingen och festen ----------
  tornklart(vinster) { const m = this.farMynt(this.minuter(B.LON.torn), 'torn'); this.gor('torn'); return { mynt: m, djur: vinster.map((d) => this.vann(d, { spel: 'torn' })) }; }
  ankorklart(antal) { this.gor('ankor'); return { mynt: this.farMynt(this.minuter(Math.min(B.ANKOR.tak, antal) * B.LON.anka), 'ankor') }; }
  get regel() { return B.TAVLING.regler[veckoNr() % B.TAVLING.regler.length]; }
  // l = det som vanns på tio grepp: [{id, tung, hall}]
  tavlingspoang(l, regel = this.regel) { if (regel === 'olika') return new Set(l.map((d) => d.id)).size; if (regel === 'familj') { const a = {}; for (const d of l) a[delar(d.id).f] = (a[delar(d.id).f] || 0) + 1; return Math.max(0, ...Object.values(a)); } if (regel === 'tunga') return l.reduce((s, d) => s + (d.tung ? 2 : 1), 0); return l.reduce((s, d) => s + (d.hall > 0.6 ? 2 : 1), 0); }
  tavlat(poang) { const T = this.S.tavling, forr = T.bast; T.bast = Math.max(T.bast, poang); let juvel = 0; B.TAVLING.steg.forEach((s, i) => { if (T.bast >= s && T.tagna <= i) { T.tagna = i + 1; juvel += B.JUVEL.tavling[i]; } }); if (juvel) this.farJuvel(juvel, 'tavling'); return { mynt: this.farMynt(this.minuter(B.LON.tavling * Math.min(1, 0.4 + poang * 0.08)), 'tavling'), juvel, rekord: poang > forr }; }
  resenaren(v = veckoNr()) { return `gast.${v % B.RESENARER}`; }
  tarResenar() { const R = this.S.resenar; if (R.tagen) return null; R.tagen = 1; const id = this.resenaren(), ny = !this.har(id); this.S.djur[id] = this.har(id) + 1; const ut = { id, ny, r: 2, mynt: this.farMynt(this.minuter(B.LON.resenar), 'resenar'), juvel: this.farJuvel(B.JUVEL.resenar, 'resenar') }; this.rakna(); this.sag('nyttdjur', { id }); return ut; }
  festen(nu = Date.now()) { return this.oppet('fest') && veckodag(nu) === B.FEST.dag; }
  festat(vad, poang) { const F = this.S.fest; F.poang[vad] = Math.max(F.poang[vad] || 0, Math.round(poang)); const sum = Object.values(F.poang).reduce((a, b) => a + b, 0); let juvel = 0; B.FEST.poang.forEach((p, i) => { if (sum >= p && F.tagna <= i) { F.tagna = i + 1; juvel += B.JUVEL.fest; this.farMynt(this.minuter(B.LON.fest), 'fest'); } }); if (juvel) this.farJuvel(juvel, 'fest'); return { sum, juvel }; }

  // ---------- egna gosedjur ----------
  tillTyg(id) { if (!this.dubbletter(id)) return 0; this.S.djur[id]--; this.S.tyg += B.SYTT.perDubblett * (1 + sallsynt(id)); return this.S.tyg; }
  sy(ritning) { const S = this.S; if (S.tyg < B.SYTT.tyg || S.sydda.length >= B.SYTT.max) return null; S.tyg -= B.SYTT.tyg; S.sydda.push(ritning); this.sag('sydd', { nr: S.sydda.length }); return S.sydda.length - 1; }

  // ---------- juvelerna: utseenden och rusningen ----------
  agerUts(slag, k) { return B.UTSEENDEN[slag][k] === 0 || this.S.ager.includes(`${slag}.${k}`) || (slag === 'skal' && k === 'guld' && this.ager('goldenclaw')) || (slag === 'tapet' && B.KOPEN.themerooms.tapet.includes(k) && this.ager('themerooms')); }
  kopUts(slag, k) { if (this.agerUts(slag, k)) { this.S[slag] = k; return true; } const p = B.UTSEENDEN[slag][k]; if (!p || !this.betalaJuvel(p, 'utseende')) return false; this.S.ager.push(`${slag}.${k}`); this.S[slag] = k; return true; }
  kopRusning() { if (this.S.rusning > 0 || !this.betalaJuvel(B.RUSNING.pris, 'rusning')) return false; this.S.rusning = B.RUSNING.vinster; return true; }
  kopKorsbar() { if (this.S.har.korsbar || !this.betalaJuvel(B.KORSBAR, 'korsbar')) return false; this.S.har.korsbar = this.S.korsbarKopt = 1; this.rakna(); return true; }

  // ---------- köpen för riktiga pengar ----------
  ager(k) { return this.S.kopt.includes(k) || (B.KOPEN.wholepier.ger.includes(k) && this.S.kopt.includes('wholepier')); }
  levererat(k) { const K = B.KOPEN[k]; if (!K) return; if (k !== 'gemjar' && !this.S.kopt.includes(k)) this.S.kopt.push(k); if (K.juvel) this.farJuvel(K.juvel, 'kop'); if (K.maskin) { if (this.S.har.korsbar && this.S.korsbarKopt) this.farJuvel(B.KORSBAR, 'kop'); this.S.korsbarKopt = 0; this.S.har.korsbar = 1; } if (k === 'goldenclaw' || k === 'wholepier') this.S.skal = 'guld'; if (k === 'themerooms' || k === 'wholepier') this.S.tapet = 'bubblor'; this.rakna(); this.sag('levererat', { k }); }
}
