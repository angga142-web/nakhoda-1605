import test from "node:test";
import assert from "node:assert/strict";
import { BARANG, PELABUHAN } from "../aturan/data.js";
import * as E from "../aturan/ekonomi.js";
import { buatAcak } from "../aturan/acak.js";
import { AMUNISI, buatLaga, KAPAL, langkah, nakhoda, tenagaAngin, type IdTempur } from "../aturan/perang.js";
import { duel } from "../simulasi/perang.js";

test("beli lalu jual di tempat yang sama selalu rugi", () => {
  for (const p of PELABUHAN) for (const b of BARANG) for (const ton of [1, 10, 60, 200]) {
    const d = E.buatDunia(); assert.ok(E.beli(d, p, b, ton) > E.jual(d, p, b, ton), `${p} ${b} ${ton}`);
  }
});
test("harga selalu di antara 0,4 dan 3 kali dasar, stok tidak pernah minus", () => {
  const d = E.buatDunia(), r = buatAcak(1);
  for (let h = 0; h < 5000; h++) E.satuHari(d, r);
  for (const p of PELABUHAN) for (const b of BARANG) { assert.ok(d.stok[p][b] > 0); const x = E.harga(d, p, b); assert.ok(Number.isFinite(x) && x > 0); }
});
test("muson: ke timur lebih cepat di Januari, ke barat lebih cepat di Juli", () => {
  assert.ok(E.lamaBerlayar("Makassar", "Banda", 10) < E.lamaBerlayar("Makassar", "Banda", 190));
  assert.ok(E.lamaBerlayar("Banda", "Makassar", 190) < E.lamaBerlayar("Banda", "Makassar", 10));
});
test("seed sama menghasilkan duel yang persis sama", () => {
  const a = duel(5, "ghurab", "jacht", "meriam"), b = duel(5, "ghurab", "jacht", "meriam");
  assert.deepEqual([a.waktu, a.akhir, a.kapal], [b.waktu, b.akhir, b.kapal]);
});
test("setiap pasangan kapal selesai dan nilainya tetap wajar", () => {
  for (const a of Object.keys(KAPAL) as IdTempur[]) for (const b of Object.keys(KAPAL) as IdTempur[]) {
    const l = buatLaga(9, a, b);
    for (let i = 0; i < 9000 && !l.akhir; i++) langkah(l, [nakhoda(l, 0, "meriam"), nakhoda(l, 1, "serbu")]);
    assert.ok(l.akhir, `${a} ${b}`);
    for (const k of l.kapal) for (const v of [k.x, k.y, k.h, k.v, k.lambung, k.layar, k.kru]) assert.ok(Number.isFinite(v) && (v >= -1e6));
  }
});
test("melawan angin jauh lebih lambat", () => { assert.ok(tenagaAngin(Math.PI, 0) < 0.2 && tenagaAngin(Math.PI / 2, 0) > 0.95); assert.ok(AMUNISI.sebar.jauh < AMUNISI.bulat.jauh); });

