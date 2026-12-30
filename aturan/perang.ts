import { buatAcak, normal, type Acak } from "./acak.js";

/**
 * Mesin perang tanpa tampilan. Dipakai simulasi massal, browser, dan nanti server.
 * Satuan meter dan detik. h = arah haluan, 0 = utara, naik searah jarum jam.
 * Angka kapal adalah angka keseimbangan game, bukan data sejarah.
 */
export type Pihak = "nusantara" | "voc";
export interface TipeTempur {
  nama: string; pihak: Pihak; panjang: number; lebar: number; lambung: number; kru: number; meriam: number; /** meriam pengejar di haluan */ haluan: number;
  kaliber: number; laju: number; belok: number; dayung: number; geladak: number; ket: string;
}
export const KAPAL = {
  mayang:     { nama: "Mayang",     pihak: "nusantara", panjang: 14, lebar: 4,  lambung: 60,  kru: 6,   meriam: 0, haluan: 0,  kaliber: 0,   laju: 12.5, belok: 0.34, dayung: 2.0, geladak: 0.8, ket: "Tanpa meriam. Cuma bisa kabur." },
  padewakang: { nama: "Padewakang", pihak: "nusantara", panjang: 20, lebar: 6,  lambung: 110, kru: 15,  meriam: 2, haluan: 0,  kaliber: 0.8, laju: 11.8, belok: 0.28, dayung: 0,   geladak: 0.9, ket: "Pedagang serbaguna, senjata seadanya." },
  lancaran:   { nama: "Lancaran",   pihak: "nusantara", panjang: 28, lebar: 5,  lambung: 150, kru: 60,  meriam: 6, haluan: 1,  kaliber: 0.8, laju: 12.5, belok: 0.34, dayung: 5.5, geladak: 1.0, ket: "Cepat dan berdayung. Dekati lalu serbu." },
  pencalang:  { nama: "Pencalang",  pihak: "nusantara", panjang: 26, lebar: 7,  lambung: 150, kru: 25,  meriam: 4, haluan: 0,  kaliber: 0.8, laju: 10.8, belok: 0.24, dayung: 0,   geladak: 0.9, ket: "Muatan besar, kru sedikit." },
  ghurab:     { nama: "Ghurab",     pihak: "nusantara", panjang: 36, lebar: 8,  lambung: 240, kru: 90,  meriam: 16, haluan: 2, kaliber: 0.9, laju: 11.2, belok: 0.24, dayung: 3.0, geladak: 0.72, ket: "Kapal perang serba bisa." },
  jong:       { nama: "Jong",       pihak: "nusantara", panjang: 48, lebar: 12, lambung: 400, kru: 150, meriam: 14, haluan: 0, kaliber: 0.9, laju: 8.0,  belok: 0.15, dayung: 0,   geladak: 0.9, ket: "Lambung tebal, lambat, kru banyak." },
  jacht:      { nama: "Jacht VOC",       pihak: "voc", panjang: 30, lebar: 7,  lambung: 160, kru: 50,  meriam: 12, haluan: 2, kaliber: 1.0, laju: 12.4, belok: 0.27, dayung: 0, geladak: 1.1, ket: "Patroli cepat." },
  fluyt:      { nama: "Fluyt VOC",       pihak: "voc", panjang: 40, lebar: 9,  lambung: 240, kru: 40,  meriam: 12, haluan: 0, kaliber: 1.0, laju: 8.6,  belok: 0.16, dayung: 0, geladak: 1.15, ket: "Kapal barang bersenjata, kru sedikit." },
  retour:     { nama: "Retourschip VOC", pihak: "voc", panjang: 50, lebar: 13, lambung: 360, kru: 130, meriam: 24, haluan: 2, kaliber: 1.05, laju: 9.6, belok: 0.15, dayung: 0, geladak: 1.2, ket: "Benteng terapung." },
  perompak:   { nama: "Perahu perompak", pihak: "nusantara", panjang: 22, lebar: 5, lambung: 85, kru: 24, meriam: 2, haluan: 1, kaliber: 0.7, laju: 11.9, belok: 0.32, dayung: 4.0, geladak: 0.8, ket: "Kecil, cepat, maunya menyerbu." },
} satisfies Record<string, TipeTempur>;
export type IdTempur = keyof typeof KAPAL;

