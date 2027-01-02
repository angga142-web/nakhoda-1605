/**
 * Aturan permainan solo, tanpa tampilan. Seluruh keadaan ada di satu objek JSON,
 * jadi bisa disimpan, diputar ulang, dan nanti dijalankan server.
 */
import { acakDari, type Acak } from "./acak.js";
import { ALAMI, BARANG, BIOTA, BIOTA_KOTA, BIOTA_LAUT, DAFTAR_IKAN, DAFTAR_RASI, INFO_BARANG, KAPAL_DAGANG, LETAK, PELABUHAN, type Barang, type IdBiota, type IdIkan, type IdKapal, type IdRasi, type Pelabuhan } from "./data.js";
import * as E from "./ekonomi.js";
import { DAFTAR_LEGENDA, DAFTAR_RELIK, LEGENDA, RELIK, type Akibat, type IdLegenda, type IdRelik, type Legenda, type PilihanLegenda } from "./legenda.js";
import { kekayaan as hartaPedagang, bawaKabar, buatPapan, giliran, kabarSendiri, pedagangBaru, UPAH, type Papan, type Pedagang } from "./pedagang.js";
import { buatLaga, KAPAL, langkah, nakhoda, taktikVOC, tipe, type Bekas, type IdTempur, type Laga, type Taktik } from "./perang.js";

import { DAFTAR_RAWAN, jarakKitar, lewatRawan, RAWAN, type IdRawan } from "./jalur.js";

export { BARANG, BIOTA, INFO_BARANG, KAPAL_DAGANG, PELABUHAN };
export type { Barang, IdKapal, Pelabuhan };
export { DAFTAR_LEGENDA, DAFTAR_RELIK, LEGENDA, RELIK };
export type { IdLegenda, IdRelik };

export const SKALA = 0.12, SAINGAN = 13, BERAT_BEKAL = 0.004, HARGA_BEKAL = 0.05, BERAT_MERIAM = 0.5, HARGA_MERIAM = 45;
export const SEWA_GUDANG = 8, LAMA_GUDANG = 30, MUAT_GUDANG = 40, MAKS_AWAK = 3;

/** Tiap pelabuhan punya penguasa dan aturan sendiri. */
export const KOTA: Record<Pelabuhan, { penguasa: string; ciri: string; bea: number; galangan: IdKapal[]; bengkel: number; awak: number }> = {
  Banten:      { penguasa: "Kesultanan Banten", ciri: "Pasar lada besar. Bea tinggi, kain India paling murah.", bea: 0.07, galangan: ["mayang", "pencalang"], bengkel: 1, awak: 1 },
  Gresik:      { penguasa: "Bandar pesisir Jawa", ciri: "Lumbung beras dan garam. Galangan terbaik, perbaikan 40% lebih murah.", bea: 0.05, galangan: ["mayang", "padewakang", "pencalang", "ghurab", "jong"], bengkel: 0.6, awak: 1 },
  Banjarmasin: { penguasa: "Kesultanan Banjar", ciri: "Kota sungai, kaya lada, selalu butuh beras dan kain.", bea: 0.05, galangan: ["padewakang", "jong"], bengkel: 1.1, awak: 1 },
  Makassar:    { penguasa: "Kerajaan Gowa", ciri: "Pelabuhan bebas, semua bangsa boleh dagang. Bea paling rendah, awak terbaik.", bea: 0.03, galangan: ["mayang", "padewakang", "lancaran", "ghurab"], bengkel: 0.9, awak: 2 },
  Banda:       { penguasa: "Para orang kaya Banda", ciri: "Satu-satunya sumber pala dan fuli. Butuh beras, jadi membawa beras menaikkan amanah.", bea: 0.02, galangan: [], bengkel: 1.4, awak: 0 },
  Palembang:   { penguasa: "Kerajaan Palembang", ciri: "Kota rakit di Sungai Musi. Lada dari hulu murah, garam dan kain selalu dicari.", bea: 0.04, galangan: ["mayang", "pencalang"], bengkel: 1, awak: 1 },
  Aceh:        { penguasa: "Kesultanan Aceh", ciri: "Gerbang ke India. Kain Gujarat murah, rempah timur laku mahal.", bea: 0.06, galangan: ["lancaran", "ghurab"], bengkel: 0.9, awak: 2 },
};

export type Peran = "mudi" | "meriam" | "dagang" | "tabib" | "nakhoda";
export const PERAN: Record<Peran, { nama: string; guna: string }> = {
  mudi: { nama: "Juru mudi", guna: "Laju naik, lebih mudah menghindar" }, meriam: { nama: "Juru meriam", guna: "Isi ulang dan bidikan lebih baik" },
  dagang: { nama: "Juru dagang", guna: "Harga beli dan jual lebih baik" }, tabib: { nama: "Tabib", guna: "Semangat awet, kru jarang gugur" },
  nakhoda: { nama: "Nakhoda", guna: "Bisa memegang kemudi: paling cepat, dan ikut menghindari ancaman" },
};
export interface Awak { nama: string; asal: string; peran: Peran; tingkat: 1 | 2 | 3; upah: number }
export interface Kontrak { voc?: boolean; id: number; jenis: "antar" | "pesanan" | "penumpang"; dari: Pelabuhan; ke: Pelabuhan; barang?: Barang; ton: number; bayar: number; batas: number; jaminan: number; siapa: string }
export interface Isi { ton: number; biaya: number }
type Palka = Partial<Record<Barang, Isi>>;
export interface Catatan { hari: number; harga: Record<Barang, number> }
export type JenisSoal = "perompak" | "patroli" | "pungutan" | "badai" | "karam" | "papasan" | "tenang" | "sakit" | "karang" | "ikan" | "berontak" | "legenda" | "sarang" | "cakrawala" | "barter";
export interface Pilihan { id: string; label: string; ket?: string; mati?: boolean }
export interface Soal { jenis: JenisSoal; legenda?: IdLegenda; judul: string; teks: string; musuh?: IdTempur; terpojok?: boolean; tebusan?: number; /** perahu yang masih harus dikalahkan di sarang */ sisa?: number; /** pemain minta waktu, jadi hitung mundurnya berhenti */ tahan?: boolean; layar?: Cakrawala; barter?: { barang: Barang; ton: number; harga: number }; pilihan: Pilihan[] }
export interface Pelayaran { dari: Pelabuhan; ke: Pelabuhan; berangkat: number; sisa: number; total: number; tunda: number; rencana: { pada: number; jenis: JenisSoal; /** ancamannya sudah lewat, jadi kapal di cakrawala bukan perompak */ aman?: boolean }[]; /** sarang yang dikitari, untuk menggambar jalurnya */ putar?: IdRawan; /** sudah dibayar token, jadi sisa jalannya tidak menunggu */ lewat?: boolean }
export interface Permainan {
  versi: 13; lama: LamaMain; sikap: Record<Pihak, Record<string, number>>; jalan: Jalan | null; tamat: Warisan | null; terus: boolean; rng: number; mulai: number; asal: Pelabuhan; dunia: E.Dunia; saingan: Pedagang[]; papan: Papan;
  uang: number; utang: number; kapal: IdKapal; lambung: number; layar: number; kru: number; meriam: number; bekal: number; semangat: number; amanah: number;
  palka: Palka; gelap: Palka; awak: Awak[]; kontrak: Kontrak[]; nomor: number;
  tawaran: Partial<Record<Pelabuhan, { hari: number; kontrak: Kontrak[]; awak: Awak[]; ditraktir: boolean; /** ada pelaut yang menjual peta harta */ peta?: boolean; /** tantangan balapan dari saingan */ balap?: { ke: Pelabuhan; taruhan: number } }>>;
  gudang: Partial<Record<Pelabuhan, { sampai: number; isi: Palka }>>; catatan: Partial<Record<Pelabuhan, Catatan>>;
  di: Pelabuhan; laut: Pelayaran | null; soal: Soal | null; berita: string[]; tujuan: number; gelar: number;
  hitung: { pelayaran: number; laba: number; ancaman: number; menang: number; kontrak: number; banda: number; selundup: number; voc: number; sarang: number };
  /** upah yang sudah jadi hak kru tapi belum dibayar, lunas tiap tanggal 1 */ gaji: number; buku: Buku[]; capai: Record<string, number | null>; kota: Pelabuhan[]; rekor: Rekor;
  /** berapa gajian berturut-turut kas minus */ tunggak: number; /** berapa kali kapal pernah disita */ sita: number;
  /** legenda yang pernah ditemui dan harinya */ legenda: Partial<Record<IdLegenda, number>>; relik: Partial<Record<IdRelik, { hari: number; nasib: "simpan" | "jual" | "serah" }>>;
  /** ton yang benar-benar dijual di tiap pasar hari ini. Bisa habis, pulih pelan, dan mengikuti panen */ lapak: Record<Pelabuhan, Record<Barang, number>>;
  /** waktu nyata (milidetik) yang terakhir dihitung. 0 berarti belum pernah. Selalu dikirim dari tampilan, aturan tidak membaca jam sendiri */ jam: number; token: number;
  /** alat di geladak yang menghasilkan sesuatu selama pemain menunggu. ambil dan sejak diulang tiap berangkat dan tiba */ geladak: { tingkat: Record<Alat, number>; ambil: Record<Alat, number>; sejak: Record<Alat, number>; mulai: number; peti: boolean; /** rombongan hewan laut yang sudah ditangkap */ biota: number[] };
  /** hiburan yang sudah dipakai di pelayaran ini (aturan/senggang.ts) */ senggang: { kail: number; bintang: boolean; onet: boolean };
  /** ikan yang pernah dipancing dan yang terberat, rasi yang pernah dibaca dan harinya, dan waktu Onet tercepat dalam detik */ ikan: Partial<Record<IdIkan, { n: number; kg: number }>>; rasi: Partial<Record<IdRasi, number>>; onet: { menang: number; cepat: number };
  /** peta harta yang sedang dipegang. Palsu tidak boleh dibocorkan ke pemain. */ harta: { relik: IdRelik; palsu: boolean; dicari: Pelabuhan[] } | null;
  /** siapa yang memegang kemudi. Null berarti belum pernah memilih. */ mudi: IdMudi | null; /** kejadian di jalan diputuskan penasihat, jadi kapal tidak berhenti menunggu pemain */ wakil: boolean;
  /** tempat perompak berkumpul sekarang, dan sampai hari apa sebelum mereka pindah */ rawan: { di: IdRawan; sampai: number; /** sudah ditumpas, laut aman sampai hari itu */ bubar: boolean };
  /** sayembara menumpas sarang yang sedang dipegang */ buru: { hadiah: number; dari: Pelabuhan } | null;
  /** saingan bernama, yaitu `saingan[0]`. balap berisi hari ia akan sampai dan tidak boleh ditampilkan */ lawan: { menang: number; kalah: number; borong: { di: Pelabuhan; barang: Barang; hari: number } | null; balap: { ke: Pelabuhan; taruhan: number; mulai: number; tiba: number } | null };
}
export type Pos = "jual" | "modal" | "kontrak" | "rampasan" | "hadiah" | "upah" | "perawatan" | "bekal" | "rawat" | "kru" | "gudang" | "tebusan" | "hilang" | "bunga" | "lain" | "harta" | "geladak" | "kapal";
export interface Buku { bulan: number; pos: Partial<Record<Pos, number>> }
export interface Rekor { jual: { n: number; teks: string; hari: number } | null; bulan: { n: number; bulan: number } | null; kaya: { n: number; hari: number } }
export interface Jawab { ok: boolean; pesan: string }
const ya = (pesan = ""): Jawab => ({ ok: true, pesan }), tidak = (pesan: string): Jawab => ({ ok: false, pesan });
const batas = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
export const rp = (x: number) => Math.round(x).toLocaleString("id-ID");

/* ---------- mulai ---------- */
/** Sejarah 1605-1669 dipadatkan: tiap angka adalah satu tahun permainan. */
export type LamaMain = "pendek" | "sedang" | "panjang" | "bebas";
export const LAMA: Record<Exclude<LamaMain, "bebas">, { nama: string; ket: string; tahun: number[]; kaya: number; khusus: number; /** ton rempah gelap untuk nilai jalan penuh, naik lebih cepat dari lamanya karena kapal makin besar */ selundup: number }> = {
  pendek:  { nama: "Pendek",  ket: "Sekitar 80 pelayaran, 4 babak sejarah", tahun: [1605, 1619, 1621, 1668], kaya: 75000, khusus: 1, selundup: 28 },
  sedang:  { nama: "Sedang",  ket: "Sekitar 140 pelayaran, 8 babak", tahun: [1605, 1607, 1615, 1619, 1621, 1640, 1655, 1668], kaya: 180000, khusus: 2, selundup: 85 },
  panjang: { nama: "Panjang", ket: "Sekitar 300 pelayaran, 16 babak", tahun: [1605, 1606, 1607, 1610, 1615, 1616, 1619, 1620, 1621, 1622, 1630, 1640, 1654, 1655, 1660, 1668], kaya: 400000, khusus: 4, selundup: 190 },
};
const sikapBaru = (): Permainan["sikap"] => ({ banten: {}, jawa: {}, banjar: {}, gowa: {}, banda: {}, palembang: {}, aceh: {}, voc: {} });
const catatanBaru = (asal: Pelabuhan, hari: number): Pick<Permainan, "gaji" | "buku" | "capai" | "kota" | "rekor"> => ({ gaji: 0, buku: [], capai: {}, kota: [asal], rekor: { jual: null, bulan: null, kaya: { n: 0, hari } } });
const senggangBaru = (): Pick<Permainan, "senggang" | "ikan" | "rasi" | "onet"> => ({ senggang: { kail: 0, bintang: false, onet: false }, ikan: {}, rasi: {}, onet: { menang: 0, cepat: 0 } });
const geladakBaru = (): Pick<Permainan, "jam" | "token" | "geladak"> => ({ jam: 0, token: TOKEN_AWAL, geladak: { tingkat: { jala: 1, dapur: 1, tukang: 1, lapak: 1 }, ambil: nolAlat(0), sejak: nolAlat(0), mulai: 0, peti: false, biota: [] } });
const legendaBaru = (): Pick<Permainan, "legenda" | "relik" | "harta"> => ({ legenda: {}, relik: {}, harta: null });
const rawanBaru = (r: () => number, hari: number, lama?: IdRawan): Permainan["rawan"] => ({ di: pilihDari(r, DAFTAR_RAWAN.filter((x) => x !== lama)), sampai: hari + 45 + Math.floor(r() * 31), bubar: false });
const lawanBaru = (): Pick<Permainan, "buru" | "lawan" | "wakil"> => ({ wakil: false, buru: null, lawan: { menang: 0, kalah: 0, borong: null, balap: null } });
/** Simpanan versi lama tetap bisa dibuka. */
export function naikkanVersi(x: unknown): Permainan | null {
  const g = x as Permainan & { versi: number }; if (!g?.dunia || (g.versi as number) > 13) return null;
  if ((g.versi as number) === 1) { Object.assign(g, { versi: 2, lama: "bebas", sikap: sikapBaru(), jalan: null, tamat: null, terus: true }); g.hitung.selundup = 0; g.hitung.voc = 0; }
  if ((g.versi as number) === 2) {                            // versi 3: Palembang dan Aceh
    const baru = E.buatDunia(g.dunia.skala), papan = buatPapan({ ...baru, hari: g.dunia.hari }); Object.assign(g, { versi: 3 }); g.sikap = { ...sikapBaru(), ...g.sikap };
    for (const p of PELABUHAN) { g.dunia.stok[p] ??= baru.stok[p]; g.papan[p] ??= papan[p]; for (const q of PELABUHAN) g.papan[p][q] ??= papan[p][q]; }
    salinKabar(g);
  }
  if ((g.versi as number) === 3) {                            // versi 4: upah bulanan, neraca, pencapaian. Tanggal tujuan lama tidak diketahui.
    Object.assign(g, { versi: 4, ...catatanBaru(g.asal, g.dunia.hari) }); if (!g.kota.includes(g.di)) g.kota.push(g.di);
    for (let i = 0; i < g.tujuan; i++) g.capai[`t${i}`] = null;
  }
  if ((g.versi as number) === 4) Object.assign(g, { versi: 5, tunggak: 0, sita: 0 });      // versi 5: kapal bisa disita
  if ((g.versi as number) === 5) Object.assign(g, { versi: 6, ...legendaBaru() });      // versi 6: legenda, relik, peta harta
  if ((g.versi as number) === 6) Object.assign(g, { versi: 7, lapak: lapakBaru(g) });      // versi 7: stok pasar terbatas
  if ((g.versi as number) === 7) Object.assign(g, { versi: 8, ...geladakBaru() });      // versi 8: pelayaran berwaktu nyata, token, alat di geladak
  if ((g.versi as number) === 8) { Object.assign(g, { versi: 9 }); g.geladak.biota = []; }      // versi 9: hewan laut di sekitar kapal
  if ((g.versi as number) === 9) Object.assign(g, { versi: 10, mudi: null });      // versi 10: kemudi bisa diserahkan
  if ((g.versi as number) === 10) Object.assign(g, { versi: 11, rawan: rawanBaru(acakDari(g), g.dunia.hari) });      // versi 11: daerah rawan perompak
  if ((g.versi as number) === 11) { Object.assign(g, { versi: 12, ...lawanBaru() }); g.rawan.bubar = false; g.hitung.sarang = 0; }      // versi 12: sayembara, saingan bernama, dan kejadian yang diputuskan penasihat
  if ((g.versi as number) === 12) Object.assign(g, { versi: 13, ...senggangBaru() });      // versi 13: mancing, rasi bintang, dan Onet
  return g.versi === 13 ? g : null;
}