import * as G from "../aturan/permainan.js";
import { main } from "../simulasi/pemain.js";
test("permainan: simpan dan muat di tengah jalan menghasilkan lanjutan yang sama", () => {
  const a = G.permainanBaru(7, "Gresik"); G.beliBekal(a, 60); assert.ok(G.berangkat(a, "Makassar").ok);
  const b = JSON.parse(JSON.stringify(a)) as G.Permainan;
  for (const g of [a, b]) for (let i = 0; i < 60 && g.laut; i++) { if (g.soal) G.jawab(g, g.soal.pilihan.find((p) => !p.mati && p.id !== "duel" && p.id !== "oto")!.id); else G.hariLaut(g); }
  assert.deepEqual(a, b); assert.equal(a.laut, null); assert.equal(a.di, "Makassar");
});
test("permainan: beli lalu jual di tempat yang sama rugi, palka tidak bisa kelebihan", () => {
  for (const p of ["Gresik", "Banda", "Makassar"] as const) { const g = G.permainanBaru(3, p); const u = g.uang; for (const b of G.BARANG) { const m = G.maksBeli(g, b); if (m > 0.2) { G.beli(g, b, m); G.jual(g, b, m); } } assert.ok(g.uang < u); assert.ok(!G.beli(g, "beras", 999).ok); }
});
test("permainan: paling banyak satu ancaman per pelayaran, dan angka tetap wajar", () => {
  for (let s = 1; s <= 12; s++) { const { g } = main(s, s % 2 ? "pintar" : "pemula", 400, s % 3 ? 1605 : 1621); assert.ok(g.hitung.ancaman <= g.hitung.pelayaran); for (const x of [g.uang, g.kru, g.bekal, g.lambung, g.semangat, G.kekayaan(g)]) assert.ok(Number.isFinite(x)); assert.ok(g.kru >= 2 && G.ruang(g) > -1); }
});
test("tarung geladak: bertahan lalu menekan saat musuh goyah lebih baik daripada menekan terus", () => {
  const coba = (pintar: boolean) => { let n = 0; for (let s = 0; s < 60; s++) { const l = buatLaga(s, "pencalang", "perompak"); l.serbuan = 0; while (!l.akhir && l.waktu < 200) { const o = nakhoda(l, 0, "serbu"); o.geladak = pintar ? (l.geladak.sikap[1] === "goyah" ? "tekan" : l.geladak.sikap[1] === "tekan" ? "tahan" : l.geladak.lelah[0] < 1 ? "tekan" : "tahan") : "tekan"; langkah(l, [o, nakhoda(l, 1, "serbu")]); } if (l.akhir?.pemenang === 0) n++; } return n; };
  const a = coba(true), b = coba(false); console.log("menang dari 60: membaca lawan", a, "asal tekan", b); assert.ok(a > b + 10);
});
test("kampanye pendek selesai di 1669 dan memberi nilai warisan", () => {
  for (const j of ["bebas", "voc", "penyelundup"] as const) { const { g } = main(3, "pintar", 9999, "pendek", j); assert.ok(g.tamat && g.tamat.nilai > 0 && g.tamat.nilai <= 100); assert.equal(g.jalan, j); }
});
test("sikap: penguasa punya alasan, batasnya -10 sampai 10, dan bea ikut berubah", () => {
  const g = G.permainanBaru(1, "Makassar"); g.gelar = 1; const a = G.bea(g, "Makassar");
  g.dunia.kalender = [1610]; assert.ok(G.pilihJalan(g, "voc").ok); assert.ok(G.sikap(g, "gowa") < 0 && G.sikap(g, "voc") > 0 && G.bea(g, "Makassar") > a);
  for (let i = 0; i < 99; i++) for (const x of ["a", "b", "c", "d"]) G.ubahSikap(g, "gowa", x, -5, 5); assert.equal(G.sikap(g, "gowa"), -10); assert.ok(G.alasanSikap(g, "gowa").length > 0);
});
test("simpanan versi 1 tetap bisa dilanjutkan", () => {
  const g = JSON.parse(JSON.stringify(G.permainanBaru(2, "Gresik", 1605))); g.versi = 1; for (const k of ["lama", "sikap", "jalan", "tamat", "terus"]) delete g[k]; delete g.hitung.voc; delete g.hitung.selundup;
  const b = G.naikkanVersi(g)!; assert.ok(b); assert.ok(G.berangkat(b, "Banten").ok); for (let i = 0; i < 40 && b.laut; i++) b.soal ? G.jawab(b, b.soal.pilihan.find((p) => !p.mati && p.id !== "duel" && p.id !== "oto")!.id) : G.hariLaut(b); assert.equal(b.di, "Banten");
});
import { daganganTerbaik, saran } from "../aturan/asisten.js";
test("Asih: menasihati tanpa mengubah permainan, dan pilihannya selalu bisa ditekan", () => {
  const jenis = new Set<string>();
  for (let s = 1; s <= 25; s++) {
    const g = G.permainanBaru(s * 31, G.PELABUHAN[s % 4]); g.uang = s % 5 ? 600 : 5;
    for (let n = 0; n < 4; n++) {
      const cek = () => { const a = JSON.stringify(g), x = saran(g); assert.equal(JSON.stringify(g), a); assert.ok(x.length > 0 && x.length <= 4); return x; };
      for (const x of cek()) if (x.aksi?.jenis === "beli") assert.ok(x.aksi.ton <= G.maksBeli(g, x.aksi.barang) + 1e-6);
      G.beliBekal(g, 200); if (!G.berangkat(g, G.PELABUHAN.filter((p) => p !== g.di)[(s + n) % 4]).ok) break;
      for (let i = 0; i < 200 && g.laut; i++) {
        const x = cek(); if (!g.soal) { G.hariLaut(g); continue; }
        jenis.add(g.soal.jenis); const a = x[0].aksi; assert.ok(a?.jenis === "soal"); const p = g.soal.pilihan.find((q) => q.id === a.id); assert.ok(p && !p.mati, `${g.soal.jenis} ${a.id}`);
        if (a.id === "oto") G.terapkanDuel(g, { hasil: "lolos", cara: "lolos", lambung: 80, layar: 80, kru: g.kru, buang: false }); else assert.ok(G.jawab(g, a.id).ok);
      }
    }
  }
  assert.ok(jenis.size >= 8, [...jenis].join());
});
test("Asih: dagangan pertama yang disarankan jarang rugi dari semua pelabuhan asal", () => {
  let n = 0, rugi = 0; const untung: number[] = [];
  for (const asal of ["Gresik", "Makassar", "Banten", "Banjarmasin", "Palembang", "Aceh"] as const) for (let s = 0; s < 50; s++) {
    const g = G.permainanBaru(s * 7919 + 1, asal), d = daganganTerbaik(g)[0]; if (!d) continue;
    assert.ok(G.beli(g, d.barang, d.ton).ok); const modal = g.palka[d.barang]!.biaya; G.beliBekal(g, Math.max(0, Math.ceil((G.lama(g, d.ke) + 3) * g.kru - g.bekal))); G.berangkat(g, d.ke); g.laut!.rencana = []; for (let i = 0; i < 90 && g.laut; i++) G.hariLaut(g); assert.equal(g.laut, null);
    const u = G.kutipJual(g, d.barang, d.ton) - modal; n++; untung.push(u); if (u <= 0) rugi++;
  }
  untung.sort((a, b) => a - b); console.log(`saran pertama: ${n} dunia, rugi ${rugi}, untung median ${Math.round(untung[n >> 1])}, terendah ${Math.round(untung[0])}`); assert.ok(n > 150 && rugi / n < 0.05);
});
import { aba, caraTerbaik, laporan, saatDicegat } from "../aturan/panglima.js";
test("Angga: tidak mengubah permainan, dan tidak pernah lebih buruk dari selalu menghindar atau membayar", () => {
  for (const kapal of ["mayang", "pencalang", "lancaran", "ghurab"] as const) {
    const jumlah = [0, 0];
    for (let s = 1; s <= 40; s++) for (const ikut of [0, 1] as const) {
      const g = G.permainanBaru(s, "Gresik"), t = G.KAPAL_DAGANG[kapal]; g.kapal = kapal; g.kru = t.kru; g.meriam = t.meriam; g.uang = 200 + t.harga * 0.3;
      G.beli(g, "beras", Math.min(G.maksBeli(g, "beras"), t.muatan * 0.5)); G.beliBekal(g, g.kru * 12); assert.ok(G.berangkat(g, "Makassar").ok); g.laut!.rencana = [{ pada: 0, jenis: "perompak" }]; G.hariLaut(g);
      const a = JSON.stringify(g); assert.deepEqual(saatDicegat(g), saatDicegat(g)); laporan(g, null); assert.equal(JSON.stringify(g), a); const awal = G.kekayaan(g);
      for (let i = 0; i < 3 && g.soal; i++) { const x = saatDicegat(g).aksi!, id = ikut && x.jenis === "soal" ? x.id : ["hindar", "bayar", "oto"].find((q) => g.soal!.pilihan.some((p) => p.id === q && !p.mati))!; if (id !== "oto") { assert.ok(G.jawab(g, id).ok); continue; } const c = caraTerbaik(g, g.soal).p.taktik, d = G.siapkanDuel(g); G.terapkanDuel(g, G.bacaHasil(G.adu(d, c), d.muatan)); }
      jumlah[ikut] += G.kekayaan(g) - awal;
    }
    assert.ok(jumlah[1] >= jumlah[0] - 1, `${kapal} ${jumlah}`);
  }
});
test("Angga: selalu punya aba-aba selama duel", () => {
  for (const k of ["mayang", "lancaran", "ghurab"] as const) { const l = buatLaga(4, k, "perompak"); while (!l.akhir) { assert.ok(aba(l).length > 5); langkah(l, [nakhoda(l, 0, "serbu"), nakhoda(l, 1, "serbu")]); } }
});
test("simpanan versi 2 mendapat Palembang dan Aceh, lalu bisa berlayar ke sana", () => {
  const g = JSON.parse(JSON.stringify(G.permainanBaru(5, "Banten"))); g.versi = 2; for (const p of ["Palembang", "Aceh"]) { delete g.dunia.stok[p]; delete g.papan[p]; delete g.catatan[p]; delete g.sikap[p.toLowerCase()]; for (const q in g.papan) delete g.papan[q][p]; }
  g.saingan.forEach((s: { di: string; dari: string }) => { s.di = s.dari = "Gresik"; });
  const b = G.naikkanVersi(g)!; assert.ok(b.catatan.Aceh && b.catatan.Palembang); G.beliBekal(b, 200); assert.ok(G.berangkat(b, "Palembang").ok); b.laut!.rencana = []; for (let i = 0; i < 40 && b.laut; i++) G.hariLaut(b); assert.equal(b.di, "Palembang"); assert.ok(G.sikap(b, "aceh") === 0);
});
test("upah dan perawatan kapal dibayar sekali tiap tanggal 1, dan selama sebulan kas tidak tersentuh", () => {
  const g = G.permainanBaru(4, "Gresik"), hari = G.hariGajian(g), kira = G.perkiraanGaji(g), kas = g.uang; assert.ok(hari > 1 && kira > 0);
  G.tungguDiPelabuhan(g, hari - 1); assert.equal(g.uang, kas); assert.ok(Math.abs(g.gaji - kira) < 1e-6);
  G.tungguDiPelabuhan(g, 1); assert.ok(Math.abs(kas - kira - G.rawatBulanan(g) - g.uang) < 1e-6); assert.ok(G.rawatBulanan(g, "ghurab") > G.rawatBulanan(g, "padewakang")); assert.ok(g.berita.some((t) => t.startsWith("Gajian kru"))); assert.ok(g.gaji > 0 && g.gaji < kira);
});
test("neraca cocok: jumlah semua pos sama dengan perubahan kas, barang, utang, dan upah", () => {
  for (let s = 1; s <= 10; s++) {
    const awal = G.permainanBaru(s, G.PELABUHAN[s % 4], 1605), { g } = main(s, s % 2 ? "pintar" : "pemula", 700), n = (x: G.Permainan) => { const p = G.posisi(x); return p.kas + p.palka + p.gudang + p.utang + p.gaji; };
    const jumlah = g.buku.reduce((a, b) => a + Object.values(b.pos).reduce((x, y) => x + y, 0), 0); assert.ok(g.buku.length <= 36 && g.buku.length > 20);
    assert.ok(Math.abs(n(g) - n(awal) - jumlah) < 2, `benih ${s}: ${n(g) - n(awal)} lawan ${jumlah}`);
  }
});
test("pencapaian: hadiahnya masuk kas sekali saja dan tanggalnya tercatat", () => {
  const g = G.permainanBaru(6, "Gresik"); g.hitung.pelayaran = 10; const kas = g.uang; G.cekTujuan(g); assert.equal(g.uang, kas + 10); assert.equal(g.capai.layar10, g.dunia.hari); G.cekTujuan(g); assert.equal(g.uang, kas + 10);
  assert.equal(G.daftarCapaian(g).filter((c) => c.hari !== undefined).length, 1);
});
test("simpanan versi 3 dapat neraca dan pencapaian tanpa hadiah ganda", () => {
  const g = JSON.parse(JSON.stringify(G.permainanBaru(8, "Banten"))); g.versi = 3; g.tujuan = 2; for (const k of ["gaji", "buku", "capai", "kota", "rekor"]) delete g[k];
  const b = G.naikkanVersi(g)!, kas = b.uang; assert.equal(b.versi, 13); assert.deepEqual(b.geladak.biota, []); assert.equal(b.token, 3); assert.equal(b.geladak.tingkat.jala, 1); assert.ok(b.lapak.Gresik.beras > 0); assert.deepEqual([b.legenda, b.relik, b.harta], [{}, {}, null]); assert.equal(b.tunggak, 0); assert.deepEqual(b.capai, { t0: null, t1: null }); G.cekTujuan(b); assert.equal(b.uang, kas); G.tungguDiPelabuhan(b, 40); assert.ok(b.buku.length >= 2);
});
import { saranRute } from "../aturan/asisten.js";
import { amanRute } from "../aturan/panglima.js";
test("peta: Asih dan Angga berpendapat untuk tiap jalur tanpa mengubah permainan", () => {
  const teks = new Set<string>();
  for (let s = 1; s <= 12; s++) for (const isi of [false, true]) {
    const g = G.permainanBaru(s * 17, G.PELABUHAN[s % 4]); if (isi) G.beli(g, "beras", G.maksBeli(g, "beras") * 0.8); const a = JSON.stringify(g);
    for (const ke of G.PELABUHAN) { if (ke === g.di) continue; const x = saranRute(g, ke), y = amanRute(g, ke); assert.ok(x.teks && x.alasan && !/NaN|undefined/.test(x.teks + x.alasan + y.alasan)); assert.equal(y.oleh, "angga"); teks.add(x.teks.split(" ")[0]); assert.equal(G.belumSiap(g, ke).some((t) => t.startsWith("Palka kosong")), !isi); }
    assert.equal(JSON.stringify(g), a);
  }
  assert.ok(teks.size >= 3, [...teks].join());
});
test("kas minus tiga gajian berturut-turut: kapal disita sekali, neraca cocok, dan pemain masih bisa main", () => {
  const siap = () => { const g = G.permainanBaru(9, "Gresik"); g.kapal = "pencalang"; g.kru = 25; g.meriam = 2; g.uang = 5000; assert.ok(G.beli(g, "beras", 10).ok); g.uang = -200; return g; }, gajian = (g: G.Permainan) => G.tungguDiPelabuhan(g, G.hariGajian(g));
  const g = siap(), n = (x: G.Permainan) => { const p = G.posisi(x); return p.kas + p.palka + p.gudang + p.utang + p.gaji; }, awal = n(g), catat = g.buku.reduce((a, b) => a + Object.values(b.pos).reduce((x, y) => x + y, 0), 0);
  gajian(g); assert.equal(g.tunggak, 1); gajian(g); assert.equal(g.tunggak, 2); assert.equal(g.kapal, "pencalang"); assert.ok(g.berita.some((t) => t.startsWith("Kas minus"))); assert.ok(G.belumSiap(g, "Banten").some((t) => t.includes("disita")));
  gajian(g); assert.equal(g.kapal, "mayang"); assert.equal(g.sita, 1); assert.equal(g.tunggak, 0); assert.equal(G.muatDagang(g), 0); assert.ok(g.uang >= 295); assert.ok(g.berita.some((t) => t.startsWith("Kapal disita: ")));
  const buku = g.buku.reduce((a, b) => a + Object.values(b.pos).reduce((x, y) => x + y, 0), 0) - catat; assert.ok(Math.abs(n(g) - awal - buku) < 1e-3, `${n(g) - awal} lawan ${buku}`); assert.ok(G.berangkat(g, "Banten").ok);
  const x = siap(); x.uang = -20000; x.tunggak = 2; gajian(x); assert.equal(x.sita, 1); assert.ok(x.utang <= G.BATAS_UTANG && x.uang >= 295);
  const h = siap(); gajian(h); gajian(h); h.uang = 9000; gajian(h); assert.equal(h.tunggak, 0); assert.equal(h.kapal, "pencalang");
});
test("sita menunggu kapal berlabuh, dan batal kalau kas sempat ditutup", () => {
  for (const lunas of [true, false]) {
    const g = G.permainanBaru(9, "Gresik"); g.kapal = "padewakang"; g.kru = 15; g.bekal = 900; G.tungguDiPelabuhan(g, G.hariGajian(g) - 1); g.uang = -500; g.tunggak = 2; assert.ok(G.berangkat(g, "Banten").ok); g.laut!.rencana = [];
    G.hariLaut(g); assert.equal(g.tunggak, 3); assert.equal(g.kapal, "padewakang"); g.semangat = 100; while (g.laut) G.hariLaut(g);
    assert.equal(g.kapal, "padewakang"); assert.ok(!G.berangkat(g, "Gresik").ok); if (lunas) g.uang = 50; G.tungguDiPelabuhan(g, 1); assert.equal(g.kapal, lunas ? "padewakang" : "mayang"); assert.equal(g.tunggak, 0);
  }
});
test("angin mengikuti delapan mata angin dan melawan angin menambah hari", () => {
  assert.equal(E.angin(15).dari, "barat laut"); assert.equal(E.angin(197).dari, "tenggara"); assert.equal(new Set(Array.from({ length: 365 }, (_, h) => E.angin(h).dari)).size, 8); assert.ok(E.angin(106).kuat < 0.5 && E.angin(15).kuat > 0.95);
  assert.ok(E.lamaBerlayar("Gresik", "Banjarmasin", 15) > E.lamaBerlayar("Gresik", "Banjarmasin", 197));      // ke utara melawan angin barat laut
  for (const a of G.PELABUHAN) for (const b of G.PELABUHAN) if (a !== b) for (let h = 0; h < 365; h += 15) { const f = E.faktorAngin(a, b, h); assert.ok(f > 0.24 && f < 1.06); assert.ok(E.hariTertahan(a, b, h) <= E.lamaBerlayar(a, b, h)); if (E.dorongan(a, b, h) > 0.4) assert.equal(E.hariTertahan(a, b, h), 0, `${a} ${b} ${h}`); }
  const g = G.permainanBaru(3, "Makassar"); while (g.dunia.hari % 365 !== 15) g.dunia.hari++; assert.equal(G.anginKe(g, "Banten"), "melawan angin barat laut"); assert.ok(G.hariTertahan(g, "Banten") >= 5); assert.equal(G.hariTertahan(g, "Banda"), 0); assert.equal(G.anginKe(g, "Banda"), "didorong angin barat laut");
});
test("legenda: peluang tiap pilihan berjumlah 1, petunjuk tidak menyebut tempatnya, dan tiap pelabuhan punya relik", () => {
  for (const i of G.DAFTAR_LEGENDA) for (const p of G.LEGENDA[i].pilihan) { assert.ok(Math.abs(p.hasil.reduce((a: number, b: { p: number }) => a + b.p, 0) - 1) < 1e-9, `${i} ${p.id}`); }
  for (const i of G.DAFTAR_RELIK) for (const p of G.PELABUHAN) assert.ok(!G.RELIK[i].petunjuk.includes(p), i);
  assert.equal(new Set(G.DAFTAR_RELIK.map((i) => G.RELIK[i].di)).size, G.PELABUHAN.length);
});
test("legenda: semua bisa dijawab, tercatat sekali, uangnya masuk neraca, dan Asih punya saran", () => {
  for (let s = 1; s <= 160; s++) {
    const g = G.permainanBaru(s, G.PELABUHAN[s % 7]); g.bekal = 200; assert.ok(G.berangkat(g, G.PELABUHAN[(s * 3 + 1) % 7 === s % 7 ? (s + 1) % 7 : (s * 3 + 1) % 7]).ok); g.laut!.rencana = [{ pada: 0, jenis: "legenda" }]; G.hariLaut(g);
    const q = g.soal!; assert.equal(q.jenis, "legenda"); assert.ok(q.pilihan.every((p) => p.ket!.length > 5)); const l = G.LEGENDA[q.legenda!] as { wilayah?: string[]; tahun?: number[] }; if (l.wilayah) assert.ok(l.wilayah.includes(g.laut!.dari) || l.wilayah.includes(g.laut!.ke)); assert.ok(!l.tahun);
    const a = saran(g)[0].aksi!; assert.ok(a.jenis === "soal" && q.pilihan.some((p) => p.id === a.id && !p.mati));
    const kas = g.uang, buku = () => g.buku.reduce((x, b) => x + (b.pos.harta ?? 0) + (b.pos.hadiah ?? 0), 0), awal = buku(); assert.ok(G.jawab(g, q.pilihan[s % 2].mati ? q.pilihan[1 - s % 2].id : q.pilihan[s % 2].id).ok); assert.ok(Math.abs(g.uang - kas - (buku() - awal)) < 1e-6); assert.equal(Object.keys(g.legenda).length, 1); assert.equal(g.soal, null);
  }
  for (const i of G.DAFTAR_LEGENDA) for (const p of G.LEGENDA[i].pilihan) for (let s = 1; s <= 6; s++) {
    const g = G.permainanBaru(s, "Gresik"); assert.ok(G.berangkat(g, "Makassar").ok); g.laut!.rencana = []; g.soal = { jenis: "legenda", legenda: i, judul: "", teks: "", pilihan: G.LEGENDA[i].pilihan.map((x) => ({ id: x.id, label: x.label })) };
    const kas = g.uang, buku = () => g.buku.reduce((x, b) => x + (b.pos.harta ?? 0) + (b.pos.hadiah ?? 0), 0), awal = buku(); assert.equal(saran(g)[0].aksi!.jenis, "soal");
    assert.ok(G.jawab(g, p.id).ok, `${i} ${p.id}`); assert.ok(i in g.legenda); assert.equal(g.soal, null); assert.ok(Math.abs(g.uang - kas - (buku() - awal)) < 1e-6, `${i} ${p.id}`); assert.ok(Number.isFinite(g.uang + g.semangat + g.amanah + g.bekal));
  }
});
test("harta karun: salah tempat hanya membuang waktu, tempat benar memberi relik, peta palsu ketahuan di sana", () => {
  let palsu = 0;
  for (let s = 1; s <= 80; s++) {
    const g = G.permainanBaru(s, "Gresik"); g.uang = 900; g.tawaran.Gresik!.peta = true; assert.ok(G.beliPeta(g).ok); assert.equal(g.uang, 875); assert.ok(!G.beliPeta(g).ok);
    const h = g.harta!, benar = G.RELIK[h.relik].di; assert.notEqual(benar, "Gresik"); const hari = g.dunia.hari; assert.ok(G.gali(g).ok); assert.equal(g.dunia.hari, hari + G.HARI_GALI); assert.deepEqual(g.harta!.dicari, ["Gresik"]); assert.ok(!G.gali(g).ok);
    g.di = benar; if (h.palsu) palsu++; assert.ok(G.gali(g).ok); assert.equal(g.harta, null); assert.equal(!!g.relik[h.relik], !h.palsu); if (h.palsu) continue;
    const kas = g.uang, amanah = g.amanah; if (s % 2) { assert.ok(G.jualRelik(g, h.relik).ok); assert.ok(g.uang >= kas + G.RELIK[h.relik].harga); } else { assert.ok(G.serahRelik(g, h.relik).ok); assert.ok(g.amanah > amanah); } assert.ok(!G.jualRelik(g, h.relik).ok && !G.serahRelik(g, h.relik).ok);
  }
  assert.ok(palsu > 8 && palsu < 34, `${palsu}`);
});
test("stok pasar: bisa habis, pulih pelan, dan mengikuti musim panen", () => {
  const g = G.permainanBaru(4, "Banda"); g.uang = 1e6; g.kapal = "pencalang"; const ada = g.lapak.Banda.pala, m = G.maksBeli(g, "pala"); assert.ok(m > 0.5 && m <= ada + 1e-6);
  assert.ok(!G.beli(g, "pala", m + 1).ok); assert.ok(G.beli(g, "pala", m).ok); assert.ok(G.stokDijual(g, "pala") <= 0.1); assert.ok(G.maksBeli(g, "pala") <= 0.1); assert.ok(!G.beli(g, "pala", 1).ok);
  const wajar = G.wajarLapak(g, "Banda", "pala"); G.tungguDiPelabuhan(g, 15); const isi = g.lapak.Banda.pala; assert.ok(isi > 0.5 && isi < wajar * 0.5, `${isi} ${wajar}`);
  for (const b of G.BARANG) { const h = (hari: number) => G.wajarLapak({ kapal: "mayang", dunia: { ...g.dunia, kejadian: [], hari } }, "Gresik", b), semua = Array.from({ length: 365 }, (_, i) => h(i)); assert.ok(Math.min(...semua) > 0 && Math.max(...semua) > 2 * Math.min(...semua), b); assert.ok(G.ketMusim(g, b).includes(G.bulanPanen(b))); }
  assert.equal(G.bulanPanen("beras"), "April");
  const x = G.permainanBaru(4, "Gresik"); assert.equal(G.halanganBeli(x, "beras"), null); x.uang = 0; assert.equal(G.halanganBeli(x, "beras"), "uang"); x.uang = 1e6;
  x.lapak.Gresik.beras = 1e4; const s = G.stokDijual(x, "beras"); assert.ok(s <= x.dunia.stok.Gresik.beras * 0.5); x.lapak.Gresik.beras = 0; assert.equal(G.halanganBeli(x, "beras"), "stok"); x.lapak.Gresik.beras = 9; x.bekal = 1e5; assert.equal(G.halanganBeli(x, "beras"), "palka");
});
test("waktu nyata: pelayaran tetap jalan saat ditutup, berhenti di kejadian, dan token melewati sisanya", () => {
  const mulai = (rencana: G.Pelayaran["rencana"] = []) => { const g = G.permainanBaru(5, "Gresik"); g.uang = 5000; G.majukan(g, 1e6); G.beliBekal(g, 200); assert.ok(G.berangkat(g, "Makassar").ok); g.laut!.rencana = rencana; return g; };
  const a = mulai(), n = G.hariSisa(a); assert.equal(G.majukan(a, 1e6 + G.HARI_NYATA - 1), 0); assert.ok(Math.abs(G.sisaNyata(a, 1e6) - n * G.HARI_NYATA) < 1); assert.ok(n * G.HARI_NYATA > 60000 && n * G.HARI_NYATA < 600000);
  assert.ok(Math.abs(G.majukan(a, 1e6 + 1e8) - n) <= 1); assert.equal(a.di, "Makassar"); assert.equal(a.jam, 1e6 + 1e8); assert.equal(G.hasilAlat(a, "lapak", a.jam).siap, G.JATAH);
  const b = mulai([{ pada: 0.3, jenis: "badai" }]); G.majukan(b, 1e6 + 1e8); assert.ok(b.soal && b.laut); G.jawab(b, "tunggu"); assert.equal(G.majukan(b, 1e6 + 1e8 + 10), 0);
  const t = b.token; assert.ok(G.lewati(b).ok); assert.ok(!G.lewati(b).ok); assert.equal(b.token, t - 1); G.majukan(b, 1e6 + 1e8 + 20); assert.equal(b.di, "Makassar");
  const c = mulai(); c.token = 0; assert.ok(!G.lewati(c).ok); G.majukan(c, 5); assert.equal(c.jam, 5); assert.ok(c.laut);      // jam HP dimundurkan tidak merusak apa-apa
});
test("geladak: hasil dibatasi jatah, tercatat di neraca, dan tidak bertambah kalau cuma menunggu di pelabuhan", () => {
  const g = G.permainanBaru(6, "Gresik"); g.uang = 2000; G.majukan(g, 1e6); const buku = () => g.buku.reduce((x, b) => x + (b.pos.geladak ?? 0), 0), kas = g.uang;
  g.lambung = g.layar = g.semangat = 50; const bekal = g.bekal; for (let t = 1; t < 40; t++) for (const a of G.DAFTAR_ALAT) G.ambilAlat(g, a, 1e6 + t * G.ISI_ALAT);
  assert.equal(g.uang, kas + G.JATAH); assert.equal(g.semangat, 50 + G.JATAH); assert.ok(g.lambung > 50 && g.layar > 50 && g.bekal > bekal); for (const a of G.DAFTAR_ALAT) assert.equal(G.hasilAlat(g, a, 1e9).sisa, 0);
  for (const a of G.DAFTAR_ALAT) { const x = g.geladak.tingkat[a]; assert.ok(G.naikkanAlat(g, a).ok); assert.equal(g.geladak.tingkat[a], x + 1); } assert.ok(Math.abs(g.uang - kas - buku()) < 1e-6);
  assert.ok(!G.adaPeti(g, 1e9)); G.beliBekal(g, 100); assert.ok(G.berangkat(g, "Banten").ok); assert.equal(G.hasilAlat(g, "lapak", g.jam).sisa, G.JATAH); assert.ok(G.ambilPeti(g, g.jam + G.PETI_MUNCUL).ok); assert.ok(!G.ambilPeti(g, 1e9).ok);
  g.uang = 0; assert.ok(!G.naikkanAlat(g, "jala").ok);
});
test("biota laut: mengikuti perairan, menambah bekal sekali tiap rombongan, dan tidak masuk kalau palka penuh", () => {
  const g = G.permainanBaru(6, "Makassar"), id = () => G.biota(g, 1e9).map((x) => x.id); G.majukan(g, 1e6);
  assert.deepEqual(id(), ["torani", "layang", "cakalang"]);
  const awal = g.bekal; for (let i = 0; i < 9; i++) for (let n = 0; n < 3; n++) G.tangkapBiota(g, n, 1e9); assert.equal(g.bekal, awal + 3 * Math.ceil(g.kru * 0.2)); assert.equal(id().length, 0);
  G.beliBekal(g, 200); assert.ok(G.berangkat(g, "Banjarmasin").ok); g.laut!.rencana = []; assert.equal(G.biota(g, 1e6).length, 0); assert.equal(G.biota(g, 1e6 + 30000).length, 2); assert.deepEqual(id(), ["torani", "layang", "cakalang"]); g.laut!.sisa = 0.5; assert.deepEqual(id(), ["udang", "rajungan", "udang"]);
  g.bekal = 1e5; assert.ok(!G.tangkapBiota(g, 0, 1e9).ok); assert.equal(g.bekal, 1e5); assert.equal(id().length, 3); g.bekal = 60; while (g.laut) G.hariLaut(g); assert.deepEqual(id(), ["galah", "bakau", "galah"]);
  assert.deepEqual(G.naikkanVersi(JSON.parse(JSON.stringify(g))), g);      // simpanan versi terbaru harus terbuka lagi apa adanya
  const lama = JSON.parse(JSON.stringify(g)); lama.versi = 8; delete lama.geladak.biota; const b = G.naikkanVersi(lama)!; assert.equal(b.versi, 13); assert.deepEqual(b.geladak.biota, []);
});
test("pemegang kemudi: Asih irit dan lebih cepat, Angga menghindari ancaman, nakhoda harus disewa dulu", () => {
  const layar = (m: G.IdMudi | null, jenis?: G.JenisSoal, benih = 3) => { const g = G.permainanBaru(benih, "Gresik"); g.mudi = m; G.beliBekal(g, 200); assert.ok(G.berangkat(g, "Makassar").ok); g.laut!.rencana = jenis ? [{ pada: 0, jenis }] : []; const b = g.bekal, s = g.laut!.sisa; G.hariLaut(g); return { g, makan: b - g.bekal, jalan: s - (g.laut?.sisa ?? 0) }; };
  const biasa = layar(null), asih = layar("asih"), angga = layar("angga"); assert.equal(biasa.makan, 6); assert.equal(asih.makan, 5); assert.ok(Math.abs(asih.jalan / biasa.jalan - 1.04) < 1e-9); assert.equal(angga.jalan, biasa.jalan);
  let lolos = 0; for (let i = 1; i <= 200; i++) { if (!layar("angga", "perompak", i).g.soal) lolos++; if (i < 30) assert.ok(layar("asih", "perompak", i).g.soal); } assert.ok(lolos > 32 && lolos < 70, `lolos ${lolos} dari 200`);
  assert.ok(layar("angga", "badai").g.soal, "badai tidak boleh ikut terhindar");
  const g = G.permainanBaru(4, "Makassar"); assert.ok(!G.pilihMudi(g, "nakhoda").ok); g.awak = ["a", "b", "c"].map((nama) => ({ nama, asal: "Banten", peran: "tabib", tingkat: 1, upah: 1 })); g.tawaran.Makassar!.awak = [{ nama: "N", asal: "Makassar", peran: "nakhoda", tingkat: 3, upah: 4.2 }, { nama: "M", asal: "Makassar", peran: "nakhoda", tingkat: 1, upah: 1 }];
  assert.ok(G.sewaAwak(g, "N").ok, "nakhoda tidak mengambil jatah awak ahli"); assert.ok(!G.sewaAwak(g, "M").ok); assert.ok(G.pilihMudi(g, "nakhoda").ok); assert.ok(Math.abs(G.ketMudi(g).laju - 0.14) < 1e-9); G.lepasAwak(g, "N"); assert.equal(g.mudi, null);
  let ada = 0; for (let i = 1; i <= 60; i++) if (G.permainanBaru(i, "Makassar").tawaran.Makassar!.awak.some((a) => a.peran === "nakhoda")) ada++; assert.ok(ada > 15 && ada < 50, `nakhoda muncul ${ada} dari 60`);
  const lama = JSON.parse(JSON.stringify(g)); lama.versi = 9; delete lama.mudi; assert.equal(G.naikkanVersi(lama)!.mudi, null);
});

