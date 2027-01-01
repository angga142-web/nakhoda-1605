import { BARANG, KAPAL_DAGANG } from "./data.js";
import * as G from "./permainan.js";
import { AMUNISI, BATAS_LOLOS, bisaSerbu, jarakLaga, KAPAL, siap, sisiBidik, tipe } from "./perang.js";
const ingat = /* @__PURE__ */ new Map();
function peluangLawan(g, musuh, meriam = g.meriam, n = 12) {
  const k = KAPAL_DAGANG[g.kapal], bulat = (x) => Math.round(x / 5) * 5, d = { benih: 77, kita: g.kapal, musuh, muatan: Math.round(Math.min(1, Math.max(0, G.beban(g) / k.muatan)) * 5) / 5, bekas: { ...G.bekasDuel(g), meriam, kru: Math.round(g.kru), lambung: bulat(g.lambung), layar: bulat(g.layar) } };
  d.bekas.mahir = Math.round(d.bekas.mahir * 20) / 20;
  const kunci = JSON.stringify([d, n]), ada = ingat.get(kunci);
  if (ada) return ada;
  const cara = meriam ? ["serbu", "meriam", "lari"] : ["serbu", "lari"];
  const o = cara.map((taktik) => {
    let m = 0, l = 0, b = 0, r = 0;
    for (let i = 0; i < n; i++) {
      const h = G.bacaHasil(G.adu(d, taktik, d.benih + 6101 * (i + 1)), d.muatan);
      if (h.hasil === "menang") m++;
      else if (h.hasil !== "kalah") l++;
      if (h.buang) b++;
      r += Math.max(0, d.bekas.lambung - h.lambung) * 16e-4 * k.harga + Math.max(0, d.bekas.layar - h.layar) * 6e-4 * k.harga + Math.max(0, d.bekas.kru - h.kru) * G.HARGA_KRU;
    }
    return { taktik, menang: m / n, lolos: l / n, kalah: 1 - (m + l) / n, buang: b / n, rusak: r / n };
  });
  if (ingat.size > 60) ingat.clear();
  ingat.set(kunci, o);
  return o;
}
const NAMA_TAKTIK = { serbu: "dekati lalu serbu", meriam: "adu meriam", lari: "kabur" };
const persen = (x) => `${Math.round(x * 100)}%`;
function nilaiLawan(g, s, p) {
  const muat = G.nilaiPalka(g), gelap = BARANG.reduce((a, b) => a + (g.gelap[b]?.biaya ?? 0), 0);
  const menang = (G.RAMPASAN[s.musuh] ?? 200) * 0.8 - (s.musuh === "perompak" ? 0 : 300);
  return p.menang * menang - p.kalah * (muat * 0.5 + Math.max(0, g.uang) * 0.15 + (s.jenis === "patroli" ? gelap * 0.5 : 0) + 40) - p.buang * muat * 0.6 - p.rusak;
}
const caraTerbaik = (g, s) => peluangLawan(g, s.musuh).map((p) => ({ p, nilai: nilaiLawan(g, s, p) })).sort((a, b) => b.nilai - a.nilai)[0];
function saatDicegat(g) {
  if (g.soal.jenis === "sarang") {
    const { p: p2 } = caraTerbaik(g, g.soal), maju = p2.menang >= (g.soal.sisa > 1 ? 0.75 : 0.6);
    return { oleh: "angga", teks: maju ? "Serbu!" : "Mundur dulu.", alasan: `Menang ${persen(p2.menang)} di duel percobaan dengan keadaan kapal sekarang.${g.soal.sisa > 1 ? ` Ingat, masih ${g.soal.sisa} perahu.` : ""}`, nada: maju ? "senang" : "waspada", aksi: { jenis: "soal", id: maju ? "oto" : "mundur" } };
  }
  const s = g.soal, musuh = KAPAL[s.musuh].nama.replace("Perahu perompak", "perompak"), boleh = (id2) => s.pilihan.some((p2) => p2.id === id2 && !p2.mati);
  const { p, nilai } = caraTerbaik(g, s), gelap = BARANG.reduce((a, b) => a + (g.gelap[b]?.biaya ?? 0), 0);
  const id = s.jenis === "patroli" ? "serah" : "bayar", damai = boleh(id) ? -(s.jenis === "patroli" ? gelap : s.tebusan ?? 0) : -Infinity, terpojok = Math.max(damai, nilai);
  const hindar = G.peluangHindar(g, s.musuh), menghindar = boleh("hindar") ? -(G.ongkosHarian(g) + g.kru * G.HARGA_BEKAL) * hindar + (1 - hindar) * terpojok : -Infinity;
  const jadi = (aksi, teks, alasan) => ({ oleh: "angga", teks, alasan, nada: "waspada", aksi: { jenis: "soal", id: aksi } });
  if (nilai > damai && nilai >= menghindar && (p.menang >= 0.75 || !boleh("hindar") && !boleh(id))) {
    return p.taktik === "lari" ? jadi("oto", "Tidak ada jalan lain, kita kabur.", `Lolos ${persen(p.lolos)} di hitungan gue. Uang kita tidak cukup buat membayar.`) : jadi("oto", p.menang >= 0.75 ? `Lawan! ${NAMA_TAKTIK[p.taktik][0].toUpperCase()}${NAMA_TAKTIK[p.taktik].slice(1)}.` : "Terpaksa melawan.", `Dari 12 duel percobaan lawan ${musuh}, kita menang ${Math.round(p.menang * 12)}.${s.musuh === "perompak" ? "" : " Hubungan dengan VOC bakal memburuk."} Pilih otomatis, atau pegang sendiri kemudinya.`);
  }
  if (menghindar >= damai) return jadi("hindar", "Menghindar dulu, jangan cari ribut.", `Peluang lolos ${persen(hindar)}. ${boleh(id) ? id === "serah" ? "Kalau gagal, barangnya masih bisa diserahkan." : `Kalau gagal, kita masih bisa bayar ${G.rp(s.tebusan)} perak.` : "Uang kita tidak cukup buat membayar."}`);
  return id === "serah" ? jadi("serah", "Serahkan barangnya.", `Melawan ${musuh} cuma menang ${persen(p.menang)}. Kapal dan kru lebih berharga.`) : jadi("bayar", "Bayar, jangan gengsi.", `${G.rp(s.tebusan)} perak lebih murah daripada kalah. Peluang menang kita cuma ${persen(p.menang)}.`);
}
function saatCakrawala(g) {
  const d = G.dugaan(g.soal.layar), bisa = g.soal.pilihan.some((p) => p.id === "amati"), jadi = (id, teks, alasan, nada) => ({ oleh: "angga", teks, alasan, nada, aksi: { jenis: "soal", id } });
  if (d.perompak > 0.45) return jadi("lewat", "Gue curiga. Biarkan.", "Ciri-cirinya mirip perompak yang menyamar.", "waspada");
  if (d.perompak < 0.15) return jadi("dekati", "Kelihatannya aman.", d.hanyut > d.dagang ? "Lebih mirip kapal hanyut. Mungkin masih ada isinya." : "Lebih mirip kapal dagang.", "senang");
  return bisa ? jadi("amati", "Belum jelas. Amati lagi.", "Ciri yang kelihatan masih bisa cocok buat pedagang atau perompak.", "biasa") : jadi("lewat", "Tetap tidak jelas. Biarkan.", "Kalau ragu, muatan kita lebih berharga.", "waspada");
}
function mendesak(g) {
  const o = [], t = KAPAL_DAGANG[g.kapal], gelap = BARANG.reduce((a, b) => a + (g.gelap[b]?.ton ?? 0), 0), kapal = { jenis: "tab", tab: "kapal" };
  if (Math.min(g.lambung, g.layar) < 55) o.push({ oleh: "angga", teks: "Perbaiki kapal dulu sebelum berangkat.", alasan: `Lambung ${Math.round(g.lambung)}, layar ${Math.round(g.layar)}. Kapal rusak jalannya pelan dan gampang dikejar.`, nada: "waspada", aksi: kapal });
  if (g.kru < t.kru * 0.7) o.push({ oleh: "angga", teks: "Kru kita kurang.", alasan: `Baru ${Math.floor(g.kru)} dari ${t.kru} orang. Kapal lambat, dan geladak gampang direbut.`, nada: "waspada", aksi: kapal });
  if (gelap > 0.05 && !g.laut) o.push({ oleh: "angga", teks: "Ada selundupan di palka.", alasan: `${G.fmtTon(gelap)} pala atau fuli menaikkan risiko dicegat 25%. Kalau bertemu patroli VOC, bisa disita.`, nada: "waspada" });
  return o;
}
function amanRute(g, ke, cara = "lurus") {
  if (cara === "serbu") {
    const p = [...peluangLawan(g, "perompak")].sort((a, b2) => b2.menang - a.menang)[0], siap2 = p.menang >= 0.75;
    return { oleh: "angga", teks: siap2 ? "Kita sanggup menyerbu." : "Jangan dulu, kita belum kuat.", alasan: `Sekali duel kita menang ${persen(p.menang)}, dan di sana ada ${G.perahuSarang(g)} perahu yang harus dikalahkan. ${siap2 ? "Pastikan lambung dan kru penuh." : "Tambah kru, meriam, atau kapal yang lebih besar."}`, nada: siap2 ? "senang" : "waspada" };
  }
  const m = mendesak(g)[0], b = G.bahaya(g, ke, cara), angka = `Risiko dicegat ${persen(G.peluangDicegat(g, ke, cara))}, kalau sampai dicegat peluang lolos ${persen(G.peluangHindar(g, "perompak"))}.`;
  const sarang = cara === "lurus" && G.lewatSarang(g, ke) !== null;
  if (m) return { ...m, alasan: `${sarang ? `Lewat sarang perompak di ${G.namaSarang(g)}. ` : ""}${angka} ${m.alasan}` };
  if (sarang) return { oleh: "angga", teks: `Jalur ini lewat ${G.namaSarang(g)}, sarang perompak.`, alasan: `${angka} Mereka pindah paling lama ${Math.max(1, g.rawan.sampai - g.dunia.hari)} hari lagi.`, nada: "waspada" };
  return { oleh: "angga", teks: { rendah: "Jalur ini cukup aman.", sedang: "Jalur ini agak rawan.", tinggi: "Jalur ini berbahaya." }[b], alasan: `${angka}${b === "rendah" ? "" : " Sisakan perak buat bayar kalau gagal kabur."}`, nada: b === "rendah" ? "senang" : "waspada" };
}
function laporan(g, ke) {
  const t = KAPAL_DAGANG[g.kapal], o = mendesak(g), genting = o.length, unggul = (x) => [...x].sort((a, b) => b.menang - a.menang)[0];
  const p = unggul(peluangLawan(g, "perompak")), hindar = G.peluangHindar(g, "perompak"), ancaman = ke && !g.laut ? G.peluangDicegat(g, ke) : null;
  o.push(p.menang >= 0.75 ? { oleh: "angga", teks: "Perompak bukan masalah buat kita.", alasan: `Kalau dicegat, ${NAMA_TAKTIK[p.taktik]}. Menang ${persen(p.menang)} di duel percobaan.`, nada: "senang" } : { oleh: "angga", teks: "Kita belum sanggup melawan perompak.", alasan: `Menang cuma ${persen(p.menang)}. Kalau dicegat, menghindar dulu (${persen(hindar)}), lalu bayar kalau gagal.`, nada: "biasa" });
  if (!g.laut) {
    const beli = t.meriam - g.meriam, harga = beli * G.HARGA_MERIAM, muat = G.ruang(g) >= beli * G.BERAT_MERIAM;
    if (beli > 0) {
      const penuh = unggul(peluangLawan(g, "perompak", t.meriam)), naik = penuh.menang - p.menang;
      if (naik >= 0.2) o.push({ oleh: "angga", teks: `Tambah ${beli} meriam.`, alasan: `Peluang menang lawan perompak naik dari ${persen(p.menang)} ke ${persen(penuh.menang)}. Harganya ${G.rp(harga)} perak${muat ? "" : ", tapi palka harus dikosongkan dulu"}.`, nada: "biasa", aksi: { jenis: "tab", tab: "kapal" } });
      else o.push({ oleh: "angga", teks: "Belum perlu tambah meriam.", alasan: `${beli} meriam lagi memakan ${String(beli * G.BERAT_MERIAM).replace(".", ",")} ton, tapi peluang menang lawan perompak hampir sama. Lebih berguna kru yang lengkap.`, nada: "biasa" });
    }
    const a = g.tawaran[g.di]?.awak.find((x) => (x.peran === "mudi" || x.peran === "meriam" && g.meriam > 0) && x.tingkat > G.tingkat(g, x.peran));
    if (a && G.awakAhli(g) < G.MAKS_AWAK && g.uang > 300) o.push({ oleh: "angga", teks: `Ajak ${a.nama} dari kedai.`, alasan: `${G.PERAN[a.peran].nama} tingkat ${a.tingkat}. ${G.PERAN[a.peran].guna}.`, nada: "senang", aksi: { jenis: "tab", tab: "kedai" } });
  }
  const buruk = (ancaman ?? 0) >= 0.3 && p.menang < 0.75;
  return { status: genting > 1 || genting && buruk ? "Gawat" : genting || buruk ? "Waspada" : "Aman", ancaman, hindar, menang: p.menang, cara: p.taktik, saran: o.slice(0, 5) };
}
function aba(l) {
  const [a, b] = l.kapal, t = tipe(a), d = jarakLaga(l), s = sisiBidik(a, b), kuat = a.kru * t.geladak * a.mahir, lawan = b.kru * tipe(b).geladak;
  if (l.serbuan !== null) return `Kru ${Math.ceil(a.kru)} lawan ${Math.ceil(b.kru)}. ${kuat < lawan * 0.6 ? "Kita kalah orang, potong kait!" : "Tekan pas mereka goyah."}`;
  if (l.rapat > 0) return "Kait terpasang, tahan arah!";
  const unggul = kuat > lawan * 1.1, angin = Math.cos(a.h - l.angin) < -0.75 && a.naik > 0;
  if (unggul && bisaSerbu(l)) return "Cukup dekat. Serbu sekarang!";
  if (angin) return "Kita melawan angin. Belok!";
  if (!unggul && d > 450) return `Sedikit lagi! Lolos di ${BATAS_LOLOS} m.`;
  if (t.meriam > 0 && s !== null && siap(a, s)) {
    if (d < AMUNISI[a.pilih].jauh) return d < 95 && a.pilih !== "sebar" ? "Dekat sekali. Ganti peluru sebar!" : !unggul && a.pilih !== "rantai" && d < AMUNISI.rantai.jauh && b.layar > 35 ? "Pakai rantai, robek layarnya." : "Sasaran pas. Tembak!";
    return `Peluru ini cuma sampai ${AMUNISI[a.pilih].jauh} m. Dekati.`;
  }
  if (unggul) return d > 60 ? "Kru kita lebih kuat. Rapatkan!" : "Samakan laju, lalu serbu.";
  if (!t.meriam) return "Jangan lawan. Menjauh, cari angin samping.";
  return s === null ? "Belok sampai musuh di samping kita." : "Meriam masih diisi. Jaga jarak.";
}
export {
  NAMA_TAKTIK,
  aba,
  amanRute,
  caraTerbaik,
  laporan,
  mendesak,
  peluangLawan,
  saatCakrawala,
  saatDicegat
};
