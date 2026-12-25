// Vännerna: en sexsiffrig kod, besök i varandras hallar, gåvor och veckans tävling mot spelets egen server.
// Inga namn lämnar telefonen. Varje fråga får fyra sekunder på sig och kastar aldrig: utan nät svarar den {ok: false, fel: 'nat'}.
import { SERVER } from './config.js';
import { hamta, spara, glom } from './mobil.js';
const siffror = (s) => String(s ?? '').replace(/[^0-9]/g, '');
export function jag() { let i = hamta('jag'); if (!i) { i = crypto.randomUUID ? crypto.randomUUID() : [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join(''); spara('jag', i); } return i; }
export const kod = () => hamta('kod'), sparade = () => hamta('vanner', []), namn = (k) => hamta('smeknamn', {})[k] || ''; export const dop = (k, n) => { const s = hamta('smeknamn', {}); s[k] = String(n || '').trim().slice(0, 16); spara('smeknamn', s); };
async function ropa(vag, data) { const av = new AbortController(), tid = setTimeout(() => av.abort(), 4000); try { const r = await fetch(SERVER + vag, data ? { method: 'POST', signal: av.signal, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: jag(), ...data }) } : { signal: av.signal, cache: 'no-store' }), j = await r.json(); return j && typeof j === 'object' ? j : { ok: false, fel: 'nat' }; } catch { return { ok: false, fel: 'nat' }; } finally { clearTimeout(tid); } }
export async function anmal(nytt = {}) { const v = { ...hamta('anmald', { sprak: 'en' }), ...nytt }; spara('anmald', v); let tz = 0; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { tz = new Date().getTimezoneOffset(); } const j = await ropa('/reg', { ...v, tz }); if (!/^[0-9]{6}$/.test(j.kod || '')) return null; spara('kod', j.kod); return j; }
async function fraga(vag, data) { let j = await ropa(vag, data); if (j.fel === 'id' && await anmal()) j = await ropa(vag, data); return j; }
export async function laggTill(text) { const k = siffror(text); if (k.length !== 6) return { ok: false, fel: 'kod' }; if (k === kod()) return { ok: false, fel: 'egen' }; return fraga('/van', { kod: k }); }
export async function taBort(k) { const j = await fraga('/van/bort', { kod: k }); if (j.ok) spara('vanner', sparade().filter((v) => v.kod !== k)); return j; }
export async function lista(vecka) { const vag = () => `/vanner?id=${encodeURIComponent(jag())}&vecka=${vecka}`; let j = await ropa(vag()); if (j.fel === 'id' && await anmal()) j = await ropa(vag()); if (Array.isArray(j.vanner)) { spara('vanner', j.vanner); if (j.kod) spara('kod', j.kod); } return j; }
export const gava = (k, familj) => fraga('/gava', { kod: k, familj }), taGavor = () => fraga('/gavor', {}), poang = (vecka, p) => fraga('/poang', { vecka, poang: p });
export async function raderaAllt() { const j = await ropa('/bort', {}); if (j.ok) for (const k of ['jag', 'kod', 'vanner', 'anmald', 'smeknamn']) glom(k); return j; }