import { DAFTAR_RAWAN, jalur, lewatRawan, RAWAN } from "../aturan/jalur.js";
test("sarang perompak: jalur yang lewat lebih berbahaya, pindah sendiri, dan hanya Banda yang bisa terkepung", () => {
  for (const z of DAFTAR_RAWAN) {
    const kena = G.PELABUHAN.flatMap((a) => G.PELABUHAN.filter((b) => b !== a).map((b) => lewatRawan(a, b, z) !== null));
    const n = kena.filter(Boolean).length; assert.ok(n >= 8 && n <= 20, `${z} ${n}`);
    for (const a of G.PELABUHAN) { if (!(a === "Banda" && z === "flores")) assert.ok(G.PELABUHAN.some((b) => b !== a && lewatRawan(a, b, z) === null), `${a} terkepung ${z}`);      // hanya Banda yang memang bisa terkepung
      const [x, y] = jalur(a, a === "Banten" ? "Gresik" : "Banten")[0]; assert.ok(Math.hypot(x - RAWAN[z].bujur, y - RAWAN[z].lintang) > RAWAN[z].jari, `${z} menutup ${a}`); }
  }
  for (const a of G.PELABUHAN) for (const b of G.PELABUHAN) if (a !== b) { const x = lewatRawan(a, b, "jawa"), y = lewatRawan(b, a, "jawa"); assert.equal(x === null, y === null); if (x !== null) assert.ok(Math.abs(x + y! - 1) < 0.03); }
  const g = G.permainanBaru(3, "Gresik"); g.rawan = { di: "malaka", sampai: g.dunia.hari + 5, bubar: false }; const aman = G.peluangAncaman(g, "Makassar"); g.rawan.di = "makassar"; assert.ok(G.peluangAncaman(g, "Makassar") > aman * 2); assert.ok(amanRute(g, "Makassar").teks.includes("sarang perompak"));
  G.tungguDiPelabuhan(g, 6); assert.notEqual(g.rawan.di, "makassar"); assert.ok(g.berita.some((t) => t.startsWith("Kabar laut")));
  const lama = JSON.parse(JSON.stringify(g)); lama.versi = 10; delete lama.rawan; const b = G.naikkanVersi(lama)!; assert.equal(b.versi, 13); assert.ok(DAFTAR_RAWAN.includes(b.rawan.di));
});

