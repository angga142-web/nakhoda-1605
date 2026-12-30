/** Fase 0: 100 bot pedagang, 5 pelabuhan, 8 barang, 1605 sampai 1669. */
import { writeFileSync, mkdirSync } from "node:fs";
import { buatAcak } from "../aturan/acak.js";
import { BARANG, PELABUHAN } from "../aturan/data.js";
import { buatPapan, giliran, kekayaan, pedagangBaru, type Pedagang } from "../aturan/pedagang.js";
import * as E from "../aturan/ekonomi.js";

export interface Hasil { seed: number; juara: Map<string, number>; juaraMusim: Map<string, number>; untung: Map<string, { u: number; n: number; ton: number }>; kaya: { tahun: number; median: number; p10: number; p90: number; total: number }[]; baru: { tahun: number; lipat: number; bangkrut: number }[]; harga: Record<string, number>; bangkrut: number }

export function jalan(seed: number, jumlah = 100, tahunMain = 64): Hasil {
  const r = buatAcak(seed), d = E.buatDunia(jumlah / 100);
  const bots = Array.from({ length: jumlah }, () => pedagangBaru(r, 0));
  const papan = buatPapan(d);            // kabar harga lama yang dibawa kapal
  const juara = new Map<string, number>(), juaraMusim = new Map<string, number>(), untung = new Map<string, { u: number; n: number; ton: number }>();
  let tahunan = new Map<string, { u: number; n: number }>(), semusim = new Map<string, { u: number; n: number }>();
  const kaya: Hasil["kaya"] = [], baru: Hasil["baru"] = [], pendatang: { bot: Pedagang; mulai: number }[] = [];
  const hargaRata: Record<string, number> = {};
  const menang = (peta: Map<string, { u: number; n: number }>, min: number, ke: Map<string, number>) => {
    let top = "", v = -Infinity;
    for (const [k, x] of peta) if (x.n >= min && x.u / x.n > v) { v = x.u / x.n; top = k; }
    if (top) ke.set(top, (ke.get(top) ?? 0) + 1);
  };

  for (let h = 0; h < tahunMain * E.HARI_SETAHUN; h++) {
    E.satuHari(d, r);
    for (const t of [0, 21, 42]) if (h === t * 365) for (let i = 0; i < 10; i++) { const b = pedagangBaru(r, h); bots.push(b); pendatang.push({ bot: b, mulai: t }); }
    for (const b of bots) giliran(d, b, papan, r, (m, di, u) => {
      const kunci = `${m.dari} ke ${di}: ${m.barang}`;
      for (const peta of [tahunan, semusim]) { const x = peta.get(kunci) ?? { u: 0, n: 0 }; x.u += u; x.n++; peta.set(kunci, x); }
      const x = untung.get(kunci) ?? { u: 0, n: 0, ton: 0 }; x.u += u; x.n++; x.ton += m.ton; untung.set(kunci, x);
    });
    if (h % 91 === 90) { menang(semusim, 8, juaraMusim); semusim = new Map(); }
    if (h % 365 === 364) {
      menang(tahunan, 15, juara); tahunan = new Map();
      const w = bots.map(kekayaan).sort((a, b) => a - b), q = (f: number) => w[Math.floor(f * (w.length - 1))];
      kaya.push({ tahun: E.tahun(d) - 1, median: q(0.5), p10: q(0.1), p90: q(0.9), total: w.reduce((a, b) => a + b, 0) });
      for (const t of [0, 21, 42]) if (h === (t + 2) * 365 - 1) {
        const g = pendatang.filter((x) => x.mulai === t).map((x) => x.bot);
        baru.push({ tahun: 1605 + t, lipat: g.map(kekayaan).sort((a, b) => a - b)[5] / 840, bangkrut: g.filter((x) => x.bangkrut).length });
      }
    }
    if (h % 30 === 0) for (const p of PELABUHAN) for (const b of BARANG) { const z = `${p}|${b}|${E.tahun(d) < 1621 ? "awal" : "akhir"}`; hargaRata[z] = (hargaRata[z] ?? 0) + E.harga(d, p, b); }
  }
  return { seed, juara, juaraMusim, untung, kaya, baru, harga: hargaRata, bangkrut: bots.reduce((a, b) => a + b.bangkrut, 0) };
}