export function permainanBaru(benih: number, asal: Pelabuhan = "Gresik", lama: LamaMain | number = "sedang"): Permainan {
  const inti = { rng: benih >>> 0 }, r = acakDari(inti), dunia = E.buatDunia(SKALA);
  dunia.hari = (typeof lama === "number" ? (lama - E.TAHUN_AWAL) * 365 : 0) - 100;     // dunia berjalan 200 hari dulu, pemain mulai bulan April
  if (typeof lama !== "number" && lama !== "bebas") dunia.kalender = LAMA[lama].tahun;
  const saingan = Array.from({ length: SAINGAN }, () => pedagangBaru(r, dunia.hari)), papan = buatPapan(dunia);
  for (let i = 0; i < 200; i++) { E.satuHari(dunia, r); for (const s of saingan) giliran(dunia, s, papan, r); }
  const g: Permainan = {
    versi: 13, ...senggangBaru(), mudi: null, ...lawanBaru(), rawan: rawanBaru(r, dunia.hari), ...geladakBaru(), lapak: lapakBaru({ dunia, kapal: "mayang" }), tunggak: 0, sita: 0, ...legendaBaru(), ...catatanBaru(asal, dunia.hari), lama: typeof lama === "number" ? "bebas" : lama, sikap: sikapBaru(), jalan: null, tamat: null, terus: false, rng: 0, mulai: dunia.hari, asal, dunia, saingan, papan, uang: 600, utang: 500, kapal: "mayang", lambung: 100, layar: 100, kru: 6, meriam: 0, bekal: 60, semangat: 80, amanah: 50,
    palka: {}, gelap: {}, awak: [], kontrak: [], nomor: 1, tawaran: {}, gudang: {}, catatan: {}, di: asal, laut: null, soal: null, berita: [], tujuan: 0, gelar: 0,
    hitung: { pelayaran: 0, laba: 0, ancaman: 0, menang: 0, kontrak: 0, banda: 0, selundup: 0, voc: 0, sarang: 0 },
  };
  g.rng = inti.rng;
  kabarSendiri(dunia, papan, asal); salinKabar(g); isiTawaran(g);
  return g;
}

/* ---------- hitungan yang dipakai layar ---------- */
const NAMA_BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"], PANJANG = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export function tanggal(hari: number, kalender?: number[]): string {
  let h = ((hari % 365) + 365) % 365, b = 0;
  while (h >= PANJANG[b]) h -= PANJANG[b++];
  return `${h + 1} ${NAMA_BULAN[b]} ${E.tahunDari(hari, kalender)}`;
}
/** Nomor bulan yang terus naik, dan namanya. */
export function bulanKe(hari: number): number { let h = ((hari % 365) + 365) % 365, b = 0; while (h >= PANJANG[b]) h -= PANJANG[b++]; return Math.floor(hari / 365) * 12 + b; }
export const namaBulan = (bulan: number, kalender?: number[]) => `${NAMA_BULAN[((bulan % 12) + 12) % 12]} ${E.tahunDari(Math.floor(bulan / 12) * 365, kalender)}`;

/* ---------- pembukuan ---------- */
const LAMA_BUKU = 36;
/** Catat uang atau nilai barang yang masuk (+) dan keluar (-) di bulan berjalan. */
function bukukan(g: Permainan, pos: Pos, n: number) {
  if (!n) return; const bulan = bulanKe(g.dunia.hari); let b = g.buku[g.buku.length - 1];
  if (b?.bulan !== bulan) { b = { bulan, pos: {} }; g.buku.push(b); if (g.buku.length > LAMA_BUKU) g.buku.shift(); }
  b.pos[pos] = (b.pos[pos] ?? 0) + n;
}
/** Laba bersih satu bulan. Membeli kapal dan meriam bukan rugi, uangnya berubah jadi kapal, jadi tidak dihitung. */
export const labaBulan = (b: Buku) => (Object.keys(b.pos) as Pos[]).reduce((a, p) => a + (p === "kapal" ? 0 : b.pos[p]!), 0);
/** Berapa hari lagi tanggal 1, dan kira-kira berapa yang harus dibayar saat itu. */
export function hariGajian(g: Permainan): number { let n = 1; while (bulanKe(g.dunia.hari + n) === bulanKe(g.dunia.hari)) n++; return n; }
export const perkiraanGaji = (g: Permainan) => g.gaji + upahHarian(g) * (hariGajian(g) - 1);
export const perkiraanTagihan = (g: Permainan) => perkiraanGaji(g) + rawatBulanan(g);
export const musim = (hari: number) => { const a = E.angin(hari); return a.kuat > 0.55 ? `Angin ${a.dari}` : `Pancaroba, angin ${a.dari} lemah`; };
export const tingkat = (g: Permainan, p: Peran) => g.awak.reduce((a, x) => Math.max(a, x.peran === p ? x.tingkat : 0), 0);
const isiPalka = (p: Palka) => BARANG.reduce((a, b) => a + (p[b]?.ton ?? 0), 0);
export const nilaiPalka = (g: Permainan) => BARANG.reduce((a, b) => a + (g.palka[b]?.biaya ?? 0), 0);
export const muatDagang = (g: Permainan) => isiPalka(g.palka);
export const muatKontrak = (g: Permainan) => g.kontrak.reduce((a, k) => a + (k.jenis === "pesanan" ? 0 : k.ton), 0);
export const beban = (g: Permainan) => muatDagang(g) + muatKontrak(g) + g.meriam * BERAT_MERIAM + g.bekal * BERAT_BEKAL;
export const ruang = (g: Permainan) => KAPAL_DAGANG[g.kapal].muatan - beban(g);
export const hariBekal = (g: Permainan) => g.bekal / Math.max(1, g.kru);
/** Tingkat kesulitan, sengaja dibuat berat dulu lalu dilonggarkan setelah ada keluhan pemain. Nilai di komentar adalah setelan sebelum dipersulit. */
export const SULIT = {
  upah: 1.75,        // 1, kali upah kru
  rawat: 0.03,       // 0.024, bagian harga kapal per bulan
  bunga: 0.05,       // 0.02, bunga utang per bulan
  ancaman: 1.8,      // 1, kali peluang dicegat (tetap paling banyak satu per pelayaran)
  sarang: 2,         // kali peluang dicegat kalau jalurnya lewat sarang perompak
  sepi: 0.8,         // dan kalau tidak. Keduanya diatur supaya rata-ratanya tetap
  tebusan: 1.8,      // 1, kali tebusan perompak dan pungutan
  kejadian: 0.6,     // 0.35, peluang dasar kejadian di laut
  badai: 1.5,        // 1, kali kerusakan menerobos badai
  stok: 6.5,         // 10, ton dasar yang dijual di pasar
};
export const upahHarian = (g: Permainan) => g.kru * UPAH * SULIT.upah + g.awak.reduce((a, x) => a + x.upah, 0);
/** Biaya merawat kapal tiap bulan: ganti tali, dempul, kikis lambung. Makin mahal kapalnya, makin besar. Kerusakan tetap diperbaiki terpisah. */
export const TARIF_RAWAT = SULIT.rawat;
export const rawatBulanan = (g: Permainan, k: IdKapal = g.kapal) => KAPAL_DAGANG[k].harga * TARIF_RAWAT;
/** Ongkos satu hari berlayar atau menunggu, di luar bekal. */
export const ongkosHarian = (g: Permainan) => upahHarian(g) + rawatBulanan(g) / 30;
export const nilaiGudang = (g: Permainan) => PELABUHAN.reduce((a, p) => a + BARANG.reduce((x, b) => x + (g.gudang[p]?.isi[b]?.biaya ?? 0), 0), 0);
export const posisi = (g: Permainan) => ({ kas: g.uang, palka: nilaiPalka(g), gudang: nilaiGudang(g), kapal: KAPAL_DAGANG[g.kapal].harga * 0.6 * (g.lambung / 100), utang: -g.utang, gaji: -g.gaji });
export const kekayaan = (g: Permainan) => Object.values(posisi(g)).reduce((a, x) => a + x, 0);
export const laju = (g: Permainan) => KAPAL_DAGANG[g.kapal].laju * (0.55 + 0.45 * g.layar / 100) * (0.8 + 0.2 * g.lambung / 100) * (0.6 + 0.4 * batas(g.kru / (KAPAL_DAGANG[g.kapal].kru * 0.8), 0, 1)) * (1 + 0.05 * tingkat(g, "mudi"));
/** lurus = jalur biasa, putar = mengitari sarang perompak, serbu = sengaja masuk ke sarang untuk sayembara. */
export type Cara = "lurus" | "putar" | "serbu";
const tambahan = (g: Permainan, ke: Pelabuhan, cara: Cara) => cara === "putar" && lewatSarang(g, ke) !== null ? jarakKitar(g.di, ke, g.rawan.di) : 0;
export const lama = (g: Permainan, ke: Pelabuhan, cara: Cara = "lurus") => g.di === ke ? 0 : E.lamaBerlayar(g.di, ke, g.dunia.hari, laju(g), tambahan(g, ke, cara));
export const anginKe = (g: Permainan, ke: Pelabuhan, dari = g.di) => { const d = E.dorongan(dari, ke, g.dunia.hari), a = E.angin(g.dunia.hari).dari; return d > 0.3 ? `didorong angin ${a}` : d > -0.3 ? `angin ${a} dari samping` : `melawan angin ${a}`; };
/** Arah tiupan angin terhadap haluan kapal di laut, radian. 0 berarti dari belakang, positif berarti ke kanan. */
export const sudutAngin = (g: Permainan) => { const A = LETAK[g.laut!.dari], B = LETAK[g.laut!.ke], w = E.angin(g.dunia.hari), s = Math.atan2(w.x, w.y) - Math.atan2(B.bujur - A.bujur, B.lintang - A.lintang); return Math.atan2(Math.sin(s), Math.cos(s)); };
/** Berapa hari dari lama(g, ke) yang disebabkan angin dari depan. */
export const hariTertahan = (g: Permainan, ke: Pelabuhan) => ke === g.di ? 0 : E.hariTertahan(g.di, ke, g.dunia.hari, laju(g));
export const tutup = (g: Permainan, p: Pelabuhan) => E.tutup(g.dunia, p);
export const gelapDi = (g: Permainan, p: Pelabuhan, b: Barang) => E.monopoli(g.dunia, p, b) && g.jalan !== "voc";

/* ---------- sikap penguasa: angka dengan alasan yang kelihatan ---------- */
export type Pihak = "banten" | "jawa" | "banjar" | "gowa" | "banda" | "palembang" | "aceh" | "voc";
export const PIHAK: Record<Pihak, string> = { banten: "Kesultanan Banten", jawa: "Bandar Jawa", banjar: "Kesultanan Banjar", gowa: "Kerajaan Gowa", banda: "Orang kaya Banda", palembang: "Kerajaan Palembang", aceh: "Kesultanan Aceh", voc: "VOC" };
const PEMILIK: Record<Pelabuhan, Pihak> = { Banten: "banten", Gresik: "jawa", Banjarmasin: "banjar", Makassar: "gowa", Banda: "banda", Palembang: "palembang", Aceh: "aceh" };
export const pihakDi = (g: Permainan, p: Pelabuhan): Pihak => p === "Banda" && E.tahun(g.dunia) >= 1621 ? "voc" : PEMILIK[p];
export function ubahSikap(g: Permainan, p: Pihak, alasan: string, n: number, maks: number) { const s = g.sikap[p]; s[alasan] = batas((s[alasan] ?? 0) + n, -maks, maks); }
export function alasanSikap(g: Permainan, p: Pihak): { teks: string; nilai: number }[] {
  const a = Object.entries(g.sikap[p]).map(([teks, nilai]) => ({ teks, nilai }));
  if (g.jalan === "voc") a.push({ teks: p === "voc" ? "Lo rekanan kami" : "Rekanan VOC", nilai: p === "voc" ? 5 : p === "gowa" || p === "banda" ? -4 : -2 });
  if (g.jalan === "penyelundup") a.push({ teks: p === "voc" ? "Dikenal sebagai penyelundup" : "Berani melawan monopoli", nilai: p === "voc" ? -5 : p === "gowa" || p === "banda" ? 2 : 0 });
  if (g.jalan === "bebas" && p !== "voc") a.push({ teks: "Pedagang yang tidak memihak", nilai: 1 });
  return a.filter((x) => Math.abs(x.nilai) >= 0.5).sort((x, y) => Math.abs(y.nilai) - Math.abs(x.nilai));
}
export const sikap = (g: Permainan, p: Pihak) => Math.round(batas(alasanSikap(g, p).reduce((a, x) => a + x.nilai, 0), -10, 10));
export const kataSikap = (n: number) => n >= 6 ? "Bersahabat" : n >= 2 ? "Senang" : n > -2 ? "Biasa saja" : n > -6 ? "Curiga" : "Memusuhi";
export const bea = (g: Permainan, p: Pelabuhan) => KOTA[p].bea * batas(1 - 0.07 * sikap(g, pihakDi(g, p)), 0.3, 1.9) * (g.jalan === "penyelundup" ? 0.75 : g.jalan === "bebas" && pihakDi(g, p) !== "voc" ? 0.75 : 1);

/* ---------- jalan hidup ---------- */
export type Jalan = "bebas" | "voc" | "penyelundup";
export const JALAN: Record<Jalan, { nama: string; untung: string; rugi: string; khusus: string }> = {
  bebas: { nama: "Pedagang bebas", untung: "Bea pelabuhan lokal 25% lebih murah, kontrak dibayar 20% lebih tinggi.", rugi: "VOC tetap minta pungutan, dan pala jadi selundupan setelah 1621.", khusus: "Bersahabat dengan penguasa lokal" },
  voc: { nama: "Rekanan VOC", untung: "Bebas pungutan dan patroli, kontrak khusus VOC, boleh membeli pala dan fuli setelah 1621.", rugi: "Gowa dan Banda membenci lo. Bea mereka naik.", khusus: "Menyelesaikan kontrak VOC" },
  penyelundup: { nama: "Penyelundup", untung: "Beli rempah gelap tanpa harga tambahan, laku 22% lebih mahal, lebih gampang menghindar.", rugi: "VOC memburu lo. Patroli lebih sering.", khusus: "Menjual rempah selundupan" },
};
export const bolehJalan = (g: Permainan, j: Jalan) => g.gelar >= 1 && g.jalan !== j && (j !== "voc" || E.tahun(g.dunia) >= 1607);
export function pilihJalan(g: Permainan, j: Jalan): Jawab {
  if (!bolehJalan(g, j)) return tidak(g.gelar < 1 ? "Raih gelar Nakhoda dulu." : "Belum bisa memilih itu.");
  if (g.jalan) g.amanah = batas(g.amanah - 15, 0, 100);
  g.jalan = j; g.kontrak = g.kontrak.filter((k) => !k.voc || j === "voc"); delete g.tawaran[g.di]; isiTawaran(g);
  return ya(`Jalan lo sekarang: ${JALAN[j].nama}.`);
}

/* ---------- akhir kampanye ---------- */
export interface Warisan { nilai: number; kaya: number; khusus: number; nama: number; julukan: string }
export function warisan(g: Permainan): Warisan {
  const t = g.lama === "bebas" ? LAMA.sedang : LAMA[g.lama], lokal = (["banten", "jawa", "banjar", "gowa", "palembang", "aceh"] as Pihak[]);
  const kaya = batas(kekayaan(g) / t.kaya, 0, 1) * 45;
  const k = g.jalan === "voc" ? g.hitung.voc / (28 * t.khusus) : g.jalan === "penyelundup" ? g.hitung.selundup / t.selundup : lokal.map((p) => batas(sikap(g, p) / 6, 0, 1)).sort((a, b) => b - a).slice(0, 4).reduce((a, b) => a + b, 0) / 4;   // empat sahabat terbaik
  const khusus = batas(k, 0, 1) * 35, nama = batas(g.amanah / 100, 0, 1) * 20, nilai = Math.round(kaya + khusus + nama);
  return { nilai, kaya: Math.round(kaya), khusus: Math.round(khusus), nama: Math.round(nama), julukan: nilai >= 80 ? "Legenda Nusantara" : nilai >= 60 ? "Nama besar di pesisir" : nilai >= 40 ? "Dikenang di pelabuhan asal" : "Pedagang yang terlupakan" };
}
export const sisaTahun = (g: Permainan) => g.dunia.kalender ? Math.max(0, g.dunia.kalender.length - g.dunia.hari / 365) : Infinity;