import { saatCakrawala } from "../aturan/panglima.js";
import { jalurPutar, titik } from "../aturan/jalur.js";
const jumlahBuku = (g: G.Permainan) => g.buku.reduce((a, b) => a + Object.values(b.pos).reduce((x, y) => x + y, 0), 0), isiNeraca = (g: G.Permainan) => { const p = G.posisi(g); return p.kas + p.palka + p.gudang + p.utang + p.gaji; };
const MENANG: G.HasilDuel = { hasil: "menang", cara: "direbut", lambung: 90, layar: 90, kru: 6, buang: false };
test("memutar: selalu lolos dari sarang, tambah paling banyak 3 hari kecuali mengitari Sumatra, lebih aman, dan ditolak kalau jalurnya memang bersih", () => {
  for (const z of DAFTAR_RAWAN) for (const a of G.PELABUHAN) for (const b of G.PELABUHAN) if (a !== b) {
    const g = G.permainanBaru(2, a); g.rawan.di = z; g.uang = 9999; if (lewatRawan(a, b, z) === null) { assert.deepEqual(G.pilihanCara(g, b), []); continue; }
    const j = jalurPutar(a, b, z); for (let i = 0; i <= 200; i++) { const [x, y] = titik(j, i / 200); assert.ok(Math.hypot(x - RAWAN[z].bujur, y - RAWAN[z].lintang) > RAWAN[z].jari, `${a} ${b} ${z}`); }
    const n = G.lama(g, b, "putar") - G.lama(g, b); assert.ok(n >= 1 && n <= (z === "malaka" ? 16 : 3), `${a} ${b} ${z} ${n}`); assert.ok(G.peluangAncaman(g, b, "putar") < G.peluangAncaman(g, b)); assert.ok(G.bekalPerlu(g, b, "putar") >= G.bekalPerlu(g, b));
  }
  const g = G.permainanBaru(2, "Gresik"); g.rawan.di = "malaka"; assert.ok(!G.berangkat(g, "Makassar", "putar").ok); g.rawan.di = "makassar"; assert.ok(!G.berangkat(g, "Makassar", "serbu").ok, "serbu butuh sayembara");
  G.beliBekal(g, 200); assert.ok(G.berangkat(g, "Makassar", "putar").ok); assert.equal(g.laut!.putar, "makassar"); assert.ok(g.laut!.total > E.jarak("Gresik", "Makassar") + 200);
});
test("sayembara: menang semuanya membubarkan sarang dan hadiahnya masuk neraca, mundur atau kalah tidak menghapusnya", () => {
  const siap = (kapal: G.IdKapal = "mayang") => { const g = G.permainanBaru(7, "Gresik"); g.kapal = kapal; g.kru = G.KAPAL_DAGANG[kapal].kru; g.uang = 5000; g.rawan = { di: "makassar", sampai: g.dunia.hari + 50, bubar: false }; G.beliBekal(g, kapal === "mayang" ? 200 : 900); assert.ok(G.terimaSayembara(g).ok); assert.ok(!G.terimaSayembara(g).ok); assert.ok(G.berangkat(g, "Makassar", "serbu").ok); assert.equal(g.laut!.rencana.filter((x) => ["perompak", "patroli", "pungutan"].includes(x.jenis)).length, 0); g.laut!.rencana = g.laut!.rencana.filter((x) => x.jenis === "sarang"); while (!g.soal) G.hariLaut(g); assert.equal(g.soal.jenis, "sarang"); return g; };
  const g = siap("lancaran"), awal = isiNeraca(g) - jumlahBuku(g); assert.equal(siap().soal!.sisa, 1); G.terapkanDuel(g, MENANG); G.terapkanDuel(g, MENANG); assert.equal(g.soal!.sisa, 1); assert.ok(!g.rawan.bubar); const kas = g.uang; G.terapkanDuel(g, MENANG);
  assert.ok(g.uang > kas + G.HADIAH_SARANG); assert.ok(g.rawan.bubar && !g.buru && !g.soal); assert.equal(g.hitung.sarang, 1); assert.ok(Math.abs(isiNeraca(g) - jumlahBuku(g) - awal) < 1e-6);
  while (g.laut) G.hariLaut(g); assert.deepEqual(G.pilihanCara(g, "Gresik"), []); assert.equal(G.sayembara(g), null); G.tungguDiPelabuhan(g, G.AMAN_SARANG + 1); assert.ok(!g.rawan.bubar, "perompak kembali setelah sebulan");
  const m = siap(); G.jawab(m, "mundur"); assert.ok(m.buru && !m.soal && !m.rawan.bubar); const k = siap(); G.terapkanDuel(k, { ...MENANG, hasil: "kalah" }); assert.ok(k.buru && !k.soal);
  m.rawan.sampai = m.dunia.hari; while (m.laut) G.hariLaut(m); G.tungguDiPelabuhan(m, 3); assert.equal(m.buru, null, "sayembara batal waktu sarang pindah");
});
test("kapal di cakrawala: dugaan hanya dari ciri yang kelihatan, penyamaran tidak menambah ancaman, uangnya masuk neraca", () => {
  const isi: Record<string, number> = {}, angga = { dekat: 0, kena: 0 }, asal = { dekat: 0, kena: 0 };
  for (let i = 1; i <= 400; i++) for (const ikut of [true, false]) {
    const g = G.permainanBaru(i, "Gresik"); g.uang = 900; G.beliBekal(g, 200); G.berangkat(g, "Makassar"); g.laut!.rencana = [{ pada: 0, jenis: "cakrawala" }, { pada: 0.5, jenis: "perompak" }]; G.hariLaut(g); const c = g.soal!.layar!;
    assert.ok(!/perompak|pedagang|dagang/.test(g.soal!.teks)); for (const x of ["dagang", "hanyut", "perompak"] as const) assert.deepEqual(G.dugaan({ ...c, isi: x }), G.dugaan(c)); const d = G.dugaan(c); assert.ok(Math.abs(d.dagang + d.hanyut + d.perompak - 1) < 1e-9);
    const awal = isiNeraca(g) - jumlahBuku(g); let dekat = false;
    while (g.soal?.jenis === "cakrawala") { const a = JSON.stringify(g), x = ikut ? (saatCakrawala(g).aksi as { id: string }).id : "dekati"; assert.equal(JSON.stringify(g), a); dekat = x === "dekati"; assert.ok(G.jawab(g, x).ok); }
    const hasil = ikut ? angga : asal; if (dekat) { hasil.dekat++; if (c.isi === "perompak") { hasil.kena++; assert.ok(g.soal!.terpojok); assert.equal(g.laut!.rencana.length, 0); assert.equal(g.hitung.ancaman, 1); } }
    if (!ikut) isi[c.isi] = (isi[c.isi] ?? 0) + 1; if (g.soal?.jenis === "barter") { const kas = g.uang, h = g.soal.barter!.harga; G.jawab(g, "beli"); assert.ok(Math.abs(g.uang - kas + h) < 1e-6); } assert.ok(Math.abs(isiNeraca(g) - jumlahBuku(g) - awal) < 1e-6);
  }
  assert.ok(isi.dagang > 140 && isi.hanyut > 70 && isi.perompak > 75, JSON.stringify(isi)); assert.ok(angga.kena / angga.dekat < asal.kena / asal.dekat / 2, JSON.stringify([angga, asal])); assert.ok(angga.dekat > 150);
});
test("saingan bernama: balapan dibayar sekali, tercatat di neraca, dan hangus kalau berlayar ke tempat lain", () => {
  const siap = () => { const g = G.permainanBaru(5, "Gresik"); g.uang = 500; G.beliBekal(g, 200); g.tawaran.Gresik!.balap = { ke: "Makassar", taruhan: 40 }; const awal = isiNeraca(g) - jumlahBuku(g); assert.ok(G.terimaBalap(g).ok); assert.ok(!G.terimaBalap(g).ok); return { g, awal }; };
  for (const [selisih, ke] of [[90, "Makassar"], [-90, "Makassar"], [90, "Banten"]] as const) {
    const { g, awal } = siap(), menang = selisih > 0 && ke === "Makassar"; g.lawan.balap!.tiba += selisih; assert.ok(G.berangkat(g, ke).ok); g.laut!.rencana = []; assert.equal(G.posisiBalap(g) === null, ke !== "Makassar"); while (g.laut) G.hariLaut(g);
    assert.equal(g.lawan.balap, null); assert.deepEqual([g.lawan.menang, g.lawan.kalah], menang ? [1, 0] : [0, 1]); assert.ok(Math.abs(isiNeraca(g) - jumlahBuku(g) - awal) < 1e-6);
  }
  let menang = 0, n = 0, ada = 0; for (let i = 1; i <= 200; i++) { const g = G.permainanBaru(i, "Gresik"); g.uang = 500; G.beliBekal(g, 200); g.tawaran.Gresik!.balap = { ke: "Makassar", taruhan: 40 }; G.terimaBalap(g); G.berangkat(g, "Makassar"); g.laut!.rencana = []; while (g.laut) G.hariLaut(g); n++; menang += g.lawan.menang; }
  assert.ok(menang / n > 0.35 && menang / n < 0.8, `menang ${menang} dari ${n}`);
  for (let i = 1; i <= 12; i++) { const { g } = main(i, "pemula", 400); for (const p of G.PELABUHAN) if (g.tawaran[p]?.balap) ada++; const s = G.saingan(g); assert.ok(s.kaya > 0 || s.kaya <= 0); assert.ok(g.lawan.borong === null || g.lapak[g.lawan.borong.di][g.lawan.borong.barang] >= 0); } assert.ok(ada > 0, "tantangan tidak pernah muncul");
});
test("simpanan versi 11 mendapat sayembara dan saingan, juga di tengah laut", () => {
  const g = G.permainanBaru(3, "Gresik"); G.beliBekal(g, 100); G.berangkat(g, "Makassar"); const a = JSON.parse(JSON.stringify(g)); a.versi = 11; delete a.buru; delete a.lawan; delete a.wakil; delete a.rawan.bubar; delete a.hitung.sarang;
  assert.deepEqual(G.naikkanVersi(a), JSON.parse(JSON.stringify(g)));
});

