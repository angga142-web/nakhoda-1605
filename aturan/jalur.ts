// Jalur laut antarpelabuhan dan daerah rawan perompak. Dipakai aturan dan peta, jadi yang digambar sama dengan yang dihitung.
import { LETAK, type Pelabuhan } from "./data.js";

type Titik = [number, number];
const JALUR: Record<string, Titik[]> = {
  "Banten|Gresik": [[106.2, -5.75], [108.6, -6.0], [111, -6.1], [112.75, -6.6]],
  "Banten|Banjarmasin": [[106.2, -5.75], [110, -5], [114.4, -4.25]],
  "Banten|Makassar": [[106.2, -5.75], [112, -5.75], [118.9, -5.45]],
  "Banten|Banda": [[106.2, -5.75], [112, -5.9], [118.5, -6.2], [120.6, -6.7], [123.2, -6.3]],
  "Gresik|Banjarmasin": [[112.78, -6.6], [114.4, -4.3]],
  "Gresik|Makassar": [[112.78, -6.6], [115, -6.2], [118.9, -5.5]],
  "Gresik|Banda": [[112.78, -6.6], [118.5, -6.4], [120.6, -6.7], [123.2, -6.3]],
  "Banjarmasin|Makassar": [[114.45, -4.25], [116.6, -4.7], [118.9, -5.2]],
  "Banjarmasin|Banda": [[114.45, -4.25], [118.7, -5.9], [120.6, -6.7], [123.2, -6.3]],
  "Banten|Palembang": [[106.2, -5.75], [106.6, -4.5], [107.1, -2.4], [105.8, -1.2], [105, -1.8], [105, -2.3]],
  "Gresik|Palembang": [[112.78, -6.6], [107.8, -2.2], [105.7, -1.2], [105, -1.8], [105, -2.3]],
  "Banjarmasin|Palembang": [[114.45, -4.25], [109.5, -3.7], [107.8, -2.2], [105.7, -1.2], [105, -1.8], [105, -2.3]],
  "Makassar|Palembang": [[118.9, -5.2], [110.4, -3.5], [105.7, -1.2], [105, -1.8], [105, -2.3]],
  "Banda|Palembang": [[123.2, -6.3], [120.6, -6.7], [118.5, -6.2], [107.1, -2.2], [105.8, -1.2], [105, -1.8], [105, -2.3]],
  "Banten|Aceh": [[105.9, -5.8], [105.5, -6.1], [104.1, -6.1], [100.5, -2.2], [97.3, 2.6], [94.9, 5.2], [95.1, 5.7]],
  "Gresik|Aceh": [[112.78, -6.6], [105.8, -0.3], [99.1, 4], [97.3, 5.6], [95.3, 5.8]],
  "Banjarmasin|Aceh": [[114.45, -4.25], [109.5, -3.7], [107.8, -2.2], [97.3, 5.6], [95.3, 5.8]],
  "Makassar|Aceh": [[118.9, -5.2], [110.4, -3.5], [98.8, 4.3], [97.3, 5.6], [95.3, 5.8]],
  "Banda|Aceh": [[123.2, -6.3], [120.6, -6.7], [118.5, -6.2], [108.4, -2.6], [97.3, 5.6], [95.3, 5.8]],
  "Palembang|Aceh": [[105, -2.3], [104.6, -1], [104.1, -0.5], [103.6, 1], [99.7, 3.8], [97, 5.8], [95.3, 5.8]],
  "Makassar|Banda": [[119.15, -5.75], [120.6, -6.7], [123.2, -6.3]],
};
const ttk = (p: Pelabuhan): Titik => [LETAK[p].bujur, LETAK[p].lintang];
export function jalur(a: Pelabuhan, b: Pelabuhan): Titik[] { const x = JALUR[`${a}|${b}`]; return x ? [ttk(a), ...x, ttk(b)] : [ttk(a), ...[...(JALUR[`${b}|${a}`] ?? [])].reverse(), ttk(b)]; }
/** Letak di jalur pada bagian f (0 sampai 1), dan arah bujurnya. */
export function titik(j: Titik[], f: number): [number, number, number] {
  const p: number[] = []; let t = 0; for (let i = 1; i < j.length; i++) { const l = Math.hypot(j[i][0] - j[i - 1][0], j[i][1] - j[i - 1][1]); p.push(l); t += l; }
  let s = Math.min(1, Math.max(0, f)) * t;
  for (let i = 0; i < p.length - 1; i++) { if (s <= p[i]) return potong(j, i, p[i] ? s / p[i] : 0); s -= p[i]; }
  return potong(j, p.length - 1, p[p.length - 1] ? Math.min(1, s / p[p.length - 1]) : 0);
}
const potong = (j: Titik[], i: number, k: number): [number, number, number] => { const a = j[i], b = j[i + 1]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, b[0] - a[0]]; };