const potonganDagang = (g: Permainan) => 1 - 0.012 * tingkat(g, "dagang");
export function kutipBeli(g: Permainan, b: Barang, ton: number): number {
  return ton <= 0 ? 0 : E.nilai(g.dunia, g.di, b, ton) * potonganDagang(g) * (gelapDi(g, g.di, b) && g.jalan !== "penyelundup" ? 1.15 : 1) * (g.jalan === "voc" && E.monopoli(g.dunia, g.di, b) ? 0.92 : 1);
}
export function kutipJual(g: Permainan, b: Barang, ton: number, p = g.di, stok = g.dunia.stok[p][b]): number {
  return ton <= 0 ? 0 : E.nilai(g.dunia, p, b, -ton, stok, bea(g, p)) * (2 - potonganDagang(g)) * hargaGelap(g, b, ton, p);
}
const hargaGelap = (g: Permainan, b: Barang, ton: number, p: Pelabuhan) => g.jalan === "penyelundup" && p !== "Banda" ? 1 + 0.22 * batas((g.gelap[b]?.ton ?? 0) / ton, 0, 1) : 1;
/** Perkiraan hasil jual di pelabuhan lain, dari harga di buku catatan. Bisa meleset kalau catatannya lama. */
export function perkiraanJual(g: Permainan, b: Barang, ton: number, p: Pelabuhan): number | null {
  const c = g.catatan[p]; if (!c || ton <= 0) return null;
  const i = INFO_BARANG[b], T = i.target * SKALA, x = c.harga[b] / i.dasar, stok = T / Math.pow(x, 1 / E.PANGKAT);
  const rata = c.harga[b] * (1 - batas((E.PANGKAT * ton) / (2 * stok), 0, 0.5));
  return rata * ton * (1 - E.SELISIH / 2) * (1 - bea(g, p)) * (2 - potonganDagang(g));
}
/* ---------- stok pasar ---------- */
const PULIH_LAPAK = 1 / 60;       // porsi yang kembali ke jumlah wajar tiap hari
/** Pala dan fuli untungnya paling besar, jadi stoknya paling sedikit. Tanpa ini bolak-balik Makassar ke Banda mengalahkan semua rute lain. */
const STOK_REMPAH_BANDA = 0.3;
/** Pala dan fuli dipanen beberapa kali setahun, jadi musim sepinya tidak sekosong yang lain. */
const SEPI: Partial<Record<Barang, number>> = { pala: 0.35, fuli: 0.35 };
/** Jumlah wajar yang dijual di pasar hari ini: kesuburan daerah, musim panen, kejadian, dan besar kapal (makin besar, makin banyak saudagar yang menawarkan). */
export function wajarLapak(g: Pick<Permainan, "dunia" | "kapal">, p: Pelabuhan, b: Barang): number {
  const d = g.dunia, s = SEPI[b] ?? 0.15; let k = E.monopoli(d, p, b) ? 0.62 : 1;
  for (const e of d.kejadian) if (e.pelabuhan === p && e.barang === b) k /= e.kali * e.kali;
  return SULIT.stok * (b === "pala" || b === "fuli" ? STOK_REMPAH_BANDA : 1) * Math.sqrt(INFO_BARANG[b].target / 1000) * ALAMI[p][b] * (s + (1 - s) * Math.pow(E.panen(d.hari, b), 1.5)) * k * Math.pow(KAPAL_DAGANG[g.kapal].muatan / 10, 0.6);
}
function lapakBaru(g: Pick<Permainan, "dunia" | "kapal">): Permainan["lapak"] {
  const o = {} as Permainan["lapak"]; for (const p of PELABUHAN) { o[p] = {} as Record<Barang, number>; for (const b of BARANG) o[p][b] = wajarLapak(g, p, b); } return o;
}
function pulihLapak(g: Permainan) { for (const p of PELABUHAN) for (const b of BARANG) g.lapak[p][b] += (wajarLapak(g, p, b) - g.lapak[p][b]) * PULIH_LAPAK; }
/** Yang benar-benar bisa dibeli: stok lapak, paling banyak separuh persediaan kota. Angka di layar harus sama dengan batas di `beli`. */
export const stokDijual = (g: Permainan, b: Barang) => Math.floor(Math.min(g.lapak[g.di][b], g.dunia.stok[g.di][b] * 0.5) * 10 + 1e-6) / 10;
/** Kenapa barang ini tidak bisa dibeli sekarang. Null berarti bisa. */
export function halanganBeli(g: Permainan, b: Barang): "stok" | "palka" | "uang" | null {
  return stokDijual(g, b) < 0.1 ? "stok" : ruang(g) < 0.1 ? "palka" : kutipBeli(g, b, 0.1) > g.uang ? "uang" : null;
}
const BULAN_PANJANG = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
export const bulanPanen = (b: Barang) => BULAN_PANJANG[Math.floor((INFO_BARANG[b].panen / 365) * 12)];
export function ketMusim(g: Permainan, b: Barang): string {
  const x = E.panen(g.dunia.hari, b), nanti = E.panen(g.dunia.hari + 10, b) > x, kini = x > 0.8 ? "Sekarang lagi musimnya" : x < 0.25 ? "Sekarang lagi sepi" : nanti ? "Stoknya sedang bertambah" : "Stoknya sedang berkurang";
  return `${b === "kain" ? "Kapal pembawa kain ramai" : b === "cendana" ? "Paling banyak datang" : "Panen besar"} sekitar ${bulanPanen(b)}. ${kini}.`;
}
export function maksBeli(g: Permainan, b: Barang): number {
  let a = 0, z = Math.max(0, Math.min(ruang(g), g.lapak[g.di][b], g.dunia.stok[g.di][b] * 0.5));
  if (kutipBeli(g, b, z) <= g.uang) return Math.floor(z * 10) / 10;
  for (let i = 0; i < 22; i++) { const m = (a + z) / 2; if (kutipBeli(g, b, m) <= g.uang) a = m; else z = m; }
  return Math.floor(a * 10) / 10;
}

/* ---------- di pelabuhan ---------- */
function salinKabar(g: Permainan) {
  for (const p of PELABUHAN) {
    const k = g.papan[g.di][p], c = g.catatan[p];
    if (c && c.hari >= k.hari) continue;
    const harga = {} as Record<Barang, number>;
    for (const b of BARANG) harga[b] = E.harga(g.dunia, p, b, k.stok[b]);
    g.catatan[p] = { hari: k.hari, harga };
  }
}
const tambah = (p: Palka, b: Barang, ton: number, biaya: number) => { const x = (p[b] ??= { ton: 0, biaya: 0 }); x.ton += ton; x.biaya += biaya; };
function ambil(p: Palka, b: Barang, ton: number): number {
  const x = p[b]; if (!x || x.ton <= 0) return 0;
  const f = Math.min(1, ton / x.ton), biaya = x.biaya * f; x.ton -= x.ton * f; x.biaya -= biaya;
  if (x.ton < 0.05) { delete p[b]; return biaya + x.biaya; }
  return biaya;
}
const buang = (g: Permainan, b: Barang, ton: number) => bukukan(g, "hilang", -ambil(g.palka, b, ton));
export function beli(g: Permainan, b: Barang, ton: number): Jawab {
  if (g.laut || !(ton > 0)) return tidak("Tidak bisa membeli sekarang.");
  if (tutup(g, g.di)) return tidak("Pelabuhan ditutup.");
  if (ton > ruang(g) + 1e-6) return tidak("Palka tidak cukup.");
  if (ton > g.dunia.stok[g.di][b] * 0.5 + 1e-6) return tidak(`Yang dijual tinggal ${fmtTon(stokDijual(g, b))}.`);
  if (ton > g.lapak[g.di][b] + 1e-6) return tidak(stokDijual(g, b) < 0.1 ? `Stok ${b} di sini habis.` : `Yang dijual tinggal ${fmtTon(stokDijual(g, b))}.`);
  const biaya = kutipBeli(g, b, ton); if (biaya > g.uang + 1e-6) return tidak("Uang tidak cukup.");
  E.beli(g.dunia, g.di, b, ton); g.lapak[g.di][b] = Math.max(0, g.lapak[g.di][b] - ton); g.uang -= biaya; tambah(g.palka, b, ton, biaya);
  if (gelapDi(g, g.di, b)) tambah(g.gelap, b, ton, biaya);
  salinSini(g);
  return ya(`Beli ${fmtTon(ton)} ${b}, bayar ${rp(biaya)} perak.`);
}
export function jual(g: Permainan, b: Barang, ton: number): Jawab {
  const ada = g.palka[b]?.ton ?? 0; ton = Math.min(ton, ada);
  if (g.laut || !(ton > 0)) return tidak("Tidak ada yang dijual.");
  if (tutup(g, g.di)) return tidak("Pelabuhan ditutup.");
  const hasil = kutipJual(g, b, ton), modal = ambil(g.palka, b, ton), gelap = Math.min(ton, g.gelap[b]?.ton ?? 0), ph = pihakDi(g, g.di); ambil(g.gelap, b, ton);
  ubahSikap(g, ph, "Rutin berdagang di sini", 0.25, 2);
  if (ALAMI[g.di][b] < 0.5) ubahSikap(g, ph, "Membawa barang yang dibutuhkan", 0.15 + ton * 0.012, 3);
  if (gelap > 0) { g.hitung.selundup += gelap; ubahSikap(g, "voc", "Menjual rempah selundupan", -0.2 - gelap * 0.02, 4); }
  E.jual(g.dunia, g.di, b, ton); g.lapak[g.di][b] += ton; g.uang += hasil; g.hitung.laba += hasil - modal; bukukan(g, "jual", hasil); bukukan(g, "modal", -modal);
  if (g.di === "Banda" && b === "beras") g.amanah = batas(g.amanah + ton * 0.08, 0, 100);
  const l = hasil - modal; if (l > (g.rekor.jual?.n ?? 0)) g.rekor.jual = { n: l, teks: `${fmtTon(ton)} ${b} di ${g.di}`, hari: g.dunia.hari };
  salinSini(g); cekTujuan(g);
  return ya(`Jual ${fmtTon(ton)} ${b}, dapat ${rp(hasil)} perak. ${l >= 0 ? "Untung" : "Rugi"} ${rp(Math.abs(l))}.`);
}
export const fmtTon = (t: number) => `${(Math.round(t * 10) / 10).toLocaleString("id-ID")} ton`;
function salinSini(g: Permainan) { kabarSendiri(g.dunia, g.papan, g.di); salinKabar(g); }

export function beliBekal(g: Permainan, orangHari: number): Jawab {
  orangHari = Math.min(orangHari, Math.floor((ruang(g) + 1e-9) / BERAT_BEKAL), Math.floor(g.uang / HARGA_BEKAL));
  if (orangHari < 1) return tidak(ruang(g) < BERAT_BEKAL ? "Palka penuh, tidak muat bekal." : "Uang tidak cukup.");
  g.bekal += orangHari; g.uang -= orangHari * HARGA_BEKAL; bukukan(g, "bekal", -orangHari * HARGA_BEKAL);
  return ya(`Bekal cukup untuk ${Math.floor(hariBekal(g))} hari.`);
}
export const biayaPerbaikan = (g: Permainan) => { const h = KAPAL_DAGANG[g.kapal].harga; return ((100 - g.lambung) * 0.0016 + (100 - g.layar) * 0.0006) * h * KOTA[g.di].bengkel; };
export function perbaiki(g: Permainan): Jawab {
  const b = biayaPerbaikan(g); if (b < 0.5) return tidak("Kapal masih bagus.");
  const f = Math.min(1, g.uang / b); if (f <= 0) return tidak("Uang tidak cukup.");
  g.uang -= b * f; bukukan(g, "rawat", -b * f); g.lambung += (100 - g.lambung) * f; g.layar += (100 - g.layar) * f;
  return ya(f < 1 ? "Diperbaiki sebagian, uang habis." : "Kapal kembali utuh.");
}
export const HARGA_KRU = 3;
export function lengkapiKru(g: Permainan): Jawab {
  const n = Math.min(KAPAL_DAGANG[g.kapal].kru - Math.floor(g.kru), Math.floor(g.uang / HARGA_KRU));
  if (n < 1) return tidak("Kru sudah lengkap atau uang kurang.");
  g.uang -= n * HARGA_KRU; bukukan(g, "kru", -n * HARGA_KRU); g.kru = Math.floor(g.kru) + n; return ya(`${n} orang naik kapal.`);
}
export function jamu(g: Permainan): Jawab {
  const b = g.kru * 0.6; if (g.uang < b) return tidak("Uang tidak cukup."); if (g.semangat >= 98) return tidak("Kru sudah gembira.");
  g.uang -= b; bukukan(g, "kru", -b); g.semangat = batas(g.semangat + 25, 0, 100); return ya("Kru makan enak, semangat naik.");
}
export function aturMeriam(g: Permainan, n: number): Jawab {
  if (n > KAPAL_DAGANG[g.kapal].meriam) return tidak("Kapal ini tidak muat meriam sebanyak itu.");
  const d = n - g.meriam;
  if (n < 0 || !d) return tidak("Tidak berubah.");
  if (d > 0 && g.uang < d * HARGA_MERIAM) return tidak("Uang tidak cukup.");
  if (d > 0 && ruang(g) < d * BERAT_MERIAM) return tidak("Palka penuh.");
  const harga = d > 0 ? d * HARGA_MERIAM : d * HARGA_MERIAM * 0.6; g.uang -= harga; bukukan(g, "kapal", -harga); g.meriam = n;
  return ya(`Meriam sekarang ${n}.`);
}
export const hargaTukar = (g: Permainan, k: IdKapal) => KAPAL_DAGANG[k].harga - KAPAL_DAGANG[g.kapal].harga * 0.6 * (0.4 + 0.6 * g.lambung / 100);
export function beliKapal(g: Permainan, k: IdKapal): Jawab {
  const t = KAPAL_DAGANG[k], h = hargaTukar(g, k);
  if (!KOTA[g.di].galangan.includes(k) || k === g.kapal) return tidak("Kapal itu tidak dijual di sini.");
  if (k === "jong" && E.tahun(g.dunia) >= 1655) return tidak("Jong tidak dibuat lagi.");
  if (g.uang < h) return tidak(`Kurang ${rp(h - g.uang)} perak.`);
  const m = Math.min(g.meriam, t.meriam);
  if (muatDagang(g) + muatKontrak(g) + m * BERAT_MERIAM + g.bekal * BERAT_BEKAL > t.muatan) return tidak("Muatan sekarang tidak muat di kapal itu.");
  const bersih = h - (g.meriam - m) * HARGA_MERIAM * 0.6; g.uang -= bersih; bukukan(g, "kapal", -bersih); g.kapal = k; g.meriam = m; g.lambung = g.layar = 100; g.kru = Math.min(g.kru, t.kru);
  cekTujuan(g); return ya(`${KAPAL[k].nama} jadi milik lo. Lengkapi kru dan bekalnya.`);
}
export const BATAS_UTANG = 1500;
export function pinjam(g: Permainan, n = 300): Jawab {
  if (g.utang + n > BATAS_UTANG) return tidak("Saudagar tidak mau meminjamkan lagi.");
  g.uang += n; g.utang += n; return ya(`Pinjam ${rp(n)} perak, bunga ${SULIT.bunga * 100}% per bulan.`);
}
export function bayarUtang(g: Permainan): Jawab {
  const n = Math.min(g.utang, Math.floor(g.uang)); if (n < 1) return tidak("Tidak ada yang dibayar.");
  g.uang -= n; g.utang -= n; if (g.utang < 1) g.utang = 0; cekTujuan(g); return ya(g.utang ? `Bayar ${rp(n)} perak.` : "Utang lunas!");
}

/* gudang */
export function sewaGudang(g: Permainan): Jawab {
  if (g.uang < SEWA_GUDANG) return tidak("Uang tidak cukup.");
  const x = (g.gudang[g.di] ??= { sampai: g.dunia.hari, isi: {} }); g.uang -= SEWA_GUDANG; bukukan(g, "gudang", -SEWA_GUDANG); x.sampai = Math.max(x.sampai, g.dunia.hari) + LAMA_GUDANG;
  return ya(`Gudang disewa sampai ${tanggal(x.sampai, g.dunia.kalender)}.`);
}
export function pindahGudang(g: Permainan, b: Barang, ton: number): Jawab {
  const x = g.gudang[g.di]; if (!x) return tidak("Belum sewa gudang.");
  if (ton > 0) {
    ton = Math.min(ton, g.palka[b]?.ton ?? 0, MUAT_GUDANG - isiPalka(x.isi)); if (ton < 0.05) return tidak("Gudang penuh.");
    ambil(g.gelap, b, ton); tambah(x.isi, b, ton, ambil(g.palka, b, ton)); return ya(`${fmtTon(ton)} ${b} masuk gudang.`);
  }
  ton = Math.min(-ton, x.isi[b]?.ton ?? 0, ruang(g)); if (ton < 0.05) return tidak("Palka penuh.");
  tambah(g.palka, b, ton, ambil(x.isi, b, ton)); return ya(`${fmtTon(ton)} ${b} naik ke kapal.`);
}