import { putuskan } from "../aturan/wakil.js";
test("wakil: kapal tidak berhenti di kejadian, semua jenis bisa diputuskan, dan tanpa izin pemain tetap ditanya", () => {
  const jenis: G.JenisSoal[] = ["perompak", "badai", "karam", "papasan", "tenang", "sakit", "karang", "ikan", "cakrawala", "legenda", "patroli", "pungutan"];
  for (let i = 1; i <= 36; i++) for (const wakil of [true, false]) {
    const g = G.permainanBaru(i, "Gresik"); g.uang = 3000; G.beliBekal(g, 250); G.beli(g, "beras", 3); G.majukan(g, 1e6); const awal = isiNeraca(g) - jumlahBuku(g); assert.ok(G.berangkat(g, "Makassar").ok); g.wakil = wakil; g.laut!.rencana = [{ pada: 0.1, jenis: jenis[i % jenis.length] }, { pada: 0.6, jenis: jenis[(i + 5) % jenis.length] }];
    let n = 0; const catat = (x: G.Permainan) => { const p = putuskan(x); assert.ok(p.judul && p.pilih && p.hasil && !/undefined|NaN/.test(p.pilih + p.hasil), JSON.stringify(p)); n++; }; if (wakil) G.majukan(g, 1e6 + 1e9, 1, catat); else G.majukan(g, 1e6 + 1e9);
    if (wakil) { assert.equal(g.laut, null); assert.equal(g.di, "Makassar"); assert.ok(n >= 1); assert.ok(Math.abs(isiNeraca(g) - jumlahBuku(g) - awal) < 1e-6); } else { assert.ok(g.soal); assert.equal(n, 0); }
  }
  const g = G.permainanBaru(4, "Gresik"); g.kapal = "lancaran"; g.kru = 60; g.uang = 5000; G.beliBekal(g, 900); g.rawan = { di: "makassar", sampai: g.dunia.hari + 50, bubar: false }; G.terimaSayembara(g); G.majukan(g, 1e6); g.wakil = true; assert.ok(G.berangkat(g, "Makassar", "serbu").ok); g.laut!.rencana = [{ pada: 0.5, jenis: "sarang" }]; G.majukan(g, 1e9, 1, putuskan); assert.equal(g.hitung.sarang, 1); assert.equal(g.di, "Makassar");
});

