// Guiden med Marlo. Spelaren gör själv: ett steg som pekar på en knapp går vidare först när knappen används, och resten är nedtonat.
import { $, el, knapp } from './ui.js';
import { rit } from './ikoner.js';
import { marlo } from './prylar.js';
import { t } from './ord.js';
let nu = null;
const inne = (e) => { const m = e.target.closest?.('#guide .hoppa,#guide .vidare'); if (m) return true; const l = nu?.mal?.(); if (!l) return false; for (const q of [].concat(l)) if (q instanceof Element) { if (q.contains(e.target)) return true; } else if (e.target.id === 'duk' && e.clientX >= q.x && e.clientX <= q.x + q.w && e.clientY >= q.y && e.clientY <= q.y + q.h) return true; return false; };
for (const s of ['pointerdown', 'click', 'touchstart']) window.addEventListener(s, (e) => { if (nu && !inne(e)) { e.stopImmediatePropagation(); if (s !== 'touchstart') e.preventDefault(); } }, { capture: true, passive: false });
export const pagar = () => !!nu;
// mal = funktion som svarar med ett element eller {x, y, w, h}. vidare = text på en knapp, bara för steg som enbart förklarar
export function peka({ mal = null, ljus = null, text, min = 'prat', vidare = null, hoppa = null }) {
  sluta(); const g = $('#guide'); g.classList.remove('dold'); const hal = el('div', 'hal'), ring = el('div', 'ring'), prat = el('div', 'prat', [rit(marlo(min), 2), el('div', 'bubbla', [el('div', '', text), vidare ? knapp(vidare.text, vidare.nar, 'guld bred vidare') : null])]); g.append(hal, ring, prat); if (hoppa) g.append(knapp(t('g.hoppa'), hoppa, 'liten hoppa')); nu = { mal, ram: 0 };
  const lagg = () => { if (nu?.hal !== hal) return; const q = [].concat(mal?.() ?? [])[0]; if (q) { const r = q instanceof Element ? q.getBoundingClientRect() : { x: q.x, y: q.y, width: q.w, height: q.h }; ring.style.display = hal.style.display = ''; const satt = (e, x, y, w, h2, m) => { e.style.left = x - m + 'px'; e.style.top = y - m + 'px'; e.style.width = w + m * 2 + 'px'; e.style.height = h2 + m * 2 + 'px'; }; satt(ring, r.x, r.y, r.width, r.height, 4); const L = ljus?.(); if (L) satt(hal, L.x, L.y, L.w, L.h, 0); else satt(hal, r.x, r.y, r.width, r.height, 4); const h = prat.offsetHeight, under = r.y + r.height + 14; prat.style.top = (under + h < innerHeight - 66 ? under : Math.max(112, r.y - h - 18)) + 'px'; } else { ring.style.display = 'none'; hal.style.display = mal ? 'none' : ''; if (!mal) { hal.style.left = '50%'; hal.style.top = '-40px'; hal.style.width = hal.style.height = '0'; } prat.style.top = innerHeight * 0.42 + 'px'; } nu.ram = requestAnimationFrame(lagg); }; nu.hal = hal; lagg();
}
export function sluta() { if (nu) cancelAnimationFrame(nu.ram); nu = null; const g = $('#guide'); g.textContent = ''; g.classList.add('dold'); }