/* awak dan kontrak */
const NAMA: Record<Pelabuhan, string[]> = {
  Banten: ["Ki Wirasaba", "Mas Jangkung", "Nyi Rasmi", "Ki Lontar"], Gresik: ["Ki Sura", "Mbok Randa", "Jaka Tingkir Laut", "Nyai Pinatih Muda"], Banjarmasin: ["Datu Kumbang", "Anang Galuh", "Utuh Lading", "Diyang Sari"],
  Makassar: ["Daeng Mappuji", "La Tuppu", "Karaeng Bontoa", "I Baso", "We Tenri", "Daeng Ngalle"], Banda: ["Imam Lontor", "Kapitan Rozengain", "Mama Neira"],
  Palembang: ["Ki Mas Agus", "Cek Ayu Musi", "Raden Kuning", "Depati Ulu"], Aceh: ["Teuku Meurah", "Cut Nilam", "Panglima Laot", "Pang Ulee"],
};
/** Nakhoda sewaan lebih mahal dari awak lain. Nama rekaan. */
const NAMA_NAKHODA = ["Nakhoda Ragam", "Nakhoda Dampu", "Puang Lolo", "Nakhoda Hitam", "Juragan Sepuh", "Nakhoda Muda Said"], UPAH_NAKHODA = [1, 2.2, 4.2];
const SAUDAGAR = ["Encik Samad", "Tuan Gujarat", "Nakhoda Pasai", "Lie Bun Tek", "Orang Kaya Selamon", "Ki Demang", "Saudagar Keling", "Daeng Talli"];
const pilihDari = <T>(r: Acak, a: readonly T[]) => a[Math.floor(r() * a.length)];
export const upahKontrak = (g: Permainan) => (g.jalan === "bebas" ? 1.2 : 1) * (1 + 0.03 * batas(sikap(g, pihakDi(g, g.di)), -5, 10));
function isiTawaran(g: Permainan) {
  const lamaT = g.tawaran[g.di]; if (lamaT && g.dunia.hari - lamaT.hari < 10) return;
  const r = acakDari(g), kontrak: Kontrak[] = [], awak: Awak[] = [], cap = KAPAL_DAGANG[g.kapal].muatan;
  const lain = PELABUHAN.filter((p) => p !== g.di && !E.tutup(g.dunia, p));
  const sk = sikap(g, pihakDi(g, g.di)), kali = upahKontrak(g);
  for (let i = 0; i < (sk >= 5 ? 4 : sk <= -6 ? 1 : 3); i++) {
    const ke = pilihDari(r, lain), h = E.lamaBerlayar(g.di, ke, g.dunia.hari, 0.9), siapa = pilihDari(r, SAUDAGAR), x = r();
    const dasar = { id: g.nomor++, dari: g.di, ke, siapa, batas: g.dunia.hari + Math.ceil(h * 1.8 + 6) };
    if (x < 0.45) { const ton = Math.max(2, Math.round(cap * (0.2 + r() * 0.3))), barang = pilihDari(r, BARANG); kontrak.push({ ...dasar, jenis: "antar", barang, ton, bayar: Math.round(ton * h * (0.9 + r() * 0.6) + 15), jaminan: Math.round(ton * INFO_BARANG[barang].dasar * 0.5) }); }
    else if (x < 0.7) { const n = 1 + Math.floor(r() * 3); kontrak.push({ ...dasar, jenis: "penumpang", ton: n * 0.4, bayar: Math.round(n * (8 + h * 2.4)), jaminan: 0 }); }
    else {   // pesanan: bawakan barang ke pelabuhan ini, dari mana saja
      const mahal = BARANG.filter((b) => E.harga(g.dunia, g.di, b) > INFO_BARANG[b].dasar * 0.95), barang = pilihDari(r, mahal.length ? mahal : BARANG), ton = Math.max(2, Math.round(cap * (0.2 + r() * 0.35)));
      kontrak.push({ ...dasar, jenis: "pesanan", ke: g.di, barang, ton, bayar: Math.round(ton * Math.max(E.harga(g.dunia, g.di, barang), INFO_BARANG[barang].dasar) * (1.15 + r() * 0.2)), batas: g.dunia.hari + 28 + Math.floor(r() * 15), jaminan: 0 });
    }
  }
  for (const k of kontrak) k.bayar = Math.round(k.bayar * kali);
  if (g.jalan === "voc") {
    const ke = pilihDari(r, lain), h = E.lamaBerlayar(g.di, ke, g.dunia.hari, 0.9), ton = Math.max(2, Math.round(cap * (0.25 + r() * 0.2))), barang = pilihDari(r, ["cengkih", "pala", "lada", "kain"] as const);
    kontrak.unshift({ id: g.nomor++, voc: true, dari: g.di, ke, siapa: "Kompeni VOC", jenis: "antar", barang, ton, bayar: Math.round(ton * h * (1 + r() * 0.6) + 15), batas: g.dunia.hari + Math.ceil(h * 1.6 + 5), jaminan: Math.round(ton * INFO_BARANG[barang].dasar * 0.6) });
  }
  const n = KOTA[g.di].awak, punya = new Set(g.awak.map((a) => a.nama));
  for (let i = 0; i < n; i++) { const nama = pilihDari(r, NAMA[g.di]); if (punya.has(nama)) continue; punya.add(nama); const t = (r() < 0.5 ? 1 : r() < 0.7 ? 2 : 3) as 1 | 2 | 3; awak.push({ nama, asal: g.di, peran: pilihDari(r, ["mudi", "meriam", "dagang", "tabib"] as const), tingkat: t, upah: [0.6, 1.4, 2.8][t - 1] }); }
  const peta = r() < 0.5;
  if (n && r() < 0.25 + 0.15 * n) { const nama = pilihDari(r, NAMA_NAKHODA), t = (r() < 0.5 ? 1 : r() < 0.7 ? 2 : 3) as 1 | 2 | 3; if (!punya.has(nama)) awak.push({ nama, asal: g.di, peran: "nakhoda", tingkat: t, upah: UPAH_NAKHODA[t - 1] }); }
  g.tawaran[g.di] = { hari: g.dunia.hari, kontrak, awak, ditraktir: false, peta };
}
export function terima(g: Permainan, id: number): Jawab {
  const t = g.tawaran[g.di], k = t?.kontrak.find((x) => x.id === id); if (!t || !k) return tidak("Tawaran sudah tidak ada.");
  if (g.kontrak.length >= 4) return tidak("Maksimal 4 kontrak.");
  if (k.jenis !== "pesanan" && ruang(g) < k.ton) return tidak("Palka tidak cukup.");
  t.kontrak = t.kontrak.filter((x) => x !== k); g.kontrak.push(k); return ya("Kontrak diterima.");
}
/** Kontrak yang dipegang, yang paling mendesak dulu. `hari` adalah lama jalan ke sana dari posisi sekarang. */
export interface Tugas { k: Kontrak; sisa: number; hari: number; /** barang pesanannya sudah di palka */ ada: boolean; keadaan: "siap" | "telat" | "mepet" | "aman" }
export function tugas(g: Permainan): Tugas[] {
  const v = g.laut, mendesak = { siap: 0, telat: 1, mepet: 2, aman: 3 };
  return g.kontrak.map((k): Tugas => {
    const sisa = Math.ceil(k.batas - g.dunia.hari), lanjut = v ? Math.ceil(v.sisa) : 0, hari = !v ? lama(g, k.ke) : v.ke === k.ke ? lanjut : lanjut + E.lamaBerlayar(v.ke, k.ke, g.dunia.hari + lanjut, laju(g));
    const ada = k.jenis !== "pesanan" || (g.palka[k.barang!]?.ton ?? 0) >= k.ton - 0.05, longgar = sisa - hari;
    return { k, sisa, hari, ada, keadaan: longgar < 0 ? "telat" : !v && k.ke === g.di && ada ? "siap" : longgar <= (ada ? 4 : 10) ? "mepet" : "aman" };
  }).sort((a, b) => mendesak[a.keadaan] - mendesak[b.keadaan] || (a.sisa - a.hari) - (b.sisa - b.hari));
}
export function serahkanPesanan(g: Permainan, id: number): Jawab {
  const k = g.kontrak.find((x) => x.id === id); if (!k || k.jenis !== "pesanan" || k.ke !== g.di || !k.barang) return tidak("Bukan di sini.");
  if ((g.palka[k.barang]?.ton ?? 0) < k.ton - 0.05) return tidak(`Butuh ${fmtTon(k.ton)} ${k.barang}.`);
  const modal = ambil(g.palka, k.barang, k.ton); g.hitung.laba += k.bayar - modal; bukukan(g, "modal", -modal); ambil(g.gelap, k.barang, k.ton); selesai(g, k); return ya(`Pesanan ${k.siapa} selesai, dapat ${rp(k.bayar)} perak.`);
}
function selesai(g: Permainan, k: Kontrak) {
  if (k.voc) { g.hitung.voc++; ubahSikap(g, "voc", "Menepati kontrak", 1, 4); ubahSikap(g, "gowa", "Mengangkut barang VOC", -0.4, 3); } else for (const p of new Set([PEMILIK[k.dari], PEMILIK[k.ke]])) ubahSikap(g, p, "Menepati kontrak", 0.8, 4);
  g.uang += k.bayar; bukukan(g, "kontrak", k.bayar); g.amanah = batas(g.amanah + 1.5, 0, 100); g.hitung.kontrak++; g.kontrak = g.kontrak.filter((x) => x !== k); cekTujuan(g); }
/** Nakhoda punya tempat sendiri, tidak mengambil jatah awak ahli. */
export const awakAhli = (g: Permainan) => g.awak.filter((a) => a.peran !== "nakhoda").length;
export function sewaAwak(g: Permainan, nama: string): Jawab {
  const t = g.tawaran[g.di], a = t?.awak.find((x) => x.nama === nama); if (!t || !a) return tidak("Orangnya sudah pergi.");
  if (a.peran === "nakhoda" ? tingkat(g, "nakhoda") : awakAhli(g) >= MAKS_AWAK) return tidak(a.peran === "nakhoda" ? "Lo sudah punya nakhoda. Lepas dulu yang lama." : `Maksimal ${MAKS_AWAK} orang. Lepas satu dulu.`);
  t.awak = t.awak.filter((x) => x !== a); g.awak.push(a); return ya(`${a.nama} ikut berlayar.`);
}
export function lepasAwak(g: Permainan, nama: string): Jawab { g.awak = g.awak.filter((a) => a.nama !== nama); if (g.mudi === "nakhoda" && !tingkat(g, "nakhoda")) g.mudi = null; return ya(`${nama} turun di ${g.di}.`); }
export const HARGA_TRAKTIR = 5;
/** Kedai: kabar kejadian yang sedang menggerakkan harga di pelabuhan lain. */
export function kabarKedai(g: Permainan): string[] {
  return g.dunia.kejadian.map((e) => `${e.nama[0].toUpperCase() + e.nama.slice(1)} di ${e.pelabuhan}: harga ${e.barang} ${e.kali > 1 ? "naik" : "turun"}, kira-kira ${Math.max(5, Math.round((e.sampai - g.dunia.hari) / 10) * 10)} hari lagi.`);
}
export function traktir(g: Permainan): Jawab {
  const t = g.tawaran[g.di]; if (!t || t.ditraktir) return tidak("Kabarnya itu-itu saja."); if (g.uang < HARGA_TRAKTIR) return tidak("Uang tidak cukup.");
  g.uang -= HARGA_TRAKTIR; bukukan(g, "lain", -HARGA_TRAKTIR); t.ditraktir = true; return ya("Orang kedai mulai bercerita.");
}

/* ---------- tujuan dan gelar ---------- */
export const GELAR = [{ nama: "Pedagang Keliling", kaya: 0, amanah: 0 }, { nama: "Nakhoda", kaya: 2000, amanah: 45 }, { nama: "Juragan", kaya: 7000, amanah: 55 }, { nama: "Saudagar", kaya: 20000, amanah: 65 }, { nama: "Orang Kaya", kaya: 50000, amanah: 75 }];
export const TUJUAN: { teks: string; sudah: (g: Permainan) => boolean; hadiah: number }[] = [
  { teks: "Dapat untung 100 perak dari dagang", sudah: (g) => g.hitung.laba >= 100, hadiah: 20 },
  { teks: "Selesaikan satu kontrak", sudah: (g) => g.hitung.kontrak >= 1, hadiah: 30 },
  { teks: "Lunasi utang ke saudagar", sudah: (g) => g.utang === 0, hadiah: 40 },
  { teks: "Beli kapal yang lebih besar dari mayang", sudah: (g) => g.kapal !== "mayang", hadiah: 80 },
  { teks: "Bawa pulang pala atau fuli dari Banda", sudah: (g) => g.hitung.banda >= 1, hadiah: 100 },
  { teks: "Raih gelar Juragan", sudah: (g) => g.gelar >= 2, hadiah: 200 },
  { teks: "Menangkan satu pertempuran", sudah: (g) => g.hitung.menang >= 1, hadiah: 200 },
  { teks: "Miliki ghurab atau jong", sudah: (g) => g.kapal === "ghurab" || g.kapal === "jong", hadiah: 400 },
  { teks: "Raih gelar Orang Kaya", sudah: (g) => g.gelar >= 4, hadiah: 1000 },
];
/** Pencapaian boleh diraih kapan saja, tidak berurutan seperti tujuan. */
export const CAPAIAN: { id: string; teks: string; hadiah: number; target: number; kini: (g: Permainan) => number }[] = [
  { id: "layar10", teks: "Sepuluh kali berlayar", hadiah: 10, target: 10, kini: (g) => g.hitung.pelayaran },
  { id: "layar50", teks: "Lima puluh kali berlayar", hadiah: 40, target: 50, kini: (g) => g.hitung.pelayaran },
  { id: "jual500", teks: "Untung 500 perak dari sekali jual", hadiah: 15, target: 500, kini: (g) => g.rekor.jual?.n ?? 0 },
  { id: "bulan1000", teks: "Laba bersih 1.000 perak dalam sebulan", hadiah: 30, target: 1000, kini: (g) => g.rekor.bulan?.n ?? 0 },
  { id: "kontrak10", teks: "Menepati sepuluh kontrak", hadiah: 20, target: 10, kini: (g) => g.hitung.kontrak },
  { id: "bandar", teks: "Singgah di semua pelabuhan", hadiah: 50, target: PELABUHAN.length, kini: (g) => g.kota.length },
  { id: "sahabat3", teks: "Bersahabat dengan tiga penguasa", hadiah: 40, target: 3, kini: (g) => (Object.keys(PIHAK) as Pihak[]).filter((p) => sikap(g, p) >= 6).length },
  { id: "menang3", teks: "Menangkan tiga pertempuran", hadiah: 50, target: 3, kini: (g) => g.hitung.menang },
  { id: "sarang1", teks: "Menumpas satu sarang perompak", hadiah: 40, target: 1, kini: (g) => g.hitung.sarang },
  { id: "balap3", teks: "Menang balapan tiga kali", hadiah: 30, target: 3, kini: (g) => g.lawan.menang },
  { id: "relik1", teks: "Menemukan relik pertama", hadiah: 10, target: 1, kini: (g) => Object.keys(g.relik).length },
  { id: "relikSemua", teks: "Menemukan semua relik", hadiah: 50, target: DAFTAR_RELIK.length, kini: (g) => Object.keys(g.relik).length },
  { id: "legenda10", teks: "Mencatat sepuluh legenda dan keanehan", hadiah: 20, target: 10, kini: (g) => Object.keys(g.legenda).length },
  { id: "ikanSemua", teks: "Memancing semua jenis ikan", hadiah: 30, target: DAFTAR_IKAN.length, kini: (g) => Object.keys(g.ikan).length },
  { id: "rasiSemua", teks: "Membaca semua rasi pelaut", hadiah: 20, target: DAFTAR_RASI.length, kini: (g) => Object.keys(g.rasi).length },
];
/** Semua tujuan dan pencapaian untuk ditampilkan. hari kosong berarti belum diraih, null berarti diraih sebelum tanggalnya dicatat. */
export const daftarCapaian = (g: Permainan): { teks: string; hadiah: number; hari?: number | null; kini?: number; target?: number }[] =>
  [...TUJUAN.map((t, i) => ({ teks: t.teks, hadiah: t.hadiah, hari: g.capai[`t${i}`] })), ...CAPAIAN.map((c) => ({ teks: c.teks, hadiah: c.hadiah, hari: g.capai[c.id], kini: Math.min(c.target, Math.floor(c.kini(g))), target: c.target }))];
function hadiahi(g: Permainan, id: string, teks: string, hadiah: number) { g.capai[id] = g.dunia.hari; g.uang += hadiah; bukukan(g, "hadiah", hadiah); g.token++; g.berita.push(`${teks}. Hadiah ${rp(hadiah)} perak dan 1 token.`); }
export function cekTujuan(g: Permainan) {
  while (g.gelar < GELAR.length - 1 && kekayaan(g) >= GELAR[g.gelar + 1].kaya && g.amanah >= GELAR[g.gelar + 1].amanah) { g.gelar++; g.berita.push(`Gelar baru: ${GELAR[g.gelar].nama}!`); }
  while (g.tujuan < TUJUAN.length && TUJUAN[g.tujuan].sudah(g)) { const t = TUJUAN[g.tujuan++]; hadiahi(g, `t${g.tujuan - 1}`, `Tujuan tercapai: ${t.teks}`, t.hadiah); }
  for (const c of CAPAIAN) if (!(c.id in g.capai) && c.kini(g) >= c.target) hadiahi(g, c.id, `Pencapaian: ${c.teks}`, c.hadiah);
  const k = kekayaan(g); if (k > g.rekor.kaya.n) g.rekor.kaya = { n: k, hari: g.dunia.hari };
}

