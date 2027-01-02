/** Pemain otomatis yang bermain lewat aturan yang sama dengan layar, untuk mengecek keseimbangan mode solo. */
import { mkdirSync, writeFileSync } from "node:fs";
import { putuskan } from "../aturan/wakil.js";
import { amanRute, saatCakrawala } from "../aturan/panglima.js";
import * as G from "../aturan/permainan.js";
import * as H from "../aturan/senggang.js";
import { acakDari } from "../aturan/acak.js";

/** Ambil semua hasil geladak babak ini, seperti pemain yang rajin mengetuk. Yang pintar juga menaikkan tingkatnya kalau kasnya longgar. */
function petik(g: G.Permainan, naik: boolean) {
  if (!process.env.TANPA_BIOTA) for (const x of G.biota(g, 1e12)) G.tangkapBiota(g, x.n, 1e12);
  if (!process.env.TANPA_SENGGANG && g.laut) { const n = g.hitung.pelayaran; while (H.sisaKail(g)) H.angkatKail(g, H.sambaran(g), (n + g.senggang.kail) % 4 > 0); if (H.adaBintang(g)) H.catatRasi(g, H.rasiMalam(g), n % 3); if (H.adaOnet(g)) H.tamatOnet(g, 70); }
  if (process.env.MUDI !== "tidak") { if (process.env.MUDI === "nakhoda" && !g.laut && !G.tingkat(g, "nakhoda") && g.uang > 400) { const a = g.tawaran[g.di]?.awak.find((x) => x.peran === "nakhoda"); if (a) G.sewaAwak(g, a.nama); } g.mudi = process.env.MUDI === "nakhoda" && G.tingkat(g, "nakhoda") ? "nakhoda" : process.env.MUDI === "angga" ? "angga" : "asih"; }
  for (const a of G.DAFTAR_ALAT) { if (!process.env.TANPA_GELADAK && G.hasilAlat(g, a, 1e12).siap) G.ambilAlat(g, a, 1e12); if (naik && !process.env.TANPA_GELADAK && g.geladak.tingkat[a] < G.TINGKAT_MAKS && g.uang > 6 * G.HARGA_ALAT[g.geladak.tingkat[a]]) G.naikkanAlat(g, a); }
}
type Gaya = "pintar" | "pemula";
/** COBA=putar|buru|balap|wakil membuat bot selalu memutar, menerima sayembara, menerima balapan, atau menyerahkan kejadian ke penasihat, untuk mengukur nilainya. */
const COBA = process.env.COBA;
/** pemula: tujuan acak, isi satu barang, jarang memperbaiki kapal. pintar: mengejar untung per hari dari buku catatan dan mengisi palka dengan beberapa barang. */
export function main(benih: number, gaya: Gaya, hari: number, tahun: number | G.LamaMain = 1605, jalan: G.Jalan | null = null) {
  const g = G.permainanBaru(benih, G.PELABUHAN[benih % 4], tahun), awal = g.dunia.hari, r = acakDari({ rng: benih + 99 });
  let naik = 0, terendah = 1e9, kalah = 0, soal = 0; const bulan: number[] = [];
  while (g.dunia.hari - awal < hari) {
    if (g.soal) {
      soal++;
      const s = g.soal; if (COBA === "wakil") { putuskan(g); continue; }
      if (s.musuh) {
        if (!s.terpojok && s.jenis !== "sarang") G.jawab(g, "hindar");
        else if (!G.jawab(g, "bayar").ok && !G.jawab(g, "serah").ok) { const d = G.siapkanDuel(g), t = G.taksir(d, 3)[0], h = G.bacaHasil(G.adu(d, t.taktik), d.muatan); if (h.hasil === "kalah") kalah++; G.terapkanDuel(g, h); }
      } else if (s.jenis === "cakrawala" && gaya === "pintar") G.jawab(g, (saatCakrawala(g).aksi as { id: string }).id);
      else G.jawab(g, s.pilihan.filter((p) => !p.mati)[gaya === "pintar" ? 0 : Math.floor(r() * s.pilihan.filter((p) => !p.mati).length)].id);
      continue;
    }
    petik(g, gaya === "pintar" && !g.laut);
    if (g.laut) { G.hariLaut(g); while (bulan.length < Math.floor((g.dunia.hari - awal) / 30)) bulan.push(G.kekayaan(g)); continue; }
    g.berita.length = 0;
    if (jalan && g.jalan !== jalan && G.bolehJalan(g, jalan)) G.pilihJalan(g, jalan);
    if (g.tamat) break;
    for (const b of G.BARANG) { const t = g.palka[b]?.ton ?? 0; if (t) G.jual(g, b, t); }
    for (const k of [...g.kontrak]) G.serahkanPesanan(g, k.id);
    if (g.uang > 900 && g.utang) G.bayarUtang(g);
    if (g.uang < 60 && G.muatDagang(g) < 0.1) G.pinjam(g);
    if (gaya === "pintar" || r() < 0.3) G.perbaiki(g);
    G.lengkapiKru(g); if (g.semangat < 45) G.jamu(g);
    for (const k of ["ghurab", "pencalang", "padewakang"] as G.IdKapal[]) if (G.KAPAL_DAGANG[k].muatan > G.KAPAL_DAGANG[g.kapal].muatan && g.uang > G.hargaTukar(g, k) * 1.35 && G.beliKapal(g, k).ok) { naik ||= g.dunia.hari - awal; G.lengkapiKru(g); break; }
    const tujuan = G.PELABUHAN.filter((p) => p !== g.di && !G.tutup(g, p));
    const wajib = g.kontrak.find((k) => k.voc && tujuan.includes(k.ke))?.ke;      // rekanan VOC mengantar kontraknya dulu
    let ke = tujuan[Math.floor(r() * tujuan.length)], barang: G.Barang | null = null, top = -1e9;
    for (const p of wajib ? [wajib] : gaya === "pintar" ? tujuan : [ke]) { const h = G.lama(g, p); let isi = 0; if (gaya === "pintar") { let muat = G.KAPAL_DAGANG[g.kapal].muatan * 0.85, uang = g.uang; for (const x of G.BARANG.map((b) => { const t = Math.min(G.maksBeli(g, b), muat); return { b, t, m: t < 0.5 || (G.gelapDi(g, g.di, b) && jalan !== "penyelundup") ? 0 : G.perkiraanJual(g, b, t, p)! - G.kutipBeli(g, b, t) }; }).filter((x) => x.m > 0).sort((x, y) => y.m / y.t - x.m / x.t)) { const f = Math.max(0, Math.min(1, muat / x.t, uang / G.kutipBeli(g, x.b, x.t))); isi += x.m * f; muat -= x.t * f; uang -= G.kutipBeli(g, x.b, x.t * f); } if (isi / (h + 2) > top) { top = isi / (h + 2); ke = p; barang = "beras"; } continue; } for (const b of G.BARANG) { const t = Math.min(G.maksBeli(g, b), G.KAPAL_DAGANG[g.kapal].muatan * 0.85); if (t < 0.5 || (G.gelapDi(g, g.di, b) && jalan !== "penyelundup")) continue; const u = (G.perkiraanJual(g, b, t, p)! - G.kutipBeli(g, b, t)) / (h + 2); if (u > top) { top = u; ke = p; barang = b; } } }
    const perlu = Math.ceil((G.lama(g, ke) + 4) * g.kru - g.bekal); if (perlu > 0) G.beliBekal(g, perlu);
    const t = g.tawaran[g.di]; if (t) for (const k of [...t.kontrak]) if (k.jenis !== "pesanan" && (k.ke === ke || (k.voc && !g.kontrak.some((x) => x.voc))) && G.lama(g, ke) + 2 < k.batas - g.dunia.hari) G.terima(g, k.id);
    if (gaya === "pintar") { for (const x of G.BARANG.map((b) => { const t = G.maksBeli(g, b); return { b, m: t < 0.5 || (G.gelapDi(g, g.di, b) && jalan !== "penyelundup") ? 0 : (G.perkiraanJual(g, b, t, ke)! - G.kutipBeli(g, b, t)) / t }; }).filter((x) => x.m > 0).sort((x, y) => y.m - x.m)) { const t = G.maksBeli(g, x.b); if (t >= 0.3) G.beli(g, x.b, t); } }
    else if (barang && top > 0) G.beli(g, barang, G.maksBeli(g, barang));
    if (COBA === "buru" && g.lambung > 85) G.terimaSayembara(g);
    if (COBA === "balap" && G.terimaBalap(g).ok) ke = g.lawan.balap!.ke;
    const cara = COBA === "putar" || COBA === "buru" ? G.pilihanCara(g, ke).find((c) => c === (COBA === "putar" ? "putar" : amanRute(g, ke, "serbu").nada === "senang" ? "serbu" : "putar")) : undefined;
    const kurang = G.bekalPerlu(g, ke, cara); if (cara && kurang) G.beliBekal(g, kurang);
    if (!G.berangkat(g, ke, cara).ok) G.tungguDiPelabuhan(g);
    terendah = Math.min(terendah, G.kekayaan(g));
  }
  return { g, naik, terendah, kalah, soal, bulan };
}
if (process.argv[1]?.replaceAll("\\", "/").endsWith("simulasi/pemain.ts")) {
  const N = 40, o: string[] = [], med = (a: number[]) => [...a].sort((x, y) => x - y)[a.length >> 1];
  for (const [gaya, th] of [["pintar", 1605], ["pemula", 1605], ["pintar", 1622], ["pemula", 1622]] as [Gaya, number][]) {
    const h = Array.from({ length: N }, (_, i) => main(i + 1, gaya, 730, th)), v = h.reduce((a, x) => a + x.g.hitung.pelayaran, 0);
    o.push(`${gaya}, mulai ${th}, 2 tahun: kekayaan median ${G.rp(med(h.map((x) => G.kekayaan(x.g))))} (terendah ${G.rp(Math.min(...h.map((x) => G.kekayaan(x.g))))}), 3 bulan ${G.rp(med(h.map((x) => x.bulan[2] ?? 0)))}, 6 bulan ${G.rp(med(h.map((x) => x.bulan[5] ?? 0)))}, 12 bulan ${G.rp(med(h.map((x) => x.bulan[11] ?? 0)))}`);
    o.push(`   pelayaran ${(v / N).toFixed(0)}, ancaman per pelayaran ${(h.reduce((a, x) => a + x.g.hitung.ancaman, 0) / v).toFixed(2)}, kejadian per pelayaran ${(h.reduce((a, x) => a + x.soal, 0) / v).toFixed(2)}, macet (kekayaan di bawah 0) ${h.filter((x) => G.kekayaan(x.g) < 0).length}/${N}, ganti kapal hari ke-${med(h.map((x) => x.naik || 999))}, kapal akhir ${["mayang", "padewakang", "pencalang", "ghurab"].map((k) => `${k} ${h.filter((x) => x.g.kapal === k).length}`).join(" ")}, gelar ${[0, 1, 2, 3, 4].map((i) => h.filter((x) => x.g.gelar === i).length).join("/")}`);
  }
  o.push("", "Kampanye penuh, median 16 permainan (kekayaan, pelayaran, warisan = kaya + khusus + nama):");
  for (const lama of ["pendek", "sedang"] as const) for (const j of [null, "bebas", "voc", "penyelundup"] as (G.Jalan | null)[]) {
    const h = Array.from({ length: 16 }, (_, i) => main(i + 1, "pintar", 99999, lama, j).g), m = (f: (g: G.Permainan) => number) => med(h.map(f));
    o.push(`  ${lama.padEnd(7)} ${(j ?? "tanpa jalan").padEnd(12)} ${G.rp(m((g) => G.kekayaan(g))).padStart(8)}  ${m((g) => g.hitung.pelayaran)} pelayaran  ${m((g) => g.tamat!.nilai)} = ${m((g) => g.tamat!.kaya)} + ${m((g) => g.tamat!.khusus)} + ${m((g) => g.tamat!.nama)}   voc ${m((g) => g.hitung.voc)}, selundup ${Math.round(m((g) => g.hitung.selundup))} ton, sikap ${Object.keys(G.PIHAK).map((p) => m((g) => G.sikap(g, p as G.Pihak))).join("/")}`);
  }
  console.log(o.join("\n")); mkdirSync("hasil", { recursive: true }); writeFileSync("hasil/pemain.txt", o.join("\n") + "\n");
}
