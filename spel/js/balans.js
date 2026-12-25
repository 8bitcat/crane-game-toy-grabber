// ALLA siffror i Toy Grabber: klon, gosedjuren, hyllan med saker att köpa, inkomsten, väntan, juvelerna, gåvorna och köpen.
//
// Så hänger det ihop: HALLEN tjänar mynt i minuten. Varje köp ger en STJÄRNA och höjer inkomsten med en fast del av kurvan.
// Priset på ett köp är så många minuters inkomst som MINUTER säger. Klon, lådorna, önskningarna och uppdragen betalar också i
// minuters inkomst. Därför håller tempot likadant dag 1 och dag 20, oavsett i vilken ordning man köper.

// ---------- klomaskinens mått (bildpunkter) och känslan ----------
export const LADA = {
  b: 172, h: 150, vagg: 137, kant: 62, min: 13, max: 157, hem: 34, lucka: 154, uppe: 14,          // bredd, höjd, luckans vägg och klons gränser
  arm: 17, kropp: 9, siktfart: 84, siktgas: 420, nerfart: 118, uppfart: 92, barfart: 58, bargas: 130, // mått och fart
  dampning: 0.85, tal: [0, 0.34], slit: 4, sjalv: 3,                                            // gunget: hur mycket greppet tål och hur fort det glider
};
// rack = hur snett man får träffa, plan = så snett utan att greppet blir lösare. Alla klor vinns med spelets mynt, ingen säljs för pengar
export const KLOR = {
  massing: { halv: 15, rack: 9 }, bred: { halv: 17, rack: 13, plan: 2 }, gummi: { halv: 15, rack: 9.5, tal: 0.05 },
  magnet: { halv: 15, rack: 9, magnet: 7 }, fjader: { halv: 15, rack: 9.5, gung: 0.85, fart: 1.15 }, tvilling: { halv: 23, rack: 19, plan: 11, antal: 2 },
};

// ---------- gosedjuren: åtta familjer med tolv var, och en resenär i veckan ----------
// s = stjärnan då familjen dyker upp, r = storleken i högen, sal = vilken sal den bor i
export const FAMILJER = {
  puddle: { s: 0, r: 11, sal: 0 }, noodle: { s: 20, r: 11, sal: 0 }, crumb: { s: 42, r: 11, sal: 1 }, moth: { s: 66, r: 11, sal: 1 },
  frost: { s: 92, r: 11, sal: 2 }, jelly: { s: 118, r: 11, sal: 3 }, crab: { s: 144, r: 11, sal: 3 }, hog: { s: 166, r: 11, sal: 4 },
};
export const PER_FAMILJ = 12, SALLSYNT = [0, 0, 0, 0, 0, 0, 1, 1, 1, 2, 2, 3];        // 0 vanlig, 1 ovanlig, 2 sällsynt, 3 guld
export const VIKT = [10, 5, 2.4, 1.1], SPANNE = [3, 7, 9], TUNG = [5, 10];            // hur ofta de ligger i högen, vilka som har metallspänne och vilka som är tunga
export const HOGEN = { antal: 11, fyll: 6, nya: 3 };                                   // djur i maskinen, när den fylls på och hur många som alltid saknas på hyllan
export const RESENARER = 8;                                                            // veckans gosedjur, finns bara hos vänner och hos kusin Nell