export type Amunisi = "bulat" | "rantai" | "sebar";
export const AMUNISI: Record<Amunisi, { jauh: number; lambung: number; layar: number; kru: number }> = {
  bulat:  { jauh: 320, lambung: 4.6, layar: 0.8, kru: 0.25 },
  rantai: { jauh: 230, lambung: 0.8, layar: 5.0, kru: 0.2 },
  sebar:  { jauh: 130, lambung: 0.6, layar: 0.6, kru: 2.4 },
};
export const ISI_ULANG = 12, BUSUR = 0.55, BUSUR_HALUAN = 0.28, LAJU_PELURU = 130, BATAS_LOLOS = 620;

export interface Kapal {
  id: IdTempur; /** data kapal ini, bisa beda dari tipe dasarnya (jumlah meriam) */ t: TipeTempur; x: number; y: number; h: number; v: number; putar: number;
  lambung: number; layar: number; kru: number; isi: [number, number, number]; muatan: number; pilih: Amunisi; naik: number;
  /** Mutu awak, 0,75 sampai 1,25: kecepatan isi ulang, ketepatan, dan tarung geladak. */
  mahir: number;
}
export interface Peluru { dari: 0 | 1; x: number; y: number; dx: number; dy: number; jalan: number; jatuh: number; jenis: Amunisi; tunda: number; kaliber: number }
export type Peristiwa =
  | { t: "tembak" | "ciprat"; x: number; y: number; h: number; dari: 0 | 1 }
  | { t: "kena"; x: number; y: number; h: number; dari: 0 | 1; jenis: Amunisi }
  | { t: "serbu" | "lepas" | "tolak" } | { t: "buang"; x: number; y: number; h: number; dari: 0 | 1 };
export interface Perintah { kemudi: number; layar: 0 | 1 | 2; amunisi: Amunisi; tembak?: boolean; serbu?: boolean; buang?: boolean; geladak?: PerintahGeladak }
/** Tarung geladak: tekan menang lawan yang goyah, tahan menang lawan yang menekan, tekan lebih dari 4 detik bikin goyah. */
export type Sikap = "tekan" | "tahan" | "goyah";
export type PerintahGeladak = "tekan" | "tahan" | "mundur" | "seru";
export interface Geladak { mulai: number; sikap: [Sikap, Sikap]; lelah: [number, number]; goyah: [number, number]; niat: [number, number]; jeda: number; seru: number }
const geladakBaru = (jeda = 0): Geladak => ({ mulai: 0, sikap: ["tekan", "tekan"], lelah: [0, 0], goyah: [0, 0], niat: [0, 0], jeda, seru: 0 });
const PUKUL: Record<Sikap, Record<Sikap, number>> = {
  tekan: { tekan: 1, tahan: 0.4, goyah: 1.8 }, tahan: { tekan: 0.8, tahan: 0.1, goyah: 0.4 }, goyah: { tekan: 0.15, tahan: 0.1, goyah: 0.1 },
};
export const BATAS_TEKAN = 4;
export type Akhir = { pemenang: 0 | 1 | null; cara: "tenggelam" | "menyerah" | "direbut" | "lolos" | "malam"; pelari?: 0 | 1 };
export interface Laga { waktu: number; angin: number; kapal: [Kapal, Kapal]; peluru: Peluru[]; peristiwa: Peristiwa[]; rapat: number; serbuan: 0 | 1 | null; geladak: Geladak; akhir: Akhir | null; acak: Acak }

