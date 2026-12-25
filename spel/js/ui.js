// Rutorna, lapparna och det som flyger. En ruta i taget: allt som vill synas ställer sig i kön med visaRuta(id, prio).
import { t, tal } from './ord.js';
import { ikon, rit, medIkoner } from './ikoner.js';
import { mynt } from './hallvy.js';
import { spela } from './ljud.js';
import { kann } from './mobil.js';
export const $ = (s) => document.querySelector(s);
export function el(tag, klass = '', inne = null, nar = null) { const e = document.createElement(tag); if (klass) e.className = klass; for (const b of [].concat(inne ?? [])) if (b != null && b !== false) e.append(typeof b === 'string' && b.includes('[') ? medIkoner(document.createElement('span'), b) : b); if (nar) e.addEventListener('click', (h) => { h.stopPropagation(); spela('tryck'); kann(); nar(h); }); return e; }
export function knapp(text, nar, klass = '', namn = '') { const b = el('button', `knapp ${klass}`, text, nar); b.type = 'button'; if (namn) b.setAttribute('aria-label', namn); return b; }
// ---------- kön ----------
const KO = []; let nu = null, sparr = () => false; export const stallSparr = (f) => { sparr = f; };
export const rutaUppe = () => nu?.id || null, kolangd = () => KO.length;
export function visaRuta(id, prio, bygg, { nar = null } = {}) { if (nu?.id === id || KO.some((q) => q.id === id)) return; KO.push({ id, prio, bygg, nar, nr: performance.now() }); KO.sort((a, b) => b.prio - a.prio || a.nr - b.nr); nasta(); }
export function nasta() { if (nu || !KO.length) return; const i = KO.findIndex((q) => q.prio > 7 || !sparr()); if (i < 0) return; const [q] = KO.splice(i, 1), yta = $('#rutor'), stang = () => { if (nu !== q) return; nu = null; ram.classList.add('ut'); setTimeout(() => ram.remove(), 160); q.nar?.(); setTimeout(nasta, 220); }; nu = q; const ram = el('div', 'skarm'), r = q.bygg(stang); if (!r) { nu = null; nasta(); return; } r.classList.add('ruta'); r.setAttribute('role', 'dialog'); ram.append(r); ram.addEventListener('click', (e) => { if (e.target === ram && r.dataset.fast !== '1') stang(); }); q.stang = stang; yta.append(ram); }
export const stangRuta = () => nu?.stang(); export const tomKo = () => { KO.length = 0; };
// en vanlig ruta med rubrik, innehåll och knappar
export function ruta(stang, rubrik, delar, { kryss = true, klass = '' } = {}) { const r = el('div', klass), topp = el('header', '', el('h2', '', rubrik)); if (kryss) topp.append(knapp(ikon('kryss', 1.5), stang, 'liten kryss', t('stang'))); r.append(topp); const m = el('div', 'inne', delar); r.append(m); return r; }
// ---------- korta lappar ----------
let lappT = 0; export function lapp(text, bildruta = null) { const y = $('#lappar'); while (y.children.length > 1) y.firstChild.remove(); const l = el('div', 'lapp', [bildruta, el('span', '', text)]); y.append(l); clearTimeout(lappT); setTimeout(() => l.classList.add('ut'), 2300); setTimeout(() => l.remove(), 2600); }
// ---------- mynt och juveler flyger till räknaren ----------
export function flyg(vad, fran, n = 6) { const mal = $(vad === 'juvel' ? '#juveler' : '#mynten')?.getBoundingClientRect(); if (!mal || document.hidden) return; for (let i = 0; i < n; i++) { const c = vad === 'juvel' ? ikon('juvel', 1.4, 'flyger') : rit(mynt(0), 2, 'flyger'); $('#flyg').append(c); const x = fran.x + (Math.random() - 0.5) * 40, y = fran.y + (Math.random() - 0.5) * 30; const a = c.animate([{ transform: `translate(${fran.x}px,${fran.y}px) scale(.4)` }, { transform: `translate(${x}px,${y - 20}px) scale(1.1)`, offset: 0.3 }, { transform: `translate(${mal.x + 8}px,${mal.y + 4}px) scale(.7)` }], { duration: 560 + i * 60, easing: 'ease-in', fill: 'both' }); a.onfinish = () => { c.remove(); if (i === 0) spela(vad === 'juvel' ? 'juvel' : 'mynt'); }; } }
export function siffra(text, fran, klass = '') { const s = medIkoner(el('div', `siffra ${klass}`), text, 1.2); $('#flyg').append(s); s.style.left = Math.max(50, Math.min(innerWidth - 50, fran.x)) + 'px'; s.style.top = fran.y + 'px'; setTimeout(() => s.remove(), 1300); }
export const stapel = (del, text = '', klass = '') => { const s = el('div', `stapel ${klass}`, [el('i'), text ? el('b', '', text) : null]); s.firstChild.style.width = Math.round(Math.max(0, Math.min(1, del)) * 100) + '%'; return s; };
export { tal };