/* ---------- berlayar ---------- */
export type Bahaya = "rendah" | "sedang" | "tinggi";
/** Bagian jalur yang melewati sarang perompak sekarang (0 sampai 1), atau null kalau aman. */
export const lewatSarang = (g: Permainan, ke: Pelabuhan) => g.rawan.bubar ? null : lewatRawan(g.di, ke, g.rawan.di);
export const namaSarang = (g: Permainan) => RAWAN[g.rawan.di].nama;
/** Peluang ada satu ancaman di pelayaran ini. Tidak pernah lebih dari satu. */
export function peluangAncaman(g: Permainan, ke: Pelabuhan, cara: Cara = "lurus"): number {
  const gelap = isiPalka(g.gelap) > 0, jauh = E.jarak(g.di, ke) / 1200;
  return batas((0.05 + 0.13 * jauh + Math.min(0.12, nilaiPalka(g) / 40000)) * SULIT.ancaman * (cara === "putar" || lewatSarang(g, ke) === null ? SULIT.sepi : SULIT.sarang) + (gelap ? 0.25 : 0) + (sikap(g, "voc") <= -4 ? 0.06 : 0), 0, cara === "putar" || lewatSarang(g, ke) === null ? 0.4 : 0.55);
}
/** Yang benar-benar sampai ke kapal, setelah pemegang kemudi sempat memutar. */
export const peluangDicegat = (g: Permainan, ke: Pelabuhan, cara: Cara = "lurus") => peluangAncaman(g, ke, cara) * (1 - ketMudi(g).lolos);
export const bahaya = (g: Permainan, ke: Pelabuhan, cara: Cara = "lurus"): Bahaya => { const p = cara === "serbu" ? 1 : peluangDicegat(g, ke, cara); return p < 0.15 ? "rendah" : p < 0.3 ? "sedang" : "tinggi"; };

/** Bekal yang masih harus dibeli untuk sampai, dengan cadangan tiga hari. */
export const bekalPerlu = (g: Permainan, ke: Pelabuhan, cara: Cara = "lurus") => Math.max(0, Math.ceil((lama(g, ke, cara) + 3) * g.kru - g.bekal));
/** Hal yang sebaiknya dibereskan sebelum berangkat. Kosong berarti siap. */
export function belumSiap(g: Permainan, ke: Pelabuhan, cara: Cara = "lurus"): string[] {
  const o: string[] = []; if (g.tunggak && g.uang < perkiraanTagihan(g)) o.push(peringatanSita(g));
  const beli = Math.max(0, Math.min(bekalPerlu(g, ke, cara), Math.floor((ruang(g) + 1e-9) / BERAT_BEKAL), Math.floor(g.uang / HARGA_BEKAL)));
  const kurang = lama(g, ke, cara) - Math.floor((g.bekal + beli) / Math.max(1, g.kru));
  if (muatDagang(g) < 0.05 && muatKontrak(g) < 0.05) o.push("Palka kosong, jadi tidak ada yang bisa dijual di sana.");
  if (kurang > 0) o.push(`Bekal kurang ${kurang} hari karena ${ruang(g) < 0.1 ? "palka penuh" : "uang kurang"}.`);
  if (g.kru < KAPAL_DAGANG[g.kapal].kru * 0.7) o.push(`Kru baru ${Math.floor(g.kru)} dari ${KAPAL_DAGANG[g.kapal].kru} orang.`);
  if (Math.min(g.lambung, g.layar) < 55) o.push(`Kapal rusak: lambung ${Math.round(g.lambung)}, layar ${Math.round(g.layar)}.`);
  return o;
}

/* ---------- sayembara menumpas sarang ---------- */
export const HADIAH_SARANG = 220, AMAN_SARANG = 30;
/** Kapal berkru banyak harus mengalahkan tiga perahu. Yang kecil cukup kepalanya, karena tidak pernah menang dua kali berturut-turut. */
export const perahuSarang = (g: Permainan) => KAPAL_DAGANG[g.kapal].kru >= 60 ? 3 : 1;
/** Hadiah dari syahbandar di sini, atau null. Hanya ditawarkan di pelabuhan yang jalurnya terganggu, dan kalau masih ada waktu. */
export const sayembara = (g: Permainan): number | null => !g.laut && !g.buru && !g.rawan.bubar && g.rawan.sampai - g.dunia.hari >= 12 && PELABUHAN.some((p) => p !== g.di && lewatSarang(g, p) !== null) ? HADIAH_SARANG : null;
export function terimaSayembara(g: Permainan): Jawab { const h = sayembara(g); if (h === null) return tidak("Tidak ada sayembara di sini."); g.buru = { hadiah: h, dari: g.di }; return ya("Sayembara diterima. Pilih Serbu di peta."); }
/** Cara yang bisa dipilih untuk jalur ini. Kosong kalau tidak lewat sarang. */
export const pilihanCara = (g: Permainan, ke: Pelabuhan): Cara[] => ke === g.di || lewatSarang(g, ke) === null ? [] : g.buru ? ["lurus", "putar", "serbu"] : ["lurus", "putar"];
function soalSarang(g: Permainan, sisa: number): Soal {
  return { jenis: "sarang", musuh: "perompak", sisa, judul: sisa > 1 ? "Sarang perompak" : "Perahu kepala perompak", teks: sisa > 1 ? `Layar mereka berbaris di ${namaSarang(g)}. Ada ${sisa} perahu yang harus dikalahkan satu per satu, tanpa sempat memperbaiki kapal.` : perahuSarang(g) > 1 ? "Anak buahnya sudah kalah. Tinggal kepalanya. Kerusakan kapal dan kru lo tetap terbawa." : `Perahu jaga dari ${g.buru!.dari} menahan anak buahnya. Kepalanya bagian lo.`,
    pilihan: [{ id: "duel", label: "Serbu sendiri", ket: "Duel 3D, lo yang pegang kemudi" }, { id: "oto", label: "Selesaikan otomatis", ket: "Nakhoda komputer yang memimpin" }, { id: "mundur", label: "Mundur", ket: "Tambah 1 hari. Sayembaranya tetap berlaku" }] };
}
function tumpas(g: Permainan) {
  const b = g.buru!; g.buru = null; g.rawan = { di: g.rawan.di, sampai: g.dunia.hari + AMAN_SARANG, bubar: true }; g.hitung.sarang++;
  g.uang += b.hadiah; bukukan(g, "hadiah", b.hadiah); g.amanah = batas(g.amanah + 5, 0, 100); ubahSikap(g, PEMILIK[b.dari], "Menumpas perompak", 2, 6);
  g.berita.push(`Sarang bubar: Perompak di ${namaSarang(g)} kabur. Hadiah ${rp(b.hadiah)} perak dari ${b.dari}, amanah naik 5, dan laut aman ${AMAN_SARANG} hari.`);
}

/* ---------- kapal di cakrawala ---------- */
export type IsiLayar = "dagang" | "hanyut" | "perompak";
/** isi adalah jawabannya dan tidak boleh ditampilkan sebelum didekati. ciri sudah diundi semua, yang kelihatan baru `lihat` pertama. */
export interface Cakrawala { isi: IsiLayar; ciri: [number, number][]; lihat: number }
const ISI_LAYAR: IsiLayar[] = ["dagang", "hanyut", "perompak"], BAGIAN: Record<IsiLayar, number> = { dagang: 0.45, hanyut: 0.27, perompak: 0.28 }, PERGI = 0.2, MAKS_LIHAT = 3;
/** Tiap ciri punya peluang muncul menurut isi kapalnya: dagang, hanyut, perompak. */
const CIRI: { teks: string; p: [number, number, number] }[][] = [
  [{ teks: "Geladaknya penuh orang.", p: [0.15, 0, 0.65] }, { teks: "Cuma beberapa orang di geladak.", p: [0.8, 0.1, 0.3] }, { teks: "Tidak kelihatan seorang pun di geladak.", p: [0.05, 0.9, 0.05] }],
  [{ teks: "Lambungnya rendah, sarat muatan.", p: [0.75, 0.4, 0.15] }, { teks: "Lambungnya tinggi, seperti kosong.", p: [0.25, 0.6, 0.85] }],
  [{ teks: "Haluannya lurus dan tenang.", p: [0.75, 0.1, 0.25] }, { teks: "Haluannya pelan-pelan mengikuti kita.", p: [0.1, 0.05, 0.65] }, { teks: "Haluannya berputar tidak tentu.", p: [0.15, 0.85, 0.1] }],
  [{ teks: "Benderanya sering kelihatan di pelabuhan.", p: [0.75, 0.3, 0.35] }, { teks: "Tidak memasang bendera.", p: [0.25, 0.7, 0.65] }],
];
const undi = (r: Acak, p: number[]) => { let x = r(); for (let i = 0; i < p.length; i++) { if (x < p[i]) return i; x -= p[i]; } return p.length - 1; };
/** Dugaan dari ciri yang sudah kelihatan saja, jadi pemain yang teliti bisa menebak sebaik penasihatnya. */
export function dugaan(c: Cakrawala): Record<IsiLayar, number> {
  const p = ISI_LAYAR.map((i, n) => c.ciri.slice(0, c.lihat).reduce((a, [k, j]) => a * CIRI[k][j].p[n], BAGIAN[i])), t = p.reduce((a, b) => a + b, 0); return { dagang: p[0] / t, hanyut: p[1] / t, perompak: p[2] / t };
}
function soalCakrawala(c: Cakrawala): Soal {
  return { jenis: "cakrawala", layar: c, judul: "Kapal di cakrawala", teks: c.ciri.slice(0, c.lihat).map(([k, j]) => CIRI[k][j].teks).join(" "),
    pilihan: [{ id: "dekati", label: "Dekati", ket: "Tambah 1 hari. Bisa pedagang, kapal hanyut, atau perompak menyamar" }, ...(c.lihat < MAKS_LIHAT ? [{ id: "amati", label: "Amati lagi", ket: `Dapat satu ciri lagi, ${PERGI * 100}% keburu menjauh` }] : []), { id: "lewat", label: "Biarkan", ket: "Terus berlayar" }] };
}
function layarBaru(r: Acak, aman: boolean): Cakrawala {
  let isi = ISI_LAYAR[undi(r, ISI_LAYAR.map((i) => BAGIAN[i]))]; if (aman && isi === "perompak") isi = "dagang";
  const n = ISI_LAYAR.indexOf(isi), urut = CIRI.map((_, k) => ({ k, u: r() })).sort((a, b) => a.u - b.u); return { isi, lihat: 1, ciri: urut.map(({ k }) => [k, undi(r, CIRI[k].map((x) => x.p[n]))]) };
}
/** Kapal yang didekati membuka isinya. */
function dekati(g: Permainan, v: Pelayaran, c: Cakrawala, r: Acak): string {
  v.tunda++; const muat = KAPAL_DAGANG[g.kapal].muatan;
  if (c.isi === "perompak") { v.rencana = v.rencana.filter((x) => !ANCAMAN.includes(x.jenis)); g.hitung.ancaman++; g.soal = { ...soalMusuh(g, "perompak", "perompak", true), judul: "Perompak menyamar!", teks: "Begitu dekat, kain penutupnya dibuka. Geladaknya penuh orang bersenjata." }; return "Mereka menyamar!"; }
  if (c.isi === "dagang") {
    const barang = pilihDari(r, BARANG.filter((b) => b !== "pala" && b !== "fuli")), ton = Math.round(Math.min(muat * (0.12 + r() * 0.12), Math.max(0, ruang(g))) * 10) / 10, harga = Math.round(ton * INFO_BARANG[barang].dasar * (0.55 + r() * 0.15));
    if (ton < 0.3) return "Pedagang yang ramah, tapi palka lo penuh. Kalian cuma bertukar salam.";
    g.soal = { jenis: "barter", barter: { barang, ton, harga }, judul: "Pedagang kelebihan muatan", teks: `Kapalnya bocor dan muatannya harus dikurangi. Dia melepas ${fmtTon(ton)} ${barang} seharga ${rp(harga)} perak.`, pilihan: [{ id: "beli", label: `Beli ${rp(harga)} perak`, ket: `Biasanya sekitar ${rp(ton * INFO_BARANG[barang].dasar)}`, mati: g.uang < harga }, { id: "lewat", label: "Tidak usah" }] }; return "Ternyata pedagang.";
  }
  if (r() < 0.2) { const l = 4 + Math.floor(r() * 6); rusak(g, l, 0); return `Kapal hanyut, isinya sudah habis. Ombak membenturkan lambung kita, turun ${l}.`; }
  if (r() < 0.12 && dapatPeta(g, r)) return "Kapal hanyut. Di peti nakhodanya ada peta harta!";
  const u = Math.round(10 + muat * (1 + r() * 1.5)); g.uang += u; g.hitung.laba += u; bukukan(g, "lain", u); return `Kapal hanyut tanpa awak. Barang yang masih bagus laku ${rp(u)} perak.`;
}

/* ---------- saingan bernama ---------- */
const DEKAT = 10;
/** Saingan yang punya nama dan muka. Ia pedagang komputer biasa, jadi untung dan ruginya sungguhan. */
export const saingan = (g: Permainan) => { const s = g.saingan[0]; return { kaya: hartaPedagang(s), kapal: s.kapal, di: s.di, dari: s.dari, berlayar: s.tiba > g.dunia.hari && s.dari !== s.di }; };
const lawanDekat = (g: Permainan) => { const s = g.saingan[0]; return (s.di === g.di && s.tiba - g.dunia.hari <= DEKAT) || (s.dari === g.di && g.dunia.hari - s.berangkat <= DEKAT); };
/** Ia baru memborong di sini, jadi stoknya tinggal separuh. */
function borong(g: Permainan) {
  const s = g.saingan[0], m = [...s.muatan].sort((a, b) => b.ton - a.ton)[0]; if (s.berangkat !== g.dunia.hari || !m || m.dari !== s.dari) return;
  g.lapak[s.dari][m.barang] *= 0.5; g.lawan.borong = { di: s.dari, barang: m.barang, hari: g.dunia.hari }; if (!g.laut && s.dari === g.di) g.berita.push(kabarBorong(g));
}
const kabarBorong = (g: Permainan) => { const b = g.lawan.borong!, h = g.dunia.hari - b.hari; g.lawan.borong = null; return `Saingan lo memborong ${b.barang} di sini ${h < 1 ? "hari ini" : `${h} hari lalu`}. Stoknya tinggal separuh.`; };
function tantang(g: Permainan, r: Acak) {
  const t = g.tawaran[g.di]; if (!t) return; delete t.balap; const ke = PELABUHAN.filter((p) => p !== g.di && !tutup(g, p) && lama(g, p) <= 14);
  if (!g.lawan.balap && g.uang >= 60 && ke.length && lawanDekat(g)) t.balap = { ke: pilihDari(r, ke), taruhan: batas(Math.round(g.uang * 0.06 / 5) * 5, 20, 250) };
  if (t.balap) g.berita.push(`Saingan lo ada di kedai dan menantang balapan ke ${t.balap.ke}.`);
}
/** Balapan dimulai saat diterima, jadi menginap dulu berarti tertinggal. Kapalnya kira-kira secepat kapal lo. */
export function terimaBalap(g: Permainan): Jawab {
  const t = g.tawaran[g.di], b = t?.balap; if (g.laut || !b) return tidak("Dia sudah pergi."); if (g.uang < b.taruhan) return tidak("Uang tidak cukup buat taruhannya.");
  const r = acakDari(g), s = g.saingan[0], tiba = g.dunia.hari + Math.max(2, lama(g, b.ke) + Math.floor(r() * 3) - 1);
  delete t.balap; g.uang -= b.taruhan; bukukan(g, "lain", -b.taruhan); g.lawan.balap = { ...b, mulai: g.dunia.hari, tiba }; Object.assign(s, { dari: g.di, di: b.ke, berangkat: g.dunia.hari, tiba }); return ya(`Balapan ke ${b.ke} dimulai!`);
}
/** Siapa yang di depan: positif berarti lo unggul, dalam bagian jalur. Null kalau tidak sedang balapan. */
export function posisiBalap(g: Permainan): number | null { const b = g.lawan.balap, v = g.laut; return !b || !v || v.ke !== b.ke ? null : 1 - Math.max(0, v.sisa) / v.total - Math.min(1, (g.dunia.hari - b.mulai) / (b.tiba - b.mulai)); }
function akhirBalap(g: Permainan) {
  const b = g.lawan.balap; if (!b) return; g.lawan.balap = null;
  if (b.ke !== g.di) { g.lawan.kalah++; g.berita.push(`Lo tidak berlayar ke ${b.ke}, jadi taruhan balapan hangus.`); return; }
  if (g.dunia.hari <= b.tiba) { g.lawan.menang++; g.uang += b.taruhan * 2; bukukan(g, "lain", b.taruhan * 2); g.amanah = batas(g.amanah + 2, 0, 100); g.semangat = batas(g.semangat + 8, 0, 100); g.berita.push(`Menang balapan: Lo sampai duluan di ${b.ke}. Taruhan ${rp(b.taruhan * 2)} perak jadi milik lo.`); }
  else { g.lawan.kalah++; const n = g.dunia.hari - b.tiba; g.berita.push(`Kalah balapan: Saingan lo sudah ${n} hari di ${b.ke}. Taruhan ${rp(b.taruhan)} perak hilang.`); }
}

