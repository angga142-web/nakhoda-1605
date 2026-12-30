/** Pedagang komputer. Dipakai simulasi ekonomi dan sebagai saingan pemain. */
import type { Acak } from "./acak.js";
import { BARANG, KAPAL_DAGANG, PELABUHAN, type Barang, type IdKapal, type Pelabuhan } from "./data.js";
import * as E from "./ekonomi.js";

export const UPAH = 0.12, RAWAT = 0.0008, MODAL = 1000;
const TANGGA: IdKapal[] = ["mayang", "padewakang", "pencalang", "ghurab", "jong"];

export interface Muatan { barang: Barang; ton: number; biaya: number; dari: Pelabuhan; berangkat: number }
export interface Pedagang { uang: number; kapal: IdKapal; di: Pelabuhan; dari: Pelabuhan; berangkat: number; tiba: number; muatan: Muatan[]; berani: number; tunggu: number; bangkrut: number }
export interface Kabar { hari: number; stok: Record<Barang, number> }
/** papan[p][q] = kabar tentang pelabuhan q yang terakhir sampai di pelabuhan p. Kabar dibawa kapal. */
export type Papan = Record<Pelabuhan, Record<Pelabuhan, Kabar>>;

export function pedagangBaru(r: Acak, hari: number): Pedagang {
  const di = PELABUHAN[Math.floor(r() * PELABUHAN.length)];
  return { uang: MODAL - KAPAL_DAGANG.mayang.harga, kapal: "mayang", di, dari: di, berangkat: hari, tiba: hari, muatan: [], berani: r(), tunggu: 0, bangkrut: 0 };
}
export const kekayaan = (b: Pedagang) => b.uang + KAPAL_DAGANG[b.kapal].harga * 0.6 + b.muatan.reduce((a, m) => a + m.biaya, 0);

const catat = (d: E.Dunia, p: Pelabuhan): Kabar => ({ hari: d.hari, stok: { ...d.stok[p] } });
export function buatPapan(d: E.Dunia): Papan {
  const papan = {} as Papan;
  for (const p of PELABUHAN) { papan[p] = {} as Papan[Pelabuhan]; for (const q of PELABUHAN) papan[p][q] = catat(d, q); }
  return papan;
}
/** Kapal yang tiba membawa kabar dari pelabuhan asalnya. */
export function bawaKabar(d: E.Dunia, papan: Papan, dari: Pelabuhan, di: Pelabuhan) {
  if (papan[dari][dari].hari >= papan[di][dari].hari) papan[di][dari] = papan[dari][dari];
}
export const kabarSendiri = (d: E.Dunia, papan: Papan, di: Pelabuhan) => { papan[di][di] = catat(d, di); };

export function giliran(d: E.Dunia, b: Pedagang, papan: Papan, r: Acak, saatJual?: (m: Muatan, di: Pelabuhan, untung: number) => void) {
  const k = KAPAL_DAGANG[b.kapal];
  b.uang -= k.kru * UPAH + k.harga * RAWAT;
  if (b.tiba > d.hari) return;
  if (b.muatan.length) {
    for (const m of b.muatan) {
      if (m.ton < 0.05) continue;
      const hasil = E.jual(d, b.di, m.barang, m.ton);
      b.uang += hasil;
      saatJual?.(m, b.di, (hasil - m.biaya) / m.ton / (d.hari - m.berangkat));
    }
    bawaKabar(d, papan, b.muatan[0].dari, b.di);
    b.muatan = [];
  }
  kabarSendiri(d, papan, b.di);
  const turun = TANGGA[TANGGA.indexOf(b.kapal) - 1];
  if (turun && b.uang < k.muatan * 12) { b.uang += k.harga * 0.6 - KAPAL_DAGANG[turun].harga * 0.6; b.kapal = turun; }  // jual kapal, beli bekas yang lebih kecil
  if (b.uang < 25) { const n = b.bangkrut + 1; Object.assign(b, pedagangBaru(r, d.hari - 1), { bangkrut: n }); return; }
  const next = TANGGA[TANGGA.indexOf(b.kapal) + 1];
  if (next && !(next === "jong" && E.tahun(d) >= 1655) && b.uang > KAPAL_DAGANG[next].harga * (1.35 + 0.5 * (1 - b.berani))) {
    b.uang += k.harga * 0.6 - KAPAL_DAGANG[next].harga; b.kapal = next;
  }
  pilih(d, b, papan[b.di], r);
}

/** Memilih tujuan dan isi palka dari harga di sini dan kabar lama tentang pelabuhan lain. */
function pilih(d: E.Dunia, b: Pedagang, kabar: Papan[Pelabuhan], r: Acak) {
  const k = KAPAL_DAGANG[b.kapal];
  if (E.tutup(d, b.di) && b.tunggu++ < 60) { b.tiba = d.hari + 5; return; }
  let terbaik: { ke: Pelabuhan; isi: Map<Barang, number>; nilai: number; lama: number } | null = null;
  for (const ke of PELABUHAN) {
    if (ke === b.di || E.tutup(d, ke)) continue;
    const lama = E.lamaBerlayar(b.di, ke, d.hari, k.laju), isi = new Map<Barang, number>(), potong = k.muatan / 8;
    let modal = b.uang * 0.9, laba = 0;
    for (let s = 0; s < 8; s++) {
      let g: Barang | null = null, gu = 0, gb = 0;
      for (const x of BARANG) {
        const ada = isi.get(x) ?? 0;
        const biaya = E.nilai(d, b.di, x, potong, d.stok[b.di][x] - ada) * (E.monopoli(d, b.di, x) ? 1.15 : 1);
        if (biaya > modal || d.stok[b.di][x] - ada < potong * 2) continue;
        const u = E.nilai(d, ke, x, -potong, kabar[ke].stok[x] + ada) - biaya;
        if (u > gu) { g = x; gu = u; gb = biaya; }
      }
      if (!g) break;
      isi.set(g, (isi.get(g) ?? 0) + potong); modal -= gb; laba += gu;
    }
    const nilai = ((laba - k.kru * UPAH * lama) / (lama + 3)) * (0.75 + 0.5 * r());
    if (!terbaik || nilai > terbaik.nilai) terbaik = { ke, isi, nilai, lama };
  }
  if (!terbaik || (terbaik.nilai <= 0 && b.tunggu++ < 3)) { b.tiba = d.hari + 4; return; }
  b.tunggu = 0;
  b.tiba = d.hari + terbaik.lama + 2 + Math.floor(r() * 3);
  for (const [x, ton] of terbaik.isi) {
    const gelap = E.monopoli(d, b.di, x);
    const biaya = E.beli(d, b.di, x, ton) * (gelap ? 1.15 : 1);
    b.uang -= biaya;
    let sisa = ton;
    if (gelap && r() < 0.2) sisa = 0;                                       // disita patroli VOC
    if (r() < 0.03) sisa *= 0.6;                                            // badai
    if (r() < 0.035 / (1 + k.meriam / 4)) sisa *= 0.5;                      // perompak
    b.muatan.push({ barang: x, ton: sisa, biaya, dari: b.di, berangkat: d.hari });
  }
  b.dari = b.di; b.berangkat = d.hari; b.di = terbaik.ke;
}