// ---------- hyllan: allt man köper för mynt ----------
// s = stjärnan för första köpet, d = stjärnor mellan köpen, max = antal köp, tid = sekunder att laga första gången
export const MASKINER = {
  klassisk: { s: 0, d: 13, max: 12, tid: 0, sal: 0 }, kula: { s: 0, d: 11, max: 13, tid: 60, sal: 0 }, torn: { s: 18, d: 12, max: 12, tid: 600, sal: 0 },
  flipper: { s: 30, d: 13, max: 11, tid: 600, sal: 0 }, neon: { s: 46, d: 12, max: 11, tid: 2700, sal: 1 }, hockey: { s: 58, d: 13, max: 9, tid: 2700, sal: 1 },
  ankor: { s: 80, d: 11, max: 9, tid: 7200, sal: 1 }, foto: { s: 85, d: 12, max: 8, tid: 7200, sal: 1 }, vinter: { s: 108, d: 10, max: 8, tid: 21600, sal: 2 },
  dans: { s: 122, d: 10, max: 7, tid: 7200, sal: 2 }, djup: { s: 138, d: 9, max: 6, tid: 21600, sal: 3 }, hjul: { s: 166, d: 7, max: 4, tid: 21600, sal: 4 },
};
export const KLOKOP = { massing: { s: 5, d: 15, max: 6 }, bred: { s: 12, d: 15, max: 6 }, gummi: { s: 34, d: 16, max: 6 }, magnet: { s: 64, d: 15, max: 6 }, fjader: { s: 78, d: 15, max: 6 }, tvilling: { s: 126, d: 12, max: 5 } };
export const INREDNING = {
  matta: { s: 1, d: 21, max: 8, tid: 60 }, lampor: { s: 8, d: 20, max: 8, tid: 60 }, skylt: { s: 15, d: 20, max: 8, tid: 60 }, vaxter: { s: 22, d: 21, max: 7, tid: 60 },
  jukebox: { s: 40, d: 19, max: 7, tid: 600 }, kiosk: { s: 52, d: 18, max: 7, tid: 600 }, akvarium: { s: 72, d: 18, max: 6, tid: 2700 }, scen: { s: 100, d: 15, max: 6, tid: 7200 },
};
export const PERSONAL = { tekniker: { s: 75, d: 24, max: 4 } };
export const TEKNIKER = 0.12;                                                          // så mycket fortare per steg blir en lagning klar
export const ALLT = { ...MASKINER, ...KLOKOP, ...INREDNING, ...PERSONAL };
export const slag = (k) => (MASKINER[k] ? 'maskin' : KLOKOP[k] ? 'klo' : INREDNING[k] ? 'inredning' : 'personal');
export const BORJAR = { klassisk: 1, massing: 1 };                                     // det man har från början

// alla köp i en rad. Köp nummer i öppnar senast vid i stjärnor, så det finns alltid minst ett köp till
const RAD = []; for (const k in ALLT) for (let n = 1; n <= ALLT[k].max; n++) RAD.push({ k, n: n + (BORJAR[k] || 0), nyckel: ALLT[k].s + (n - 1) * ALLT[k].d + (BORJAR[k] ? 1 : 0) });
RAD.sort((a, b) => a.nyckel - b.nyckel || (a.k < b.k ? -1 : 1)); RAD.forEach((q, i) => { q.i = i; q.s = Math.min(q.nyckel, i); });
export const KOPRAD = RAD, SISTA = RAD.length, KOP = {}; for (const q of RAD) (KOP[q.k] ||= {})[q.n] = q;
export const topp = (k) => ALLT[k].max + (BORJAR[k] || 0);

// ---------- inkomsten och priserna ----------
export const INKOMST = 300, VAXT = 1.031;                                               // mynt i minuten från början och ökningen per stjärna
export const inkomstVid = (i) => INKOMST * VAXT ** i;
export const okning = (k, n) => { const q = KOP[k]?.[n]; return q ? inkomstVid(q.i + 1) - inkomstVid(q.i) : 0; };
export const MINUTER = (i) => Math.min(11.4, 2.2 + i * 0.112);                          // priset i minuters inkomst: billigt först, sedan jämnt
const RUBBAT = [1, 0.86, 1.12, 0.94, 1.06];                                            // så att priserna på hyllan inte är likadana
export function jamnt(x) { if (x < 100) return Math.round(x / 5) * 5; const p = 10 ** (Math.floor(Math.log10(x)) - 1); return Math.round(x / p) * p; }
export function pris(k, n) { const q = KOP[k]?.[n]; return q ? (q.i === 0 ? 600 : jamnt(inkomstVid(q.i) * MINUTER(q.i) * RUBBAT[q.i % 5])) : Infinity; }

// ---------- vad man tjänar (allt i minuters inkomst) ----------
export const LON = { vinst: 0.4, ny: 0.9, guld: 2, onskan: 1.1, uppdrag: 0.8, familj: 5, torn: 0.3, tornmal: 0.12, anka: 0.03, tavling: 1.6, resenar: 3, fest: 4 };
export const LAGER = { sek: 150, borta: 1800, okning: 0.3, max: 6 };                   // en dubblett i en maskin lockar gäster så länge
export const BORTA = { timmar: 4, chef: 8, minuter: 3.4, tak: 10 };                    // lådorna fylls på fyra timmar och ger då så många minuters inkomst
export const HYLLBONUS = 0.002;                                                        // varje nytt gosedjur på hyllan höjer inkomsten så här mycket