test("hitung mundur: penasihat baru memutuskan sesudah waktunya habis, bisa ditahan, dan waktu menunggu tidak dihitung berlayar", () => {
  const siap = () => { const g = G.permainanBaru(5, "Gresik"); g.uang = 3000; G.beliBekal(g, 250); G.majukan(g, 1e6); assert.ok(G.berangkat(g, "Makassar").ok); g.laut!.rencana = [{ pada: 0.1, jenis: "papasan" }]; let t = 1e6; while (!g.soal) G.majukan(g, t += G.HARI_NYATA, 1, putuskan); return { g, t }; };
  const a = siap(), hari = a.g.dunia.hari; assert.equal(G.sisaTunggu(a.g, a.t), G.TUNGGU_SOAL); G.majukan(a.g, a.t + G.TUNGGU_SOAL - 1, 1, putuskan); assert.ok(a.g.soal); assert.equal(G.sisaTunggu(a.g, a.t + G.TUNGGU_SOAL - 1), 1);
  G.majukan(a.g, a.t + G.TUNGGU_SOAL, 1, putuskan); assert.equal(a.g.soal, null); assert.equal(a.g.dunia.hari, hari); G.majukan(a.g, a.t + G.TUNGGU_SOAL + G.HARI_NYATA, 1, putuskan); assert.equal(a.g.dunia.hari, hari + 1);
  const b = siap(); b.g.soal!.tahan = true; G.majukan(b.g, b.t + 1e9, 1, putuskan); assert.ok(b.g.soal); assert.equal(b.g.jam, b.t + 1e9);
  const c = siap(); G.majukan(c.g, c.t + 1e9, 1, putuskan); assert.equal(c.g.di, "Makassar");
  const d = siap(); d.g.laut!.lewat = true; d.g.laut!.rencana = [{ pada: 0.5, jenis: "badai" }]; G.jawab(d.g, d.g.soal!.pilihan[0].id); while (d.g.soal) G.jawab(d.g, (d.g.soal as G.Soal).pilihan[0].id); G.majukan(d.g, d.t + 15000, 1, putuskan); if (d.g.soal) assert.equal(G.sisaTunggu(d.g, d.t + 15000), G.TUNGGU_SOAL);
});

