import type { Acak } from "./acak.js";
import { ALAMI, BARANG, INFO_BARANG, LETAK, PELABUHAN, type Barang, type Pelabuhan } from "./data.js";

export const HARI_SETAHUN = 365;
export const TAHUN_AWAL = 1605;
export const PANGKAT = 0.6;
export const SELISIH = 0.05;      // selisih harga beli dan jual
export const BEA = 0.05;          // bea pelabuhan saat menjual
const PULIH = 0.03;               // porsi stok yang kembali ke keadaan alami tiap hari

export interface Kejadian { pelabuhan: Pelabuhan; barang: Barang; kali: number; sampai: number; nama: string }
export interface Dunia {
  hari: number;
  stok: Record<Pelabuhan, Record<Barang, number>>;
  kejadian: Kejadian[];
  kalender?: number[];            // tahun sejarah untuk tiap tahun permainan, kalau sejarah dipadatkan
  skala: number;                  // besar pasar mengikuti jumlah kapal
}

export const urutanTahun = (d: { hari: number }) => Math.max(0, Math.floor(d.hari / HARI_SETAHUN));
export const tahunDari = (hari: number, kalender?: number[]) => kalender ? kalender[Math.min(kalender.length - 1, urutanTahun({ hari }))] : TAHUN_AWAL + Math.floor(hari / HARI_SETAHUN);
export const tahun = (d: Dunia) => tahunDari(d.hari, d.kalender);

export function buatDunia(skala = 1): Dunia {
  const stok = {} as Dunia["stok"];
  for (const p of PELABUHAN) {
    stok[p] = {} as Record<Barang, number>;
    for (const b of BARANG) stok[p][b] = INFO_BARANG[b].target * skala * ALAMI[p][b];
  }
  return { hari: 0, stok, kejadian: [], skala };
}

/** Monopoli VOC di Banda setelah 1621: jual resmi sedikit, sisanya selundupan. */
export function monopoli(d: Dunia, p: Pelabuhan, b: Barang) {
  return p === "Banda" && (b === "pala" || b === "fuli") && tahun(d) >= 1621;
}
/** Amangkurat I menutup pelabuhan pesisir Jawa, 1655. */
export const tutup = (d: Dunia, p: Pelabuhan) => p === "Gresik" && tahun(d) === 1655;

function alami(d: Dunia, p: Pelabuhan, b: Barang) {
  return ALAMI[p][b] * (monopoli(d, p, b) ? 0.62 : 1);
}

const musim = (d: Dunia, b: Barang) => {
  const i = INFO_BARANG[b];
  return 1 - i.ayun * Math.cos((2 * Math.PI * ((d.hari % HARI_SETAHUN) - i.panen)) / HARI_SETAHUN);
};

/** 1 di puncak panen, 0 di puncak paceklik. */
export const panen = (hari: number, b: Barang) => (1 + Math.cos((2 * Math.PI * ((hari % HARI_SETAHUN) - INFO_BARANG[b].panen)) / HARI_SETAHUN)) / 2;

/** P = dasar × (target / stok)^0,6 × musim × kejadian, dibatasi 0,4 sampai 3 kali dasar. */
export function harga(d: Dunia, p: Pelabuhan, b: Barang, stok = d.stok[p][b]): number {
  const i = INFO_BARANG[b];
  let k = 1;
  for (const e of d.kejadian) if (e.pelabuhan === p && e.barang === b) k *= e.kali;
  const x = Math.pow((i.target * d.skala) / Math.max(stok, 1), PANGKAT) * musim(d, b) * k;
  return i.dasar * Math.min(3, Math.max(0.4, x));
}

/** Total uang untuk membeli (ton > 0) atau hasil menjual (ton < 0), termasuk efek ke harga. */
export function nilai(d: Dunia, p: Pelabuhan, b: Barang, ton: number, stok = d.stok[p][b], bea = BEA): number {
  const n = Math.max(1, Math.ceil(Math.abs(ton) / (INFO_BARANG[b].target * d.skala * 0.02)));
  const q = ton / n;
  let total = 0;
  for (let i = 0; i < n; i++) { total += harga(d, p, b, stok - q / 2) * q; stok -= q; }
  return ton > 0 ? total * (1 + SELISIH / 2) : -total * (1 - SELISIH / 2) * (1 - bea);
}