export const bungkus = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
export const tipe = (k: Kapal): TipeTempur => k.t;
/** Keadaan awal kapal pemain. lambung dan layar dalam persen. */
export interface Bekas { meriam?: number; kru?: number; lambung?: number; layar?: number; mahir?: number }
export const jarakLaga = (l: Laga) => Math.hypot(l.kapal[1].x - l.kapal[0].x, l.kapal[1].y - l.kapal[0].y);
export const arahKe = (a: Kapal, b: Kapal) => Math.atan2(b.x - a.x, b.y - a.y);

function kapal(id: IdTempur, x: number, y: number, h: number, muatan: number, mahir: number, o: Bekas = {}): Kapal {
  const t: TipeTempur = { ...KAPAL[id], meriam: o.meriam ?? KAPAL[id].meriam };
  return { id, t, x, y, h, v: t.laju * 0.5, putar: 0, lambung: t.lambung * ((o.lambung ?? 100) / 100), layar: o.layar ?? 100, kru: o.kru ?? t.kru, isi: [3, 3, 3], muatan, pilih: "bulat", naik: 1, mahir: o.mahir ?? mahir };
}

export function buatLaga(seed: number, a: IdTempur, b: IdTempur, muatanA = 0.5, jarakAwal = 220, bekas: Bekas = {}): Laga {
  const r = buatAcak(seed), arah = r() * 6.283, ha = arah + (r() - 0.5) * 2 + 1.2;
  return {
    waktu: 0, angin: r() * 6.283, peluru: [], peristiwa: [], rapat: 0, geladak: geladakBaru(), serbuan: null, akhir: null, acak: r,
    kapal: [kapal(a, 0, 0, ha, muatanA, 0.75 + r() * 0.5, bekas), kapal(b, Math.sin(arah) * jarakAwal, Math.cos(arah) * jarakAwal, ha + (r() - 0.5), 0.3, 0.75 + r() * 0.5)],
  };
}

/** Laju relatif terhadap angin: dari samping paling kencang, melawan angin nyaris berhenti. */
export function tenagaAngin(h: number, angin: number): number {
  const c = Math.cos(h - angin);
  return c >= 0 ? 1 - 0.15 * c : 1 - 0.85 * c * c;
}
export function lajuMaks(k: Kapal, layar: number, angin: number, h = k.h): number {
  const t = tipe(k), awak = Math.min(1, k.kru / (t.kru * 0.4));
  const angkat = t.laju * (layar / 2) * tenagaAngin(h, angin) * (0.2 + 0.8 * (k.layar / 100)) * (0.6 + 0.4 * awak);
  return Math.max(angkat, layar ? t.dayung * awak : 0) * (1 - 0.22 * k.muatan) * (0.7 + 0.3 * (k.lambung / t.lambung));
}
/** 0 lambung kiri, 1 lambung kanan, 2 haluan */
export type Sisi = 0 | 1 | 2;
export const siap = (k: Kapal, sisi: Sisi) => (sisi === 2 ? tipe(k).haluan : tipe(k).meriam) > 0 && k.isi[sisi] <= 0;
/** Sisi mana yang bisa membidik musuh. */
export function sisiBidik(k: Kapal, m: Kapal): Sisi | null {
  const r = bungkus(arahKe(k, m) - k.h);
  return Math.abs(r - Math.PI / 2) < BUSUR ? 1 : Math.abs(r + Math.PI / 2) < BUSUR ? 0 : tipe(k).haluan && Math.abs(r) < BUSUR_HALUAN ? 2 : null;
}
export function bisaSerbu(l: Laga): boolean {
  const [a, b] = l.kapal;
  return jarakLaga(l) < (tipe(a).panjang + tipe(b).panjang) * 0.42 + 8 && Math.hypot(Math.sin(a.h) * a.v - Math.sin(b.h) * b.v, Math.cos(a.h) * a.v - Math.cos(b.h) * b.v) < 7;
}

