import { ALAMI, BARANG, INFO_BARANG, LETAK, PELABUHAN } from "./data.js";
const HARI_SETAHUN = 365;
const TAHUN_AWAL = 1605;
const PANGKAT = 0.6;
const SELISIH = 0.05;
const BEA = 0.05;
const PULIH = 0.03;
const urutanTahun = (d) => Math.max(0, Math.floor(d.hari / HARI_SETAHUN));
const tahunDari = (hari, kalender) => kalender ? kalender[Math.min(kalender.length - 1, urutanTahun({ hari }))] : TAHUN_AWAL + Math.floor(hari / HARI_SETAHUN);
const tahun = (d) => tahunDari(d.hari, d.kalender);
function buatDunia(skala = 1) {
  const stok = {};
  for (const p of PELABUHAN) {
    stok[p] = {};
    for (const b of BARANG) stok[p][b] = INFO_BARANG[b].target * skala * ALAMI[p][b];
  }
  return { hari: 0, stok, kejadian: [], skala };
}
function monopoli(d, p, b) {
  return p === "Banda" && (b === "pala" || b === "fuli") && tahun(d) >= 1621;
}
const tutup = (d, p) => p === "Gresik" && tahun(d) === 1655;
function alami(d, p, b) {
  return ALAMI[p][b] * (monopoli(d, p, b) ? 0.62 : 1);
}
const musim = (d, b) => {
  const i = INFO_BARANG[b];
  return 1 - i.ayun * Math.cos(2 * Math.PI * (d.hari % HARI_SETAHUN - i.panen) / HARI_SETAHUN);
};
const panen = (hari, b) => (1 + Math.cos(2 * Math.PI * (hari % HARI_SETAHUN - INFO_BARANG[b].panen) / HARI_SETAHUN)) / 2;
function harga(d, p, b, stok = d.stok[p][b]) {
  const i = INFO_BARANG[b];
  let k = 1;
  for (const e of d.kejadian) if (e.pelabuhan === p && e.barang === b) k *= e.kali;
  const x = Math.pow(i.target * d.skala / Math.max(stok, 1), PANGKAT) * musim(d, b) * k;
  return i.dasar * Math.min(3, Math.max(0.4, x));
}
function nilai(d, p, b, ton, stok = d.stok[p][b], bea = BEA) {
  const n = Math.max(1, Math.ceil(Math.abs(ton) / (INFO_BARANG[b].target * d.skala * 0.02)));
  const q = ton / n;
  let total = 0;
  for (let i = 0; i < n; i++) {
    total += harga(d, p, b, stok - q / 2) * q;
    stok -= q;
  }
  return ton > 0 ? total * (1 + SELISIH / 2) : -total * (1 - SELISIH / 2) * (1 - bea);
}
function beli(d, p, b, ton) {
  const biaya = nilai(d, p, b, ton);
  d.stok[p][b] -= ton;
  return biaya;
}
function jual(d, p, b, ton) {
  const hasil = nilai(d, p, b, -ton);
  d.stok[p][b] += ton;
  return hasil;
}
const NAMA_KEJADIAN = [
  { nama: "gagal panen", kali: 1.6 },
  { nama: "wabah", kali: 1.4 },
  { nama: "perang", kali: 1.5 },
  { nama: "panen raya", kali: 0.65 },
  { nama: "kapal besar baru tiba", kali: 0.7 }
];
function satuHari(d, r) {
  d.hari++;
  for (const p of PELABUHAN) for (const b of BARANG) {
    const t = INFO_BARANG[b].target * d.skala * alami(d, p, b);
    d.stok[p][b] += (t - d.stok[p][b]) * PULIH;
  }
  d.kejadian = d.kejadian.filter((e) => e.sampai > d.hari);
  if (r() < 7e-3 * PELABUHAN.length) {
    const n = NAMA_KEJADIAN[Math.floor(r() * NAMA_KEJADIAN.length)];
    d.kejadian.push({ ...n, pelabuhan: PELABUHAN[Math.floor(r() * PELABUHAN.length)], barang: BARANG[Math.floor(r() * 8)], sampai: d.hari + 60 + r() * 90 });
  }
}
function jarak(a, b) {
  const A = LETAK[a], B = LETAK[b], rad = Math.PI / 180;
  const x = (B.bujur - A.bujur) * Math.cos((A.lintang + B.lintang) / 2 * rad), y = B.lintang - A.lintang;
  return Math.hypot(x, y) * 111.2;
}
const MATA_ANGIN = ["utara", "timur laut", "timur", "tenggara", "selatan", "barat daya", "barat", "barat laut"];
function angin(hari) {
  const t = 2 * Math.PI * (hari % HARI_SETAHUN - 15) / HARI_SETAHUN, a = Math.cos(t), b = 0.4 * Math.sin(t), x = a * 0.866 + b * 0.5, y = -a * 0.5 + b * 0.866;
  return { x, y, kuat: Math.hypot(x, y), dari: MATA_ANGIN[(Math.round(Math.atan2(-x, -y) / (Math.PI / 4)) + 8) % 8] };
}
function dorongan(a, b, hari) {
  const A = LETAK[a], B = LETAK[b], x = B.bujur - A.bujur, y = B.lintang - A.lintang, w = angin(hari);
  return (w.x * x + w.y * y) / Math.hypot(x, y);
}
const faktorAngin = (a, b, hari) => 0.65 + 0.4 * dorongan(a, b, hari);
function lamaBerlayar(a, b, hari, laju = 1, tambahan = 0) {
  let sisa = jarak(a, b) + tambahan, n = 0;
  while (sisa > 0 && n < 150) {
    sisa -= 147 * laju * faktorAngin(a, b, hari + n);
    n++;
  }
  return n;
}
const hariTertahan = (a, b, hari, laju = 1) => Math.max(0, lamaBerlayar(a, b, hari, laju) - Math.ceil(jarak(a, b) / (147 * laju * 0.65)));
export {
  BEA,
  HARI_SETAHUN,
  MATA_ANGIN,
  PANGKAT,
  SELISIH,
  TAHUN_AWAL,
  angin,
  beli,
  buatDunia,
  dorongan,
  faktorAngin,
  harga,
  hariTertahan,
  jarak,
  jual,
  lamaBerlayar,
  monopoli,
  nilai,
  panen,
  satuHari,
  tahun,
  tahunDari,
  tutup,
  urutanTahun
};
