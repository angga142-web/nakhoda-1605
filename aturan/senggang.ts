/** Hiburan selama berlayar: mancing, rasi bintang, dan Onet. Hadiahnya kecil dan dibatasi per pelayaran, supaya dagang tetap yang utama. */
import { acakDari, buatAcak, type Acak } from "./acak.js";
import { DAFTAR_IKAN, DAFTAR_RASI, IKAN, IKAN_LAUT, RASI, type IdIkan, type IdRasi } from "./data.js";
import { bulanKe, simpanIkan, type Jawab, type Permainan } from "./permainan.js";
export { DAFTAR_IKAN, DAFTAR_RASI, IKAN, RASI };

export const JATAH_KAIL = 3, SEMANGAT_ONET = 4, BONUS_RASI = 0.5;
const bolehMain = (g: Permainan) => !!g.laut && !g.soal && !g.laut.lewat;
export const sisaKail = (g: Permainan) => (bolehMain(g) ? JATAH_KAIL - g.senggang.kail : 0);
export const adaBintang = (g: Permainan) => bolehMain(g) && !g.senggang.bintang;
export const adaOnet = (g: Permainan) => bolehMain(g) && !g.senggang.onet;

/* ---------- mancing ---------- */
export interface Tangkapan { id: IdIkan; kg: number; benih: number }
/** Ikan yang menyambar. Yang langka sekitar satu dari lima, dan di laut dalam lebih berat. */
export function sambaran(g: Permainan): Tangkapan {
  const r = acakDari(g), v = g.laut!, isi = IKAN_LAUT[v.sisa > v.total / 2 ? v.dari : v.ke], biasa = isi.length - 2, id = r() < 0.2 ? isi[biasa + Math.floor(r() * 2)] : isi[Math.floor(r() * biasa)], [a, b] = IKAN[id].kg;
  return { id, kg: Math.round((a + (b - a) * r() ** 2) * 10) / 10, benih: Math.floor(r() * 2 ** 32) };
}
/** jarak 1 berarti di ujung tali, 0 sudah di kapal. Tegang 1 berarti tali putus. */
export interface Tarikan { kuat: number; jarak: number; tegang: number; melawan: boolean; ganti: number; r: Acak; akhir: "" | "dapat" | "putus" | "lepas" }
export const mulaiTarik = (t: Tangkapan): Tarikan => ({ kuat: IKAN[t.id].kuat, jarak: 0.85, tegang: 0.3, melawan: false, ganti: 1.6, r: buatAcak(t.benih), akhir: "" });
/** Tahan untuk menggulung tali. Waktu ikannya melawan, talinya harus dilonggarkan. */
export function langkahTarik(t: Tarikan, tahan: boolean, dt: number) {
  if (t.akhir) return; t.ganti -= dt; if (t.ganti <= 0) { t.melawan = !t.melawan; t.ganti = t.melawan ? 0.9 + t.r() * 0.5 * t.kuat : 1.6 + t.r() * 1.5; }
  if (tahan) { t.jarak -= dt * (t.melawan ? 0.03 : 0.15); t.tegang += dt * (t.melawan ? 0.62 * t.kuat : 0.14 * t.kuat); }
  else { t.jarak += dt * (t.melawan ? 0.05 * t.kuat : 0.02); t.tegang -= dt * 0.55; }
  t.tegang = Math.max(0, t.tegang); t.akhir = t.tegang >= 1 ? "putus" : t.jarak <= 0 ? "dapat" : t.jarak >= 1.2 ? "lepas" : "";
}
/** Mencatat hasil satu kail. Ikan yang lepas tetap memakan jatah. */
export function angkatKail(g: Permainan, t: Tangkapan, dapat: boolean): Jawab & { baru?: boolean; rekor?: boolean; bekal?: number } {
  if (sisaKail(g) < 1) return { ok: false, pesan: "Umpannya sudah habis." }; g.senggang.kail++; if (!dapat) return { ok: false, pesan: "Ikannya lepas." };
  const x = g.ikan[t.id], baru = !x, rekor = !!x && t.kg > x.kg; g.ikan[t.id] = { n: (x?.n ?? 0) + 1, kg: Math.max(x?.kg ?? 0, t.kg) };
  const bekal = simpanIkan(g, Math.ceil(g.kru * IKAN[t.id].isi)); return { ok: true, pesan: bekal ? `${bekal} bekal` : "Palka penuh, jadi dimakan kru", baru, rekor, bekal };
}