function tembak(l: Laga, i: 0 | 1, sisi: Sisi, jenis: Amunisi) {
  const k = l.kapal[i], m = l.kapal[1 - i], t = tipe(k), am = AMUNISI[jenis];
  if (!siap(k, sisi)) return;
  const n = Math.max(1, Math.ceil((sisi === 2 ? t.haluan : t.meriam / 2) * Math.min(1, k.kru / (t.kru * 0.45))));
  const lurus = k.h + (sisi === 2 ? 0 : sisi ? Math.PI / 2 : -Math.PI / 2), busur = sisi === 2 ? BUSUR_HALUAN : BUSUR;
  const d0 = jarakLaga(l), tt = d0 / LAJU_PELURU;
  const mx = m.x + Math.sin(m.h) * m.v * tt - k.x, my = m.y + Math.cos(m.h) * m.v * tt - k.y;
  const bidik = lurus + Math.max(-busur, Math.min(busur, bungkus(Math.atan2(mx, my) - lurus)));
  const d = Math.min(Math.hypot(mx, my), am.jauh);
  for (let g = 0; g < n; g++) {
    const s = sisi === 2 ? t.panjang * 0.45 : (g - (n - 1) / 2) * ((t.panjang * 0.7) / Math.max(n, 2)), a = bidik + normal(l.acak) * ((sisi === 2 ? 0.035 : 0.06) / k.mahir);
    l.peluru.push({ dari: i, x: k.x + Math.sin(k.h) * s, y: k.y + Math.cos(k.h) * s, dx: Math.sin(a), dy: Math.cos(a), jalan: 0, jatuh: d * (1 + normal(l.acak) * (0.14 / k.mahir)) + 12, jenis, tunda: g * 0.09 + l.acak() * 0.08, kaliber: t.kaliber });
  }
  k.isi[sisi] = (ISI_ULANG / k.mahir) * (1 + 0.6 * (1 - k.kru / t.kru));
}

function kenaKotak(p: Peluru, m: Kapal, lebih: number) {
  const dx = p.x - m.x, dy = p.y - m.y, t = tipe(m);
  return Math.abs(dx * Math.sin(m.h) + dy * Math.cos(m.h)) < t.panjang / 2 + lebih && Math.abs(dx * Math.cos(m.h) - dy * Math.sin(m.h)) < t.lebar / 2 + lebih;
}