/** Tempat perompak bisa berkumpul, jari-jari dalam derajat. Letaknya pilihan permainan, bukan catatan sejarah. */
export type IdRawan = "malaka" | "bangka" | "jawa" | "makassar" | "flores";
export const RAWAN: Record<IdRawan, { nama: string; bujur: number; lintang: number; jari: number }> = {
  malaka:   { nama: "Selat Malaka", bujur: 99.6, lintang: 3.7, jari: 1.5 },
  bangka:   { nama: "perairan Bangka", bujur: 106.6, lintang: -1.9, jari: 1.3 },
  jawa:     { nama: "Laut Jawa", bujur: 110.6, lintang: -5.5, jari: 1.3 },
  makassar: { nama: "selatan Selat Makassar", bujur: 116.6, lintang: -5.1, jari: 1.3 },
  flores:   { nama: "Laut Flores", bujur: 122.2, lintang: -6.5, jari: 1.3 },
};
export const DAFTAR_RAWAN = Object.keys(RAWAN) as IdRawan[];
/** Bagian tengah jalur yang melewati daerah itu (0 sampai 1), atau null kalau tidak lewat. */
export function lewatRawan(a: Pelabuhan, b: Pelabuhan, id: IdRawan): number | null {
  const z = RAWAN[id], j = jalur(a, b), kena: number[] = [];
  for (let i = 0; i <= 100; i++) { const [x, y] = titik(j, i / 100); if (Math.hypot(x - z.bujur, y - z.lintang) <= z.jari) kena.push(i / 100); }
  return kena.length ? (kena[0] + kena[kena.length - 1]) / 2 : null;
}

/* ---------- memutar ---------- */
/** Titik laut untuk mengitari tiap sarang. Selat Malaka tidak punya celah, jadi memutarnya lewat Banten dan pantai barat Sumatra. */
const KITAR: Record<Exclude<IdRawan, "malaka">, Titik[][]> = {
  bangka:   [[[106.7, -3.7], [106, -3.25], [105.2, -2.5]], [[108.3, -1.7], [107.3, -0.3], [105.9, -0.2]]],
  jawa:     [[[109, -4.2], [110.6, -3.9], [112.2, -4.2]]],
  makassar: [[[115, -6.3], [116.6, -6.7], [118.2, -6.3]]],
  flores:   [[[121, -7.8], [123.3, -7.8], [124.6, -6.2]]],
};
const KM = 111.2, MIN_KITAR = 220;
const panjang = (j: Titik[]) => { let t = 0; for (let i = 1; i < j.length; i++) t += Math.hypot(j[i][0] - j[i - 1][0], j[i][1] - j[i - 1][1]); return t; };
const jauhDari = (j: Titik[], z: { bujur: number; lintang: number }) => { let d = Infinity; for (let i = 0; i <= 200; i++) { const [x, y] = titik(j, i / 200); d = Math.min(d, Math.hypot(x - z.bujur, y - z.lintang)); } return d; };
const ingat = new Map<string, Titik[]>();
/** Jalur yang mengitari sarang. Sama dengan jalur biasa kalau memang tidak lewat. */
export function jalurPutar(a: Pelabuhan, b: Pelabuhan, id: IdRawan): Titik[] {
  const kunci = `${a}|${b}|${id}`, ada = ingat.get(kunci); if (ada) return ada;
  const j = jalur(a, b), z = RAWAN[id]; let o = j;
  if (lewatRawan(a, b, id) !== null) {
    const calon: Titik[][] = [];
    if (id === "malaka") calon.push([...jalur(a, "Banten").slice(0, -1), ...jalur("Banten", b).slice(1)]);
    else for (const k of KITAR[id]) for (const t of [k, [...k].reverse()]) for (let m = 1; m < j.length; m++) for (let n = m; n < j.length; n++) calon.push([...j.slice(0, m), ...t, ...j.slice(n)]);
    o = calon.filter((c) => jauhDari(c, z) > z.jari).sort((x, y) => panjang(x) - panjang(y))[0] ?? j;
  }
  ingat.set(kunci, o); return o;
}
/** Tambahan jarak dalam km kalau memutar. Paling sedikit MIN_KITAR, karena menghindar juga berarti berlayar lebih hati-hati. */
export const jarakKitar = (a: Pelabuhan, b: Pelabuhan, id: IdRawan) => Math.max(MIN_KITAR, (panjang(jalurPutar(a, b, id)) - panjang(jalur(a, b))) * KM);