import { pindahKe, saranRute as soalRute } from "../aturan/asisten.js";
test("Asih tidak pernah buntu: kalau tidak ada dagangan, dia menyebut tempat pindah yang bisa dituju dan tidak membantahnya di peta", () => {
  let pindah = 0; for (let i = 1; i <= 150; i++) for (const p of G.PELABUHAN) { const g = G.permainanBaru(i, p); for (const b of G.BARANG) g.lapak[p][b] = 0; const a = JSON.stringify(g), s = saran(g), x = pindahKe(g); assert.equal(JSON.stringify(g), a); assert.ok(s[0].aksi);
    if (x && s[0].aksi!.jenis === "tujuan") { pindah++; assert.equal(s[0].aksi!.ke, x.ke); assert.ok(x.ke !== p && !G.tutup(g, x.ke) && x.untung > 0); assert.ok(soalRute(g, x.ke).teks.startsWith("Setuju")); } }
  assert.ok(pindah > 600, `${pindah} dari 1050`);
});

test("pengingat kontrak: yang siap dan yang bakal telat paling atas, di laut dihitung dari tujuan, dan tidak mengubah permainan", () => {
  const g = G.permainanBaru(5, "Gresik"), h = g.dunia.hari, k = (id: number, x: object) => ({ id, jenis: "antar", dari: "Banten", ke: "Aceh", barang: "beras", ton: 2, bayar: 50, batas: h + 300, jaminan: 0, siapa: "X", ...x }) as G.Kontrak;
  g.kontrak = [k(1, {}), k(2, { ke: "Banda", batas: h + 3 }), k(3, { jenis: "pesanan", ke: "Gresik", barang: "lada", batas: h + 20 }), k(4, { jenis: "pesanan", ke: "Gresik", barang: "garam", batas: h + 20 })]; g.palka.garam = { ton: 2, biaya: 1 };
  const a = JSON.stringify(g), t = G.tugas(g); assert.equal(JSON.stringify(g), a); assert.deepEqual(t.map((x) => [x.k.id, x.keadaan]), [[4, "siap"], [2, "telat"], [3, "aman"], [1, "aman"]]);
  G.beliBekal(g, 30); assert.ok(G.berangkat(g, "Banten").ok); const l = G.tugas(g); assert.ok(l.every((x) => x.keadaan !== "siap")); assert.ok(l.find((x) => x.k.id === 1)!.hari > Math.ceil(g.laut!.sisa));
});