/* ---------- rasi bintang ---------- */
/** Rasi malam ini: yang sedang terlihat bulan ini, yang belum pernah dicatat didahulukan. */
export function rasiMalam(g: Permainan): IdRasi {
  const b = ((bulanKe(g.dunia.hari) % 12) + 12) % 12, ada = DAFTAR_RASI.filter((i) => (RASI[i].bulan as readonly number[]).includes(b)), baru = ada.filter((i) => !(i in g.rasi)), d = baru.length ? baru : ada; return d[g.hitung.pelayaran % d.length];
}
/** Haluan yang dibaca dari bintang memotong jarak setara setengah hari, separuhnya kalau salah lebih dari sekali. */
export function catatRasi(g: Permainan, id: IdRasi, salah: number): Jawab & { baru?: boolean } {
  if (!adaBintang(g)) return { ok: false, pesan: "Langitnya sudah tertutup awan." }; const v = g.laut!, baru = !(id in g.rasi), bagian = salah > 1 ? BONUS_RASI / 2 : BONUS_RASI;
  g.senggang.bintang = true; if (baru) g.rasi[id] = g.dunia.hari; v.sisa = Math.max(1, v.sisa - 147 * bagian); return { ok: true, baru, pesan: salah > 1 ? "Haluan agak tepat, kapal maju seperempat hari" : "Haluan tepat, kapal maju setengah hari" };
}

/* ---------- Onet ---------- */
export const HEWAN_ONET = ["udang", "kepiting", "cumi", "kakap", "layaran", "pari", "penyu", "gurita", "kudalaut", "bintanglaut", "uburubur", "hiu"] as const;
export type IdHewan = (typeof HEWAN_ONET)[number];
/** Papan LEBAR kali TINGGI, dibaca per baris. null berarti sudah dipasangkan. */
export const LEBAR_ONET = 5, TINGGI_ONET = 8;
export type PapanOnet = (IdHewan | null)[];
function kocok<T>(a: T[], r: Acak) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/** Delapan jenis muncul empat kali dan empat jenis dua kali, dan selalu ada pasangan yang bisa diambil. */
export function papanOnet(benih: number): PapanOnet { const r = buatAcak(benih), p: PapanOnet = kocok([...HEWAN_ONET], r).flatMap((h, i) => Array<IdHewan>(i < 8 ? 4 : 2).fill(h)); kocok(p, r); return acakUlang(p, benih + 1, false); }
/** Jalan dari a ke b lewat kotak kosong atau pinggir papan, paling banyak dua belokan. Isinya titik [x, y] di tiap ujung dan belokan. */
export function jalurOnet(p: PapanOnet, a: number, b: number): [number, number][] | null {
  if (a === b || !p[a] || p[a] !== p[b]) return null; const W = LEBAR_ONET, H = TINGGI_ONET, titik = (i: number): [number, number] => [i % W, Math.floor(i / W)], A = titik(a), B = titik(b);
  const kosong = (x: number, y: number) => x < 0 || y < 0 || x >= W || y >= H || !p[y * W + x] || (x === A[0] && y === A[1]) || (x === B[0] && y === B[1]);
  const lurus = (m: number[], n: number[]) => { const dx = Math.sign(n[0] - m[0]), dy = Math.sign(n[1] - m[1]); if (dx && dy) return false; for (let x = m[0], y = m[1]; ; x += dx, y += dy) { if (!kosong(x, y)) return false; if (x === n[0] && y === n[1]) return true; } };
  let baik: [number, number][] | null = null, pendek = 1e9; const coba = (c: [number, number], d: [number, number]) => { const n = Math.abs(A[0] - c[0]) + Math.abs(A[1] - c[1]) + Math.abs(c[0] - d[0]) + Math.abs(c[1] - d[1]) + Math.abs(d[0] - B[0]) + Math.abs(d[1] - B[1]); if (n < pendek && lurus(A, c) && lurus(c, d) && lurus(d, B)) { pendek = n; baik = [A, c, d, B]; } };
  for (let x = -1; x <= W; x++) coba([x, A[1]], [x, B[1]]); for (let y = -1; y <= H; y++) coba([A[0], y], [B[0], y]); return baik;
}
/** Satu pasangan yang masih bisa diambil, juga dipakai sebagai petunjuk. */
export function pasanganOnet(p: PapanOnet): [number, number] | null { for (let a = 0; a < p.length; a++) if (p[a]) for (let b = a + 1; b < p.length; b++) if (p[a] === p[b] && jalurOnet(p, a, b)) return [a, b]; return null; }
/** Mengacak kartu yang tersisa di tempatnya sampai ada pasangan yang bisa diambil. */
export function acakUlang(p: PapanOnet, benih: number, paksa = true): PapanOnet {
  const r = buatAcak(benih); let q = [...p]; if (q.every((x) => !x)) return q;
  while (paksa || !pasanganOnet(q)) { const isi = kocok(q.filter((x) => x), r); let i = 0; q = q.map((x) => (x ? isi[i++] : null)); paksa = false; } return q;
}
/** Papan habis: kru terhibur. Waktu tercepat (detik) dicatat. */
export function tamatOnet(g: Permainan, detik: number): Jawab & { rekor?: boolean } {
  if (!adaOnet(g)) return { ok: false, pesan: "Kru sudah kembali bekerja." }; g.senggang.onet = true; const o = g.onet, n = Math.max(1, Math.round(detik)), rekor = !o.cepat || n < o.cepat; o.menang++; if (rekor) o.cepat = n;
  g.semangat = Math.min(100, g.semangat + SEMANGAT_ONET); return { ok: true, pesan: `Kru terhibur, semangat +${SEMANGAT_ONET}`, rekor };
}
