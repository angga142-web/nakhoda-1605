/**
 * Asih Isyana, penasihat pemain. Sarannya dihitung dari yang pemain juga tahu: buku catatan, palka, dan pilihan kejadian.
 * Ia tidak mengintip harga asli pelabuhan lain, tidak memakai pengacak, dan tidak mengubah permainan.
 */
import { ALAMI, BARANG, INFO_BARANG, KAPAL_DAGANG, PELABUHAN, type Barang, type Pelabuhan } from "./data.js";
import { lamaBerlayar, PANGKAT, tahun } from "./ekonomi.js";
import { KAPAL } from "./perang.js";
import { LEGENDA, type Akibat, type Legenda } from "./legenda.js";
import { mendesak, saatCakrawala, saatDicegat } from "./panglima.js";
import * as G from "./permainan.js";

export type Nada = "senang" | "biasa" | "waspada";
export type Aksi = { jenis: "beli" | "jual"; barang: Barang; ton: number; ke?: Pelabuhan } | { jenis: "tujuan"; ke: Pelabuhan } | { jenis: "tab"; tab: "kapal" | "kontrak" | "kedai" } | { jenis: "soal"; id: string };
/** oleh kosong berarti Asih. */
export interface Saran { oleh?: "angga"; teks: string; alasan: string; nada: Nada; aksi?: Aksi }

/** Barang langka jarang semahal hitungan stok alaminya, karena saingan ikut mengirim ke sana. */
const LANGKA = 0.25;
/** Perjalanan lebih lama dari ini tidak disarankan: kabarnya keburu basi dan bekalnya memakan palka. */
const TERJAUH = 45;
const hariPerjalanan = (g: G.Permainan, ke: Pelabuhan) => G.lama(g, ke) + 1;
const ongkos = (g: G.Permainan, ke: Pelabuhan) => hariPerjalanan(g, ke) * (G.ongkosHarian(g) + g.kru * G.HARGA_BEKAL);
/** Hasil jual yang masuk akal. Makin lama kabarnya, makin condong ke harga yang biasa di sana dan makin besar cadangannya. */
export function taksirJual(g: G.Permainan, b: Barang, ton: number, ke: Pelabuhan): number {
  const c = g.catatan[ke], x = G.perkiraanJual(g, b, ton, ke); if (!c || x === null) return 0;
  const w = Math.exp(-(g.dunia.hari - c.hari + G.lama(g, ke)) / 60), biasa = INFO_BARANG[b].dasar * Math.pow(ALAMI[ke][b], ALAMI[ke][b] < 1 ? -LANGKA : -PANGKAT);
  return x * (w + (1 - w) * Math.min(1, biasa / c.harga[b])) * (0.95 - 0.13 * (1 - w));
}
export interface Dagang { barang: Barang; ke: Pelabuhan; ton: number; untung: number; perHari: number }
/** Semua dagangan dari sini yang masih untung setelah upah, bekal, dan cadangan kalau harga meleset. */
export function daganganTerbaik(g: G.Permainan): Dagang[] {
  const o: Dagang[] = [];
  for (const ke of PELABUHAN) {
    if (ke === g.di || G.tutup(g, ke) || G.lama(g, ke) > TERJAUH) continue;
    const muat = G.ruang(g) - Math.max(0, hariPerjalanan(g, ke) + 2 - G.hariBekal(g)) * g.kru * G.BERAT_BEKAL, biaya = ongkos(g, ke);
    for (const barang of BARANG) {
      if (G.gelapDi(g, g.di, barang)) continue;
      const maks = Math.min(muat, G.maksBeli(g, barang)); let t: Dagang | null = null;
      for (const f of [0.25, 0.5, 0.75, 0.95]) {
        const ton = Math.floor(maks * f * 10) / 10; if (ton < 0.3) continue;
        const modal = G.kutipBeli(g, barang, ton), untung = taksirJual(g, barang, ton, ke) - modal - biaya;
        if (untung > modal * 0.08 && (!t || untung > t.untung)) t = { barang, ke, ton, untung, perHari: untung / hariPerjalanan(g, ke) };
      }
      if (t) o.push(t);
    }
  }
  return o.sort((a, b) => b.perHari - a.perHari);
}