const PELUANG_LAYAR = 0.35;
export function berangkat(g: Permainan, ke: Pelabuhan, cara: Cara = "lurus"): Jawab {
  if (g.laut || ke === g.di) return tidak("Pilih pelabuhan tujuan.");
  if (tutup(g, ke)) return tidak(`${ke} sedang ditutup.`);
  if (g.tunggak >= BATAS_TUNGGAK && g.uang < 0) return tidak("Syahbandar menahan kapal. Isi kas dulu sebelum besok kapalnya disita.");
  if (ruang(g) < -1e-6) return tidak("Kapal kelebihan muatan.");
  if (g.kru < KAPAL_DAGANG[g.kapal].kru * 0.4) return tidak("Kru terlalu sedikit. Lengkapi dulu di menu Kapal.");
  if (cara !== "lurus" && !pilihanCara(g, ke).includes(cara)) return tidak("Jalur ini tidak lewat sarang perompak.");
  const r = acakDari(g), total = E.jarak(g.di, ke) + tambahan(g, ke, cara), rencana: Pelayaran["rencana"] = [], tengah = cara === "putar" ? null : lewatSarang(g, ke);
  if (cara === "serbu") rencana.push({ pada: tengah!, jenis: "sarang" });
  else if (r() < peluangAncaman(g, ke, cara)) {
    const gelap = isiPalka(g.gelap) > 0, voc = g.jalan !== "voc" && sikap(g, "voc") < 4 && E.tahun(g.dunia) >= 1615 && (g.di === "Banda" || ke === "Banda" || g.di === "Makassar" || ke === "Makassar");
    rencana.push({ pada: tengah === null ? 0.3 + r() * 0.45 : batas(tengah + (r() - 0.5) * 0.06, 0.1, 0.9), jenis: gelap && r() < 0.8 ? "patroli" : voc && r() < 0.5 ? "pungutan" : "perompak" });
  }
  const biasa: JenisSoal[] = ["badai", "badai", "karam", "papasan", "papasan", "tenang", "sakit", "karang", "ikan"];
  const aneh = (j: JenisSoal): JenisSoal => ["karam", "papasan", "ikan", "tenang"].includes(j) && r() < 0.75 ? "legenda" : j;      // bahaya laut tidak ikut digantikan, supaya game tidak jadi lebih mudah
  if (r() < SULIT.kejadian + total / 2600) rencana.push({ pada: 0.12 + r() * 0.75, jenis: aneh(pilihDari(r, biasa)) });
  if (r() < PELUANG_LAYAR) { const pada = 0.1 + r() * 0.75; rencana.push({ pada, jenis: "cakrawala", aman: rencana.some((x) => x.jenis === "sarang" || (ANCAMAN.includes(x.jenis) && x.pada <= pada)) }); }
  rencana.sort((a, b) => a.pada - b.pada);
  g.laut = { dari: g.di, ke, berangkat: g.dunia.hari, sisa: total, total, tunda: 0, rencana, ...(cara === "putar" ? { putar: g.rawan.di } : {}) }; g.hitung.pelayaran++; babakGeladak(g);
  kabarSendiri(g.dunia, g.papan, g.di);
  return ya();
}
/** Tanggal 1: tutup buku bulan lalu, bayar upah yang terkumpul, dan bayar perawatan kapal untuk bulan ini. */
function gajian(g: Permainan, bulan: number) {
  const b = g.buku[g.buku.length - 1], n = b?.bulan === bulan ? labaBulan(b) : 0; if (n > (g.rekor.bulan?.n ?? 0)) g.rekor.bulan = { n, bulan };
  const r = rawatBulanan(g); g.uang -= g.gaji + r; bukukan(g, "perawatan", -r);
  g.berita.push(`Gajian kru ${rp(g.gaji)}, perawatan kapal ${rp(r)} perak.`); g.gaji = 0;
  g.tunggak = g.uang < 0 ? g.tunggak + 1 : 0;
  if (g.tunggak && (g.laut || g.tunggak < BATAS_TUNGGAK)) g.berita.push(`Kas minus ${rp(-g.uang)} perak: ${peringatanSita(g)} Jual barang atau pinjam ke saudagar supaya kas tidak minus.`);
}
/** Kas minus di gajian ketiga berturut-turut berarti kapal disita. Kalau sedang di laut, penyitaan menunggu sampai lo berlabuh dan lewat satu hari. */
export const BATAS_TUNGGAK = 3, MODAL_ULANG = 300;
export const peringatanSita = (g: Permainan) => g.tunggak >= BATAS_TUNGGAK ? "Kapal disita begitu lewat sehari di pelabuhan, kecuali kas sudah tidak minus." : `Sudah ${g.tunggak} kali gajian kas minus. Kalau sampai ${BATAS_TUNGGAK} kali berturut-turut, kapal dan isinya disita.`;
/** Kapal, meriam, dan muatan dilelang setengah harga, titipan batal, dan mulai lagi dari mayang. Gudang dan utang tetap. */
function sitaKapal(g: Permainan) {
  const lama = KAPAL[g.kapal].nama.toLowerCase(), titipan = g.kontrak.filter((k) => k.jenis !== "pesanan"), jaminan = titipan.reduce((a, k) => a + k.jaminan, 0);
  const badan = KAPAL_DAGANG[g.kapal].harga * 0.3 * g.lambung / 100 + g.meriam * HARGA_MERIAM * 0.3, muatan = nilaiPalka(g), lelang = badan + muatan / 2;
  bukukan(g, "kapal", badan); bukukan(g, "hilang", -muatan / 2); bukukan(g, "tebusan", -jaminan);
  g.uang += lelang - jaminan - g.gaji; g.gaji = 0;
  g.palka = {}; g.gelap = {}; g.kontrak = g.kontrak.filter((k) => k.jenis === "pesanan"); g.awak = []; if (g.mudi === "nakhoda") g.mudi = null;
  Object.assign(g, { kapal: "mayang", lambung: 80, layar: 80, kru: 6, meriam: 0, bekal: 60, semangat: 60, tunggak: 0 }); g.sita++; g.amanah = batas(g.amanah - 10, 0, 100);
  const pinjaman = Math.max(0, MODAL_ULANG - g.uang); g.uang += pinjaman; g.utang += pinjaman;
  const hapus = Math.max(0, g.utang - BATAS_UTANG); g.utang -= hapus; bukukan(g, "lain", hapus);      // tanpa ini utangnya mustahil dilunasi pakai mayang
  g.berita.push(`Kapal disita: Kas minus ${BATAS_TUNGGAK} kali gajian berturut-turut, jadi ${lama} dan isinya dilelang ${rp(lelang)} perak. Amanah turun 10.${pinjaman ? ` Saudagar menutup kekurangannya, utang lo sekarang ${rp(g.utang)}.` : ""} Lo mulai lagi dengan mayang bekas dan kas ${rp(g.uang)} perak. Barang di gudang tetap milik lo.`);
}
function hariDunia(g: Permainan) {
  const r = acakDari(g), th = E.tahun(g.dunia), bl = bulanKe(g.dunia.hari);
  E.satuHari(g.dunia, r); pulihLapak(g); for (const s of g.saingan) { giliran(g.dunia, s, g.papan, r); if (s === g.saingan[0]) borong(g); }
  if (g.dunia.hari >= g.rawan.sampai) { g.rawan = rawanBaru(r, g.dunia.hari, g.rawan.di); g.berita.push(`Kabar laut: perompak sekarang berkumpul di ${namaSarang(g)}.${g.buru ? " Sayembara yang lama batal." : ""}`); g.buru = null; }
  if (bulanKe(g.dunia.hari) !== bl) gajian(g, bl);
  const upah = upahHarian(g), bunga = g.utang * SULIT.bunga / 30; g.gaji += upah; g.utang += bunga; bukukan(g, "upah", -upah); bukukan(g, "bunga", -bunga);
  if (g.tunggak >= BATAS_TUNGGAK && !g.laut) { if (g.uang < 0) sitaKapal(g); else g.tunggak = 0; }
  for (const p of PELABUHAN) { const x = g.gudang[p]; if (!x) continue; for (const b of BARANG) if (x.isi[b]) x.isi[b]!.ton *= 0.997; if (x.sampai < g.dunia.hari) { const n = isiPalka(x.isi); bukukan(g, "hilang", -BARANG.reduce((a, b) => a + (x.isi[b]?.biaya ?? 0), 0)); if (n > 0.1) g.berita.push(`Sewa gudang di ${p} habis, ${fmtTon(n)} barang dilelang.`); delete g.gudang[p]; } }
  for (const p of Object.keys(g.sikap) as Pihak[]) for (const a in g.sikap[p]) g.sikap[p][a] *= 0.9985;
  const kini = E.tahun(g.dunia);
  if (kini !== th) {
    if (kini - th > 1) g.berita.push(`${kini}: ${kini - th} tahun berlalu. Anak-anak dermaga sudah jadi nakhoda, dan lo masih berlayar.`);
    for (let t = th + 1; t <= kini; t++) if (SEJARAH[t]) g.berita.push(SEJARAH[t]);
  }
  if (g.dunia.kalender && !g.tamat && g.dunia.hari >= g.dunia.kalender.length * 365) { g.berita.push(SEJARAH[1669]); g.tamat = warisan(g); }
}
export const SEJARAH: Record<number, string> = {
  1607: "1607: VOC membuka pos dagang di Makassar. Di Aceh, Iskandar Muda naik takhta.", 1615: "1615: VOC dan Makassar mulai bermusuhan. Patroli VOC muncul di jalur timur.",
  1619: "1619: Jayakarta jatuh dan jadi Batavia, markas baru VOC.",
  1621: "1621: VOC menaklukkan Banda. Hampir semua penduduknya dibunuh atau dibuang. Pala dan fuli sekarang monopoli VOC. Membawanya berarti menyelundup.",
  1655: "1655: Amangkurat I menutup pelabuhan pesisir Jawa. Gresik tutup setahun.", 1659: "1659: VOC menyerbu dan membakar Palembang.", 1660: "1660: Orang Portugis diusir dari Makassar.", 1669: "1669: Makassar jatuh. Zaman perdagangan bebas berakhir.",
};
/* ---------- pemegang kemudi ---------- */
export type IdMudi = "sendiri" | "asih" | "angga" | "nakhoda";
export const DAFTAR_MUDI: IdMudi[] = ["sendiri", "asih", "angga", "nakhoda"];
/** Keunggulan pemegang kemudi: laju tambahan, bagian bekal yang dihemat, peluang ancaman terhindar sebelum mendekat, dan tambahan peluang menghindar. Pemain sendiri bisa sampai 1,2 kali laju, tapi harus terus menjaga jarumnya. */
export function ketMudi(g: Permainan, m: IdMudi = g.mudi ?? "sendiri"): { laju: number; irit: number; lolos: number; hindar: number } {
  const t = m === "nakhoda" ? tingkat(g, "nakhoda") : 0;
  return m === "asih" ? { laju: 0.04, irit: 0.2, lolos: 0, hindar: 0 } : m === "angga" ? { laju: 0, irit: 0, lolos: 0.25, hindar: 0.08 } : t ? { laju: 0.02 + 0.04 * t, irit: 0, lolos: 0.05 + 0.05 * t, hindar: 0 } : { laju: 0, irit: 0, lolos: 0, hindar: 0 };
}
/** Kemudi dipegang orang lain, jadi roda di layar jalan sendiri. */
export const otomatis = (g: Permainan) => !!g.mudi && g.mudi !== "sendiri";
export function pilihMudi(g: Permainan, m: IdMudi): Jawab {
  if (m === "nakhoda" && !tingkat(g, "nakhoda")) return tidak("Lo belum punya nakhoda. Cari di kedai."); g.mudi = m; return ya();
}
const ANCAMAN: JenisSoal[] = ["perompak", "patroli", "pungutan"];
/** Satu hari di laut. Berhenti sendiri kalau ada kejadian atau sudah sampai. */
export function hariLaut(g: Permainan, kemudi = 1) {
  const v = g.laut; if (!v || g.soal) return;
  hariDunia(g);
  const mudi = ketMudi(g), makan = Math.ceil(g.kru * (1 - mudi.irit)), kurang = g.bekal < makan; g.bekal = Math.max(0, g.bekal - makan);
  const hari = g.dunia.hari - v.berangkat, tab = tingkat(g, "tabib");
  g.semangat = batas(g.semangat - (kurang ? 7 : hari > 6 ? 0.9 : 0.3) * (1 - 0.2 * tab) - (g.uang < 0 ? 3 : 0), 0, 100);
  if (kurang && g.kru > 3 && acakDari(g)() < 0.35 - 0.08 * tab) g.kru -= Math.max(1, Math.round(g.kru * 0.04));
  if (v.tunda > 0) v.tunda--; else v.sisa -= 147 * (otomatis(g) ? 1 + mudi.laju : batas(kemudi, 1, 1.2)) * laju(g) * E.faktorAngin(v.dari, v.ke, g.dunia.hari);
  if (g.semangat < 18 && acakDari(g)() < 0.3) { g.soal = buatSoal(g, "berontak"); return; }
  const maju = 1 - Math.max(0, v.sisa) / v.total;
  if (v.rencana.length && maju >= v.rencana[0].pada) {
    const { jenis, aman } = v.rencana.shift()!;
    if (jenis === "sarang") { if (g.buru) { g.soal = soalSarang(g, perahuSarang(g)); return; } g.berita.push("Sarangnya sudah kosong. Mereka keburu pindah."); }
    else if (jenis === "cakrawala") { g.soal = soalCakrawala(layarBaru(acakDari(g), !!aman)); return; } else
    if (mudi.lolos && ANCAMAN.includes(jenis) && acakDari(g)() < mudi.lolos) g.berita.push(`${jenis === "perompak" ? "Perompak" : "Kapal VOC"} kelihatan duluan. Haluan diputar, kita lolos.`);
    else { g.soal = buatSoal(g, jenis); return; }
  }
  if (v.sisa <= 0) tiba(g);
}
function tiba(g: Permainan) {
  const v = g.laut!; g.laut = null; g.di = v.ke; if (!g.kota.includes(v.ke)) g.kota.push(v.ke); g.semangat = batas(g.semangat + 8, 0, 100);
  bawaKabar(g.dunia, g.papan, v.dari, v.ke); kabarSendiri(g.dunia, g.papan, v.ke); salinKabar(g);
  if (v.dari === "Banda" && ((g.palka.pala?.ton ?? 0) > 0.5 || (g.palka.fuli?.ton ?? 0) > 0.5)) g.hitung.banda++;
  for (const k of [...g.kontrak]) {
    if (g.dunia.hari > k.batas) { g.kontrak = g.kontrak.filter((x) => x !== k); g.uang -= k.jaminan; bukukan(g, "tebusan", -k.jaminan); g.amanah = batas(g.amanah - 8, 0, 100); ubahSikap(g, k.voc ? "voc" : PEMILIK[k.ke], "Ingkar kontrak", -2, 5); g.berita.push(`Kontrak ${k.siapa} lewat batas. Amanah turun${k.jaminan ? `, ganti rugi ${rp(k.jaminan)} perak` : ""}.`); }
    else if (k.ke === g.di && k.jenis !== "pesanan") { selesai(g, k); g.berita.push(k.jenis === "antar" ? `Titipan ${k.siapa} sampai: ${rp(k.bayar)} perak.` : `Penumpang ${k.siapa} turun: ${rp(k.bayar)} perak.`); }
  }
  babakGeladak(g); if (g.hitung.pelayaran % TOKEN_TIAP === 0) { g.token++; g.berita.push(`${g.hitung.pelayaran} pelayaran selesai. Dapat 1 token.`); }
  akhirBalap(g); isiTawaran(g); tantang(g, acakDari(g)); const b = g.lawan.borong; if (b && b.di === g.di) { if (g.dunia.hari - b.hari <= 15) g.berita.push(kabarBorong(g)); else g.lawan.borong = null; } cekTujuan(g);
}
/* ---------- waktu nyata ---------- */
/** Satu hari di laut sama dengan sekian milidetik nyata, jadi pelayaran 6 hari sekitar 2 menit. Tetap jalan walau halamannya ditutup. */
export const HARI_NYATA = 20000, /** Lama kejadian menunggu jawaban pemain sebelum penasihat yang memutuskan. */ TUNGGU_SOAL = 30000, TOKEN_AWAL = 3, TOKEN_TIAP = 5;
/** Jalankan semua hari yang sudah lewat sampai waktu `kini`. Di kejadian, `putuskan` langsung dipakai kalau pemain menyerahkannya (`g.wakil`), atau sesudah `TUNGGU_SOAL` kalau ia tidak menjawab. Selama menunggu, `g.jam` adalah awal hitung mundurnya. Tanpa `putuskan`, atau kalau ditahan pemain, kapal berhenti. Mengembalikan jumlah harinya. */
export function majukan(g: Permainan, kini: number, kemudi = 1, putuskan?: (g: Permainan) => void): number {
  let n = 0; if (!g.jam || g.jam > kini) g.jam = kini;      // simpanan lama, atau jam HP dimundurkan
  while (g.laut) {
    if (g.soal) { if (!putuskan || (!g.wakil && sisaTunggu(g, kini) > 0)) break; if (!g.wakil) g.jam += TUNGGU_SOAL; putuskan(g); continue; }
    if (g.laut.lewat) g.jam = kini; else if (kini - g.jam >= HARI_NYATA) g.jam += HARI_NYATA; else break;
    hariLaut(g, kemudi); n++;
  }
  if (!g.laut || (g.soal && (!putuskan || g.soal.tahan))) g.jam = kini; return n;
}
/** Sisa waktu menjawab kejadian sebelum penasihat yang memutuskan. */
export const sisaTunggu = (g: Permainan, kini: number) => g.soal?.tahan ? Infinity : Math.max(0, TUNGGU_SOAL - (kini - g.jam));
/** Perkiraan hari yang tersisa di laut, dengan angin yang akan datang. */
export function hariSisa(g: Permainan): number {
  const v = g.laut; if (!v) return 0; let n = Math.ceil(v.tunda), s = v.sisa; while (s > 0 && n < 300) s -= 147 * (1 + ketMudi(g).laju) * laju(g) * E.faktorAngin(v.dari, v.ke, g.dunia.hari + ++n); return Math.max(1, n);
}
export const sisaNyata = (g: Permainan, kini: number) => Math.max(0, hariSisa(g) * HARI_NYATA - Math.max(0, kini - g.jam));
/** Satu token melewati sisa pelayaran ini, termasuk sesudah kejadian di jalan. Kejadiannya sendiri tetap harus dihadapi. */
export function lewati(g: Permainan): Jawab {
  if (!g.laut || g.laut.lewat) return tidak("Tidak ada yang perlu dilewati."); if (g.token < 1) return tidak("Token lo habis.");
  g.token--; g.laut.lewat = true; return ya("Satu token dipakai.");
}
/* ---------- geladak: hasil kecil selama menunggu ---------- */
export type Alat = "jala" | "dapur" | "tukang" | "lapak";
export const DAFTAR_ALAT: Alat[] = ["jala", "dapur", "tukang", "lapak"];
const nolAlat = (n: number): Record<Alat, number> => ({ jala: n, dapur: n, tukang: n, lapak: n });
export const ALAT: Record<Alat, { nama: string; guna: string }> = {
  jala: { nama: "Jala ikan", guna: "Ikan segar menambah bekal" }, dapur: { nama: "Dapur kru", guna: "Masakan hangat menaikkan semangat" },
  tukang: { nama: "Tukang kayu", guna: "Memperbaiki lambung dan layar" }, lapak: { nama: "Lapak geladak", guna: "Jualan kecil ke perahu yang lewat" },
};
/** ISI_ALAT milidetik untuk satu hasil, paling banyak JATAH kali tiap singgah atau pelayaran. Tanpa jatah, menunggu di pelabuhan jadi uang gratis tanpa batas. */
export const ISI_ALAT = 30000, JATAH = 3, TINGKAT_MAKS = 5, HARGA_ALAT = [0, 60, 200, 600, 1500], PETI_MUNCUL = 25000;
function babakGeladak(g: Permainan) { Object.assign(g.geladak, { ambil: nolAlat(0), sejak: nolAlat(g.jam), mulai: g.jam, peti: false, biota: [] }); g.senggang = { kail: 0, bintang: false, onet: false }; }
/** Berapa yang bisa diambil sekarang, dan seberapa jauh hasil berikutnya (0 sampai 1). */
export function hasilAlat(g: Permainan, a: Alat, kini: number): { siap: number; maju: number; sisa: number } {
  const k = g.geladak, sisa = JATAH - k.ambil[a], t = Math.max(0, kini - k.sejak[a]) / ISI_ALAT, siap = Math.min(sisa, Math.floor(t)); return { siap, sisa, maju: siap >= sisa ? 1 : t - Math.floor(t) };
}
const nilaiAlat = (g: Permainan, a: Alat, t = g.geladak.tingkat[a]) => a === "jala" ? Math.ceil(g.kru * 0.5 * t) : a === "dapur" ? t : a === "tukang" ? t / (0.0022 * KAPAL_DAGANG[g.kapal].harga) : t;
export const ketAlat = (g: Permainan, a: Alat, t = g.geladak.tingkat[a]) => a === "jala" ? `${rp(nilaiAlat(g, a, t))} bekal` : a === "dapur" ? `${t} semangat` : a === "tukang" ? `perbaikan senilai ${t} perak` : `${t} perak`;
/** Menambah bekal sebanyak yang muat di palka. Mengembalikan jumlah yang masuk. */
export function simpanIkan(g: Permainan, n: number): number { const masuk = Math.min(n, Math.max(0, Math.floor((ruang(g) + 1e-9) / BERAT_BEKAL))); g.bekal += masuk; return masuk; }
export function ambilAlat(g: Permainan, a: Alat, kini: number): Jawab {
  const { siap } = hasilAlat(g, a, kini); if (siap < 1) return tidak("Belum ada hasilnya."); const n = nilaiAlat(g, a) * siap;
  if (a === "jala") { if (!simpanIkan(g, n)) return tidak("Palka penuh, ikannya tidak muat."); }
  else if (a === "dapur") g.semangat = batas(g.semangat + n, 0, 100);
  else if (a === "tukang") rusak(g, -n, -n);
  else { g.uang += n; bukukan(g, "geladak", n); }
  g.geladak.ambil[a] += siap; g.geladak.sejak[a] = kini; return ya(ketAlat(g, a, g.geladak.tingkat[a] * siap));
}
export function naikkanAlat(g: Permainan, a: Alat): Jawab {
  const t = g.geladak.tingkat[a]; if (t >= TINGKAT_MAKS) return tidak("Sudah tingkat tertinggi."); const h = HARGA_ALAT[t]; if (g.uang < h) return tidak(`Kurang ${rp(h - g.uang)} perak.`);
  g.uang -= h; bukukan(g, "geladak", -h); g.geladak.tingkat[a]++; return ya(`${ALAT[a].nama} naik ke tingkat ${t + 1}.`);
}
/** Satu peti hanyut tiap pelayaran. */
export const adaPeti = (g: Permainan, kini: number) => !!g.laut && !g.soal && !g.geladak.peti && kini - g.geladak.mulai >= PETI_MUNCUL;
export function ambilPeti(g: Permainan, kini: number): Jawab {
  if (!adaPeti(g, kini)) return tidak("Petinya sudah hanyut."); g.geladak.peti = true; const r = acakDari(g);
  if (r() < 0.06) { g.token++; return ya("Peti hanyut: 1 token!"); } const n = 2 + Math.floor(r() * 5); g.uang += n; bukukan(g, "geladak", n); return ya(`Peti hanyut: ${n} perak.`);
}
/** Tiga rombongan hewan laut tiap singgah atau pelayaran, muncul setelah sekian milidetik dan menunggu sampai ditangkap. Hasilnya seperlima hari makan kru. */
export const BIOTA_MUNCUL = [5000, 25000, 50000];
/** Rombongan yang terlihat sekarang. Di laut, paruh pertama mengikuti perairan asal dan sisanya perairan tujuan. */
export function biota(g: Permainan, kini: number): { n: number; id: IdBiota }[] {
  if (g.soal || g.tamat) return []; const v = g.laut, p = !v ? g.di : v.sisa > v.total / 2 ? v.dari : v.ke, isi = (v && BIOTA_LAUT[p]) || BIOTA_KOTA[p];
  return isi.map((id, n) => ({ n, id })).filter(({ n }) => !g.geladak.biota.includes(n) && kini - g.geladak.mulai >= BIOTA_MUNCUL[n]);
}
export function tangkapBiota(g: Permainan, n: number, kini: number): Jawab {
  const x = biota(g, kini).find((b) => b.n === n); if (!x) return tidak("Sudah berenang pergi."); const masuk = simpanIkan(g, Math.ceil(g.kru * 0.2));
  if (!masuk) return tidak("Palka penuh, tangkapannya tidak muat."); g.geladak.biota.push(n); return ya(`${BIOTA[x.id].nama}: ${masuk} bekal`);
}
export function tungguDiPelabuhan(g: Permainan, n = 3): Jawab {
  for (let i = 0; i < n; i++) { hariDunia(g); g.bekal = Math.max(0, g.bekal - Math.ceil(g.kru) * 0.5); }
  g.semangat = batas(g.semangat + n * 2, 0, 100); salinSini(g); isiTawaran(g); return ya(`Menunggu ${n} hari.`);
}