/** Pertarungan di geladak. Setiap pihak memilih sikap, bukan cuma adu jumlah. */
function tarung(l: Laga, perintah: [Perintah, Perintah], dt: number) {
  const [a, b] = l.kapal, g = l.geladak;
  a.v *= 1 - dt; b.v *= 1 - dt; g.mulai += dt; g.seru = Math.max(0, g.seru - dt);
  const kuat = (k: Kapal, i: 0 | 1) => k.kru * k.mahir * tipe(k).geladak * (l.serbuan === i ? 1.05 : 1) * (0.7 + l.acak() * 0.6);
  for (const i of [0, 1] as const) {
    const p = perintah[i].geladak ?? "tekan", k = l.kapal[i], m = l.kapal[1 - i];
    if (g.goyah[i] > 0) { g.goyah[i] -= dt; g.sikap[i] = "goyah"; if (g.goyah[i] <= 0) { g.lelah[i] = 0; g.sikap[i] = "tahan"; } continue; }
    if (p === "mundur" && g.mulai > 2) {                      // potong kait, bayar dengan beberapa orang
      k.kru *= 0.93; l.serbuan = null; l.geladak = geladakBaru(8);
      const u = arahKe(k, m); k.x -= Math.sin(u) * 26; k.y -= Math.cos(u) * 26; k.v = tipe(k).laju * 0.5; m.v = 1;
      l.peristiwa.push({ t: "lepas" }); return;
    }
    if (p === "seru" && g.seru <= 0 && g.mulai > 2) {         // tawarkan menyerah
      g.seru = 3;
      const unggul = (k.kru * tipe(k).geladak) / Math.max(1, m.kru * tipe(m).geladak), sisa = m.kru / tipe(m).kru;
      if (l.acak() < Math.min(0.9, (unggul - 1.1) * 0.45) * (1.25 - sisa)) { l.akhir = { pemenang: i, cara: "direbut" }; return; }
      g.goyah[i] = 1.2; l.peristiwa.push({ t: "tolak" }); continue;
    }
    g.sikap[i] = p === "tahan" ? "tahan" : "tekan";
    g.lelah[i] = Math.max(0, g.lelah[i] + (g.sikap[i] === "tekan" ? dt : -dt * 1.6));
    if (g.lelah[i] > BATAS_TEKAN) { g.goyah[i] = 1.8; g.sikap[i] = "goyah"; }
  }
  const [sa, sb] = g.sikap, ka = kuat(a, 0) * PUKUL[sa][sb], kb = kuat(b, 1) * PUKUL[sb][sa];
  a.kru = Math.max(0, a.kru - kb * 0.08 * dt); b.kru = Math.max(0, b.kru - ka * 0.08 * dt);
  const ra = a.kru / tipe(a).kru, rb = b.kru / tipe(b).kru;
  if (a.kru < 1 || (ra < 0.2 && a.kru < b.kru)) l.akhir = { pemenang: 1, cara: "direbut" };
  else if (b.kru < 1 || (rb < 0.2 && b.kru < a.kru)) l.akhir = { pemenang: 0, cara: "direbut" };
}

/** Sikap nakhoda komputer: kadang telat membaca lawan, jadi bisa dikalahkan. */
function sikapKomputer(l: Laga, i: 0 | 1): PerintahGeladak {
  const g = l.geladak;
  if (g.niat[i] > l.waktu) return g.sikap[i] === "tahan" ? "tahan" : "tekan";
  g.niat[i] = l.waktu + 0.7 + l.acak() * 1.3;
  const lawan = g.sikap[1 - i], x = l.acak();
  if (lawan === "goyah") return x < 0.85 ? "tekan" : "tahan";
  if (g.lelah[i] > 2.4) return x < 0.6 ? "tahan" : "tekan";
  return x < (lawan === "tekan" ? 0.5 : 0.75) ? "tekan" : "tahan";
}