/** Kalau di sini tidak ada yang untung: pelabuhan tempat kita bisa membeli sesuatu yang laku di tempat lain. Stoknya ditaksir dari musim, karena kejadian di sana belum tentu kita tahu. */
export function pindahKe(g: G.Permainan): { ke: Pelabuhan; lalu: Pelabuhan; barang: Barang; untung: number; hari: number } | null {
  const buka = PELABUHAN.filter((p) => p !== g.di && !G.tutup(g, p) && g.catatan[p] && G.lama(g, p) <= TERJAUH), biasa = { kapal: g.kapal, dunia: { ...g.dunia, kejadian: [] } }, sehari = G.ongkosHarian(g) + g.kru * G.HARGA_BEKAL;
  let o: ReturnType<typeof pindahKe> = null;
  for (const ke of buka) for (const lalu of buka) for (const barang of BARANG) {
    if (ke === lalu || G.gelapDi(g, ke, barang)) continue;
    const harga = g.catatan[ke]!.harga[barang] * 1.15, ton = Math.min(G.ruang(g) * 0.8, (g.uang * 0.8) / harga, G.wajarLapak(biasa, ke, barang) * 0.7); if (ton < 0.3) continue;
    const hari = G.lama(g, ke) + lamaBerlayar(ke, lalu, g.dunia.hari + G.lama(g, ke), G.laju(g)) + 2, untung = taksirJual(g, barang, ton, lalu) - ton * harga - hari * sehari;
    if (untung > 0 && (!o || untung / hari > o.untung / o.hari)) o = { ke, lalu, barang, untung, hari };
  }
  return o;
}