if (process.argv[1]?.replaceAll("\\", "/").endsWith("simulasi/ekonomi.ts")) {
  const N = Number(process.argv[2] ?? 10), semua: Hasil[] = [];
  const mulai = Date.now();
  for (let s = 1; s <= N; s++) semua.push(jalan(s));
  const pct = (x: number) => (x * 100).toFixed(0) + "%", med = (a: number[]) => a.sort((x, y) => x - y)[a.length >> 1];
  const teratas = (h: Hasil, k: "juara" | "juaraMusim") => { const e = [...h[k]].sort((a, b) => b[1] - a[1]), t = e.reduce((a, b) => a + b[1], 0); return { nama: e[0][0], porsi: e[0][1] / t, jenis: e.length }; };
  const o: string[] = [`${N} dunia, 100 bot + 30 pendatang, 64 tahun, ${((Date.now() - mulai) / 1000).toFixed(1)} detik`, "", "Jalur juara (untung per ton per hari), per tahun dan per triwulan:"];
  for (const h of semua) { const a = teratas(h, "juara"), b = teratas(h, "juaraMusim"); o.push(`  seed ${h.seed}: tahunan ${a.nama} ${pct(a.porsi)} dari ${a.jenis} juara | triwulan ${b.nama} ${pct(b.porsi)} dari ${b.jenis} juara | bangkrut ${h.bangkrut}`); }
  const maks = Math.max(...semua.map((h) => teratas(h, "juara").porsi));
  o.push("", `Syarat: tidak ada jalur yang juara di lebih dari 50% tahun. Terburuk ${pct(maks)} -> ${maks <= 0.5 ? "LULUS" : "BELUM LULUS"}`, "");
  o.push("Kekayaan (perak, median antar dunia):");
  for (const y of [0, 4, 9, 19, 29, 39, 49, 63]) o.push(`  ${1605 + y}: p10 ${med(semua.map((h) => h.kaya[y].p10)).toFixed(0)}  median ${med(semua.map((h) => h.kaya[y].median)).toFixed(0)}  p90 ${med(semua.map((h) => h.kaya[y].p90)).toFixed(0)}  total ${(med(semua.map((h) => h.kaya[y].total)) / 1e3).toFixed(0)} rb`);
  o.push("", "Pemain baru, kelipatan modal setelah 2 tahun:");
  for (const i of [0, 1, 2]) o.push(`  masuk ${semua[0].baru[i].tahun}: ${med(semua.map((h) => h.baru[i].lipat)).toFixed(1)}x, bangkrut rata-rata ${(semua.reduce((a, h) => a + h.baru[i].bangkrut, 0) / N).toFixed(1)} dari 10`);
  const gab = new Map<string, { u: number; n: number; ton: number }>();
  for (const h of semua) for (const [k, x] of h.untung) { const g = gab.get(k) ?? { u: 0, n: 0, ton: 0 }; g.u += x.u; g.n += x.n; g.ton += x.ton; gab.set(k, g); }
  const rata = (f: (k: string) => boolean) => { let u = 0, t = 0; for (const [k, x] of gab) if (f(k)) { u += (x.u / x.n) * x.ton; t += x.ton; } return u / t; };
  const rempah = rata((k) => /^Banda ke .*: (pala|fuli)/.test(k)), curah = rata((k) => /: (beras|garam)/.test(k));
  o.push("", `Syarat tambahan: rempah Banda lebih untung dari beras dan garam. ${rempah.toFixed(2)} vs ${curah.toFixed(2)} perak/ton/hari -> ${rempah > curah ? "LULUS" : "BELUM LULUS"}`);
  o.push("", "Jalur teramai (ton):");
  for (const [k, x] of [...gab].sort((a, b) => b[1].ton - a[1].ton).slice(0, 14)) o.push(`  ${k.padEnd(34)} ${(x.ton / N / 1000).toFixed(0).padStart(5)} rb ton  untung ${(x.u / x.n).toFixed(2)} perak/ton/hari`);
  const n1 = Math.ceil((16 * 365) / 30) , n2 = Math.ceil((48 * 365) / 30);
  o.push("", "Harga rata-rata pala: " + PELABUHAN.map((p) => `${p} ${(semua[0].harga[`${p}|pala|awal`] / n1).toFixed(0)}→${(semua[0].harga[`${p}|pala|akhir`] / n2).toFixed(0)}`).join(", ") + "  (sebelum → sesudah 1621)");
  console.log(o.join("\n"));
  mkdirSync("hasil", { recursive: true }); writeFileSync("hasil/ekonomi.txt", o.join("\n") + "\n");
}