export const LANGKAH = 0.05;
export function langkah(l: Laga, perintah: [Perintah, Perintah], dt = LANGKAH) {
  l.peristiwa.length = 0;
  if (l.akhir) return;
  l.waktu += dt;
  l.angin += normal(l.acak) * 0.035 * Math.sqrt(dt);          // angin bergeser pelan
  const [a, b] = l.kapal;

  if (l.serbuan !== null) { tarung(l, perintah, dt); return; }
  if (l.geladak.jeda > 0) l.geladak.jeda -= dt;

  for (const i of [0, 1] as const) {
    const k = l.kapal[i], p = perintah[i], t = tipe(k);
    k.pilih = p.amunisi; k.naik = p.layar;
    const putar = Math.max(-1, Math.min(1, p.kemudi)) * t.belok * (0.3 + 0.7 * Math.min(1, k.v / (t.laju * 0.6)));
    k.putar += (putar - k.putar) * Math.min(1, dt * 1.6);
    k.h = bungkus(k.h + k.putar * dt);
    const maks = lajuMaks(k, p.layar, l.angin);
    k.v += (maks - k.v) * dt * (maks > k.v ? 0.28 : 0.4);
    k.x += Math.sin(k.h) * k.v * dt; k.y += Math.cos(k.h) * k.v * dt;
    for (const s of [0, 1, 2] as const) k.isi[s] = Math.max(0, k.isi[s] - dt);
    const bidik = p.tembak ? sisiBidik(k, l.kapal[1 - i]) : null;
    if (bidik !== null) tembak(l, i, bidik, p.amunisi);
    if (p.buang && k.muatan > 0) { k.muatan = 0; l.peristiwa.push({ t: "buang", x: k.x, y: k.y, h: k.h, dari: i }); }
  }

  const d = jarakLaga(l), rapat = (tipe(a).lebar + tipe(b).lebar) * 0.75 + 3;
  if (d < rapat) {                                            // jangan saling tembus
    const u = arahKe(a, b), s = (rapat - d) / 2;
    a.x -= Math.sin(u) * s; a.y -= Math.cos(u) * s; b.x += Math.sin(u) * s; b.y += Math.cos(u) * s;
  }
  // kait butuh 3 detik berdekatan sebelum awak bisa menyeberang
  const mau = bisaSerbu(l) && l.geladak.jeda <= 0 ? ([0, 1] as const).find((i) => perintah[i].serbu) : undefined;
  l.rapat = mau === undefined ? 0 : l.rapat + dt;
  if (mau !== undefined && l.rapat > 3) { l.serbuan = mau; l.geladak = geladakBaru(); l.rapat = 0; l.peristiwa.push({ t: "serbu" }); }

  l.peluru = l.peluru.filter((p) => {
    if (p.tunda > 0) {
      p.tunda -= dt;
      if (p.tunda <= 0) l.peristiwa.push({ t: "tembak", x: p.x, y: p.y, h: Math.atan2(p.dx, p.dy), dari: p.dari });
      return true;
    }
    const m = l.kapal[1 - p.dari];
    p.x += p.dx * LAJU_PELURU * dt; p.y += p.dy * LAJU_PELURU * dt; p.jalan += LAJU_PELURU * dt;
    if (p.jalan > p.jatuh - 45 && kenaKotak(p, m, 1.2)) {
      const am = AMUNISI[p.jenis], f = p.kaliber * (0.7 + l.acak() * 0.6), t = tipe(m);
      m.lambung = Math.max(0, m.lambung - am.lambung * f);
      m.layar = Math.max(0, m.layar - am.layar * f * Math.sqrt(30 / t.panjang));
      m.kru = Math.max(0, m.kru - am.kru * f * (0.5 + 0.5 * Math.min(1, m.kru / 40)));
      l.peristiwa.push({ t: "kena", x: p.x, y: p.y, h: 0, dari: p.dari, jenis: p.jenis });
      return false;
    }
    if (p.jalan > p.jatuh) { l.peristiwa.push({ t: "ciprat", x: p.x, y: p.y, h: 0, dari: p.dari }); return false; }
    return true;
  });

  for (const i of [0, 1] as const) {
    const k = l.kapal[i], lain = (1 - i) as 0 | 1;
    if (k.lambung <= 0) l.akhir ??= { pemenang: lain, cara: "tenggelam" };
    else if (k.kru < Math.max(1, tipe(k).kru * 0.15)) l.akhir ??= { pemenang: lain, cara: "menyerah" };
  }
  if (!l.akhir && jarakLaga(l) > BATAS_LOLOS) {
    const u = arahKe(a, b), menjauhA = -Math.cos(a.h - u) * a.v, menjauhB = Math.cos(b.h - u) * b.v;
    l.akhir = { pemenang: null, cara: "lolos", pelari: menjauhA > menjauhB ? 0 : 1 };
  }
  if (!l.akhir && l.waktu > 360) l.akhir = { pemenang: null, cara: "malam" };
}

/* ---------- nakhoda komputer ---------- */
export type Taktik = "meriam" | "serbu" | "lari";