function diPelabuhan(g: G.Permainan): Saran[] {
  const o: Saran[] = mendesak(g), t = KAPAL_DAGANG[g.kapal];
  if (G.tutup(g, g.di)) return [{ teks: `${g.di} sedang ditutup. Kita pindah pelabuhan dulu.`, alasan: "Selama ditutup tidak ada jual beli di sini.", nada: "waspada" }];
  for (const k of g.kontrak) if (k.jenis === "pesanan" && k.ke === g.di && k.barang && (g.palka[k.barang]?.ton ?? 0) >= k.ton - 0.05) o.push({ teks: `Pesanan ${k.siapa} sudah bisa diserahkan.`, alasan: `Bayarannya ${G.rp(k.bayar)} perak.`, nada: "senang", aksi: { jenis: "tab", tab: "kontrak" } });
  if (g.tunggak && g.uang < 0) o.push({ teks: "Kas kita minus, kapal bisa disita.", alasan: G.peringatanSita(g), nada: "waspada", aksi: { jenis: "tab", tab: "kapal" } });
  if (g.semangat < 40) o.push({ teks: "Jamu kru sebentar, mereka capek.", alasan: `Semangat tinggal ${Math.round(g.semangat)}. Di bawah 18 mereka bisa memberontak.`, nada: "waspada", aksi: { jenis: "tab", tab: "kapal" } });
  for (const b of BARANG) {
    const x = g.palka[b]; if (!x || x.ton < 0.05) continue;
    const sini = G.kutipJual(g, b, x.ton); let ke: Pelabuhan | null = null, lain = sini;
    for (const p of PELABUHAN) { if (p === g.di || G.tutup(g, p) || G.lama(g, p) > TERJAUH) continue; const h = taksirJual(g, b, x.ton, p) - ongkos(g, p); if (h > lain * 1.05) { lain = h; ke = p; } }
    if (ke) o.push({ teks: `Tahan ${b}, jual di ${ke}.`, alasan: `Di sini laku ${G.rp(sini)}, di ${ke} kira-kira ${G.rp(lain)} setelah ongkos jalan.`, nada: "biasa", aksi: { jenis: "tujuan", ke } });
    else o.push({ teks: `Jual ${G.fmtTon(x.ton)} ${b} di sini.`, alasan: sini >= x.biaya ? `Untung ${G.rp(sini - x.biaya)} perak, dan belum ada tempat lain yang lebih bagus.` : `Memang rugi ${G.rp(x.biaya - sini)} perak, tapi di tempat lain perkiraannya tidak lebih baik.`, nada: sini >= x.biaya ? "senang" : "waspada", aksi: { jenis: "jual", barang: b, ton: x.ton } });
  }
  const naik = G.KOTA[g.di].galangan.filter((k) => KAPAL_DAGANG[k].muatan > t.muatan && g.uang > G.hargaTukar(g, k) * 1.35 && !(k === "jong" && tahun(g.dunia) >= 1655)).sort((a, b) => KAPAL_DAGANG[b].muatan - KAPAL_DAGANG[a].muatan)[0];
  if (naik) o.push({ teks: `Kita sudah mampu beli ${KAPAL[naik].nama.toLowerCase()}.`, alasan: `Harganya ${G.rp(G.hargaTukar(g, naik))} perak setelah tukar tambah, muatannya ${KAPAL_DAGANG[naik].muatan} ton. Sisa uangnya masih cukup buat modal.`, nada: "senang", aksi: { jenis: "tab", tab: "kapal" } });
  const d = daganganTerbaik(g), kabar = (p: Pelabuhan) => { const u = Math.round(g.dunia.hari - g.catatan[p]!.hari); return u < 1 ? "hari ini" : `${u} hari lalu`; };
  if (d[0]) o.push({ teks: `Bawa ${G.fmtTon(d[0].ton)} ${d[0].barang} ke ${d[0].ke}.`, alasan: `Perkiraan untung bersih ${G.rp(d[0].untung)} perak dalam ${G.lama(g, d[0].ke)} hari. Kabar harganya dari ${kabar(d[0].ke)}, jadi bisa meleset.`, nada: "senang", aksi: { jenis: "beli", barang: d[0].barang, ton: d[0].ton, ke: d[0].ke } });
  const l = d.find((x) => x.ke !== d[0].ke);
  if (l) o.push({ teks: `Pilihan lain: ${G.fmtTon(l.ton)} ${l.barang} ke ${l.ke}.`, alasan: `Kira-kira ${G.rp(l.untung)} perak dalam ${G.lama(g, l.ke)} hari, bahaya ${G.bahaya(g, l.ke)}.`, nada: "biasa", aksi: { jenis: "beli", barang: l.barang, ton: l.ton, ke: l.ke } });
  if (!d[0] && !o.length) {
    const p = pindahKe(g), titip = (g.tawaran[g.di]?.kontrak ?? []).filter((k) => k.jenis !== "pesanan" && k.ton <= G.ruang(g) && G.lama(g, k.ke) + 2 < k.batas - g.dunia.hari).sort((a, b) => b.bayar / hariPerjalanan(g, b.ke) - a.bayar / hariPerjalanan(g, a.ke))[0];
    if (p) o.push({ teks: `Di sini sepi. Kita pindah ke ${p.ke}.`, alasan: `Di sana ${p.barang} bisa dibeli buat dijual di ${p.lalu}. Dua perjalanan itu kira-kira untung bersih ${G.rp(p.untung)} perak dalam ${p.hari} hari.`, nada: "biasa", aksi: { jenis: "tujuan", ke: p.ke } });
    o.push({ teks: titip ? `Ada titipan ke ${titip.ke}, bayarannya ${G.rp(titip.bayar)}.` : "Belum ada dagangan yang pasti untung dari sini.", alasan: titip ? `Ambil di syahbandar, ${G.lama(g, titip.ke)} hari perjalanan. Lumayan daripada palka kosong.` : "Stok di sini mungkin lagi tipis. Cek kontrak di syahbandar, atau menginap di kedai sampai stoknya pulih.", nada: "biasa", aksi: { jenis: "tab", tab: "kontrak" } });
  }
  if (g.utang > 0 && g.uang > g.utang * 2.5) o.push({ teks: "Uang kita cukup buat melunasi utang.", alasan: `Utang ${G.rp(g.utang)} perak, bunganya ${G.SULIT.bunga * 100}% per bulan.`, nada: "biasa", aksi: { jenis: "tab", tab: "kapal" } });
  return o.slice(0, 4);
}