/* ---------- kejadian ---------- */
export function peluangHindar(g: Permainan, m: IdTempur): number {
  return batas(0.5 + (KAPAL[g.kapal].laju * laju(g) / KAPAL_DAGANG[g.kapal].laju - KAPAL[m].laju) * 0.09 + 0.08 * tingkat(g, "mudi") + ketMudi(g).hindar - 0.12 * (beban(g) / KAPAL_DAGANG[g.kapal].muatan) + (g.kapal === "lancaran" ? 0.12 : 0) + (g.jalan === "penyelundup" ? 0.12 : 0), 0.15, 0.92);
}
const NAMA_KAPAL = (m: IdTempur) => KAPAL[m].nama;
function soalMusuh(g: Permainan, jenis: "perompak" | "patroli" | "pungutan", musuh: IdTempur, terpojok = false): Soal {
  const p = peluangHindar(g, musuh), gelap = isiPalka(g.gelap) > 0;
  const tebusan = Math.max(15, Math.round((nilaiPalka(g) + muatKontrak(g) * 15) * (jenis === "pungutan" ? 0.08 : 0.14) * SULIT.tebusan));
  const bayar: Pilihan = jenis === "patroli" ? { id: "serah", label: "Serahkan pala dan fuli", ket: `${fmtTon(isiPalka(g.gelap))} disita` } : { id: "bayar", label: `Bayar ${rp(tebusan)} perak`, ket: jenis === "pungutan" ? "Surat jalan VOC" : "Mereka pergi", mati: g.uang < tebusan };
  const pilihan: Pilihan[] = [bayar, { id: "duel", label: "Hadapi sendiri", ket: "Duel 3D, lo yang pegang kemudi" }, { id: "oto", label: "Selesaikan otomatis", ket: "Nakhoda komputer yang memimpin" }];
  if (!terpojok) pilihan.unshift({ id: "hindar", label: "Menghindar", ket: `Peluang ${Math.round(p * 100)}%, tambah 1 hari` });
  const judul = { perompak: "Perompak di cakrawala", patroli: "Patroli VOC", pungutan: "Kapal VOC minta pungutan" }[jenis];
  const teks = terpojok ? `${NAMA_KAPAL(musuh)} berhasil mendekat. Tidak bisa menghindar lagi.` : { perompak: "Satu perahu cepat memotong haluan. Mereka mau muatan lo.", patroli: gelap ? "Jacht VOC mendekat. Pala dan fuli di palka lo barang selundupan." : "Jacht VOC mendekat untuk memeriksa.", pungutan: "Jacht VOC menuntut semua kapal membeli surat jalan." }[jenis];
  return { jenis, judul, teks, musuh, terpojok, tebusan, pilihan };
}
function buatSoal(g: Permainan, jenis: JenisSoal): Soal {
  const r = acakDari(g);
  if (jenis === "perompak" || jenis === "patroli" || jenis === "pungutan") { g.hitung.ancaman++; return soalMusuh(g, jenis, jenis === "perompak" ? "perompak" : E.tahun(g.dunia) >= 1621 && r() < 0.2 ? "fluyt" : "jacht"); }
  const s = (judul: string, teks: string, pilihan: Pilihan[]): Soal => ({ jenis, judul, teks, pilihan });
  switch (jenis) {
    case "badai": return s("Awan hitam di depan", "Angin mulai menderu. Gulung layar dan tunggu, atau terobos?", [{ id: "tunggu", label: "Berlindung", ket: "Tambah 2 hari, aman" }, { id: "terjang", label: "Terobos", ket: `Tanpa tunda. Lambung turun ${Math.round(4 * SULIT.badai)} sampai ${Math.round(26 * SULIT.badai)}, layar ${Math.round(5 * SULIT.badai)} sampai ${Math.round(33 * SULIT.badai)}` }]);
    case "karang": return s("Selat dangkal", "Ada jalan pintas lewat gugusan karang.", [{ id: "pintas", label: "Lewat karang", ket: `Hemat 1 hari, risiko kandas ${Math.round((0.35 - 0.08 * tingkat(g, "mudi")) * 100)}%` }, { id: "putar", label: "Jalur biasa", ket: "Aman" }]);
    case "karam": return s("Orang terapung", "Beberapa orang berpegangan di kayu pecah dan melambai.", [{ id: "tolong", label: "Tolong mereka", ket: "Tambah 1 hari, amanah naik" }, { id: "lewat", label: "Teruskan", ket: "Semangat kru turun" }]);
    case "papasan": return s("Kapal dagang berpapasan", "Nakhodanya mengajak bertukar kabar.", [{ id: "tukar", label: "Tukar kabar harga", ket: "Buku catatan diperbarui" }, { id: "lewat", label: "Lambaikan tangan saja" }]);
    case "tenang": return s("Laut mati", "Tidak ada angin sama sekali.", [{ id: "dayung", label: "Suruh kru mendayung", ket: "Semangat turun" }, { id: "tunggu", label: "Tunggu angin", ket: "Tambah 2 hari" }]);
    case "sakit": return s("Kru jatuh sakit", tingkat(g, "tabib") ? "Tabib lo sudah menyiapkan ramuan." : "Demam menyebar di geladak bawah.", [{ id: "rawat", label: tingkat(g, "tabib") ? "Serahkan ke tabib" : "Istirahatkan", ket: tingkat(g, "tabib") ? "Tidak ada yang gugur" : "Tambah 1 hari" }, { id: "paksa", label: "Tetap bekerja", ket: "Bisa kehilangan orang" }]);
    case "ikan": return s("Kawanan ikan", "Laut di sekitar kapal berkilat perak.", [{ id: "tangkap", label: "Tebar jala", ket: "Bekal bertambah, semangat naik" }]);
    case "legenda": return soalLegenda(g, r);
    default: return s("Kru memberontak", "Mereka berkumpul di depan kamar lo. Semangat sudah habis.", [{ id: "bayar", label: `Bagi ${rp(g.kru * 1.5)} perak`, ket: "Mereka tenang", mati: g.uang < g.kru * 1.5 }, { id: "janji", label: "Berjanji akan mampir", ket: `Berhasil ${Math.round(batas(g.amanah, 10, 90))}%, sesuai amanah` }]);
  }
}
/* ---------- legenda dan harta karun ---------- */
/** Akibat ditulis dari datanya sendiri, jadi peluang yang dibaca pemain selalu sama dengan yang dipakai. */
function kataAkibat(a: Akibat): string {
  const o: string[] = [], hari = (n: number) => `${String(n).replace(".", ",")} hari`, naik = (n: number | undefined, t: string) => { if (n) o.push(`${t} ${n > 0 ? "naik" : "turun"} ${Math.abs(n)}`); };
  if (a.uang) o.push(a.uang > 0 ? `dapat ${a.uang} perak` : `hilang ${-a.uang} perak`); if (a.peta) o.push("dapat peta harta"); if (a.bekal) o.push(`bekal ${hari(a.bekal)}`); if (a.kru) o.push("tambah 1 kru"); if (a.hemat) o.push(`hemat ${hari(a.hemat)}`);
  naik(a.semangat, "semangat"); naik(a.amanah, "amanah"); naik(a.lambung, "lambung"); naik(a.layar, "layar"); if (a.tunda) o.push(`tambah ${hari(a.tunda)}`); return o.join(" dan ") || "tidak terjadi apa-apa";
}
const kataPilihan = (p: PilihanLegenda) => { const t = `${p.bayar ? `bayar ${p.bayar} perak. ` : ""}${p.hasil.map((a) => `${a.p < 1 ? `${Math.round(a.p * 100)}% ` : ""}${kataAkibat(a)}`).join(", ")}`; return t[0].toUpperCase() + t.slice(1); };
export const legendaCocok = (g: Permainan): IdLegenda[] => DAFTAR_LEGENDA.filter((i) => { const l: Legenda = LEGENDA[i], v = g.laut!; return (!l.wilayah || l.wilayah.includes(v.dari) || l.wilayah.includes(v.ke)) && (!l.tahun || l.tahun.includes(E.tahun(g.dunia))); });
/** Yang belum pernah ditemui didahulukan supaya tidak cepat berulang. */
function soalLegenda(g: Permainan, r: Acak): Soal {
  const cocok = legendaCocok(g), baru = cocok.filter((i) => !(i in g.legenda)), id = pilihDari(r, baru.length && r() < 0.85 ? baru : cocok), l: Legenda = LEGENDA[id];
  return { jenis: "legenda", legenda: id, judul: l.nama, teks: l.teks, pilihan: l.pilihan.map((p) => ({ id: p.id, label: p.label, ket: kataPilihan(p), mati: !!p.bayar && g.uang < p.bayar })) };
}
function jawabLegenda(g: Permainan, v: Pelayaran, id: IdLegenda, pilih: string, r: Acak): string {
  const p = (LEGENDA[id] as Legenda).pilihan.find((x) => x.id === pilih)!; let x = r(), a = p.hasil[p.hasil.length - 1]; for (const h of p.hasil) { if (x < h.p) { a = h; break; } x -= h.p; }
  g.legenda[id] ??= g.dunia.hari; const uang = (a.uang ?? 0) - (p.bayar ?? 0); if (uang) { g.uang += uang; bukukan(g, "harta", uang); }
  g.semangat = batas(g.semangat + (a.semangat ?? 0), 0, 100); g.amanah = batas(g.amanah + (a.amanah ?? 0), 0, 100); rusak(g, -(a.lambung ?? 0), -(a.layar ?? 0));
  v.tunda += a.tunda ?? 0; v.sisa -= 147 * (a.hemat ?? 0);
  if (a.bekal) g.bekal += Math.min(Math.ceil(g.kru * a.bekal), Math.max(0, Math.floor(ruang(g) / BERAT_BEKAL)));
  if (a.kru && Math.floor(g.kru) < KAPAL_DAGANG[g.kapal].kru) g.kru += a.kru;
  if (a.peta && !dapatPeta(g, r)) { g.uang += 15; bukukan(g, "harta", 15); return `${a.pesan} Tidak berguna buat lo, tapi laku 15 perak.`; }
  return a.pesan;
}
export const HARGA_PETA = 25, SEWA_GALI = 10, HARI_GALI = 3, PETA_PALSU = 0.25;
const belumKetemu = (g: Permainan) => DAFTAR_RELIK.filter((i) => !(i in g.relik));
/** Satu peta dalam satu waktu. Reliknya diusahakan bukan di pelabuhan tempat lo sekarang. */
function dapatPeta(g: Permainan, r: Acak): boolean {
  const sisa = belumKetemu(g), jauh = sisa.filter((i) => RELIK[i].di !== g.di); if (g.harta || !sisa.length) return false;
  g.harta = { relik: pilihDari(r, jauh.length ? jauh : sisa), palsu: r() < PETA_PALSU, dicari: [] }; return true;
}
export const adaPenjualPeta = (g: Permainan) => !g.laut && !!g.tawaran[g.di]?.peta && !g.harta && belumKetemu(g).length > 0;
export function beliPeta(g: Permainan): Jawab {
  if (!adaPenjualPeta(g)) return tidak("Tidak ada yang menjual peta di sini."); if (g.uang < HARGA_PETA) return tidak("Uang tidak cukup.");
  g.uang -= HARGA_PETA; bukukan(g, "harta", -HARGA_PETA); g.tawaran[g.di]!.peta = false; dapatPeta(g, acakDari(g)); return ya("Petanya jadi milik lo.");
}
/** Menggali di pelabuhan ini. Salah tempat hanya membuang waktu dan sewa, dan peta palsu baru ketahuan di tempat yang benar. */
export function gali(g: Permainan): Jawab {
  const h = g.harta; if (!h || g.laut) return tidak("Lo tidak memegang peta harta."); if (h.dicari.includes(g.di)) return tidak("Di sini sudah digali."); if (g.uang < SEWA_GALI) return tidak("Uang tidak cukup buat menyewa penggali.");
  g.uang -= SEWA_GALI; bukukan(g, "harta", -SEWA_GALI); tungguDiPelabuhan(g, HARI_GALI);
  if (RELIK[h.relik].di !== g.di) { h.dicari.push(g.di); return ya(`Tiga hari menggali di ${g.di}, tidak ada apa-apa. Baca lagi petunjuknya.`); }
  g.harta = null; if (h.palsu) return ya("Tempatnya cocok, tapi cuma ada batu bertulis: tertipu. Petanya palsu.");
  g.relik[h.relik] = { hari: g.dunia.hari, nasib: "simpan" }; cekTujuan(g); return ya(`Ketemu! ${RELIK[h.relik].nama}.`);
}
export function jualRelik(g: Permainan, i: IdRelik): Jawab {
  const x = g.relik[i]; if (g.laut || x?.nasib !== "simpan") return tidak("Tidak bisa dijual."); x.nasib = "jual"; g.uang += RELIK[i].harga; bukukan(g, "harta", RELIK[i].harga); cekTujuan(g); return ya(`${RELIK[i].nama} terjual ${rp(RELIK[i].harga)} perak.`);
}
/** Relik hanya bisa diserahkan ke penguasa tempat asalnya. */
export function serahRelik(g: Permainan, i: IdRelik): Jawab {
  const x = g.relik[i]; if (g.laut || x?.nasib !== "simpan" || RELIK[i].di !== g.di) return tidak("Serahkan di pelabuhan asalnya."); const p = pihakDi(g, g.di);
  x.nasib = "serah"; ubahSikap(g, p, "Mengembalikan pusaka", 3, 5); g.amanah = batas(g.amanah + 6, 0, 100); cekTujuan(g); return ya(`${PIHAK[p]} menerima ${RELIK[i].nama}. Amanah naik 6.`);
}
function rusak(g: Permainan, l: number, y: number) { g.lambung = batas(g.lambung - l, 8, 100); g.layar = batas(g.layar - y, 10, 100); }

