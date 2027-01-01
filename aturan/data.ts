/** Semua angka di file ini adalah angka keseimbangan game, bukan data sejarah. */
export const BARANG = ["beras", "garam", "lada", "pala", "fuli", "cengkih", "kain", "cendana"] as const;
export type Barang = (typeof BARANG)[number];
export const PELABUHAN = ["Banten", "Gresik", "Banjarmasin", "Makassar", "Banda", "Palembang", "Aceh"] as const;
export type Pelabuhan = (typeof PELABUHAN)[number];

/** dasar = perak per ton, target = stok wajar per pelabuhan (ton), panen = hari puncak panen, untuk kain saat kapal dari India ramai datang. Sumber bulannya di RENCANA.md. */
export const INFO_BARANG: Record<Barang, { dasar: number; target: number; panen: number; ayun: number }> = {
  beras:   { dasar: 22,  target: 2600, panen: 110, ayun: 0.22 },
  garam:   { dasar: 18,  target: 1700, panen: 270, ayun: 0.22 },
  lada:    { dasar: 52,  target: 1100, panen: 230, ayun: 0.15 },
  pala:    { dasar: 130, target: 800,  panen: 105, ayun: 0.15 },
  fuli:    { dasar: 260, target: 320,  panen: 105, ayun: 0.15 },
  cengkih: { dasar: 135, target: 600,  panen: 250, ayun: 0.18 },
  kain:    { dasar: 110, target: 420,  panen: 200, ayun: 0.12 },
  cendana: { dasar: 110, target: 500,  panen: 150, ayun: 0.10 },
};

export const LETAK: Record<Pelabuhan, { bujur: number; lintang: number }> = {
  Banten:      { bujur: 106.15, lintang: -6.03 },
  Gresik:      { bujur: 112.65, lintang: -7.16 },
  Banjarmasin: { bujur: 114.6,  lintang: -3.3 },
  Makassar:    { bujur: 119.4,  lintang: -5.13 },
  Banda:       { bujur: 129.9,  lintang: -4.5 },
  Palembang:   { bujur: 104.76, lintang: -2.99 },
  Aceh:        { bujur: 95.32,  lintang: 5.57 },
};

/** Stok alami dibagi stok target. Di atas 1 = penghasil (murah), di bawah 1 = butuh (mahal). */
export const ALAMI: Record<Pelabuhan, Record<Barang, number>> = {
  Banten:      { beras: 0.45, garam: 0.6,  lada: 2.2, pala: 0.28, fuli: 0.28, cengkih: 0.4,  kain: 2.1,  cendana: 0.45 },
  Gresik:      { beras: 2.4,  garam: 2.6,  lada: 0.6, pala: 0.36, fuli: 0.36, cengkih: 0.45, kain: 0.6,  cendana: 0.65 },
  Banjarmasin: { beras: 0.45, garam: 0.4,  lada: 2.4, pala: 0.9,  fuli: 0.9,  cengkih: 0.8,  kain: 0.45, cendana: 0.8 },
  Makassar:    { beras: 1.6,  garam: 0.7,  lada: 0.5, pala: 0.5,  fuli: 0.5,  cengkih: 1.9,  kain: 1.1,  cendana: 2.1 },
  Banda:       { beras: 0.28, garam: 0.35, lada: 0.8, pala: 3.2,  fuli: 3.2,  cengkih: 1.4,  kain: 0.32,  cendana: 0.9 },
  Palembang:   { beras: 0.7,  garam: 0.35, lada: 2.1, pala: 0.4,  fuli: 0.4,  cengkih: 0.5,  kain: 0.5,  cendana: 0.55 },
  Aceh:        { beras: 0.4,  garam: 0.8,  lada: 1.9, pala: 0.25, fuli: 0.25, cengkih: 0.3,  kain: 2.3,  cendana: 0.3 },
};

export type IdKapal = "mayang" | "padewakang" | "lancaran" | "pencalang" | "ghurab" | "jong";
export const KAPAL_DAGANG: Record<IdKapal, { muatan: number; kru: number; meriam: number; harga: number; laju: number }> = {
  mayang:     { muatan: 10,  kru: 6,   meriam: 0,  harga: 400,   laju: 1.0 },
  padewakang: { muatan: 30,  kru: 15,  meriam: 2,  harga: 1500,  laju: 1.0 },
  lancaran:   { muatan: 25,  kru: 60,  meriam: 6,  harga: 3000,  laju: 1.35 },
  pencalang:  { muatan: 60,  kru: 25,  meriam: 4,  harga: 4500,  laju: 0.95 },
  ghurab:     { muatan: 120, kru: 90,  meriam: 16, harga: 12000, laju: 1.0 },
  jong:       { muatan: 200, kru: 150, meriam: 14, harga: 30000, laju: 0.75 },
};

/** Hewan laut yang bisa ditangkap dari kapal. Sumber sebarannya ada di RENCANA.md. Bentuk dipakai tampilan untuk memilih model. */
export const BIOTA = {
  teri: { nama: "Teri", bentuk: "teri" }, cumi: { nama: "Cumi-cumi", bentuk: "cumi" }, rajungan: { nama: "Rajungan", bentuk: "kepiting" }, bakau: { nama: "Kepiting bakau", bentuk: "kepiting" },
  bandeng: { nama: "Bandeng", bentuk: "ikan" }, belanak: { nama: "Belanak", bentuk: "ikan" }, layang: { nama: "Layang", bentuk: "ikan" }, tongkol: { nama: "Tongkol", bentuk: "tuna" }, cakalang: { nama: "Cakalang", bentuk: "tuna" }, madidihang: { nama: "Madidihang", bentuk: "tuna" },
  torani: { nama: "Ikan terbang", bentuk: "terbang" }, udang: { nama: "Udang", bentuk: "udang" }, galah: { nama: "Udang galah", bentuk: "udang" }, patin: { nama: "Patin", bentuk: "ikan" },
} as const;
export type IdBiota = keyof typeof BIOTA;
/** Tiga rombongan di tiap pelabuhan. Palembang dan Banjarmasin pelabuhan sungai, jadi laut lepasnya punya daftar sendiri. */
export const BIOTA_KOTA: Record<Pelabuhan, IdBiota[]> = {
  Banten: ["rajungan", "teri", "cumi"], Gresik: ["bandeng", "rajungan", "belanak"], Banjarmasin: ["galah", "bakau", "galah"], Makassar: ["torani", "layang", "cakalang"],
  Banda: ["cakalang", "layang", "madidihang"], Palembang: ["patin", "galah", "patin"], Aceh: ["tongkol", "layang", "cakalang"],
};
export const BIOTA_LAUT: Partial<Record<Pelabuhan, IdBiota[]>> = { Palembang: ["udang", "rajungan", "udang"], Banjarmasin: ["udang", "rajungan", "udang"] };