/** Pendapat Asih soal satu tujuan yang sedang dipilih di peta. */
export function saranRute(g: G.Permainan, ke: Pelabuhan): Saran {
  if (G.tutup(g, ke)) return { teks: `${ke} sedang ditutup.`, alasan: "Pilih pelabuhan lain dulu.", nada: "waspada" };
  const isi = BARANG.filter((b) => (g.palka[b]?.ton ?? 0) > 0.05), modal = G.nilaiPalka(g);
  const hitung = (p: Pelabuhan) => {
    const upahKontrak = g.kontrak.reduce((a, k) => a + (k.ke === p && k.jenis !== "pesanan" && g.dunia.hari + G.lama(g, p) <= k.batas ? k.bayar : 0), 0);
    const untung = isi.reduce((a, b) => a + taksirJual(g, b, g.palka[b]!.ton, p), 0) - modal - ongkos(g, p) + upahKontrak; return { p, untung, perHari: untung / hariPerjalanan(g, p), kontrak: upahKontrak };
  };
  const gaji = G.hariGajian(g) <= G.lama(g, ke) && G.perkiraanTagihan(g) > g.uang ? ` Upah dan perawatan ${G.rp(G.perkiraanTagihan(g))} perak jatuh di jalan, kas kita kurang.` : "", x = hitung(ke), dalam = (p: Pelabuhan) => `dalam ${G.lama(g, p)} hari`;
  if (isi.length || x.kontrak) {
    const lain = PELABUHAN.filter((p) => p !== g.di && p !== ke && !G.tutup(g, p) && G.lama(g, p) <= TERJAUH).map(hitung).sort((a, b) => b.perHari - a.perHari)[0];
    if (lain && lain.untung > 0 && lain.perHari > x.perHari + Math.abs(x.perHari) * 0.25) return { teks: `Lebih bagus ke ${lain.p}.`, alasan: `Di sana kira-kira untung ${G.rp(lain.untung)} perak ${dalam(lain.p)}. Ke ${ke} ${x.untung < 0 ? "rugi" : "untung"} ${G.rp(Math.abs(x.untung))} ${dalam(ke)}.${gaji}`, nada: "biasa", aksi: { jenis: "tujuan", ke: lain.p } };
    return x.untung >= 0 ? { teks: `Setuju, kita ke ${ke}.`, alasan: `Muatan kita kira-kira untung bersih ${G.rp(x.untung)} perak ${dalam(ke)}.${gaji}`, nada: gaji ? "waspada" : "senang" } : { teks: `Ke ${ke} kemungkinan rugi.`, alasan: `Kira-kira rugi ${G.rp(-x.untung)} perak setelah ongkos jalan.${gaji}`, nada: "waspada" };
  }
  const d = daganganTerbaik(g), a = d.find((y) => y.ke === ke), b = d[0];
  if (a) return { teks: `Isi dulu ${G.fmtTon(a.ton)} ${a.barang}.`, alasan: `Ke ${ke} kira-kira untung bersih ${G.rp(a.untung)} perak ${dalam(ke)}.${b.ke !== ke && b.perHari > a.perHari * 1.25 ? ` Lebih bagus lagi ${b.barang} ke ${b.ke}, ${G.rp(b.untung)} perak ${dalam(b.ke)}.` : ""}`, nada: "biasa", aksi: { jenis: "beli", barang: a.barang, ton: a.ton, ke } };
  const p = b ? null : pindahKe(g); if (p?.ke === ke) return { teks: `Setuju, kita pindah ke ${ke}.`, alasan: `Di sana ${p.barang} bisa dibeli buat dijual di ${p.lalu}, kira-kira untung bersih ${G.rp(p.untung)} perak dalam ${p.hari} hari.`, nada: "biasa" };
  if (p) return { teks: `Belum ada dagangan yang untung ke ${ke}.`, alasan: `Lebih baik pindah ke ${p.ke}, di sana ada ${p.barang} buat dijual di ${p.lalu}.`, nada: "waspada", aksi: { jenis: "tujuan", ke: p.ke } };
  return { teks: `Belum ada dagangan yang untung ke ${ke}.`, alasan: b ? `Lebih bagus bawa ${b.barang} ke ${b.ke}, kira-kira ${G.rp(b.untung)} perak ${dalam(b.ke)}.` : "Palka kita kosong. Coba cari kontrak di syahbandar.", nada: "waspada", aksi: b ? { jenis: "beli", barang: b.barang, ton: b.ton, ke: b.ke } : { jenis: "tab", tab: "kontrak" } };
}