// ---------- nivåerna, salarna och det som öppnar ----------
export const NIVAER = [0, 6, 16, 28, 44, 64, 84, 108, 142, 170];
export const nivaVid = (s) => { let n = 1; while (n < NIVAER.length && s >= NIVAER[n]) n++; return n; };
export const SALAR = [0, 31, 96, 138, 166];
export const OPPNAR = { onskan: 9, uppdrag: 5, hylla: 1, vanner: 36, tavling: 54, sy: 98, fest: 121 };

// ---------- väntan och hoppen ----------
export const HOPP = [[60, 2], [600, 6], [2700, 15], [7200, 29], [21600, 62]];
export function hoppPris(s) { if (s <= 3) return 0; let i = HOPP.findIndex(([t]) => s <= t); if (i < 0) i = HOPP.length - 1; if (!i) return HOPP[0][1]; const [t0, p0] = HOPP[i - 1], [t1, p1] = HOPP[i]; return Math.ceil(p0 + (p1 - p0) * Math.min(1, (s - t0) / (t1 - t0))); }

// ---------- juvelerna ----------
export const BORJA = { mynt: 0, juvel: 0 };
export const JUVEL = { guide: 10, niva: 6, uppdrag: 1, familj: 15, sallsynt: 1, guld: 5, onskan: 3, tavling: [3, 6, 10], fest: 8, resenar: 5 };   // onskan: var tredje ger en
export const RUSNING = { pris: 20, vinster: 5, ganger: 2 };                            // de fem nästa vinsterna betalar dubbelt
export const KLOSKAL = { massing: 0, mint: 40, korall: 50, natt: 70, regnbage: 110, is: 90, guld: null };
export const TAPET = { trad: 0, randig: 40, prickig: 40, vagor: 60, stjarnor: 80, rutig: 60, bubblor: null, godis: null, dack: null };
export const HATT = { ingen: 0, keps: 25, fluga: 30, krona: 80, sjoman: 50, blomma: 40 };
export const KORSBAR = 120;                                                            // Cherry Claw utan startpaketet
export const UTSEENDEN = { skal: KLOSKAL, tapet: TAPET, hatt: HATT };
export const ALLT_UTSEENDE = Object.values(UTSEENDEN).reduce((s, o) => s + Object.values(o).reduce((a, b) => a + (b || 0), 0), 0) + KORSBAR;

// ---------- varje dag och varje vecka. En missad dag tar aldrig något ----------
export const GAVOR = [{ m: 1 }, { j: 3 }, { m: 1.4 }, { j: 4 }, { m: 1.6, j: 2 }, { j: 5 }, { m: 3, j: 10 }];
export const SVIT = { per: 0.05, max: 0.5 };
export const LEVERANS = { max: 3 };                                                    // missade lådor väntar, högst så många
export const UPPDRAG = { vinst: 6, nya: 2, lador: 3, onskan: 1, torn: 1, ankor: 1, lager: 3, lugnt: 2 };   // lugnt = vinster med minst halva greppet kvar
export const TAVLING = { grepp: 10, regler: ['olika', 'familj', 'tunga', 'fast'], steg: [3, 5, 7] };        // veckans regel turas om
export const SYTT = { tyg: 5, max: 12, perDubblett: 1 };
export const ONSKAN = { vila: 75, borjar: 20 };
export const FEST = { dag: 6, poang: [120, 260, 420] };                                // varje lördag från nivå 8: tävling, torn och ankor räknas ihop
export const TORN = { bollar: 3, djur: 6 };
export const ANKOR = { sek: 30, skott: 0.28, tak: 60 };

// ---------- köpen för riktiga pengar. Greppet och försöken säljs aldrig ----------
export const KOPEN = {
  starter: { juvel: 60, maskin: 'korsbar' }, goldenclaw: { inkomst: 0.25 }, nightmanager: { timmar: 8 }, themerooms: { tapet: ['bubblor', 'godis', 'dack'] },
  gemjar: { juvel: 150 }, wholepier: { ger: ['goldenclaw', 'nightmanager', 'themerooms'] },
};
export const KORSBARSBONUS = 0.05;                                                     // Cherry Claws del av inkomsten
export const ERBJUD = { pass: 3 };                                                     // startpaketet tidigast i tredje passet, ett erbjudande per pass