export function nakhoda(l: Laga, i: 0 | 1, taktik: Taktik): Perintah {
  const k = l.kapal[i], m = l.kapal[1 - i], t = tipe(k), d = jarakLaga(l), ke = arahKe(k, m);
  const sisi = sisiBidik(k, m);
  const o: Perintah = { kemudi: 0, layar: 2, amunisi: "bulat" };
  if (l.serbuan !== null) return { ...o, geladak: sikapKomputer(l, i) };
  let tuju = ke;
  if (taktik === "meriam" || (taktik === "serbu" && k.kru * t.geladak <= m.kru * tipe(m).geladak * 0.8)) {   // kalah orang: lunakkan dulu
    // Saat meriam siap, sejajarkan lambung untuk menembak. Saat mengisi, kejar jarak ideal.
    const takut = m.kru * tipe(m).geladak > k.kru * t.geladak * 1.15;
    const ideal = takut ? 200 : 140, isi = Math.min(k.isi[0], k.isi[1]), selisih = (d - (Math.cos(m.h - ke) > 0.6 ? 80 : ideal)) / ideal;
    const kabur = Math.cos(m.h - ke) > 0.6 && m.v > 3;           // mengejar: jangan buang laju sebelum dekat
    const dekat = isi < 1.2 && d < (kabur ? 155 : 270) ? Math.max(takut ? -0.6 : -0.2, Math.min(0.4, selisih)) : Math.max(takut ? -0.8 : -0.25, Math.min(1.45, selisih * 1.8));
    const kanan = bungkus(ke - (Math.PI / 2 - dekat) - k.h), kiri = bungkus(ke + (Math.PI / 2 - dekat) - k.h);
    const pakaiKanan = Math.abs(kanan) + (k.isi[1] - k.isi[0]) * 0.04 < Math.abs(kiri);
    tuju = k.h + (pakaiKanan ? kanan : kiri);
    o.layar = !takut && d < ideal && m.v < k.v && !kabur ? 1 : 2;
    o.amunisi = d < 95 && m.kru > tipe(m).kru * 0.3 ? "sebar" :  kabur && m.layar > 35 && d < 225 ? "rantai" : "bulat";
  } else if (taktik === "serbu") {
    const tt = Math.min(12, d / Math.max(6, k.v));
    tuju = Math.atan2(m.x + Math.sin(m.h) * m.v * tt - k.x, m.y + Math.cos(m.h) * m.v * tt - k.y);
    if (d < 50) { tuju = m.h; tuju += bungkus(ke - tuju) * 0.5; }
    o.amunisi = d < 125 ? "sebar" : "rantai";
    o.serbu = true;
  } else {
    let v = -Infinity;
    for (let s = -8; s <= 8; s++) {
      const h = ke + Math.PI + s * 0.16, x = lajuMaks(k, 2, l.angin, h) * Math.cos(s * 0.16) - Math.abs(bungkus(h - k.h)) * 0.25;
      if (x > v) { v = x; tuju = h; }
    }
    o.amunisi = "rantai"; o.buang = d < 260;
  }
  o.kemudi = Math.max(-1, Math.min(1, (bungkus(tuju - k.h) - k.putar * 1.2) * 2.2));
  if (sisi !== null && d < AMUNISI[o.amunisi].jauh * 0.95) o.tembak = siap(k, sisi);
  return o;
}

/** Kapal VOC: utamakan meriam. Fluyt yang kalah kuat memilih kabur. Yang kruya jauh lebih banyak berani menyerbu. */
export function taktikVOC(l: Laga, i: 0 | 1): Taktik {
  const k = l.kapal[i], m = l.kapal[1 - i], t = tipe(k);
  if (k.id === "perompak") return k.lambung < t.lambung * 0.35 ? "lari" : "serbu";
  if (k.id === "fluyt" && (k.lambung < t.lambung * 0.45 || tipe(m).meriam > 14)) return "lari";
  if (m.kru * tipe(m).geladak < k.kru * t.geladak * 0.35 && (m.layar < 45 || tipe(m).meriam === 0) && jarakLaga(l) < 160) return "serbu";
  return "meriam";
}