function saatKejadian(g: G.Permainan): Saran[] {
  const s = g.soal!, v = g.laut!, boleh = (id: string) => s.pilihan.some((p) => p.id === id && !p.mati), sehari = G.ongkosHarian(g) + g.kru * G.HARGA_BEKAL;
  const pilih = (id: string, teks: string, alasan: string, nada: Nada = "biasa"): Saran[] => [{ teks, alasan, nada, aksi: { jenis: "soal", id } }];
  const laju = 147 * G.laju(g), cukup = G.hariBekal(g) - v.sisa / Math.max(40, laju * 0.6);
  switch (s.jenis) {
    case "perompak": case "pungutan": case "patroli": case "sarang": return [saatDicegat(g)];
    case "cakrawala": return [saatCakrawala(g)];
    case "barter": { const b = s.barter!, untung = Math.max(0, ...PELABUHAN.map((p) => G.perkiraanJual(g, b.barang, b.ton, p) ?? 0)) - b.harga; return boleh("beli") && untung > 0 ? pilih("beli", "Beli, ini murah.", `Di pelabuhan yang tepat bisa untung sekitar ${G.rp(untung)} perak.`, "senang") : pilih("lewat", "Tidak usah.", boleh("beli") ? "Menurut buku harga kita, tidak ada untungnya." : "Kas kita tidak cukup."); }
    case "badai": {
      const h = KAPAL_DAGANG[g.kapal].harga, rusak = (15 * 0.0016 + 19 * 0.0006) * h;
      if (cukup < 2) return pilih("terjang", "Terobos.", "Bekal kita tidak cukup kalau harus menunggu dua hari.", "waspada");
      return rusak > 2 * sehari || g.lambung < 45 || g.layar < 45 ? pilih("tunggu", "Berlindung saja.", `Menunggu dua hari kira-kira ${G.rp(2 * sehari)} perak, sedangkan kerusakannya bisa sekitar ${G.rp(rusak)}.`, "waspada") : pilih("terjang", "Terobos.", `Perbaikannya kira-kira ${G.rp(rusak)} perak, lebih murah daripada menunggu dua hari.`);
    }
    case "karang": return G.tingkat(g, "mudi") >= 3 ? pilih("pintas", "Lewat karang.", "Juru mudi kita hafal selat begini.") : pilih("putar", "Ambil jalur biasa.", "Cuma hemat sehari, tapi kalau kandas lambung rusak dan sehari malah hilang.");
    case "karam": return cukup < 1 ? pilih("lewat", "Berat, tapi kita harus terus.", "Bekal tidak cukup buat berhenti sehari.", "waspada") : pilih("tolong", "Tolong mereka.", "Cuma sehari. Amanah naik, dan sering ada yang mau jadi kru.", "senang");
    case "papasan": return pilih("tukar", "Tukar kabar.", "Gratis, dan harga terbaru bikin hitungan kita lebih tepat.", "senang");
    case "tenang": return cukup < 2 || g.semangat > 55 ? pilih("dayung", "Dayung saja.", cukup < 2 ? "Bekal kita tidak cukup buat menunggu." : `Semangat kru masih ${Math.round(g.semangat)}, mereka kuat.`) : pilih("tunggu", "Tunggu angin.", `Semangat kru tinggal ${Math.round(g.semangat)}, jangan dipaksa.`);
    case "sakit": return pilih("rawat", "Rawat mereka.", G.tingkat(g, "tabib") ? "Ada tabib, jadi tidak ada waktu terbuang." : "Sehari lebih murah daripada kehilangan orang.");
    case "ikan": return pilih("tangkap", "Tebar jala!", "Bekal dan semangat naik, tidak ada ruginya.", "senang");
    case "legenda": {
      const l: Legenda = LEGENDA[s.legenda!], h = KAPAL_DAGANG[g.kapal].harga;      // peluangnya sama dengan yang tertulis di tombol
      const nilai = (a: Akibat) => (a.uang ?? 0) + (a.semangat ?? 0) * (g.semangat < 50 ? 1 : 0.4) + (a.amanah ?? 0) * 4 + (a.peta && !g.harta ? 30 : 0) + (a.bekal ?? 0) * g.kru * G.HARGA_BEKAL + ((a.hemat ?? 0) - (a.tunda ?? 0)) * sehari * (cukup < 2 ? 3 : 1) + (a.lambung ?? 0) * 0.0016 * h + (a.layar ?? 0) * 0.0006 * h;
      const [p] = l.pilihan.filter((x) => boleh(x.id)).map((x) => ({ x, n: x.hasil.reduce((a, b) => a + b.p * nilai(b), -(x.bayar ?? 0)) })).sort((a, b) => b.n - a.n);
      return pilih(p.x.id, `${p.x.label}.`, l.mistis ? "Soal gaibnya gue tidak tahu. Dari untung ruginya, ini yang paling masuk akal." : "Dari peluang yang tertulis, ini yang paling masuk akal.");
    }
    default: return boleh("bayar") ? pilih("bayar", "Bagi uangnya.", "Kalau janji kita tidak dipercaya, mereka menjarah hampir sepertiga muatan.", "waspada") : pilih("janji", "Kita cuma bisa berjanji.", "Uangnya tidak cukup.", "waspada");
  }
}

function diLaut(g: G.Permainan): Saran[] {
  const v = g.laut!, hari = Math.ceil(v.sisa / Math.max(40, 147 * G.laju(g) * 0.6)) + v.tunda;
  if (G.hariBekal(g) < hari) return [{ teks: "Bekal kita mepet.", alasan: `Cukup ${Math.floor(G.hariBekal(g))} hari. Putar roda dan jaga jarum di hijau supaya lebih cepat sampai.`, nada: "waspada" }];
  if (g.semangat < 35) return [{ teks: "Kru mulai lelah.", alasan: `Semangat tinggal ${Math.round(g.semangat)}. Begitu sampai, jamu mereka.`, nada: "waspada" }];
  return [{ teks: "Aman, kapal jalan sendiri.", alasan: "Tekan Percepat kalau mau cepat sampai, atau pegang roda supaya lebih laju.", nada: "senang" }];
}
/** Saran paling penting di urutan pertama. Selalu ada minimal satu. */
export const saran = (g: G.Permainan): Saran[] => g.soal ? saatKejadian(g) : g.laut ? diLaut(g) : diPelabuhan(g);
