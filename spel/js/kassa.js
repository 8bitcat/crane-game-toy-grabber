// Köpen i App Store. Varan delas ut och sparas i samma stund som köpet bokförs. Med ?testkop=1 låtsas proven köpa.
import { BUNDLE } from './config.js';
import { ADRESS, tillagg, mat8 } from './mobil.js';
import { SPR } from './ord.js';

// engang = köps en gång och kan återställas. dollar syns bara på webben: i appen står … tills App Store har svarat
export const VAROR = { starter: { dollar: '$2.99', kr: 29, engang: true }, goldenclaw: { dollar: '$5.99', kr: 59, engang: true }, nightmanager: { dollar: '$4.99', kr: 49, engang: true }, themerooms: { dollar: '$7.99', kr: 79, engang: true }, wholepier: { dollar: '$11.99', kr: 119, engang: true }, gemjar: { dollar: '$3.99', kr: 39 } };
const LATSAS = ADRESS.has('testkop'), PRIS = new Map(), butiken = () => tillagg('NativePurchases'), hel = (k) => `${BUNDLE}.${k}`, kort = (s) => { const k = String(s || '').replace(BUNDLE + '.', ''); return k in VAROR ? k : null; };
let bok = { levererad: () => false, skriv() {}, dela() {}, ager: () => false }, nytt = () => {}, pagar = 0;
export const kopplaBok = (b) => { bok = b; };
export const pris = (k) => PRIS.get(k)?.text || (butiken() ? '…' : VAROR[k].dollar), harPris = (k) => !butiken() || PRIS.has(k);
const belopp = (k) => PRIS.get(k)?.belopp ?? VAROR[k].kr, valuta = (k) => PRIS.get(k)?.valuta || 'SEK';
// hur mycket man sparar på Whole Pier mot de delar man inte redan äger, räknat på App Stores priser
export const pirenSparar = () => { const sep = ['goldenclaw', 'nightmanager', 'themerooms'].filter((k) => !bok.ager(k)).reduce((s, k) => s + belopp(k), 0); return sep ? Math.max(0, Math.floor(100 - belopp('wholepier') / sep * 100)) : 0; };
// vad ett antal juveler är värt i pengar, räknat på Gem Jar. Tomt tills priset är känt
export function motsvarar(n) { const p = PRIS.get('gemjar'); if (!n || (butiken() && !p)) return ''; const v = (p ? p.belopp : 3.99) / 150 * n; try { return '≈ ' + new Intl.NumberFormat(SPR, { style: 'currency', currency: p?.valuta || 'USD', maximumFractionDigits: v >= 100 ? 0 : undefined }).format(v); } catch { return ''; } }
function kvitto(tx) { const k = kort(tx?.productIdentifier), nr = String(tx?.transactionId ?? tx?.id ?? ''); if (!k || tx.revocationDate || (nr && bok.levererad(nr))) return null; if (nr) bok.skriv(nr); bok.dela(k); return k; }
// svarar: klart · avbrutet · vantar · fel · webben · har
export async function kop(k, plats) {
  const v = VAROR[k]; if (!v) return 'fel'; if (v.engang && bok.ager(k)) return 'har'; mat8('kopStart', k, plats); const B = butiken(); if (!B) { if (!LATSAS) return 'webben'; bok.dela(k); mat8('kop', k, v.kr, 'SEK', plats); return 'klart'; } pagar++;
  try { const tx = await B.purchaseProduct({ productIdentifier: hel(k), productType: 'inapp', quantity: 1, isConsumable: !v.engang }); if (!kvitto(tx) && !tx?.transactionId) bok.dela(k); mat8('kop', k, belopp(k), valuta(k), plats); return 'klart'; }
  catch (e) { const s = String(e?.message ?? e ?? ''); if (/cancel/i.test(s)) { mat8('kopAvbrutet', k, plats, 'avbrot'); return 'avbrutet'; } if (/pending|deferred/i.test(s)) { mat8('kopVantar', k, plats); return 'vantar'; } mat8('kopFel', k, plats, s.slice(0, 80)); return 'fel'; } finally { pagar--; }
}
export async function aterstall(tyst = false) { const B = butiken(); if (!B) return LATSAS ? 0 : 'webben'; try { if (!tyst) { mat8('aterstall'); await B.restorePurchases(); } const svar = await B.getPurchases({ productType: 'inapp', onlyCurrentEntitlements: true }); let n = 0; for (const tx of svar?.purchases || []) if (kvitto(tx)) n++; return n; } catch { return 'fel'; } }
export async function oppna(nar) {
  nytt = nar; const B = butiken(); if (!B) return; B.addListener?.('transactionUpdated', (tx) => { const k = kvitto(tx); if (!k) return; if (!pagar) mat8('kop', k, belopp(k), valuta(k), 'sent'); nytt(k); }); setTimeout(() => aterstall(true).then((n) => { if (n > 0) nytt(null); }), 3000);
  try { const svar = await B.getProducts({ productIdentifiers: Object.keys(VAROR).map(hel), productType: 'inapp', vantaTills: true }); for (const p of svar?.products || []) { const k = kort(p.identifier || p.productIdentifier); if (k && p.priceString) PRIS.set(k, { text: String(p.priceString).replace(/[\u00a0\u202f\u2009]/g, ' '), belopp: +p.price || VAROR[k].kr, valuta: p.currencyCode || 'USD' }); } nytt(null); } catch { /* priserna kommer vid nästa start */ }
}