export function beli(d: Dunia, p: Pelabuhan, b: Barang, ton: number): number {
  const biaya = nilai(d, p, b, ton);
  d.stok[p][b] -= ton;
  return biaya;
}
export function jual(d: Dunia, p: Pelabuhan, b: Barang, ton: number): number {
  const hasil = nilai(d, p, b, -ton);
  d.stok[p][b] += ton;
  return hasil;
}

const NAMA_KEJADIAN = [
  { nama: "gagal panen", kali: 1.6 }, { nama: "wabah", kali: 1.4 }, { nama: "perang", kali: 1.5 },
  { nama: "panen raya", kali: 0.65 }, { nama: "kapal besar baru tiba", kali: 0.7 },
];

export function satuHari(d: Dunia, r: Acak) {
  d.hari++;
  for (const p of PELABUHAN) for (const b of BARANG) {
    const t = INFO_BARANG[b].target * d.skala * alami(d, p, b);
    d.stok[p][b] += (t - d.stok[p][b]) * PULIH;
  }
  d.kejadian = d.kejadian.filter((e) => e.sampai > d.hari);
  if (r() < 0.007 * PELABUHAN.length) {
    const n = NAMA_KEJADIAN[Math.floor(r() * NAMA_KEJADIAN.length)];
    d.kejadian.push({ ...n, pelabuhan: PELABUHAN[Math.floor(r() * PELABUHAN.length)], barang: BARANG[Math.floor(r() * 8)], sampai: d.hari + 60 + r() * 90 });
  }
}

/* ---------- pelayaran ---------- */

export function jarak(a: Pelabuhan, b: Pelabuhan): number {
  const A = LETAK[a], B = LETAK[b], rad = Math.PI / 180;
  const x = (B.bujur - A.bujur) * Math.cos(((A.lintang + B.lintang) / 2) * rad), y = B.lintang - A.lintang;
  return Math.hypot(x, y) * 111.2;
}

export const MATA_ANGIN = ["utara", "timur laut", "timur", "tenggara", "selatan", "barat daya", "barat", "barat laut"] as const;
/** Angin muson: Januari kencang dari barat laut, Juli kencang dari tenggara, dan di antaranya lemah sambil berputar. x ke timur dan y ke utara adalah arah tiupannya, dari adalah asalnya. */
export function angin(hari: number): { x: number; y: number; kuat: number; dari: (typeof MATA_ANGIN)[number] } {
  const t = (2 * Math.PI * ((hari % HARI_SETAHUN) - 15)) / HARI_SETAHUN, a = Math.cos(t), b = 0.4 * Math.sin(t), x = a * 0.866 + b * 0.5, y = -a * 0.5 + b * 0.866;
  return { x, y, kuat: Math.hypot(x, y), dari: MATA_ANGIN[(Math.round(Math.atan2(-x, -y) / (Math.PI / 4)) + 8) % 8] };
}
/** 1 = angin kencang tepat dari belakang, 0 = dari samping, -1 = tepat dari depan. */
export function dorongan(a: Pelabuhan, b: Pelabuhan, hari: number): number {
  const A = LETAK[a], B = LETAK[b], x = B.bujur - A.bujur, y = B.lintang - A.lintang, w = angin(hari); return (w.x * x + w.y * y) / Math.hypot(x, y);
}
/** Bagian dari laju penuh: sekitar 1 kalau didorong angin, 0,25 kalau tepat melawan karena harus berlayar zigzag. */
export const faktorAngin = (a: Pelabuhan, b: Pelabuhan, hari: number) => 0.65 + 0.4 * dorongan(a, b, hari);

/** Lama berlayar. 147 km per hari saat angin penuh dari belakang, 30% dari itu saat melawan. */
export function lamaBerlayar(a: Pelabuhan, b: Pelabuhan, hari: number, laju = 1, tambahan = 0): number {
  let sisa = jarak(a, b) + tambahan, n = 0;
  while (sisa > 0 && n < 150) { sisa -= 147 * laju * faktorAngin(a, b, hari + n); n++; }
  return n;
}
/** Tambahan hari karena angin dari depan, dibandingkan dengan angin samping. */
export const hariTertahan = (a: Pelabuhan, b: Pelabuhan, hari: number, laju = 1) => Math.max(0, lamaBerlayar(a, b, hari, laju) - Math.ceil(jarak(a, b) / (147 * laju * 0.65)));