/** Jawab kejadian biasa. Untuk "duel" dan "oto" pakai siapkanDuel lalu terapkanDuel. */
export function jawab(g: Permainan, id: string): Jawab {
  const s = g.soal, v = g.laut; if (!s || !v) return tidak("Tidak ada kejadian.");
  const r = acakDari(g), tab = tingkat(g, "tabib"), p = s.pilihan.find((x) => x.id === id); if (!p || p.mati) return tidak("Tidak bisa memilih itu.");
  let pesan = ""; g.soal = null;
  if (s.legenda) { pesan = jawabLegenda(g, v, s.legenda, id, r); cekTujuan(g); if (v.sisa <= 0 && v.tunda <= 0) tiba(g); return ya(pesan); }
  switch (`${s.jenis}:${id}`) {
    case "perompak:hindar": case "patroli:hindar": case "pungutan:hindar":
      if (r() < peluangHindar(g, s.musuh!)) { v.tunda++; pesan = "Lolos. Layar mereka hilang di belakang."; }
      else { g.soal = soalMusuh(g, s.jenis as "perompak", s.musuh!, true); pesan = "Mereka lebih cepat."; }
      break;
    case "perompak:bayar": case "pungutan:bayar": g.uang -= s.tebusan!; bukukan(g, "tebusan", -s.tebusan!); if (s.jenis === "pungutan") ubahSikap(g, "voc", "Membayar surat jalan", 1, 3); pesan = `Bayar ${rp(s.tebusan!)} perak, jalur terbuka.`; break;
    case "sarang:mundur": v.tunda++; pesan = "Kita mundur pelan-pelan. Mereka tidak mengejar."; break;
    case "cakrawala:lewat": case "barter:lewat": pesan = "Terus berlayar."; break;
    case "cakrawala:amati": if (r() < PERGI) pesan = "Kapalnya keburu hilang di balik cakrawala."; else { g.soal = soalCakrawala({ ...s.layar!, lihat: s.layar!.lihat + 1 }); pesan = "Kelihatan satu ciri lagi."; } break;
    case "cakrawala:dekati": pesan = dekati(g, v, s.layar!, r); break;
    case "barter:beli": { const b = s.barter!; g.uang -= b.harga; tambah(g.palka, b.barang, b.ton, b.harga); pesan = `${fmtTon(b.ton)} ${b.barang} masuk palka.`; break; }
    case "patroli:serah": { for (const b of BARANG) { const t = g.gelap[b]?.ton ?? 0; if (t) buang(g, b, t); } g.gelap = {}; ubahSikap(g, "voc", "Tertangkap menyelundup", -1, 3); pesan = "Pala dan fuli disita."; break; }
    case "badai:tunggu": case "tenang:tunggu": v.tunda += 2; pesan = "Menunggu dua hari."; break;
    case "badai:terjang": { const l = (4 + r() * 22) * SULIT.badai, y = (5 + r() * 28) * SULIT.badai; rusak(g, l, y); pesan = `Tembus badai. Lambung turun ${l.toFixed(0)}, layar turun ${y.toFixed(0)}.`; break; }
    case "karang:pintas": if (r() < 0.35 - 0.08 * tingkat(g, "mudi")) { const l = 10 + r() * 18; rusak(g, l, 0); v.tunda++; pesan = `Kandas! Lambung turun ${l.toFixed(0)}, sehari terbuang.`; } else { v.sisa -= 140; pesan = "Mulus, hemat sehari."; } break;
    case "karang:putar": case "papasan:lewat": break;
    case "karam:tolong": { v.tunda++; g.amanah = batas(g.amanah + 4, 0, 100); const n = Math.min(1 + Math.floor(r() * 3), KAPAL_DAGANG[g.kapal].kru - Math.floor(g.kru)); if (n > 0) { g.kru += n; pesan = `Mereka selamat, ${n} orang ikut jadi kru.`; } else { g.uang += 12; bukukan(g, "lain", 12); pesan = "Mereka selamat dan memberi 12 perak."; } break; }
    case "karam:lewat": g.semangat = batas(g.semangat - 10, 0, 100); pesan = "Kru diam sepanjang malam."; break;
    case "papasan:tukar": { const q = pilihDari(r, PELABUHAN.filter((x) => x !== v.dari)); const harga = {} as Record<Barang, number>, h = g.dunia.hari - 2 - Math.floor(r() * 4); if ((g.catatan[q]?.hari ?? 0) < h) { for (const b of BARANG) harga[b] = E.harga(g.dunia, q, b) * (0.95 + r() * 0.1); g.catatan[q] = { hari: h, harga }; } pesan = `Dapat harga terbaru dari ${q}.`; break; }
    case "tenang:dayung": g.semangat = batas(g.semangat - (g.kapal === "lancaran" || g.kapal === "ghurab" ? 4 : 12), 0, 100); pesan = "Pelan tapi maju."; break;
    case "sakit:rawat": if (!tab) v.tunda++; pesan = tab ? "Semua pulih." : "Semua pulih setelah sehari."; break;
    case "sakit:paksa": { const n = tab ? 0 : Math.min(Math.floor(g.kru) - 2, Math.ceil(g.kru * 0.12 * r())); g.kru -= Math.max(0, n); g.semangat = batas(g.semangat - 6, 0, 100); pesan = n > 0 ? `${n} orang meninggal.` : "Untung tidak ada korban."; break; }
    case "ikan:tangkap": g.bekal += Math.min(Math.ceil(g.kru * 2), Math.max(0, Math.floor(ruang(g) / BERAT_BEKAL))); g.semangat = batas(g.semangat + 6, 0, 100); pesan = "Jala penuh. Kru makan besar."; break;
    case "berontak:bayar": g.uang -= g.kru * 1.5; bukukan(g, "kru", -g.kru * 1.5); g.semangat = 45; pesan = "Kru kembali bekerja."; break;
    case "berontak:janji": if (r() * 100 < batas(g.amanah, 10, 90)) { g.semangat = 38; pesan = "Mereka percaya. Kali ini."; } else { for (const b of BARANG) buang(g, b, (g.palka[b]?.ton ?? 0) * 0.3); g.semangat = 40; pesan = "Mereka tidak percaya dan menjarah sepertiga muatan."; } break;
    default: g.soal = s; return tidak("Pilihan tidak dikenal.");
  }
  if (!g.soal && v.sisa <= 0 && v.tunda <= 0) tiba(g);
  return ya(pesan);
}

/* ---------- perang ---------- */
export interface SiapDuel { benih: number; kita: IdTempur; musuh: IdTempur; muatan: number; bekas: Bekas }
export const bekasDuel = (g: Permainan): Bekas => ({ meriam: g.meriam, kru: g.kru, lambung: g.lambung, layar: g.layar, mahir: 0.9 + 0.1 * tingkat(g, "meriam") + (g.semangat - 60) / 400 });
export function siapkanDuel(g: Permainan): SiapDuel {
  const k = g.kapal, r = acakDari(g);
  return { benih: Math.floor(r() * 1e9), kita: k, musuh: g.soal!.musuh!, muatan: batas(beban(g) / KAPAL_DAGANG[k].muatan, 0, 1), bekas: bekasDuel(g) };
}
export interface HasilDuel { hasil: "menang" | "kalah" | "lolos" | "seri"; cara: string; lambung: number; layar: number; kru: number; buang: boolean }
export function bacaHasil(l: Laga, muatanAwal: number): HasilDuel {
  const a = l.kapal[0], e = l.akhir!;
  return { hasil: e.pemenang === 0 ? "menang" : e.pemenang === 1 ? "kalah" : e.cara === "lolos" && e.pelari === 0 ? "lolos" : "seri", cara: e.cara, lambung: (a.lambung / tipe(a).lambung) * 100, layar: a.layar, kru: a.kru, buang: a.muatan === 0 && muatanAwal > 0 };
}
export function adu(s: SiapDuel, taktik: Taktik, benih = s.benih): Laga {
  const l = buatLaga(benih, s.kita, s.musuh, s.muatan, undefined, s.bekas);
  while (!l.akhir) langkah(l, [nakhoda(l, 0, taktik), nakhoda(l, 1, taktikVOC(l, 1))], 0.1);
  return l;
}
/** Coba beberapa duel di belakang layar untuk memberi tahu pemain peluangnya. */
export function taksir(s: SiapDuel, n = 10): { taktik: Taktik; menang: number; lolos: number; buang: number }[] {
  return (s.bekas.meriam ? (["meriam", "serbu", "lari"] as Taktik[]) : (["serbu", "lari"] as Taktik[])).map((taktik) => {
    let m = 0, o = 0, u = 0;
    for (let i = 0; i < n; i++) { const h = bacaHasil(adu(s, taktik, s.benih + 7919 * (i + 1)), s.muatan); if (h.hasil === "menang") m++; else if (h.hasil !== "kalah") o++; if (h.buang) u++; }
    return { taktik, menang: m / n, lolos: o / n, buang: u / n };
  }).sort((a, b) => b.menang + b.lolos * 0.85 - (a.menang + a.lolos * 0.85));
}
export const RAMPASAN: Partial<Record<IdTempur, number>> = { perompak: 260, jacht: 1400, fluyt: 1900, retour: 6000 };
export function terapkanDuel(g: Permainan, h: HasilDuel): Jawab {
  const s = g.soal!, v = g.laut!, r = acakDari(g), tab = tingkat(g, "tabib");
  g.lambung = batas(h.lambung, 12, 100); g.layar = batas(h.layar, 10, 100); g.kru = Math.max(2, Math.min(g.kru, Math.round(h.kru + (g.kru - h.kru) * 0.15 * tab)));
  g.soal = null; const pesan: string[] = [];
  if (h.buang) { let t = 0; for (const b of BARANG) { const x = (g.palka[b]?.ton ?? 0) * 0.6; t += x; buang(g, b, x); ambil(g.gelap, b, x); } if (t > 0.1) pesan.push(`${fmtTon(t)} muatan terbuang.`); }
  if (h.hasil === "menang") {
    if (s.musuh !== "perompak") { ubahSikap(g, "voc", "Menyerang kapal kami", -2.5, 6); ubahSikap(g, "gowa", "Melawan VOC", 1, 3); }
    g.hitung.menang++; g.semangat = batas(g.semangat + 15, 0, 100);
    const u = Math.round((RAMPASAN[s.musuh!] ?? 200) * (h.cara === "tenggelam" ? 0.15 : 0.75 + r() * 0.5)); g.uang += u; g.hitung.laba += u; bukukan(g, "rampasan", u);
    if (s.jenis === "sarang") { if (s.sisa! > 1) g.soal = soalSarang(g, s.sisa! - 1); else tumpas(g); }
    pesan.unshift(h.cara === "tenggelam" ? `Musuh karam. Sempat mengangkat barang senilai ${rp(u)} perak.` : `Kapal musuh jadi rampasan, dijual ${rp(u)} perak.`);
  } else if (h.hasil === "kalah") {
    let t = 0; for (const b of BARANG) { const x = (g.palka[b]?.ton ?? 0) * 0.5; t += x; buang(g, b, x); ambil(g.gelap, b, x); }
    if (s.jenis === "patroli") { for (const b of BARANG) { const x = g.gelap[b]?.ton ?? 0; if (x) buang(g, b, x); } g.gelap = {}; }
    const c = Math.max(0, Math.round(g.uang * 0.15)); g.uang -= c; bukukan(g, "hilang", -c); g.semangat = batas(g.semangat - 20, 0, 100); v.tunda++;
    pesan.unshift(`Kalah. ${t > 0.1 ? `Separuh muatan (${fmtTon(t)})` : "Tidak ada muatan, tapi"}${t > 0.1 && c ? " dan" : ""}${c ? ` ${rp(c)} perak` : ""} dirampas. Kapal masih bisa berlayar.`);
  } else pesan.unshift(h.hasil === "lolos" ? "Lolos dari kejaran." : "Kedua kapal berpisah.");
  if (!g.soal && v.sisa <= 0 && v.tunda <= 0) tiba(g);
  cekTujuan(g);
  return ya(pesan.join(" "));
}