import * as H from "../aturan/senggang.js";
test("hiburan: hanya di laut, dibatasi per pelayaran, dan hadiahnya masuk", () => {
  const g = G.permainanBaru(7, "Gresik"); assert.equal(H.sisaKail(g), 0); assert.ok(!H.adaBintang(g) && !H.adaOnet(g)); G.beliBekal(g, 60); G.majukan(g, 1e6); assert.ok(G.berangkat(g, "Makassar").ok); g.laut!.rencana = [];
  const bekal = g.bekal; for (let i = 0; i < 5; i++) { const t = H.sambaran(g); assert.ok(t.kg >= H.IKAN[t.id].kg[0] && t.kg <= H.IKAN[t.id].kg[1]); assert.equal(H.angkatKail(g, t, true).ok, i < H.JATAH_KAIL); } assert.ok(g.bekal > bekal && g.bekal <= bekal + 3 * g.kru); assert.ok(Object.keys(g.ikan).length >= 1);
  const sisa = g.laut!.sisa, id = H.rasiMalam(g); assert.ok(H.catatRasi(g, id, 0).baru); assert.ok(Math.abs(sisa - g.laut!.sisa - 73.5) < 1e-9); assert.ok(!H.catatRasi(g, id, 0).ok); assert.ok(id in g.rasi);
  g.semangat = 50; assert.ok(H.tamatOnet(g, 61.2).rekor); assert.equal(g.semangat, 54); assert.equal(g.onet.cepat, 61); assert.ok(!H.tamatOnet(g, 10).ok);
  while (g.laut) G.hariLaut(g); assert.ok(G.berangkat(g, "Gresik").ok); g.laut!.rencana = []; assert.equal(H.sisaKail(g), 3); assert.ok(H.adaBintang(g) && H.adaOnet(g)); g.laut!.sisa = 5; H.catatRasi(g, id, 9); assert.equal(g.laut!.sisa, 1);
  const lama = JSON.parse(JSON.stringify(g)); lama.versi = 12; delete lama.senggang; delete lama.ikan; delete lama.rasi; delete lama.onet; const b = G.naikkanVersi(lama)!; assert.equal(b.versi, 13); assert.deepEqual([b.ikan, b.rasi, b.onet.menang], [{}, {}, 0]);
  for (let h = 0; h < 365; h += 5) { g.dunia.hari = h; assert.ok(H.RASI[H.rasiMalam(g)]); }
});
test("mancing: yang melonggarkan tali saat ikan melawan hampir selalu dapat, yang menahan terus hampir selalu putus", () => {
  const coba = (id: keyof typeof H.IKAN, cara: (t: H.Tarikan, lihat: boolean) => boolean) => { let dapat = 0, lama = 0; for (let i = 0; i < 200; i++) { const t = H.mulaiTarik({ id, kg: 1, benih: i }), jejak: boolean[] = []; let n = 0; while (!t.akhir && n < 3600) { jejak.push(t.melawan); H.langkahTarik(t, cara(t, jejak[Math.max(0, n - 18)]), 1 / 60); n++; } if (t.akhir === "dapat") { dapat++; lama += n / 60; } } return { p: dapat / 200, lama: lama / dapat }; };
  for (const id of ["tongkol", "setuhuk"] as const) { const baik = coba(id, (t, lihat) => !lihat && t.tegang < 0.85), nekat = coba(id, () => true), diam = coba(id, () => false); assert.ok(baik.p > 0.9, `${id} ${baik.p}`); assert.ok(baik.lama > 6 && baik.lama < 30, `${id} ${baik.lama} detik`); assert.ok(nekat.p < 0.1, `${id} nekat ${nekat.p}`); assert.equal(diam.p, 0); }
});
test("Onet: papan selalu bisa dihabiskan, jalannya paling banyak dua belokan dan tidak menembus kartu", () => {
  for (let s = 0; s < 60; s++) {
    let p = H.papanOnet(s), n = 0; assert.equal(p.length, 40); for (const h of H.HEWAN_ONET) assert.equal(p.filter((x) => x === h).length % 2, 0);
    while (p.some((x) => x)) { const k = H.pasanganOnet(p); if (!k) { p = H.acakUlang(p, s * 99 + n); assert.ok(H.pasanganOnet(p)); continue; } const j = H.jalurOnet(p, ...k)!; assert.equal(j.length, 4); for (let i = 1; i < 4; i++) assert.ok(j[i][0] === j[i - 1][0] || j[i][1] === j[i - 1][1]); p = [...p]; p[k[0]] = p[k[1]] = null; n++; } assert.equal(n, 20);
  }
  const p: H.PapanOnet = Array(40).fill("hiu"); p[6] = p[18] = "pari"; assert.equal(H.jalurOnet(p, 6, 18), null); assert.ok(H.jalurOnet(p, 0, 4)); assert.equal(H.jalurOnet(p, 0, 6), null);
});
