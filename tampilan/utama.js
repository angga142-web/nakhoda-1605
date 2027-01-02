import * as G from "./aturan/permainan.js";
import { KAPAL } from "./aturan/perang.js";
import { buatPeta } from "./peta.js";
import { lukis, siapkanTekstur, pelabuhan, kabin, ruangan, TITIK_KOTA, TITIK_KABIN, ikonBarang } from "./lukis.js";
import { adegan, gambarRelik } from "./legenda.js";
import { asih } from "./asih.js";
import { angga } from "./angga.js";
import { saingan } from "./saingan.js";
import { teropong } from "./teropong.js";
import { saran, saranRute } from "./aturan/asisten.js";
import { putuskan } from "./aturan/wakil.js";
import { amanRute, laporan, mendesak, caraTerbaik } from "./aturan/panglima.js";
import { siapkan, buatKemudi } from "./kemudi.js";
import { buatDermaga } from "./dermaga.js";
import * as H from "./aturan/senggang.js";
import { mancing, bintang, onet } from "./senggang.js";
import { gambarIkan, gambarKartu, gambarRasi } from "./hewan.js";

const $ = (i) => document.getElementById(i), rp = G.rp, ton = G.fmtTon, KUNCI = "nakhoda-1605-simpanan";
const tenang = matchMedia("(prefers-reduced-motion:reduce)").matches, besar = (s) => s[0].toUpperCase() + s.slice(1);
const ikon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const NAV = [["kota", "Kota", "M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6"], ["pasar", "Pasar", "M12 3v17M7 20h10M4 7h16M4 7l-2.5 6h5zM20 7l-2.5 6h5z"], ["palka", "Palka", "M3 8l9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5M12 13v9"], ["kapal", "Kapal", "M2 15h20l-3 5H6zM12 15V3M12 4c5 2 6 6 5 9h-5M9 13H5c0-3 2-5 4-6"], ["kontrak", "Bandar", "M6 3h11v14a3 3 0 0 0 3 3H8a3 3 0 0 1-3-3V6M9 8h5M9 12h5"], ["kedai", "Kedai", "M5 8h11v12H5zM16 11h3v6h-3M5 8c0-4 4-4 5-3 3-2 6 0 6 3M9 12v5M12 12v5"], ["kabin", "Kabin", "M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14"]];
/** Tiap ruang: judul, gambar latar, dan tombol menu yang menyala. */
const RUANGAN = { pasar: ["Pasar", "pasar"], kapal: ["Galangan", "kapal"], kontrak: ["Syahbandar", "kontrak"], kedai: ["Kedai", "kedai"], palka: ["Palka", "palka"], catatan: ["Buku harga", "kabin"], neraca: ["Neraca", "kabin"], capai: ["Pencapaian", "kabin"], legenda: ["Legenda", "kabin"], gelar: ["Gelar dan tujuan", "kabin"], surat: ["Surat dan sikap", "kabin"] };
let g = null, u = { tab: "pasar", ke: null, barang: null, mode: "beli", ton: 0, lukisan: false, asal: "Gresik", lama: "sedang", bisu: false, atas: "kota", dilaut: "dek", mundur: 0 }, taksiran = null, catatan = [], frame = null;

/* ---------- simpanan ---------- */
let basi = false; // tab lain sudah menyimpan; tab ini tidak boleh menimpanya
const simpan = () => { if (basi) return; try { localStorage.setItem(KUNCI, JSON.stringify(g)); } catch {} };
const muat = () => { try { const s = G.naikkanVersi(JSON.parse(localStorage.getItem(KUNCI))); if (s) G.kekayaan(s); return s; } catch { return null; } };

/* ---------- catatan uji: menit main per tanggal, hanya di HP ini sampai penguji mengirimnya sendiri ---------- */
const KUNCI_UJI = "nakhoda-1605-uji"; let detik = 0;
const muatUji = () => { try { return JSON.parse(localStorage.getItem(KUNCI_UJI)) ?? {}; } catch { return {}; } };
function hitungMain(dt) { if (!g || document.hidden || (detik += dt) < 10) return; const c = muatUji(), h = new Date().toLocaleDateString("sv"); c[h] = (c[h] ?? 0) + detik / 60; detik = 0; try { localStorage.setItem(KUNCI_UJI, JSON.stringify(c)); } catch {} }
const teksUji = () => `Nakhoda 1605, catatan main\n${Object.entries(muatUji()).map(([h, m]) => `${h}: ${Math.max(1, Math.round(m))} menit`).join("\n")}${g ? `\n${g.hitung.pelayaran} pelayaran, kekayaan ${rp(G.kekayaan(g))} perak` : ""}`;

/* ---------- kabar singkat ---------- */
function kabar(t, buruk) {
  if (!t) return; const d = document.createElement("div"); d.textContent = t; if (buruk) d.style.background = "#7a2a3a"; $("kabar").append(d);
  while ($("kabar").children.length > 3) $("kabar").firstChild.remove(); setTimeout(() => d.remove(), 2600 + t.length * 28);
}
function kabarkan() {
  while (g.berita.length) { const t = g.berita.shift().replace(/Saingan lo/g, sapa("saingan")); const j = t.match(/^(\d{4}|Kapal disita|Menang balapan|Kalah balapan|Sarang bubar|Kas minus [\d.]+ perak): (.*)$/s); if (j) { bukaTirai(`${j[1].endsWith("balapan") ? `<div class="sosok saing"><span>${saingan(j[1][0] === "M" ? "waspada" : "senang")}</span><div><h2>${j[1]}</h2><small>${nama("saingan")}</small></div></div>` : `<h2>${j[1]}</h2>`}<p style="font-size:18px;margin-top:10px">${j[2]}</p><button class="utama" data-a="tutup">Lanjut</button>`); return; } kabar(t); }
  if (g.tamat && !g.terus && !g.laut) { const w = g.tamat, j = g.jalan ? G.JALAN[g.jalan] : null; bukaTirai(`<h2>${w.julukan}</h2><p style="margin-top:8px;font-size:18px">Tahun 1669, Makassar jatuh dan zaman lo selesai. Warisan ${w.nilai} dari 100${j ? ` sebagai ${j.nama.toLowerCase()}` : ""}.</p>${bar("Kekayaan", (w.kaya / 45) * 100, `${w.kaya}/45`)}${bar(j && g.jalan !== "bebas" ? "Jalan" : "Sahabat", (w.khusus / 35) * 100, `${w.khusus}/35`)}${bar("Amanah", (w.nama / 20) * 100, `${w.nama}/20`)}<p class="redup" style="margin-top:12px">${rp(G.kekayaan(g))} perak, ${g.hitung.pelayaran} pelayaran, ${g.hitung.kontrak} kontrak.</p><button class="utama" data-a="keAwal">Mulai kampanye baru</button><button class="lain" data-a="terus">Terus berlayar</button>`); }
}
const bukaTirai = (h, depan = false) => { $("tirai").firstElementChild.innerHTML = h; $("tirai").classList.toggle("depan", depan); $("judul").hidden = !depan; $("tirai").hidden = false; $("tirai").firstElementChild.scrollTop = 0; }, tutupTirai = () => { $("tirai").hidden = $("judul").hidden = true; if (g) kabarkan(); };

/* ---------- bagian atas dan rute ---------- */
const tgl = (h = g.dunia.hari) => G.tanggal(h, g.dunia.kalender);
const kapalku = () => KAPAL[g.kapal];
/** Cara menempuh jalur yang lewat sarang perompak. Kembali ke jalur biasa kalau pilihannya tidak berlaku di sini. */
const caraku = () => (u.ke && G.pilihanCara(g, u.ke).includes(u.cara) ? u.cara : "lurus");
const butuhBekal = () => (u.ke ? G.bekalPerlu(g, u.ke, caraku()) : 0);
function gambarAtas() {
  $("uang").innerHTML = `<svg viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="12" fill="#8d959b"/><circle cx="13" cy="12.3" r="11.3" fill="#e8ecee"/><circle cx="13" cy="12.3" r="8.6" fill="none" stroke="#9aa3a9" stroke-width="1.4"/><path d="M8 14h10l-2 3h-6zM13 14V7l4 5h-4" fill="#79838a"/></svg>${rp(g.uang)} perak`; $("uang").className = g.uang < 0 ? "minus" : "";
  $("waktu").innerHTML = `${tgl()}<small>${G.GELAR[g.gelar].nama}</small>`;
  const t = G.TUJUAN[g.tujuan]; $("tuju").textContent = `${g.laut || u.atas === "peta" ? G.musim(g.dunia.hari) : `${g.di}, ${G.musim(g.dunia.hari).toLowerCase()}`}${t && !g.kontrak.length && (g.laut || u.atas !== "peta") ? `. Tujuan: ${t.teks[0].toLowerCase()}${t.teks.slice(1)}` : ""}`;
  const d = G.tugas(g), a = d[0]; $("tugas").hidden = !a || !!g.soal; if (!a) return;
  $("tugas").className = a.keadaan; $("tugas").innerHTML = `${ikon(IKON_TUGAS[a.k.jenis])}<span>${a.k.ke}: ${a.k.jenis === "penumpang" ? `${Math.round(a.k.ton / 0.4)} penumpang` : `${ton(a.k.ton)} ${a.k.barang}`}<small>${ketTugas(a)}</small></span>${d.length > 1 ? `<i>+${d.length - 1}</i>` : ""}`;
}
/* Pengingat kontrak yang selalu terlihat (diminta Angga), karena kontraknya sering lupa diantar. */
const IKON_TUGAS = { antar: "M3 8l9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5M12 13v9", penumpang: "M12 4a3.5 3.5 0 1 1 0 7a3.5 3.5 0 0 1 0-7M5 21c0-5 3-7 7-7s7 2 7 7", pesanan: "M10 4a6 6 0 1 1 0 12a6 6 0 0 1 0-12M14.5 14.5L21 21" };
const ketTugas = (a) => a.keadaan === "siap" ? "Siap diserahkan di sini" : a.sisa < 0 ? "Sudah lewat batas" : `Sisa ${a.sisa} hari${!a.ada ? ", barang belum ada" : a.keadaan === "telat" ? ", bakal telat" : a.hari ? `, jalan ${a.hari} hari` : ""}`;
/** Waktu nyata sampai tujuan, kalau tidak ada kejadian yang menahan. */
const jamSisa = () => { const d = Math.ceil(G.sisaNyata(g, Date.now()) / 1000); return `${Math.floor(d / 60)}:${String(d % 60).padStart(2, "0")}`; };
const balapan = () => { const p = G.posisiBalap(g); return p === null ? null : Math.abs(p) < 0.04 ? `Balapan: seimbang dengan ${sapa("saingan")}` : `Balapan: ${p > 0 ? "lo di depan" : `${sapa("saingan")} di depan`}`; };
const BAHAYA_CARA = { lurus: "Lewat sarang", putar: "Memutar", serbu: "Serbu sarang" };
function gambarRute() {
  const r = $("rute");
  if (g.laut) {
    const v = g.laut, h = g.dunia.hari - v.berangkat;
    r.innerHTML = `<div><b>${v.ke}, sampai <span id="sisa">${jamSisa()}</span></b><br><small>${balapan() ?? `Hari ke-${h}, ${G.anginKe(g, v.ke, v.dari)}${v.tunda ? ", tertahan" : ""}`}</small><div class="jejak" style="--n:${maju() * 100}%"></div></div><button data-a="mudi">Kemudi<small style="display:block;line-height:1;color:var(--redup)">${namaMudi()}</small></button><button data-a="lewati">Lewati<small style="display:block;line-height:1;color:var(--redup)">1 token, punya ${g.token}</small></button>`; return;
  }
  const dipeta = u.atas === "peta", kurang = butuhBekal(), tutup = u.ke && G.tutup(g, u.ke), tahan = u.ke ? G.hariTertahan(g, u.ke) : 0;
  const ket = u.ke ? `<div><b>${u.ke}</b>, ${tutup ? "ditutup" : `${G.lama(g, u.ke, caraku())} hari${kurang > 0 ? `, bekal ${rp(Math.max(1, kurang * G.HARGA_BEKAL))}` : ""}`}<br><small>${tahan ? `<span class="tahan">+${tahan} hari ${G.anginKe(g, u.ke)}</span>` : G.anginKe(g, u.ke)}, bahaya ${G.bahaya(g, u.ke, caraku())}</small></div>` : `<div><b>Mau ke mana?</b><br><small>${dipeta ? "Ketuk pelabuhan di peta" : `Lo di ${g.di}`}</small></div>`;
  if (!dipeta) { r.innerHTML = `${ket}<button class="utama" data-a="atas:peta">Buka peta</button>`; return; }
  // Berlayar hanya ada di sini, dan sengaja tidak di tempat tombol Buka peta tadi supaya ketukan ganda tidak memberangkatkan kapal.
  const cara = u.ke && !tutup ? G.pilihanCara(g, u.ke) : [];
  const [a, j] = nasihatPeta(), kartu = (s, k, muka) => `<button class="bisik ${k === "angga" ? "jaga" : ""}" data-a="${k}"><span>${muka(s.nada)}</span><span>${s.teks}<small>${s.alasan}</small></span></button>`;
  r.innerHTML = `<div class="nasihat">${kartu(a, "asih", asih)}${kartu(j, "angga", angga)}</div>${cara.length ? `<div class="cara" role="group" aria-label="Cara lewat">${cara.map((c) => `<button data-a="cara:${c}" aria-pressed="${caraku() === c}">${BAHAYA_CARA[c]}<small>${G.lama(g, u.ke, c)} hari${c === "serbu" ? ", duel" : `, dicegat ${Math.round(G.peluangDicegat(g, u.ke, c) * 100)}%`}</small></button>`).join("")}</div>` : ""}${u.ke ? `<button class="utama" data-a="berangkat" ${tutup ? "disabled" : ""}>Berlayar</button>` : ""}${ket}<button data-a="tab:pasar">Pasar</button>`;
}
/** Di peta keduanya berpendapat: Asih soal untung, Angga soal bahaya. */
const nasihatPeta = () => [u.ke ? daftarSaran[0] : daftarSaran.find((s) => !s.oleh) ?? { teks: "Pilih pelabuhan di peta.", alasan: "Nanti gue hitung untungnya.", nada: "biasa" }, u.ke ? amanRute(g, u.ke, caraku()) : mendesak(g)[0] ?? { teks: "Ketuk satu pelabuhan.", alasan: "Gue hitung risiko di jalurnya.", nada: "biasa" }];

/* ---------- nama penasihat: boleh diganti pemain, disimpan di luar permainan supaya berlaku di semua simpanan ---------- */
const NAMA = { asih: "Asih Isyana", angga: "Angga Wirayuda", saingan: "Sura Jenggala" }, KUNCI_NAMA = "nakhoda-1605-nama", aman = (t) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
let namaBaru = {}; try { namaBaru = JSON.parse(localStorage.getItem(KUNCI_NAMA)) ?? {}; } catch {}
const nama = (k) => aman(namaBaru[k] || NAMA[k]), sapa = (k) => nama(k).split(" ")[0];
/* ---------- Asih Isyana: sarannya dihitung di aturan/asisten.ts ---------- */
/** Langkah pertama pemain baru. Hilang setelah penjualan pertama. */
function petunjuk() {
  if (g.hitung.laba !== 0 || g.hitung.pelayaran > 1 || g.soal || g.laut || !G.muatDagang(g)) return null;
  if (g.hitung.pelayaran) return null;
  return { teks: "Barang sudah masuk palka.", alasan: `Lihat isinya di menu Palka. Kalau siap, buka peta${u.ke ? "" : ", pilih pelabuhan,"} lalu tekan Berlayar. Bekal dibeli otomatis.`, nada: "senang", aksi: { jenis: "peta" } };
}
let daftarSaran = [];
const susunSaran = () => { if (!g.laut && u.atas === "peta" && u.ke) return (daftarSaran = [saranRute(g, u.ke), ...saran(g)].slice(0, 4)); const p = petunjuk(); return (daftarSaran = p ? [p] : saran(g)); };
const namaMudi = () => ({ asih: sapa("asih"), angga: sapa("angga"), nakhoda: "Nakhoda" })[g.mudi] ?? "Sendiri";
const labelAksi = (a) => ({ beli: "Siapkan", jual: "Siapkan", tujuan: `Lihat ${a.ke} di peta`, tab: `Buka ${RUANGAN[a.tab]?.[0].toLowerCase()}`, soal: "Lakukan", peta: "Buka peta" }[a.jenis]);
const mukaSaran = (s) => (s.oleh === "angga" ? angga : asih)(s.nada), namaSaran = (s) => sapa(s.oleh ?? "asih");
/** Potongan kecil di dalam ruang. Diketuk untuk melihat semua saran. */
const bisik = () => { const jaga = u.tab === "kapal" && !g.laut, s = jaga ? mendesak(g)[0] ?? { oleh: "angga", teks: "Kapal siap berlayar.", alasan: "Ketuk gue buat laporan keamanan lengkap.", nada: "senang" } : daftarSaran[0], r = s.oleh === "angga"; return `<button class="bisik ${r ? "jaga" : ""}" data-a="${r ? "angga" : "asih"}"><span>${mukaSaran(s)}</span><span>${s.teks}<small>${s.alasan}</small></span></button>`; };
function gambarAsih(atas) {
  const s = daftarSaran[0], e = $("asih"); e.hidden = atas === "ruang" || (atas === "peta" && !g.laut) || !!g.soal; if (e.hidden) { e.innerHTML = ""; return; }
  const oleh = s.oleh === "angga" ? "angga" : "asih", hub = atas === "kota";
  const muka = `<button class="muka" data-a="${hub ? oleh : "asih"}" aria-label="Tanya ${hub ? namaSaran(s) : sapa("asih")}">${hub ? mukaSaran(s) : asih(s.oleh ? "biasa" : s.nada)}</button>`;
  e.innerHTML = hub ? `${muka}<div class="balon"><b>${s.teks}</b><small>${s.alasan}</small><div class="tombol">${s.aksi ? `<button class="utama" data-a="turuti:0">${labelAksi(s.aksi)}</button>` : ""}${daftarSaran.length > 1 ? `<button data-a="asih">Saran lain</button>` : ""}</div></div>` : muka;
}
const sosok = (nada, isi) => `<div class="sosok"><span>${asih(nada)}</span><div><h2>${nama("asih")}</h2>${isi}</div></div>`;
/** Tombol Angga selalu ada di kota, kabin, peta, dan laut. Bingkainya merah kalau ada yang harus dibereskan. */
function gambarJaga(atas) { const e = $("jaga"), n = mendesak(g).length; e.hidden = atas === "ruang" || (atas === "peta" && !g.laut) || !!g.soal; e.className = n ? "awas" : ""; e.setAttribute("aria-label", `Tanya ${(namaBaru.angga || NAMA.angga).split(" ")[0]} soal keamanan${n ? `, ${n} hal harus dibereskan` : ""}`); const k = n ? "waspada" : "biasa"; if (e.dataset.k !== k) { e.dataset.k = k; e.innerHTML = angga(k); } }

/* ---------- pasar ---------- */
const untungPerTon = (b) => { const c = G.perkiraanJual(g, b, 1, u.ke); return c === null ? null : c - (g.palka[b]?.ton ? g.palka[b].biaya / g.palka[b].ton : G.kutipBeli(g, b, 1)); };
const batasTon = (b) => (u.mode === "beli" ? Math.min(G.maksBeli(g, b), Math.floor(Math.max(0, G.ruang(g) - butuhBekal() * G.BERAT_BEKAL) * 10) / 10) : u.mode === "jual" ? g.palka[b]?.ton ?? 0 : u.mode === "simpan" ? Math.min(g.palka[b]?.ton ?? 0, G.MUAT_GUDANG) : Math.min(g.gudang[g.di]?.isi[b]?.ton ?? 0, Math.max(0, G.ruang(g))));
function teksAtur(b) {
  const t = u.ton; if (!(t > 0)) return u.mode === "beli" ? { stok: ["Stok habis", "Tunggu stoknya terisi lagi, atau beli barang lain."], palka: ["Palka penuh", "Jual atau simpan barang dulu supaya ada ruang."], uang: ["Uang tidak cukup", `Kas lo ${rp(g.uang)} perak. Jual barang di palka, atau pinjam ke saudagar di menu Kapal.`] }[G.halanganBeli(g, b)] ?? ["Palka disisakan untuk bekal", "Sisa ruangnya perlu untuk bekal ke tujuan."] : ["Kosong", ""];
  if (u.mode === "beli") { const h = G.kutipBeli(g, b, t), j = u.ke ? G.perkiraanJual(g, b, t, u.ke) : null; return [`Beli ${ton(t)}, ${rp(h)} perak`, j === null ? "" : `Perkiraan di ${u.ke}: <b class="${j > h ? "plus" : "minus"}">${j > h ? "untung" : "rugi"} ${rp(Math.abs(j - h))}</b>, sebelum upah kru`]; }
  if (u.mode === "jual") { const h = G.kutipJual(g, b, t), x = g.palka[b], m = (x.biaya / x.ton) * t; return [`Jual ${ton(t)}, ${rp(h)} perak`, `Modal ${rp(m)}, <b class="${h > m ? "plus" : "minus"}">${h > m ? "untung" : "rugi"} ${rp(Math.abs(h - m))}</b>`]; }
  return [`${u.mode === "simpan" ? "Simpan" : "Ambil"} ${ton(t)}`, ""];
}
function atur(b) {
  const m = batasTon(b), gd = g.gudang[g.di], mode = [["beli", "Beli"], ["jual", "Jual"]].concat(gd ? [["simpan", "Simpan"], ["ambil", "Ambil"]] : []);
  u.ton = Math.min(u.ton || m, m); const [a, k] = teksAtur(b);
  return `<div class="atur"><div class="segm">${mode.map(([i, n]) => `<button data-a="mode:${i}" aria-pressed="${u.mode === i}">${n}</button>`).join("")}</div>
  <input type="range" id="geser" min="0" max="${m}" step="0.1" value="${u.ton}" ${m > 0 ? "" : "disabled"} aria-label="Jumlah ton">
  ${u.mode === "beli" ? `<p class="redup" style="margin:0 0 6px">${G.ketMusim(g, b)}</p>` : ""}<div class="ujung"><p id="kira" class="redup">${k}</p><button data-a="bagi:0.5">½</button><button data-a="bagi:1">Semua</button></div><button class="utama" id="laksana" data-a="laksana" ${u.ton > 0 ? "" : "disabled"}>${a}</button></div>`;
}
function pasar() {
  const c = u.ke && g.catatan[u.ke], umur = c ? g.dunia.hari - c.hari : 0, gd = g.gudang[g.di], cap = G.KAPAL_DAGANG[g.kapal].muatan;
  return `<div class="bar" style="grid-template-columns:52px 1fr auto"><span>Palka</span><i style="--n:${Math.min(100, (G.beban(g) / cap) * 100)}%"></i><span>${ton(Math.max(0, G.ruang(g)))} kosong</span></div>
  <div class="kepala" style="margin-top:10px"><span>Barang</span><span>Di sini</span><span>${u.ke ? `${u.ke === "Banjarmasin" ? "Banjar" : u.ke}` : "Tujuan"}</span><span>Untung per ton</span></div>
  ${G.BARANG.map((b) => { const p = g.palka[b], sini = g.catatan[g.di].harga[b], x = u.ke ? untungPerTon(b) : null; return `<div class="brg ${u.barang === b ? "buka" : ""}"><button data-a="barang:${b}" aria-expanded="${u.barang === b}"><span class="nama">${ikonBarang(b)}<span>${besar(b)}${p ? `<small class="plus">${ton(p.ton)} di palka</small>` : G.gelapDi(g, g.di, b) ? `<small class="minus">selundupan</small>` : ""}</span></span><span>${rp(sini)}${(() => { const n = G.stokDijual(g, b); return `<small style="text-align:right" class="${n < 0.1 ? "minus" : "redup"}">${n < 0.1 ? "habis" : ton(n)}</small>`; })()}</span><span>${c ? rp(c.harga[b]) : "?"}</span><span class="${x > 0 ? "plus" : "redup"}">${x === null ? "" : (x > 0 ? "+" : "−") + rp(Math.abs(x))}</span></button>${u.barang === b ? atur(b) : ""}</div>`; }).join("")}
  <p class="redup" style="margin-top:8px">Angka kecil di bawah harga adalah stok yang dijual. Kalau diborong, butuh dua bulan lebih buat penuh lagi. ${c ? `Harga ${u.ke} dari kabar ${umur < 1 ? "hari ini" : `${umur} hari lalu`}. Harga perak per ton, bea di sini ${Math.round(G.bea(g, g.di) * 100)}%.` : "Pilih tujuan di peta untuk membandingkan harga."}</p>
  <div class="kartu sisi"><div><b>Gudang</b><br><small>${gd ? `Sampai ${tgl(gd.sampai)}. Isi: ${G.BARANG.filter((b) => gd.isi[b]).map((b) => `${b} ${ton(gd.isi[b].ton)}`).join(", ") || "kosong"}` : `Simpan barang sambil menunggu harga naik. Muat ${G.MUAT_GUDANG} ton.`}</small></div><button data-a="sewaGudang">${gd ? "Perpanjang" : "Sewa"} ${G.SEWA_GUDANG}</button></div>`;
}

/* ---------- palka: semua barang pemain, di kapal dan di gudang ---------- */
function palka() {
  const cap = G.KAPAL_DAGANG[g.kapal].muatan, darat = !g.laut, isi = G.BARANG.filter((b) => g.palka[b]), titip = g.kontrak.filter((k) => k.jenis !== "pesanan"), gudang = G.PELABUHAN.filter((p) => g.gudang[p]);
  const bagian = [["Dagangan", G.muatDagang(g), "#f2a65a"], ["Titipan", G.muatKontrak(g), "#2fb6c4"], ["Meriam", g.meriam * G.BERAT_MERIAM, "#8d9ab8"], ["Bekal", g.bekal * G.BERAT_BEKAL, "#6f8f3c"]].filter((x) => x[1] >= 0.05);
  const barang = (b, x, ket, tombol) => `<div class="kartu sisi"><span class="nama">${ikonBarang(b)}<span><b>${besar(b)}, ${ton(x.ton)}</b><br><small>${ket}</small></span></span>${tombol}</div>`;
  return `<div class="kartu"><div class="sisi"><b>${kapalku().nama} muat ${cap} ton</b><small>${ton(Math.max(0, G.ruang(g)))} kosong</small></div><div class="muatan">${bagian.map(([, n, w]) => `<i style="width:${Math.min(100, (n / cap) * 100)}%;background:${w}"></i>`).join("")}</div><div class="legenda">${bagian.map(([n, x, w]) => `<span><i style="background:${w}"></i>${n} ${ton(x)}</span>`).join("")}</div></div>
  <h3>Dagangan di kapal</h3>${isi.length ? isi.map((b) => { const x = g.palka[b], modal = `Modal ${rp(x.biaya)} perak`; if (!darat || G.tutup(g, g.di)) return barang(b, x, modal, ""); const h = G.kutipJual(g, b, x.ton), l = h - x.biaya; return barang(b, x, `${modal}. Laku ${rp(h)} di sini, <b class="${l >= 0 ? "plus" : "minus"}">${l >= 0 ? "untung" : "rugi"} ${rp(Math.abs(l))}</b>${g.gelap[b] ? `<br><span class="minus">Selundupan</span>` : ""}`, `<button data-a="pasarkan:jual:${b}">Jual</button>`); }).join("") : `<p class="redup">Belum ada. Barang yang lo beli di pasar masuk ke sini.</p>${darat ? `<button data-a="tab:pasar" style="width:100%">Ke pasar</button>` : ""}`}
  ${titip.length ? `<h3>Titipan kontrak</h3>${titip.map((k) => `<div class="kartu"><b>${isiKontrak(k)}</b><br><small>Milik ${k.siapa}, tidak bisa dijual. Sisa ${Math.max(0, k.batas - g.dunia.hari)} hari, bayaran ${rp(k.bayar)} perak</small></div>`).join("")}` : ""}
  <h3>Di gudang</h3>${gudang.length ? gudang.map((p) => { const x = g.gudang[p], ada = G.BARANG.filter((b) => x.isi[b]); return `<p class="redup" style="margin-bottom:6px">${p}, disewa sampai ${tgl(x.sampai)}${ada.length ? "" : ". Kosong."}</p>${ada.map((b) => barang(b, x.isi[b], `Modal ${rp(x.isi[b].biaya)} perak`, darat && p === g.di ? `<button data-a="pasarkan:ambil:${b}">Ambil</button>` : "")).join("")}`; }).join("") : `<p class="redup">Lo belum menyewa gudang. Sewanya di pasar.</p>`}${g.harta ? `<h3>Peta harta</h3>${kartuHarta()}` : ""}`;
}

/* ---------- kapal ---------- */
const bar = (n, v, t, w) => `<div class="bar"><span>${n}</span><i style="--n:${v}%${w ? `;--w:${w}` : v < 35 ? ";--w:var(--api)" : ""}"></i><span>${t}</span></div>`;
const kartuGaji = () => { const n = G.perkiraanTagihan(g); return `<div class="kartu"><b>Tagihan bulanan ${G.hariGajian(g)} hari lagi: <span class="${n > g.uang ? "minus" : ""}">${rp(n)} perak</span></b><br><small>Upah kru kira-kira ${rp(G.perkiraanGaji(g))}, perawatan kapal ${rp(G.rawatBulanan(g))}. Dibayar tiap tanggal 1.${n > g.uang ? " Kas sekarang belum cukup." : ""}${g.tunggak ? ` <span class="minus">${G.peringatanSita(g)}</span>` : ""}</small></div>`; };
function kapal() {
  const t = G.KAPAL_DAGANG[g.kapal], bp = G.biayaPerbaikan(g), k = G.KOTA[g.di], kurang = t.kru - Math.floor(g.kru);
  return `${u.intip ? `<div class="kartu sisi"><div><b>Lagi lihat ${KAPAL[u.intip].nama.toLowerCase()}</b><br><small>Geser gambarnya untuk memutar</small></div><button data-a="intip:">Kapal gue</button></div>` : ""}<div class="kartu"><b>${kapalku().nama}</b> <small>muat ${t.muatan} ton</small>
  ${bar("Lambung", g.lambung, Math.round(g.lambung))}${bar("Layar", g.layar, Math.round(g.layar))}${bar("Kru", (g.kru / t.kru) * 100, `${Math.floor(g.kru)}/${t.kru}`)}${bar("Semangat", g.semangat, Math.round(g.semangat))}${bar("Bekal", Math.min(100, G.hariBekal(g) * 5), `${Math.floor(G.hariBekal(g))} hari`)}
  <div class="tombol"><button data-a="perbaiki" ${bp < 0.5 ? "disabled" : ""}>Perbaiki ${bp < 0.5 ? "" : rp(bp)}</button><button data-a="kru" ${kurang < 1 ? "disabled" : ""}>Lengkapi kru ${kurang < 1 ? "" : kurang * G.HARGA_KRU}</button><button data-a="jamu" ${g.semangat > 97 ? "disabled" : ""}>Jamu kru ${rp(g.kru * 0.6)}</button><button data-a="bekal:${Math.ceil(g.kru * 7)}">Bekal 7 hari ${rp(Math.max(1, g.kru * 7 * G.HARGA_BEKAL))}</button></div></div>
  ${kartuGaji()}
  ${t.meriam ? `<div class="kartu sisi"><div><b>${g.meriam} meriam</b> <small>dari ${t.meriam}</small><br><small>${G.HARGA_MERIAM} perak, makan ${String(G.BERAT_MERIAM).replace(".", ",")} ton per buah</small></div><div style="flex:none"><button data-a="meriam:-2" aria-label="Kurangi dua meriam" ${g.meriam ? "" : "disabled"}>−</button> <button data-a="meriam:2" aria-label="Tambah dua meriam" ${g.meriam < t.meriam ? "" : "disabled"}>+</button></div></div>` : ""}
  <div class="kartu"><div class="sisi"><div><b>${g.utang ? `Utang ${rp(g.utang)} perak` : "Tanpa utang"}</b><br><small>Bunga ${G.SULIT.bunga * 100}% per bulan</small></div><div style="flex:none"><button data-a="bayar" ${g.utang && g.uang >= 1 ? "" : "disabled"}>Bayar</button> <button data-a="pinjam">Pinjam 300</button></div></div></div>
  <h3>Awak ahli</h3>${g.awak.length ? g.awak.map((a) => `<div class="kartu sisi"><div><b>${a.nama}</b> <small>${G.PERAN[a.peran].nama} tingkat ${a.tingkat}</small><br><small>${G.PERAN[a.peran].guna}</small></div><button data-a="lepas:${a.nama}">Lepas</button></div>`).join("") : `<p class="redup">Belum ada. Cari di kedai, paling banyak ${G.MAKS_AWAK} orang, ditambah satu nakhoda.</p>`}
  <h3>Galangan ${g.di}</h3>${k.galangan.filter((x) => x !== g.kapal).map((x) => { const s = G.KAPAL_DAGANG[x], h = G.hargaTukar(g, x); return `<div class="kartu sisi"><div><b>${KAPAL[x].nama}</b><br><small>${s.muatan} ton, kru ${s.kru}, meriam ${s.meriam}, perawatan ${rp(G.rawatBulanan(g, x))} sebulan. ${KAPAL[x].ket}</small>${d3 ? `<br><button data-a="intip:${x}" style="margin-top:6px">Lihat kapalnya</button>` : ""}</div><button class="${g.uang >= h ? "utama" : ""}" data-a="beliKapal:${x}" ${g.uang >= h ? "" : "disabled"}>${h < 0 ? `Terima ${rp(-h)}` : rp(h)}</button></div>`; }).join("") || `<p class="redup">Tidak ada galangan di sini.</p>`}`;
}

/* ---------- kontrak, kedai, catatan ---------- */
const isiKontrak = (k) => (k.jenis === "antar" ? `Antar ${ton(k.ton)} ${k.barang} ke ${k.ke}` : k.jenis === "penumpang" ? `Antar ${Math.round(k.ton / 0.4)} penumpang ke ${k.ke}` : `Carikan ${ton(k.ton)} ${k.barang} untuk ${k.ke}`);
const kartuSikap = (p, rinci) => { const n = G.sikap(g, p), a = G.alasanSikap(g, p); return `<div class="kartu sikap"><div><b>${G.PIHAK[p]}</b><br><small>${G.kataSikap(n)}${rinci ? `, bea ${Math.round(G.bea(g, g.di) * 100)}%` : ""}</small></div><b class="n ${n > 0 ? "plus" : n < 0 ? "minus" : ""}">${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n)}</b>${a.length ? `<ul>${a.map((x) => `<li><span>${x.teks}</span><span class="${x.nilai > 0 ? "plus" : "minus"}">${x.nilai > 0 ? "+" : "−"}${Math.abs(Math.round(x.nilai)) || 1}</span></li>`).join("")}</ul>` : ""}</div>`; };
function kartuJalan() {
  if (g.jalan) { const j = G.JALAN[g.jalan]; return `<div class="kartu sisi"><div><b>${j.nama}</b><br><small>${j.untung}</small></div><button data-a="jalan">Ganti</button></div>`; }
  return g.gelar >= 1 ? `<div class="kartu sisi"><div><b>Pilih jalan hidup</b><br><small>Bebas, rekanan VOC, atau penyelundup</small></div><button class="utama" data-a="jalan">Pilih</button></div>` : "";
}
function kartuSayembara() {
  const h = G.sayembara(g); if (h === null && !g.buru) return "";
  const n = G.perahuSarang(g), isi = `Tumpas perompak di ${G.namaSarang(g)}`, lawan = n > 1 ? `Kapal lo besar, jadi harus mengalahkan ${n} perahu.` : "Perahu jaga menahan anak buahnya, lo melawan kepalanya.";
  return `<h3 style="margin-top:0">Sayembara</h3>${g.buru ? `<div class="kartu"><b>${isi}</b><br><small>Hadiah ${rp(g.buru.hadiah)} perak dari ${g.buru.dari}. Pilih jalur yang lewat sana di peta, lalu tekan Serbu sarang. ${lawan}</small></div>` : `<div class="kartu"><div class="sisi"><div><b>${isi}</b><br><small>Laut aman ${G.AMAN_SARANG} hari sesudahnya. ${lawan}</small></div><button data-a="sayembara">Terima ${rp(h)}</button></div></div>`}`;
}
function kartuSaingan() {
  const s = G.saingan(g), b = g.tawaran[g.di]?.balap, x = g.lawan, kaya = G.kekayaan(g), beda = s.kaya - kaya;
  return `<h3>Saingan lo</h3><div class="kartu"><div class="kenalan saing"><span>${saingan(beda > 0 ? "senang" : "waspada")}</span><span><b>${nama("saingan")}</b><br><small>${besar(s.kapal)}, kekayaan ${rp(Math.max(0, s.kaya))} perak. ${beda > 0 ? `Lo tertinggal ${rp(beda)}.` : `Lo unggul ${rp(-beda)}.`}<br>${s.berlayar ? `Sedang berlayar ke ${s.di}` : `Sedang di ${s.di}`}${x.menang + x.kalah ? `. Balapan: lo ${x.menang}, dia ${x.kalah}` : ""}</small></span></div>${b ? `<p style="margin:10px 0 8px">“Siapa duluan sampai ${b.ke}, dia yang dapat taruhannya.”</p><button data-a="balap" ${g.uang < b.taruhan ? "disabled" : ""} style="width:100%">Balapan ke ${b.ke}, taruhan ${rp(b.taruhan)} perak</button>` : x.balap ? `<p style="margin:10px 0 0">Balapan ke ${x.balap.ke} sudah jalan! Cepat berangkat.</p>` : ""}</div>`;
}
function kontrak() {
  const kartu = (k, punya) => { const sisa = k.batas - g.dunia.hari, bisa = punya && k.jenis === "pesanan" && k.ke === g.di; return `<div class="kartu sisi"><div><b>${isiKontrak(k)}</b><br><small>${k.siapa}, ${sisa >= 0 ? `sisa ${sisa} hari` : "lewat batas"}${k.jaminan ? `, ganti rugi ${rp(k.jaminan)}` : ""}</small></div>${punya ? (bisa ? `<button class="utama" data-a="serah:${k.id}">Serahkan ${rp(k.bayar)}</button>` : `<b>${rp(k.bayar)}</b>`) : `<button data-a="terima:${k.id}">Terima ${rp(k.bayar)}</button>`}</div>`; };
  const t = g.tawaran[g.di]?.kontrak ?? [];
  const ph = G.pihakDi(g, g.di);
  return `${kartuSikap(ph, true)}${kartuJalan()}${g.kontrak.length ? `<h3 style="margin-top:0">Kontrak lo</h3>${g.kontrak.map((k) => kartu(k, true)).join("")}` : ""}${kartuSayembara()}<h3 ${g.kontrak.length || g.buru || G.sayembara(g) !== null ? "" : 'style="margin-top:0"'}>Tawaran di ${g.di}</h3>${t.length ? t.map((k) => kartu(k)).join("") : `<p class="redup">Belum ada tawaran baru. Kembali lagi nanti.</p>`}<p class="redup">Tepat waktu menaikkan amanah (sekarang ${Math.round(g.amanah)}). Terlambat menurunkannya.</p>`;
}
function kedai() {
  const t = g.tawaran[g.di], k = t?.ditraktir ? G.kabarKedai(g) : null;
  return `<div class="kartu"><div class="sisi"><div><b>Kabar dari pelaut</b><br><small>Penyebab harga aneh di pelabuhan lain</small></div>${k ? "" : `<button data-a="traktir">Traktir ${G.HARGA_TRAKTIR}</button>`}</div>${k ? (k.length ? k.map((x) => `<p style="margin:8px 0 0">${x}</p>`).join("") : `<p style="margin:8px 0 0">Laut sepi, tidak ada kabar aneh.</p>`) : ""}</div>
  ${g.harta ? `<h3>Peta harta lo</h3>${kartuHarta()}` : ""}${G.adaPenjualPeta(g) ? `<div class="kartu sisi"><div><b>Pelaut tua menjual peta harta</b><br><small>Isinya petunjuk tempat relik. Kira-kira satu dari empat peta palsu.</small></div><button data-a="beliPeta" ${g.uang < G.HARGA_PETA ? "disabled" : ""}>Beli ${G.HARGA_PETA}</button></div>` : ""}
  ${kartuSaingan()}<h3>Mencari kapal</h3>${t?.awak.length ? t.awak.map((a) => `<div class="kartu sisi"><div><b>${a.nama}</b> <small>${G.PERAN[a.peran].nama} tingkat ${a.tingkat}</small><br><small>${G.PERAN[a.peran].guna}. Upah ${rp(a.upah * 30)} perak sebulan</small></div><button data-a="sewa:${a.nama}">Ajak</button></div>`).join("") : `<p class="redup">Tidak ada awak ahli yang menganggur.</p>`}
  <button data-a="tunggu" style="width:100%;margin-top:6px">Menginap 3 hari</button>`;
}
function catat() {
  const P = G.PELABUHAN;
  return `<table class="harga"><thead><tr><th>Harga</th>${P.map((p) => { const c = g.catatan[p], h = c ? g.dunia.hari - c.hari : 0; return `<th>${{ Banjarmasin: "Banjar", Palembang: "Palem." }[p] ?? p}<br>${h < 1 ? "kini" : `${h} hr`}</th>`; }).join("")}</tr></thead><tbody>${G.BARANG.map((b) => { const h = P.map((p) => g.catatan[p]?.harga[b] ?? NaN), a = Math.min(...h), z = Math.max(...h); return `<tr><td>${besar(b)}</td>${h.map((x) => `<td class="${x === a ? "murah" : x === z ? "mahal" : ""}">${rp(x)}</td>`).join("")}</tr>`; }).join("")}</tbody></table>
  <p class="redup" style="margin-top:10px">Hijau paling murah, merah paling mahal. Angka hari menunjukkan umur kabar. Harga bisa sudah berubah.</p>
  <p class="redup">${sapa("asih")} memakai angka yang sama dengan buku ini.</p>`;
}
const POS = { jual: "Penjualan barang", kontrak: "Bayaran kontrak", rampasan: "Rampasan perang", hadiah: "Hadiah", modal: "Modal barang terjual", upah: "Upah kru", perawatan: "Perawatan kapal", bekal: "Bekal", rawat: "Perbaikan kapal", kru: "Kru baru dan jamuan", gudang: "Sewa gudang", tebusan: "Tebusan dan denda", hilang: "Barang dan kas hilang", bunga: "Bunga utang", harta: "Harta karun dan legenda", geladak: "Geladak", lain: "Lain-lain" };
const uang = (n) => (Math.round(n) === 0 ? "0" : `${n > 0 ? "+" : "−"}${rp(Math.abs(n))}`), warna = (n) => (Math.round(n) > 0 ? "plus" : Math.round(n) < 0 ? "minus" : "");
function neraca() {
  const n = g.buku.length, b = g.buku[n - 1 - (u.mundur = Math.max(0, Math.min(u.mundur, n - 1)))], p = G.posisi(g), nm = (x) => G.namaBulan(x.bulan, g.dunia.kalender);
  const baris = (t, x, tebal) => `<li class="${tebal ? "jumlah" : ""}"><span>${t}</span><b class="${warna(x)}">${uang(x)}</b></li>`, harta = (t, x, tebal) => `<li class="${tebal ? "jumlah" : ""}"><span>${t}</span><b class="${x < 0 ? "minus" : ""}">${x < 0 ? "−" : ""}${rp(Math.abs(x))}</b></li>`, laba = b ? G.labaBulan(b) : 0, akhir = g.buku.slice(-6), maks = Math.max(1, ...akhir.map((x) => Math.abs(G.labaBulan(x))));
  return `<div class="kartu">${b ? `<div class="sisi bulan"><button data-a="bulan:1" aria-label="Bulan sebelumnya" ${u.mundur < n - 1 ? "" : "disabled"}>‹</button><div><b>${nm(b)}</b><br><small>${u.mundur ? "Laba rugi sebulan" : "Bulan ini, masih berjalan"}</small></div><button data-a="bulan:-1" aria-label="Bulan berikutnya" ${u.mundur ? "" : "disabled"}>›</button></div>
  <ul class="rinci">${Object.entries(POS).filter(([k]) => Math.abs(b.pos[k] ?? 0) >= 0.5).map(([k, t]) => baris(t, b.pos[k])).join("")}${baris(laba < 0 ? "Rugi bersih" : "Laba bersih", laba, true)}</ul>${Math.abs(b.pos.kapal ?? 0) >= 0.5 ? `<small>${b.pos.kapal < 0 ? "Belanja" : "Hasil jual"} kapal dan meriam ${rp(Math.abs(b.pos.kapal))} perak, tidak dihitung laba rugi.</small>` : ""}` : "Belum ada catatan. Bulan pertama lo baru mulai."}</div>
  ${n > 1 ? `<h3>Enam bulan terakhir</h3>${akhir.map((x) => { const l = G.labaBulan(x); return `<div class="bar"><span>${nm(x)}</span><i style="--n:${(Math.abs(l) / maks) * 100}%;--w:var(--${l < 0 ? "rugi" : "untung"})"></i><span class="${warna(l)}">${uang(l)}</span></div>`; }).join("")}` : ""}
  <h3>Harta sekarang</h3><div class="kartu"><ul class="rinci">${[["Kas", p.kas], ["Barang di palka, harga beli", p.palka], ["Barang di gudang, harga beli", p.gudang], ["Kapal, harga bekas", p.kapal], ["Utang", p.utang], ["Upah kru belum dibayar", p.gaji]].filter(([, x]) => Math.abs(x) >= 0.5).map(([t, x]) => harta(t, x)).join("")}${harta("Kekayaan", G.kekayaan(g), true)}</ul></div>${kartuGaji()}`;
}
function capai() {
  const d = G.daftarCapaian(g), sudah = d.filter((x) => x.hari !== undefined), r = g.rekor, rekor = (t, isi) => `<li><span>${t}</span><b>${isi}</b></li>`;
  const kartu = (x) => { const ya = x.hari !== undefined; return `<div class="kartu sisi capai ${ya ? "sudah" : ""}"><div><b>${x.teks}</b><br><small>${ya ? `Tercapai${x.hari === null ? "" : ` ${tgl(x.hari)}`}` : x.target ? `${rp(x.kini)} dari ${rp(x.target)}` : "Belum tercapai"}</small></div><b class="${ya ? "plus" : "redup"}">${ya ? "+" : ""}${rp(x.hadiah)}</b></div>`; };
  return `<div class="kartu"><b>${sudah.length} dari ${d.length} tercapai</b><br><small>Hadiah terkumpul ${rp(sudah.reduce((a, x) => a + x.hadiah, 0))} dari ${rp(d.reduce((a, x) => a + x.hadiah, 0))} perak</small></div>
  <h3>Rekor lo</h3><div class="kartu"><ul class="rinci">${rekor("Untung terbesar sekali jual", r.jual ? `${rp(r.jual.n)}<small>${r.jual.teks}, ${tgl(r.jual.hari)}</small>` : "Belum ada")}${rekor("Bulan paling untung", r.bulan ? `${rp(r.bulan.n)}<small>${G.namaBulan(r.bulan.bulan, g.dunia.kalender)}</small>` : "Belum ada")}${rekor("Kekayaan tertinggi", r.kaya.n ? `${rp(r.kaya.n)}<small>${tgl(r.kaya.hari)}</small>` : "Belum ada")}${rekor("Pelabuhan disinggahi", `${g.kota.length} dari ${G.PELABUHAN.length}`)}${g.sita ? rekor("Kapal disita", `${g.sita} kali`) : ""}</ul></div>
  <h3>Belum tercapai</h3>${d.filter((x) => x.hari === undefined).map(kartu).join("") || `<p class="redup">Semua sudah tercapai.</p>`}${sudah.length ? `<h3>Sudah tercapai</h3>${sudah.map(kartu).join("")}` : ""}<p class="redup">Angka di kanan adalah hadiah dalam perak, langsung masuk kas.</p>`;
}
/* ---------- legenda, relik, harta karun ---------- */
/** Peta harta yang sedang dipegang. Kartunya sama di kedai, palka, peta laut, dan Legenda. */
function kartuHarta() { const h = g.harta, sudah = h.dicari.includes(g.di); return `<div class="petaharta"><small>Petunjuknya</small><p>“${G.RELIK[h.relik].petunjuk}”</p><small>${h.dicari.length ? `Sudah digali: ${h.dicari.join(", ")}. ` : ""}Pergi ke pelabuhan yang lo kira cocok, lalu gali.</small>${g.laut ? "" : `<button data-a="gali" style="width:100%;margin-top:10px" ${sudah || g.uang < G.SEWA_GALI ? "disabled" : ""}>${sudah ? `${g.di} sudah digali` : `Gali di ${g.di}`}</button>`}</div>`; }
function legenda() {
  const h = g.harta, punya = G.DAFTAR_RELIK.filter((i) => g.relik[i]), jumpa = G.DAFTAR_LEGENDA.filter((i) => i in g.legenda);
  const relik = (i) => { const r = G.RELIK[i], x = g.relik[i]; return `<div class="kartu relik">${gambarRelik(i)}<div><b>${r.nama}</b><br><small>${{ simpan: `Ditemukan di ${r.di}, ${tgl(x.hari)}`, jual: `Terjual ${rp(r.harga)} perak`, serah: `Dikembalikan ke penguasa ${r.di}` }[x.nasib]}</small></div><small style="grid-column:1/-1">${r.kisah}</small>${x.nasib === "simpan" ? `<div class="aksi"><button data-a="jualRelik:${i}">Jual ${rp(r.harga)}</button><button data-a="serahRelik:${i}" ${r.di === g.di ? "" : "disabled"}>${r.di === g.di ? "Serahkan ke penguasa" : `Serahkan di ${r.di}`}</button></div>` : ""}</div>`; };
  const kartu = (i) => { const l = G.LEGENDA[i], ya = i in g.legenda; return `<button ${ya ? `data-a="kisah:${i}"` : "disabled"} class="${ya ? "" : "rahasia"}">${adegan(i)}<span>${ya ? l.nama : "Belum ditemui"}</span></button>`; };
  return `<h3 style="margin-top:0">Peta harta</h3>${h ? kartuHarta() : `<p class="redup">${punya.length === G.DAFTAR_RELIK.length ? "Semua relik sudah ketemu." : `Lo belum punya peta. Kadang ada pelaut yang menjualnya di kedai, kadang ketemu di laut.`}</p>`}
  <h3>Relik, ${punya.length} dari ${G.DAFTAR_RELIK.length}</h3>${punya.map(relik).join("") || `<p class="redup">Belum ada yang ditemukan. Relik bisa dijual, atau diserahkan ke penguasa asalnya supaya amanah dan hubungan naik.</p>`}
  <h3>Legenda dan keanehan, ${jumpa.length} dari ${G.DAFTAR_LEGENDA.length}</h3><div class="galeri">${[...jumpa, ...G.DAFTAR_LEGENDA.filter((i) => !(i in g.legenda))].map(kartu).join("")}</div><p class="redup" style="margin-top:10px">Ketemunya di laut, sebagian hanya di jalur atau tahun tertentu.</p>
  <h3>Ikan pancingan, ${Object.keys(g.ikan).length} dari ${H.DAFTAR_IKAN.length}</h3><div class="galeri">${H.DAFTAR_IKAN.map((i) => { const x = g.ikan[i]; return `<button disabled class="${x ? "" : "rahasia"}">${gambarIkan(i)}<span>${x ? `${H.IKAN[i].nama}, ${x.kg.toLocaleString("id-ID")} kg` : "Belum dapat"}</span></button>`; }).join("")}</div>
  <h3>Rasi pelaut, ${Object.keys(g.rasi).length} dari ${H.DAFTAR_RASI.length}</h3><div class="galeri">${H.DAFTAR_RASI.map((i) => `<button ${i in g.rasi ? `data-a="kisahRasi:${i}"` : "disabled"} class="${i in g.rasi ? "" : "rahasia"}">${gambarRasi(i)}<span>${i in g.rasi ? H.RASI[i].nama : "Belum dibaca"}</span></button>`).join("")}</div><p class="redup" style="margin-top:10px">Mancing dan baca bintang ada di tombol Main waktu berlayar. Ikannya beda tiap perairan, bintangnya beda tiap bulan.</p>`;
}
const surat = () => `${kartuJalan()}<h3 style="margin-top:0">Sikap mereka ke lo</h3>${Object.keys(G.PIHAK).filter((p) => p !== "banda" || G.pihakDi(g, "Banda") === "banda").map((p) => kartuSikap(p)).join("")}${g.kontrak.length ? `<h3>Kontrak lo</h3>${g.kontrak.map((k) => `<div class="kartu sisi"><div><b>${isiKontrak(k)}</b><br><small>${k.siapa}, sisa ${Math.max(0, k.batas - g.dunia.hari)} hari</small></div><b>${rp(k.bayar)}</b></div>`).join("")}` : ""}`;
function gelar() {
  const n = G.GELAR[g.gelar + 1], t = G.TUJUAN[g.tujuan], kaya = G.kekayaan(g);
  return `${t ? `<div class="kartu"><small>Tujuan sekarang</small><br><b>${t.teks}</b><br><small>Hadiah ${rp(t.hadiah)} perak</small></div>` : ""}
  ${n ? `<h3>Syarat jadi ${n.nama}</h3>${bar("Kekayaan", Math.min(100, Math.max(0, (kaya / n.kaya) * 100)), `${Math.round(Math.max(0, kaya / n.kaya) * 100)}%`)}<p class="redup">${rp(kaya)} dari ${rp(n.kaya)} perak</p>${bar("Amanah", Math.min(100, (g.amanah / n.amanah) * 100), `${Math.round(g.amanah)}/${n.amanah}`)}` : ""}
  <h3>Tangga gelar</h3><ol class="tangga">${G.GELAR.map((x, i) => `<li class="${i === g.gelar ? "kini" : i < g.gelar ? "sudah" : ""}"><i>${i + 1}</i><span>${x.nama}${i ? `<br><small>${rp(x.kaya)} perak, amanah ${x.amanah}</small>` : ""}</span></li>`).join("")}</ol>
  <p style="margin-top:12px">${g.hitung.pelayaran} pelayaran, ${g.hitung.kontrak} kontrak, ${g.hitung.menang} pertempuran dimenangkan.${isFinite(G.sisaTahun(g)) && !g.tamat ? ` Kampanye selesai ${Math.ceil(G.sisaTahun(g) * 12)} bulan lagi, warisan sementara ${G.warisan(g).nilai} dari 100.` : ""}</p>`;
}

/* ---------- di laut ---------- */
function laut() {
  if (g.soal) {
    const s = g.soal; if (taksiran) return `<div class="dalam">${tunggu()}<h2>Siapa yang memimpin?</h2><p style="margin-top:8px">Nakhoda komputer mencoba beberapa cara. Pilih salah satu.</p><div class="pilihan">${taksiran.hasil.map((t) => `<button class="${t.taktik === taksiran.usul ? "saran" : ""}" data-oleh="Saran ${sapa("angga")}" data-a="taktik:${t.taktik}">${{ meriam: "Adu meriam", serbu: "Dekati dan serbu", lari: "Kabur" }[t.taktik]}<small>${t.taktik === "lari" ? `Lolos ${Math.round((t.lolos + t.menang) * 100)}%${t.buang > 0.3 && G.muatDagang(g) > 0 ? ", tapi 60% muatan dibuang" : ""}` : `Menang ${Math.round(t.menang * 100)}%${t.lolos ? `, lepas ${Math.round(t.lolos * 100)}%` : ""}`}, kalah ${Math.round((1 - t.menang - t.lolos) * 100)}%</small></button>`).join("")}<button data-a="batalOto">Kembali</button></div></div>`;
    return `<div class="dalam">${tunggu()}<h2>${s.judul}</h2><p style="margin-top:8px;font-size:17px">${s.teks}</p><div style="margin-top:12px">${bisik()}</div><div class="pilihan">${s.pilihan.map((p) => `<button class="${daftarSaran[0]?.aksi?.id === p.id ? "saran" : ""}" data-oleh="Saran ${namaSaran(daftarSaran[0])}" data-a="soal:${p.id}" ${p.mati ? "disabled" : ""}>${p.label}${p.ket ? `<small>${p.ket}</small>` : ""}</button>`).join("")}<button class="wakil" data-a="wakil:soal">Biar penasihat yang putuskan<small>Berlaku juga untuk kejadian berikutnya. Bisa dimatikan di tombol Kemudi</small></button></div></div>`;
  }
  return `<div class="dasbor"><div>${dial("Bekal", Math.min(100, G.hariBekal(g) * 5), `${Math.floor(G.hariBekal(g))} hr`)}${dial("Semangat", g.semangat, Math.round(g.semangat))}</div><div></div><div>${dial("Lambung", g.lambung, Math.round(g.lambung))}${dial("Layar", g.layar, Math.round(g.layar))}</div></div>`;
}
/** Hitung mundur kejadian di jalan. Angkanya diperbarui `lajukan`. */
const ketTunggu = () => `${namaSaran(daftarSaran[0])} putuskan dalam ${Math.ceil(G.sisaTunggu(g, Date.now()) / 1000)} detik`;
const tunggu = () => g.wakil ? "" : g.soal.tahan ? `<p class="tunggu"><span>Kapal menunggu jawaban lo.</span></p>` : `<div class="tunggu"><span id="tunggu" role="timer">${ketTunggu()}</span><button data-a="tahan">Tunggu dulu</button></div>`;
const dial = (n, v, t) => `<div class="dial"><svg viewBox="0 0 94 66" aria-hidden="true"><path d="M5 60a42 42 0 0 1 84 0v3H5z" fill="#f2a65a"/><path d="M9 59a38 38 0 0 1 76 0v1H9z" fill="#122146"/><g fill="none" stroke-width="7"><path d="M15 59a32 32 0 0 1 9.4-22.6" stroke="#b8402a"/><path d="M24.4 36.4A32 32 0 0 1 47 27" stroke="#dba33e"/><path d="M47 27a32 32 0 0 1 32 32" stroke="#4f9d55"/></g><path d="M45 59L47 27l2 32z" fill="#eaf6f4" transform="rotate(${-88 + Math.max(0, Math.min(100, v)) * 1.76} 47 59)"/><circle cx="47" cy="59" r="4.5" fill="#8a5a2c"/></svg>${n} <b>${t}</b></div>`;
const maju = () => (g?.laut ? 1 - Math.max(0, g.laut.sisa) / g.laut.total : 0);

/* ---------- hiburan selama berlayar ---------- */
let hibur = null;
const daftarHibur = () => { const k = H.sisaKail(g); return [
  { id: "mancing", nama: "Mancing", muka: gambarIkan("kakap"), ada: k > 0, ket: k ? `Umpan ${k}. Hasilnya jadi bekal. Ikan tercatat ${Object.keys(g.ikan).length} dari ${H.DAFTAR_IKAN.length}.` : "Umpannya habis. Ada lagi di pelayaran berikutnya." },
  { id: "bintang", nama: "Baca bintang", muka: gambarRasi("rakkala"), ada: H.adaBintang(g), ket: H.adaBintang(g) ? `Haluan tepat memajukan kapal setengah hari. Rasi tercatat ${Object.keys(g.rasi).length} dari ${H.DAFTAR_RASI.length}.` : "Sudah dibaca. Ada lagi di pelayaran berikutnya." },
  { id: "onet", nama: "Onet laut", muka: gambarKartu("gurita"), ada: H.adaOnet(g), ket: H.adaOnet(g) ? `Pasangkan gambar yang sama. Semangat kru +${H.SEMANGAT_ONET}.${g.onet.cepat ? ` Rekor ${g.onet.cepat} detik.` : ""}` : "Papannya sudah habis. Ada lagi di pelayaran berikutnya." }]; };
function tutupHibur(pesan, sendiri) { const h = hibur; hibur = null; h?.tutup?.(sendiri); $("senggang").hidden = true; $("senggang").innerHTML = ""; if (pesan) kabar(pesan); dulu = kini = maju(); gambar(); }

/* ---------- latar ---------- */
const namaPapan = (atas, kota) => atas === "kabin" ? { neraca: "Neraca", catatan: "Buku harga", gelar: "Gelar", capai: "Pencapaian", legenda: "Legenda", peta: "Peta laut", surat: "Surat" } : { pasar: "Pasar", kontrak: "Syahbandar", kedai: "Kedai", kapal: G.KOTA[kota].galangan.length ? "Galangan" : "Dermaga" };
const papanKe = (t) => t === "peta" ? "atas:peta" : `tab:${t}`;
let kunciLatar = "";
async function gambarLatar(atas, kota) {
  const r = $("wadah").getBoundingClientRect(), voc = !!g && G.pihakDi(g, kota) === "voc", k = [atas, atas === "ruang" ? u.tab : "", kota, voc, r.width, r.height].join("|"); if (k === kunciLatar || atas === "laut" || atas === "peta" || d3) return; kunciLatar = k;
  const ruang = atas === "ruang", titik = atas === "kabin" ? TITIK_KABIN : TITIK_KOTA, nama = namaPapan(atas, kota);
  $("papan").innerHTML = "";
  const letak = await (ruang ? lukis($("latar"), ruangan(RUANGAN[u.tab][1], kota), 240, 480, 900) : lukis($("latar"), atas === "kabin" ? kabin : pelabuhan(kota, { voc, galangan: G.KOTA[kota].galangan.length > 0 })));
  if (letak && !ruang && !d3 && k === kunciLatar) $("papan").innerHTML = Object.entries(titik).map(([t, p]) => { const [x, y] = letak(p); return `<button data-a="${papanKe(t)}" style="left:clamp(62px,${x}%,calc(100% - 62px));top:max(72px,${y}%)">${nama[t]}</button>`; }).join("");
}
new ResizeObserver(() => { if (g) { if (!g.laut) gambarLatar(u.atas, g.di); } else gambarLatar("kota", u.asal); }).observe($("wadah"));

function gambar() {
  if (!g) return; if (hibur && (!g.laut || g.soal)) return tutupHibur(g.laut ? "Ada kejadian. Mainnya berhenti dulu." : ""); susunSaran(); gambarAtas(); gambarRute();
  const atas = g.laut ? (gagal3d ? "peta" : g.soal && u.dilaut === "dek" ? "laut" : u.dilaut) : u.atas, dek = atas === "dek" || (atas === "kota" && !u.lukisan && !gagal3d), ruang = atas === "ruang", nyala = ruang ? (RUANGAN[u.tab][1]) : atas;
  $("nav").hidden = !!g.laut; $("nav").innerHTML = NAV.map(([i, n, d]) => `<button role="tab" data-a="${i === "kota" || i === "kabin" ? "atas" : "tab"}:${i}" aria-selected="${nyala === i}">${ikon(d)}${n}</button>`).join("");
  $("app").className = `${atas}${dek && atas === "kota" ? " dek" : ""}${d3 && (dek || (!g.laut && atas !== "peta")) ? " tiga" : ""}${g.laut ? " berlayar" : ""}${g.soal ? " tanya" : ""}${g.kontrak.length ? " tugas" : ""}`;
  $("rute").hidden = !!g.soal || (ruang && u.tab !== "pasar"); $("tuju").hidden = ruang || !!g.soal; $("papan").hidden = dek || (atas !== "kota" && atas !== "kabin");
  $("ganti").hidden = gagal3d || (!g.laut && atas !== "kota"); $("zum").hidden = !d3; const sisaMain = g.laut ? daftarHibur().filter((h) => h.ada).length : 0; $("santai").hidden = !sisaMain; $("santai").lastElementChild.textContent = sisaMain; $("ganti").textContent = g.laut ? { dek: "Kemudi", laut: "Peta", peta: "Kapal" }[atas] : dek ? "Kota" : "Kapal";
  $("ruangan").hidden = !ruang; if (ruang) $("ruangan").innerHTML = `<h2>${RUANGAN[u.tab][0]}</h2>${u.tab === "kontrak" ? `<p>${G.KOTA[g.di].penguasa}</p>` : u.tab === "kedai" ? `<p>${G.KOTA[g.di].ciri}</p>` : ""}`;
  gambarAsih(atas); gambarJaga(atas); if (atas === "laut") nyalakan3d(); if (dek || (!g.laut && atas !== "peta")) nyalakanDek(); if (!g.laut) gambarLatar(atas, g.di); $("harta").hidden = !g.harta;
  const ly = g.soal?.layar, lg = ly ? `layar${ly.lihat}${ly.ciri}` : g.soal?.legenda ?? "", ad = $("adegan"); ad.hidden = !lg; if (ad.dataset.id !== lg) { ad.dataset.id = lg; ad.innerHTML = ly ? teropong(ly) : lg ? adegan(lg) : ""; }
  $("isi").classList.toggle("kayu", !!g.laut && !g.soal);
  $("isi").innerHTML = g.laut ? laut() : ruang ? `<div class="dalam">${bisik()}${G.tutup(g, g.di) ? `<p class="minus">Pelabuhan ditutup. Tidak ada jual beli.</p>` : ""}${{ pasar, palka, kapal, kontrak, kedai, catatan: catat, neraca, capai, legenda, gelar, surat }[u.tab]()}</div>` : "";
}
const hasil = (j) => { kabar(j.pesan, !j.ok); if ($("tirai").hidden) kabarkan(); if (j.ok) simpan(); gambar(); };

/* ---------- pelayaran berjalan ---------- */
let jam = 0, dulu = 0, kini = 0, absen = [];      // absen: keputusan penasihat karena pemain tidak menjawab, dilaporkan waktu sampai
function lajukan() {
  if (!g) return; const now = Date.now(); if (!g.laut) { G.majukan(g, now); return; }
  if (g.soal && (frame || !$("tirai").hidden)) { g.jam = now; return; }      // pemain sedang duel atau membaca jendela: hitung mundurnya diulang
  if (frame || !$("tirai").hidden || document.hidden) return;
  const ke = g.laut.ke, lama = maju(), lewat = g.laut.lewat, putusan = [], n = G.majukan(g, now, 1 + 0.2 * tepat, (x) => putusan.push(putuskan(x))); jam = g.laut && !g.soal ? Math.min(1, (now - g.jam) / G.HARI_NYATA) : 0;
  if (n || putusan.length) { if (!g.wakil) absen.push(...putusan); taksiran = null; kini = maju(); dulu = n > 1 ? kini : lama; if (!g.laut) { kini = dulu = 0; tiba(ke); } if (n > 2 && !lewat) kabar(`Kapal berlayar ${n} hari selama lo pergi.`);
    for (const x of putusan) catatLaut(`${sapa(x.oleh)}: ${x.hasil}`); simpan(); gambar();
    const lapor = !g.laut && absen.length ? absen : n > 2 ? putusan : [];
    if (lapor.length) { absen = []; $("kabar").replaceChildren(); bukaTirai(`<h2>${g.laut ? "Kabar perjalanan" : `Sampai di ${g.di}`}</h2><p style="margin:6px 0 12px">${n > 2 ? `Kapal berlayar ${n} hari. ` : ""}Ini keputusan penasihat di jalan:</p>${lapor.map((x) => `<div class="kartu"><b>${x.judul}</b><br><small>${sapa(x.oleh)} memilih: ${x.pilih}</small><p style="margin:4px 0 0">${x.hasil}</p></div>`).join("")}<button class="utama" data-a="tutup">Lanjut</button>`); }
    else { for (const x of putusan) kabar(`${x.judul}. ${sapa(x.oleh)} memilih: ${x.pilih}. ${x.hasil}`); kabarkan(); } }
  else if ($("tunggu")) { const t = ketTunggu(); if ($("tunggu").textContent !== t) $("tunggu").textContent = t; $("tunggu").parentElement.style.setProperty("--n", `${G.sisaTunggu(g, now) / G.TUNGGU_SOAL * 100}%`); }
  else if ($("sisa")) { const t = jamSisa(); if ($("sisa").textContent !== t) $("sisa").textContent = t; }
}
function tiba(p) { catatan = []; u.ke = null; u.barang = null; u.ton = 0; u.atas = "kota"; u.mode = G.muatDagang(g) > 0 ? "jual" : "beli"; $("isi").scrollTop = 0; kabar(`Sampai di ${p}.`); }
const catatLaut = (t) => { if (t) catatan = [t]; };
function sesudahSoal(j) { taksiran = null; g.jam = Date.now(); if (!j.ok) return hasil(j); catatLaut(j.pesan); const p = !g.laut; if (p) { tiba(g.di); kabar(j.pesan); } dulu = kini = maju(); jam = 0; simpan(); gambar(); kabarkan(); }

/* ---------- duel 3D di bingkai sendiri ---------- */
let kiriman = null;
function bukaDuel(d) { kiriman = d; frame = document.createElement("iframe"); frame.id = "duel"; frame.title = "Duel kapal"; frame.allow = "autoplay"; frame.src = "./duel.html"; document.body.append(frame); }
addEventListener("message", (e) => {
  if (!frame || e.source !== frame.contentWindow || !e.data?.nakhoda) return; const x = e.data.nakhoda;
  if (x === "siap") frame.contentWindow.postMessage({ nakhoda: kiriman ? { duel: kiriman, bisu: u.bisu } : { latihan: true } }, "*");
  else if (x.gagal) { frame.remove(); frame = null; kiriman = null; if (!g) awal(); kabar("Duel 3D gagal dimuat. Cek internet, atau pilih cara lain.", true); }
  else if ("hasil" in x) { frame.remove(); frame = null; if (kiriman && x.hasil && g?.soal) sesudahSoal(G.terapkanDuel(g, x.hasil)); else if (!g) awal(); kiriman = null; }
});

/* ---------- lembar awal dan menu ---------- */
function awal() {
  const s = muat(), kota = ["Gresik", "Makassar", "Banten", "Banjarmasin", "Palembang", "Aceh"];
  $("app").className = `kota awal${d3 ? " tiga" : ""}`; gambarLatar("kota", u.asal); nyalakanDek();
  bukaTirai(`${s ? `<button class="utama" data-a="lanjutkan">Lanjutkan ${s.laut ? `ke ${s.laut.ke}` : `di ${s.di}`}, ${rp(s.uang)} perak</button><h3>Atau mulai dari awal</h3>` : `<h3 style="margin-top:0">Pelabuhan asal</h3>`}
  <div class="asal">${kota.map((k) => `<button data-a="asal:${k}" aria-pressed="${u.asal === k}">${k}<small>${{ Gresik: "Beras murah, paling gampang", Makassar: "Dekat rempah, bea rendah", Banten: "Pasar lada dan kain", Banjarmasin: "Lada, dekat Jawa", Palembang: "Lada murah, dekat Banten", Aceh: "Kain murah, paling jauh" }[k]}</small></button>`).join("")}</div>
  <h3>Panjang kampanye, 1605 sampai 1669</h3><div class="asal" style="grid-template-columns:repeat(3,minmax(0,1fr))">${Object.entries(G.LAMA).map(([k, x]) => `<button data-a="lama:${k}" aria-pressed="${u.lama === k}">${x.nama}<small>${x.ket.replace("Sekitar ", "± ").split(",")[0]}</small></button>`).join("")}</div>
  <button class="${s ? "lain" : "utama"}" data-a="baru">Mulai berdagang</button><button class="lain" data-a="latihan">Latihan duel kapal</button>`, true);
}
const AKSI = {
  intip: (k) => { u.intip = k || null; gambar(); $("isi").scrollTop = 0; }, tab: (t) => { $("tirai").hidden = true; u.tab = t; u.intip = null; u.atas = "ruang"; $("isi").scrollTop = 0; gambar(); }, atas: (t) => { u.atas = t; gambar(); },
  asih: () => bukaTirai(`${sosok(daftarSaran[0].nada, `<small>Penasihat lo (AI)</small>`)}${daftarSaran.map((s, i) => `<div class="kartu">${s.oleh ? `<small>Dari ${sapa("angga")}</small><br>` : ""}<b>${s.teks}</b><p style="margin:3px 0 ${s.aksi ? 8 : 0}px">${s.alasan}</p>${s.aksi ? `<button class="${i ? "" : "utama kecil"}" style="width:100%" data-a="turuti:${i}">${labelAksi(s.aksi)}</button>` : ""}</div>`).join("")}<p class="redup">${sapa("asih")} menghitung dari buku harga, bukan harga asli di sana. Keputusannya tetap di lo.</p><button class="lain" data-a="tutup">Tutup</button>`),
  angga: () => { const l = laporan(g, g.laut ? null : u.ke), p = (x) => `${Math.round(x * 100)}%`;
    bukaTirai(`<div class="sosok jaga"><span>${angga(l.status === "Aman" ? "senang" : "waspada")}</span><div><h2>${nama("angga")}</h2><small>Penasihat perang (AI)</small></div></div><div class="kartu"><b>Keamanan: <span class="${l.status === "Aman" ? "plus" : "minus"}">${l.status}</span></b>${l.ancaman === null ? "" : bar(`Dicegat`, l.ancaman * 100, p(l.ancaman), "#b8402a")}${bar("Lolos", l.hindar * 100, p(l.hindar), "#4f9d55")}${bar("Menang", l.menang * 100, p(l.menang), "#4f9d55")}<small>${l.ancaman === null ? "" : `Dicegat: risiko di jalan ke ${u.ke}. `}Lolos dan menang: lawan perompak.</small></div>
    ${l.saran.map((s) => `<div class="kartu"><b>${s.teks}</b><p style="margin:3px 0 ${s.aksi ? 8 : 0}px">${s.alasan}</p>${s.aksi && !g.laut ? `<button style="width:100%" data-a="tab:${s.aksi.tab}">${labelAksi(s.aksi)}</button>` : ""}</div>`).join("")}<button class="lain" data-a="tutup">Tutup</button>`); },
  turuti: (i) => { const a = daftarSaran[+i]?.aksi; if (!a) return; $("tirai").hidden = true;
    if (a.jenis === "peta") return AKSI.atas("peta");
    if (a.jenis === "soal") return AKSI.soal(a.id); if (a.jenis === "tab") return AKSI.tab(a.tab); if (a.jenis === "tujuan") { u.ke = a.ke; return AKSI.atas("peta"); }
    if (a.ke) u.ke = a.ke; u.barang = a.barang; u.mode = a.jenis; u.ton = a.ton; AKSI.tab("pasar"); document.querySelector(".brg.buka")?.scrollIntoView({ block: "center" }); }, tutup: () => tutupTirai(), alat: (a) => { const j = G.ambilAlat(g, a, Date.now()); if (!j.ok) return G.hasilAlat(g, a, Date.now()).siap ? kabar(j.pesan, true) : AKSI.geladak(); dapat(a, j.pesan); },
  peti: () => { const j = G.ambilPeti(g, Date.now()); if (j.ok) { dapat("peti", j.pesan); } },
  biota: (n) => { const j = G.tangkapBiota(g, +n, Date.now()); j.ok ? dapat(`b${n}`, j.pesan) : kabar(j.pesan, true); },
  santai: () => bukaTirai(`<h2>Main sambil menunggu</h2><p style="margin:6px 0 12px">Kapal tetap berlayar. Kalau ada kejadian, mainnya berhenti dulu.</p>${daftarHibur().map((h) => `<button class="pemudi" data-a="hibur:${h.id}" ${h.ada ? "" : "disabled"}><span>${h.muka}</span><span><b>${h.nama}</b><small>${h.ket}</small></span></button>`).join("")}<button class="lain" data-a="tutup">Tutup</button>`),
  hibur: (id) => { tutupTirai(); if (!daftarHibur().find((h) => h.id === id).ada) return gambar(); $("senggang").hidden = false; hibur = { mancing, bintang, onet }[id]($("senggang"), { g, simpan, sisa: () => `${g.laut?.ke ?? g.di} ${jamSisa()}` }); },
  tutupSenggang: () => tutupHibur("", true), kisahRasi: (i) => { const r = H.RASI[i]; bukaTirai(`<div class="kisah">${gambarRasi(i)}<h2>${r.nama}</h2><p style="margin-top:8px;font-size:17px"><b>${r.kini}.</b> ${r.kisah}</p><p class="redup">Pertama dibaca ${tgl(g.rasi[i])}. Namanya dicatat dari pelaut masa kini, belum tentu sama persis di tahun 1605.</p><button class="utama" data-a="tutup">Tutup</button></div>`); },
  geladak: () => bukaTirai(`<h2>Geladak</h2><p style="margin:8px 0 12px">Tiap alat menghasilkan sesuatu selama lo menunggu, paling banyak ${G.JATAH} kali tiap singgah atau pelayaran. Ketuk gelembungnya untuk mengambil.</p>${G.DAFTAR_ALAT.map((a) => { const t = g.geladak.tingkat[a], h = G.HARGA_ALAT[t]; return `<div class="kartu"><div class="sisi"><div><b>${G.ALAT[a].nama}, tingkat ${t}</b><br><small>${G.ALAT[a].guna}. Sekali ambil ${G.ketAlat(g, a)}${t < G.TINGKAT_MAKS ? `, nanti ${G.ketAlat(g, a, t + 1)}` : ""}.</small></div>${t < G.TINGKAT_MAKS ? `<button data-a="naikAlat:${a}" ${g.uang >= h ? "" : "disabled"}>${rp(h)} perak</button>` : "<span>Penuh</span>"}</div></div>`; }).join("")}<button class="utama" data-a="tutup">Tutup</button>`),
  naikAlat: (a) => { const j = G.naikkanAlat(g, a); hasil(j); if (j.ok) AKSI.geladak(); },
  wakil: (x) => { g.wakil = x === "soal" || !g.wakil; if (g.soal) g.jam = Date.now(); simpan(); if (x !== "soal") AKSI.mudi(); },
  mudi: (m) => {
    if (m) { const j = G.pilihMudi(g, m); tutupTirai(); roda = 0; tepat = 0; return hasil(j); }
    const roda3 = ikon("M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6M12 1v8M12 15v8M1 12h8M15 12h8"), p = (x) => `${Math.round(x * 100)}%`, n = g.awak.find((a) => a.peran === "nakhoda"), k = Object.fromEntries(G.DAFTAR_MUDI.map((i) => [i, G.ketMudi(g, i)]));
    const baris = { sendiri: [roda3, "Pegang sendiri", "Laju sampai +20% selama jarumnya lo jaga di hijau. Kalau dilepas, tidak ada tambahan."], asih: [asih("senang"), nama("asih"), `Baca arus dan angin: laju +${p(k.asih.laju)}, bekal ${p(k.asih.irit)} lebih irit.`], angga: [angga("biasa"), nama("angga"), `Jaga cakrawala: ${p(k.angga.lolos)} ancaman dihindari sebelum mendekat, peluang menghindar +${p(k.angga.hindar)}.`], nakhoda: [roda3, n ? n.nama : "Nakhoda sewaan", n ? `Tingkat ${n.tingkat}: laju +${p(k.nakhoda.laju)}, ${p(k.nakhoda.lolos)} ancaman dihindari sebelum mendekat.` : "Belum punya. Cari di kedai saat berlabuh. Paling cepat, tapi minta upah."] };
    bukaTirai(`<h2>Siapa pegang kemudi?</h2><button class="wakil" data-a="wakil" aria-pressed="${g.wakil}"><b>Kejadian di jalan: ${g.wakil ? "penasihat langsung putuskan" : "tanya gue dulu"}</b><small>${g.wakil ? `Kapal tidak berhenti. ${sapa("asih")} dan ${sapa("angga")} memilih sesuai saran mereka, termasuk duel. Ketuk untuk memutuskan sendiri.` : `Kapal menunggu ${G.TUNGGU_SOAL / 1000} detik. Kalau lo tidak menjawab, penasihat yang memutuskan. Ketuk supaya mereka langsung memutuskan.`}</small></button><div style="margin-top:12px">${G.DAFTAR_MUDI.map((i) => `<button class="pemudi ${i}" data-a="mudi:${i}" aria-pressed="${(g.mudi ?? "sendiri") === i}" ${i === "nakhoda" && !n ? "disabled" : ""}><span>${baris[i][0]}</span><span><b>${baris[i][1]}</b><small>${baris[i][2]}</small></span></button>`).join("")}</div><p class="redup">Pilihannya dipakai terus sampai lo ganti, termasuk saat halaman ditutup. Gantinya lewat tombol Kemudi.</p><button class="lain" data-a="tutup">Tutup</button>`);
  },
  lewati: (ya) => {
    if (ya) { $("tirai").hidden = true; const j = G.lewati(g); if (!j.ok) return hasil(j); simpan(); return; }
    bukaTirai(g.token ? `<h2>Lewati perjalanan?</h2><p style="font-size:17px;margin:10px 0 14px">Langsung sampai ke ${g.laut.ke}, hemat ${jamSisa()}. ${g.wakil ? "Kejadian di jalan diputuskan penasihat." : "Kejadian di jalan tetap muncul dulu."} Token lo ${g.token}, nanti sisa ${g.token - 1}.</p><button class="utama" data-a="lewati:ya">Pakai 1 token</button><button class="lain" data-a="tutup">Tunggu saja</button>`
      : `<h2>Token habis</h2><p style="font-size:17px;margin:10px 0">Dapat 1 token dari tiap tujuan dan pencapaian, dan tiap ${G.TOKEN_TIAP} pelayaran. Kadang ada juga di peti hanyut.</p><p class="redup">Kapal tetap jalan walau halaman ini lo tutup. Membeli token belum tersedia.</p><button class="utama" data-a="tutup">Oke</button>`);
  },
  barang: (b) => { u.barang = u.barang === b ? null : b; u.mode = g.palka[b]?.ton && u.mode !== "ambil" ? "jual" : "beli"; u.ton = 0; gambar(); document.querySelector(".brg.buka")?.scrollIntoView({ block: "nearest" }); },
  mode: (m) => { u.mode = m; u.ton = 0; gambar(); }, bagi: (f) => { u.ton = Math.floor(batasTon(u.barang) * f * 10) / 10 || batasTon(u.barang) * f; gambar(); },
  laksana: () => { const b = u.barang, t = u.ton, j = u.mode === "beli" ? G.beli(g, b, t) : u.mode === "jual" ? G.jual(g, b, t) : G.pindahGudang(g, b, u.mode === "simpan" ? t : -t); u.ton = 0; if (j.ok) u.barang = null; hasil(j); },
  sewaGudang: () => hasil(G.sewaGudang(g)), perbaiki: () => hasil(G.perbaiki(g)), kru: () => hasil(G.lengkapiKru(g)), jamu: () => hasil(G.jamu(g)), bekal: (n) => hasil(G.beliBekal(g, +n)), meriam: (n) => hasil(G.aturMeriam(g, Math.min(G.KAPAL_DAGANG[g.kapal].meriam, g.meriam + +n))),
  bayar: () => hasil(G.bayarUtang(g)), pinjam: () => hasil(G.pinjam(g)), lepas: (n) => hasil(G.lepasAwak(g, n)), beliKapal: (k) => { u.intip = null; hasil(G.beliKapal(g, k)); }, terima: (i) => hasil(G.terima(g, +i)), serah: (i) => hasil(G.serahkanPesanan(g, +i)), traktir: () => hasil(G.traktir(g)), sewa: (n) => hasil(G.sewaAwak(g, n)), tunggu: () => hasil(G.tungguDiPelabuhan(g)),
  pasarkan: (x) => { const [m, b] = x.split(":"); u.barang = b; u.mode = m; u.ton = 0; AKSI.tab("pasar"); document.querySelector(".brg.buka")?.scrollIntoView({ block: "center" }); }, bulan: (n) => { u.mundur += +n; gambar(); },
  cara: (c) => { u.cara = c; gambar(); }, sayembara: () => hasil(G.terimaSayembara(g)),
  balap: () => { const ke = g.tawaran[g.di]?.balap?.ke, j = G.terimaBalap(g); if (j.ok) { u.ke = ke; u.cara = "lurus"; u.atas = "peta"; } hasil(j); },
  berangkat: (nekat) => { if (!u.ke) return; const x = G.belumSiap(g, u.ke, caraku()); if (x.length && !nekat) return bukaTirai(`<h2>Belum siap berlayar</h2><ul style="font-size:17px;padding-left:20px;margin:12px 0">${x.map((t) => `<li>${t}</li>`).join("")}</ul><button class="utama" data-a="tutup">Kembali</button><button class="lain" data-a="berangkat:ya">Tetap berlayar ke ${u.ke}</button>`);
    $("tirai").hidden = true; const n = butuhBekal(); if (n > 0) G.beliBekal(g, n); const j = G.berangkat(g, u.ke, caraku()); if (!j.ok) return hasil(j); u.cara = "lurus"; catatan = []; absen = []; dulu = kini = jam = 0; $("isi").scrollTop = 0; simpan(); gambar(); if (!g.mudi) AKSI.mudi(); },
  soal: (id) => { if (id === "duel") return bukaDuel(G.siapkanDuel(g)); if (id === "oto") { g.jam = Date.now(); const usul = caraTerbaik(g, g.soal).p.taktik, d = G.siapkanDuel(g); $("isi").innerHTML = `<div class="dalam"><h2>Menimbang peluang…</h2></div>`; setTimeout(() => { taksiran = { d, usul, hasil: G.taksir(d) }; gambar(); }, 40); return; } sesudahSoal(G.jawab(g, id)); },
  taktik: (t) => { const d = taksiran.d; sesudahSoal(G.terapkanDuel(g, G.bacaHasil(G.adu(d, t), d.muatan))); }, batalOto: () => { taksiran = null; gambar(); },
  zum: (k) => d3?.zum(+k), tahan: () => { g.soal.tahan = true; simpan(); gambar(); },
  asal: (k) => { u.asal = k; awal(); }, lama: (t) => { u.lama = t; awal(); }, ganti: () => { if (g.laut) u.dilaut = { dek: "laut", laut: "peta", peta: "dek" }[u.dilaut]; else u.lukisan = !u.lukisan; gambar(); },
  jalan: (j) => { if (j) { tutupTirai(); return hasil(G.pilihJalan(g, j)); } bukaTirai(`<h2>Jalan hidup</h2><p style="margin-top:8px">${g.jalan ? "Berganti haluan menurunkan amanah 15." : "Pilihan ini mengubah sikap semua penguasa ke lo."}</p>${Object.entries(G.JALAN).map(([k, x]) => `<div class="kartu"><b>${x.nama}</b><p style="margin:4px 0"><span class="plus">${x.untung}</span></p><p style="margin:0 0 8px"><span class="minus">${x.rugi}</span></p><button data-a="jalan:${k}" ${G.bolehJalan(g, k) ? "" : "disabled"} style="width:100%">${g.jalan === k ? "Jalan sekarang" : G.bolehJalan(g, k) ? "Pilih" : "VOC belum datang"}</button></div>`).join("")}<button class="lain" data-a="tutup">Nanti saja</button>`); },
  terus: () => { g.terus = true; tutupTirai(); simpan(); gambar(); }, latihan: () => { tutupTirai(); bukaDuel(null); },
  baru: (ya) => {
    const s = !ya && muat(); if (s) return bukaTirai(`<h2>Mulai dari awal?</h2><p style="font-size:17px;margin:10px 0 14px">Permainan lo sekarang (${rp(G.kekayaan(s))} perak, ${s.hitung.pelayaran} pelayaran) akan dihapus dan tidak bisa dikembalikan.</p><button class="utama" data-a="lanjutkan">Lanjutkan yang lama</button><button class="lain" data-a="baru:ya">Hapus dan mulai baru</button><button class="lain" data-a="keJudul">Kembali</button>`, true);
    g = G.permainanBaru((Math.random() * 2 ** 32) >>> 0, u.asal, u.lama); mulai(); bukaTirai(`${sosok("senang", `<small>Penasihat lo (AI)</small>`)}<p style="font-size:18px">Selamat datang di ${g.di}! Kita punya kapal kecil, ${rp(g.uang)} perak, dan utang ${rp(g.utang)}.</p><p>Gue bantu hitung dagangan, tujuan, dan pilihan di laut. Lo yang memutuskan. Ketuk muka gue kapan saja kalau butuh saran.</p><div class="kartu kenalan"><span>${angga("biasa")}</span><span><b>${nama("angga")}</b><br><small>Penasihat perang. Dia yang jaga keamanan kapal dan memberi aba-aba saat duel.</small></span></div><button class="utama" data-a="tutup">Ayo mulai</button>`); }, lanjutkan: () => { g = muat(); mulai(); },
  nama: () => bukaTirai(`<h2>Ganti nama</h2>${[["asih", asih, "Penasihat dagang"], ["angga", angga, "Penasihat perang"], ["saingan", saingan, "Saingan"]].map(([k, muka, kerja]) => `<label class="kartu kenalan ${k}"><span>${muka("senang")}</span><span>${kerja}<input id="nama-${k}" maxlength="22" autocomplete="off" value="${nama(k)}" placeholder="${NAMA[k]}"></span></label>`).join("")}<p class="redup">Kosongkan untuk kembali ke nama awal.</p><button class="utama" data-a="simpanNama">Simpan nama</button><button class="lain" data-a="tutup">Batal</button>`),
  simpanNama: () => { for (const k in NAMA) namaBaru[k] = $(`nama-${k}`).value.trim().replace(/\s+/g, " "); try { localStorage.setItem(KUNCI_NAMA, JSON.stringify(namaBaru)); } catch {} tutupTirai(); gambar(); },
  palkaLaut: () => bukaTirai(`<h2>Palka</h2><div style="margin-top:12px">${palka()}</div><button class="lain" data-a="tutup">Tutup</button>`),
  beliPeta: () => { const j = G.beliPeta(g); if (!j.ok) return hasil(j); simpan(); gambar(); AKSI.petaHarta(); }, petaHarta: () => bukaTirai(`<h2>Peta harta lo</h2><div style="margin-top:12px">${kartuHarta()}</div><p class="redup">Petanya selalu bisa dibuka lagi dari peta laut, Palka, Kedai, atau Legenda di Kabin.</p><button class="utama" data-a="tutup">Tutup</button>`), jualRelik: (i) => hasil(G.jualRelik(g, i)), serahRelik: (i) => hasil(G.serahRelik(g, i)),
  kisah: (i) => { const l = G.LEGENDA[i]; bukaTirai(`<div class="kisah">${adegan(i)}<h2>${l.nama}</h2><p style="margin-top:8px;font-size:17px">${l.teks}</p><p>${l.kisah}</p><p class="redup">Pertama ditemui ${tgl(g.legenda[i])}</p><button class="utama" data-a="tutup">Tutup</button></div>`); },
  gali: (ya) => {
    if (!ya) return bukaTirai(`<h2>Gali di ${g.di}?</h2><p style="font-size:17px;margin:10px 0">“${G.RELIK[g.harta.relik].petunjuk}”</p><p>Butuh ${G.HARI_GALI} hari dan ${G.SEWA_GALI} perak buat penggali. Upah kru tetap jalan. Petanya bisa saja palsu.</p><button class="utama" data-a="gali:ya">Gali di sini</button><button class="lain" data-a="tutup">Batal</button>`);
    const i = g.harta.relik; $("tirai").hidden = true; hasil(G.gali(g));
    if (g.relik[i] && $("tirai").hidden) bukaTirai(`<div style="text-align:center">${gambarRelik(i).replace('class="ikon"', 'style="width:150px;height:150px"')}<h2>${G.RELIK[i].nama}</h2><p style="font-size:17px;margin:8px 0 14px">${G.RELIK[i].kisah}</p></div><button class="utama" data-a="tutup">Simpan dulu</button><button class="lain" data-a="jualLangsung:${i}">Jual ${rp(G.RELIK[i].harga)} perak</button><button class="lain" data-a="serahLangsung:${i}">Serahkan ke penguasa ${g.di}</button>`);
  },
  jualLangsung: (i) => { $("tirai").hidden = true; hasil(G.jualRelik(g, i)); }, serahLangsung: (i) => { $("tirai").hidden = true; hasil(G.serahRelik(g, i)); },
  tugas: () => bukaTirai(`<h2>Kontrak lo</h2>${G.tugas(g).map((a) => `<div class="kartu"><b>${isiKontrak(a.k)}</b><p style="margin:3px 0 ${g.laut ? 0 : 8}px"><span class="${a.keadaan === "telat" ? "minus" : ""}">${ketTugas(a)}</span>. ${a.k.siapa} bayar ${rp(a.k.bayar)} perak${a.k.jaminan ? `, telat ganti rugi ${rp(a.k.jaminan)}` : ""}.</p>${g.laut ? "" : `<button style="width:100%" data-a="${a.k.ke === g.di ? "tab:kontrak" : `kePeta:${a.k.ke}`}">${a.k.ke === g.di ? "Buka syahbandar" : `Lihat ${a.k.ke} di peta`}</button>`}</div>`).join("")}<button class="lain" data-a="tutup">Tutup</button>`),
  kePeta: (ke) => { tutupTirai(); u.ke = ke; AKSI.atas("peta"); }, muatUlang: () => location.reload(), keJudul: () => awal(), keAwal: () => { simpan(); g = null; awal(); }, suara: () => { u.bisu = !u.bisu; menu(); },
  kirimUji: async () => { const t = teksUji(), b = $("tirai").querySelector("[data-a=kirimUji]"); try { if (navigator.share) await navigator.share({ text: t }); else { await navigator.clipboard.writeText(t); b.textContent = "Tersalin, tinggal tempel di chat"; } } catch (e) { if (e.name !== "AbortError") b.textContent = "Gagal menyalin"; } },
};
function mulai() { u.ke = null; u.atas = "kota"; u.barang = null; u.tab = "pasar"; u.mode = "beli"; taksiran = null; dulu = kini = maju(); tutupTirai(); simpan(); gambar(); }
function menu() { bukaTirai(`<h2>Menu</h2><p class="redup">Permainan tersimpan otomatis di browser ini saja.</p><button class="utama" data-a="tutup">Kembali bermain</button>${g?.laut ? `<button class="lain" data-a="palkaLaut">Lihat isi palka</button>` : ""}<button class="lain" data-a="geladak">Geladak kapal, token lo ${g?.token ?? 0}</button><button class="lain" data-a="nama">Ganti nama</button><button class="lain" data-a="suara">Suara duel: ${u.bisu ? "mati" : "nyala"}</button><button class="lain" data-a="kirimUji">Kirim catatan main</button><button class="lain" data-a="keAwal">Ke halaman awal</button><h3>Cara main</h3><details><summary>Dasar</summary><p>Ketuk bangunan di kota untuk masuk. Geser peta untuk melihat bagian lain, lalu ketuk pelabuhan untuk memilih tujuan dan membandingkan harga. Kapal hanya berangkat kalau lo tekan Berlayar di peta. Barang lo ada di menu Palka, laba rugi, pencapaian, dan peta harta di Kabin. Meriam dan bekal ikut makan ruang palka. Bingung? Tanya ${sapa("asih")} soal dagang, ${sapa("angga")} soal keamanan.</p></details><details><summary>Uang</summary><p>Upah kru dan perawatan kapal dibayar tiap tanggal 1. Kalau kas minus tiga kali gajian berturut-turut, kapal dan isinya disita.</p></details><details><summary>Pelayaran</summary><p>Pelayaran memakan beberapa menit sungguhan dan tetap jalan walau halamannya ditutup. Kalau tidak mau menunggu, pakai token. Ketuk gelembung di kapal untuk mengambil hasil geladak, dan ketuk hewan laut di sekitarnya untuk tambahan bekal. Cubit layar atau pakai tombol + dan − untuk mendekat dan menjauh.</p></details><details><summary>Main sambil menunggu</summary><p>Waktu berlayar, tekan tombol Main di layar kapal. Mancing menambah bekal, baca bintang memajukan kapal setengah hari, dan Onet menaikkan semangat kru. Jatahnya terisi lagi tiap pelayaran. Ikan dan rasi yang sudah ketemu tercatat di Legenda.</p></details><details><summary>Kemudi dan kejadian</summary><p>Roda kemudi boleh dibiarkan. Kalau lo putar dan jarumnya tetap di hijau, kapal lebih cepat sampai 20%. Kemudi juga bisa diserahkan ke ${sapa("asih")}, ${sapa("angga")}, atau nakhoda yang lo sewa di kedai. Kalau ada kejadian di jalan dan lo tidak menjawab dalam ${G.TUNGGU_SOAL / 1000} detik, penasihat yang memutuskan, jadi kapal bisa ditinggal. Butuh waktu? Tekan Tunggu dulu. Lewat tombol Kemudi, mereka juga bisa langsung memutuskan tanpa menunggu.</p></details><details><summary>Angin</summary><p>Nama angin adalah arah asalnya. Desember sampai Februari angin barat laut mendorong kapal ke timur dan selatan, Juni sampai Agustus angin tenggara mendorong ke barat dan utara, di antaranya lemah dan berputar. Melawan angin menambah hari, dan tambahannya tertulis di peta.</p></details>`); }
$("menu").onclick = menu;
document.addEventListener("click", (e) => { const b = e.target.closest("[data-a]"); if (!b || b.disabled) return; const [a, ...x] = b.dataset.a.split(":"); AKSI[a]?.(x.join(":")); });
/* Tombol back HP: tutup jendela, mundur satu layar, lalu minta ditekan sekali lagi sebelum keluar.
   Chrome melewati riwayat yang dibuat tanpa sentuhan pemain, jadi cadangannya ditambah satu tiap ketukan, bukan saat back ditekan. */
let riwayat = history.state?.balik ?? 0;
const penutup = () => !$("tirai").hidden ? $("tirai").querySelector("[data-a=tutup],[data-a=keJudul]") : hibur ? $("senggang").querySelector("[data-a=tutupSenggang]") : null;
/** Layar yang dituju kalau mundur, atau null kalau sudah paling luar. */
const mundurKe = () => !g || g.soal ? null : g.laut ? (gagal3d || u.dilaut === "dek" ? null : "dek") : u.atas === "kota" ? null : u.atas === "ruang" && RUANGAN[u.tab][1] === "kabin" ? "kabin" : "kota";
const lapis = () => (penutup() ? 1 : 0) + ({ kabin: 2, kota: 1, dek: 1 }[mundurKe()] ?? 0);
function mundur() {
  if (frame) return false; if (!$("tirai").hidden || hibur) { const b = penutup(); b?.click(); return !!b; }
  const ke = mundurKe(); if (!ke) return false; if (ke === "dek") { u.dilaut = "dek"; gambar(); } else AKSI.atas(ke); return true;
}
document.addEventListener("click", (e) => { if (e.isTrusted && riwayat < lapis() + 2) history.pushState({ balik: ++riwayat }, ""); });
addEventListener("popstate", (e) => {
  const d = e.state?.balik ?? 0, balik = d < riwayat; riwayat = d; if (!balik) return;
  if (!mundur() && d) return history.go(-d); if (!d) kabar("Tekan back sekali lagi untuk keluar.");
});
document.addEventListener("input", (e) => { if (e.target.id !== "geser") return; u.ton = +e.target.value; const [a, k] = teksAtur(u.barang); $("laksana").textContent = a; $("laksana").disabled = !(u.ton > 0); $("kira").innerHTML = k; });

/* ---------- mulai ---------- */
const peta = buatPeta($("peta"), () => $("pojok").offsetTop + $("pojok").offsetHeight, (p) => { if (!g || g.laut || !$("tirai").hidden) return; if (p === g.di) return kabar(`Lo sudah di ${p}.`); u.ke = p; u.cara = "lurus"; u.ton = 0; gambar(); });

/* ---------- kemudi: opsional, jarum di tengah memberi laju sampai 20% ---------- */
let k3 = null, gagal3d = false, memuat3d = false, tepat = 0, arus = 0, jarum = 0, roda = 0, pegang = null, diam = 9;
async function nyalakan3d() { if (k3 || memuat3d || gagal3d) return; memuat3d = true; try { await siapkan(); k3 = buatKemudi($("laut3d")); } catch { gagal3d = true; if (g) gambar(); } memuat3d = false; }
/* ---------- layar kapal 3D: gelembung di atas tiap alat ---------- */
let d3 = null, memuatDek = false, percik = null;
async function nyalakanDek() { if (d3 || memuatDek || gagal3d) return; memuatDek = true; try { d3 = buatDermaga($("dek3d"), await siapkan()); kunciPapan = ""; if (g) gambar(); else $("app").classList.add("tiga"); } catch { gagal3d = true; if (g) gambar(); } memuatDek = false; }
const IKON_ALAT = { jala: "M4 5c0 10 4 15 8 15s8-5 8-15M4 5h16M8 5c0 7 2 12 4 15M16 5c0 7-2 12-4 15M5 11h14", dapur: "M4 11h16l-2 9H6zM2 11h20M9 7c-2-2 1-3 0-5M14 7c-2-2 1-3 0-5", tukang: "M4 20L14 10M11 5l8 8 2-3-7-7z", lapak: "M3 10l2-6h14l2 6M3 10c1 3 4 3 5 0 1 3 3 3 4 0 1 3 3 3 4 0 1 3 4 3 5 0M5 13v7h14v-7", peti: "M3 9h18v11H3zM3 9c0-5 3-5 5-5h8c2 0 5 0 5 5M10 9v4h4V9" };
$("geladak").innerHTML = [...G.DAFTAR_ALAT, "peti"].map((a) => `<button data-a="${a === "peti" ? a : `alat:${a}`}" aria-label="${G.ALAT[a]?.nama ?? "Peti hanyut"}">${`<i>${ikon(IKON_ALAT[a])}</i><b hidden></b>`}</button>`).join("") + [0, 1, 2].map((n) => `<button class="biota" data-a="biota:${n}"><em></em></button>`).join("");
const gelembung = Object.fromEntries([...G.DAFTAR_ALAT, "peti", "b0", "b1", "b2"].map((a, i) => [a, $("geladak").children[i]]));
function dapat(a, teks) { percik = a; const s = document.createElement("span"), [x, y] = gelembung[a].letak ?? [0, 0]; s.textContent = a[0] === "b" ? teks.replace(": ", " +") : a === "peti" ? teks.replace("Peti hanyut: ", "+") : `+${teks}`; s.style.cssText = `left:clamp(70px,${x + 27}px,calc(100% - 70px));top:${y}px;transform:translate(-50%,0)`; $("geladak").append(s); setTimeout(() => s.remove(), 1400); simpan(); gambar(); }
/** Gelembung mengikuti kapal dan saling mendorong supaya tidak bertumpuk dan selalu bisa diketuk. */
function gambarGeladak(now, biota) {
  const r = $("wadah"), w = r.clientWidth, h = r.clientHeight, atas = 50, bawah = h < 300 ? 34 : g.laut ? 84 : 128, t = Object.entries(d3.titik());
  for (let n = 0; n < 8; n++) for (let i = 0; i < t.length; i++) { for (let j = 0; j < i; j++) { const a = t[i][1], b = t[j][1], dx = a[0] - b[0], dy = a[1] - b[1], d = Math.hypot(dx, dy) || 1, k = (68 - d) / 2; if (k > 0) { a[0] += (dx / d) * k; a[1] += (dy / d) * k; b[0] -= (dx / d) * k; b[1] -= (dy / d) * k; } } const p = t[i][1]; p[0] = Math.max(34, Math.min(w - (p[1] < 140 ? 112 : g.laut && p[1] < 190 ? 84 : 34), p[0])); if (g.laut && p[1] > h - 98) p[0] = Math.max(108, p[0]); p[1] = Math.max(atas + 27, Math.min(h - bawah - (t[i][0][0] === "b" && h >= 300 ? 32 : 0), p[1])); }
  const ada = Object.fromEntries(t);
  for (const a in gelembung) { const e = gelembung[a], p = ada[a]; if (e.hidden !== !p) e.hidden = !p; if (!p) continue; e.letak = [p[0] - 27, p[1] - 27]; e.style.transform = `translate(${e.letak[0].toFixed(1)}px,${e.letak[1].toFixed(1)}px)`;
    if (a[0] === "b") { const nm = G.BIOTA[biota.find((x) => `b${x.n}` === a)?.id]?.nama ?? ""; if (e.textContent !== nm) { e.firstElementChild.textContent = nm; e.setAttribute("aria-label", `Tangkap ${nm}`); } continue; }
    const x = a === "peti" ? { siap: 1, maju: 1, sisa: 1 } : G.hasilAlat(g, a, now), k = `${x.siap}|${Math.round(x.maju * 50)}|${x.sisa}`; if (e.dataset.k === k) continue; e.dataset.k = k; e.className = x.siap ? "siap" : x.sisa ? "" : "kosong"; e.firstElementChild.style.setProperty("--n", `${x.sisa ? x.maju * 100 : 0}%`); e.lastElementChild.hidden = x.siap < 2; e.lastElementChild.textContent = x.siap; }
}
$("roda").innerHTML = `<svg viewBox="-115 -115 230 230"><g fill="none" stroke-linecap="round">${[0, 45, 90, 135].map((a) => `<path d="M0-108V108" stroke="#5a3417" stroke-width="13" transform="rotate(${a})"/><path d="M-2-106V106" stroke="#a86a35" stroke-width="5" transform="rotate(${a})"/>`).join("")}<circle r="70" stroke="#4a2a12" stroke-width="21"/><circle r="70" stroke="#94592b" stroke-width="15"/><circle r="74" stroke="#c98a4c" stroke-width="3"/></g>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<circle cy="-70" r="3.4" fill="#f7c65a" transform="rotate(${a})"/>`).join("")}<circle r="22" fill="#4a2a12"/><circle r="17" fill="#c98f3c"/><circle r="8" fill="#f7c65a"/><path d="M-6-116h12v18H-6z" fill="#b23a22"/></svg>`;
const sudutRoda = (e) => { const r = $("roda").getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
$("roda").onpointerdown = (e) => { e.preventDefault(); if (G.otomatis(g)) return AKSI.mudi(); pegang = sudutRoda(e); $("roda").setPointerCapture(e.pointerId); };
$("roda").onpointermove = (e) => { if (pegang === null) return; const a = sudutRoda(e), d = Math.atan2(Math.sin(a - pegang), Math.cos(a - pegang)); roda = Math.max(-1.7, Math.min(1.7, roda + d)); pegang = a; diam = 0; };
$("roda").onpointerup = $("roda").onpointercancel = () => { pegang = null; };
addEventListener("keydown", (e) => { if (!g?.laut || frame || G.otomatis(g)) return; const d = { ArrowLeft: -0.22, a: -0.22, ArrowRight: 0.22, d: 0.22 }[e.key]; if (d) { roda = Math.max(-1.7, Math.min(1.7, roda + d)); diam = 0; } });
function kemudikan(dt) {
  const jalan = g.laut && !g.soal; diam += dt; if (pegang === null) roda *= 1 - Math.min(1, dt * 1.4);
  if (jalan) { arus = Math.sin(waktuK * 0.43) * 0.5 + Math.sin(waktuK * 0.91 + 1) * 0.32; waktuK += dt; const oto = diam > 6 || G.otomatis(g); jarum += (arus * 0.75 + (oto ? -arus * 0.75 - jarum * 1.2 : roda * 0.95)) * dt; jarum = Math.max(-1, Math.min(1, jarum)); tepat = oto ? 0 : Math.max(0, Math.min(1, tepat + (Math.abs(jarum) < 0.36 ? dt * 0.8 : -dt * 1.6))); } else tepat = 0;
  $("roda").firstElementChild.style.transform = `rotate(${roda + (diam > 6 || G.otomatis(g) ? -arus * 0.3 : 0)}rad)`; $("kompas").firstElementChild.style.left = `${50 + jarum * 46}%`;
  if (g.laut) { const v = g.laut, oto = G.otomatis(g), lj = G.ketMudi(g).laju, t = `<b>${oto ? `${namaMudi()} pegang kemudi` : tepat > 0 ? `Laju +${Math.round(tepat * 20)}%` : diam > 6 ? "Juru mudi pegang" : "Tahan di hijau"}</b>${oto ? `${lj ? `Laju +${Math.round(lj * 100)}%. ` : ""}Ketuk roda untuk ganti` : diam > 6 ? "Putar roda untuk ambil alih" : G.anginKe(g, v.ke, v.dari)}${catatan[0] ? `<br>${catatan[0]}` : ""}`; if ($("angka").dataset.t !== t) { $("angka").dataset.t = t; $("angka").innerHTML = t; } $("angka").hidden = !!g.soal; $("kompas").hidden = !!g.soal; $("roda").setAttribute("aria-valuenow", Math.round(roda * 58)); }
}
let waktuK = 0;
/* ---------- latar 3D untuk kota, kabin, tiap ruang, dan halaman awal ---------- */
let kunciPapan = "";
/** Layar mana yang sedang dibidik. Buku-buku di kabin memakai ruang kabin. */
const suasana = (c) => !g ? "kapal" : c.contains("dek") ? "dek" : c.contains("ruang") ? (u.tab === "kapal" || RUANGAN[u.tab][1] in { pasar: 1, kontrak: 1, kedai: 1, palka: 1 } ? u.tab : "kabin") : c.contains("kabin") ? "kabin" : "kota";
const isiPalka = () => { const cap = G.KAPAL_DAGANG[g.kapal].muatan, o = G.BARANG.filter((b) => g.palka[b]).map((b) => [b, Math.round((g.palka[b].ton / cap) * 14) / 14]), t = G.muatKontrak(g); return t > 0 ? [...o, ["titipan", Math.round((t / cap) * 14) / 14]] : o; };
function gambar3d(dt, biota, now) {
  const c = $("app").classList, s = suasana(c), dek = s === "dek", kota = g?.di ?? u.asal, a = $("dek3d").getBoundingClientRect(), w = $("wadah").getBoundingClientRect(), kapal = !g ? "pencalang" : s === "kapal" ? u.intip ?? g.kapal : g.kapal, milik = g && kapal === g.kapal;
  const jendela = [w.x - a.x, w.y - a.y, w.width, w.height]; if (!g && !$("tirai").hidden) { const atas = $("tirai").firstElementChild.getBoundingClientRect().top, j = $("judul").getBoundingClientRect().bottom; jendela[1] = atas - j > 90 ? j : 0; jendela[3] = Math.max(80, atas - jendela[1]); }      // di halaman awal kapalnya di antara judul dan lembar pilihan
  d3.gambar({ dt: tenang && !dek ? 0 : dt, suasana: s, jendela, voc: !!g && G.pihakDi(g, kota) === "voc", isi: s === "palka" ? isiPalka() : [], kapal, kota, laut: !!g?.laut, tingkat: g?.geladak.tingkat ?? { jala: 1, dapur: 1, tukang: 1, lapak: 1 }, kru: milik ? g.kru : KAPAL[kapal].kru, lambung: milik ? g.lambung : 100, layar: milik ? g.layar : 100, angin: g?.laut ? G.sudutAngin(g) : 0, laju: g?.soal ? 0.25 : 1, peti: dek && G.adaPeti(g, now), biota, percik }); percik = null;
  if (dek) return gambarGeladak(now, biota); if (!g || (s !== "kota" && s !== "kabin") || c.contains("ruang")) { kunciPapan = ""; return; }
  const t = d3.label(), nm = namaPapan(s, kota), k = `${s}|${kota}`; if (k !== kunciPapan) { kunciPapan = k; $("papan").innerHTML = Object.keys(nm).map((i) => `<button data-a="${papanKe(i)}">${nm[i]}</button>`).join(""); }
  Object.keys(nm).forEach((i, n) => { const e = $("papan").children[n], p = t[i]; if (p) { e.style.left = `clamp(62px,${p[0].toFixed(1)}px,calc(100% - 62px))`; e.style.top = `clamp(${s === "kota" ? 156 : 66}px,${p[1].toFixed(1)}px,calc(100% - ${s === "kota" ? 128 : 112}px))`; } });
}
let t0 = performance.now();
function bingkai(now) { if (basi) return; requestAnimationFrame(bingkai); const dt = Math.min(0.1, Math.max(0, now - t0) / 1000); t0 = now; hitungMain(dt); lajukan(); if (frame) return; if (g?.laut) kemudikan(dt);
  if (hibur) return void ($("tirai").hidden && hibur.gambar(dt));
  const m = dulu + (kini - dulu) * jam, c = $("app").classList, now2 = Date.now(), dek = d3 && c.contains("tiga"), biota = g && dek && c.contains("dek") ? G.biota(g, now2).map((x) => ({ ...x, bentuk: G.BIOTA[x.id].bentuk })) : [];
  if (dek) gambar3d(dt, biota, now2);
  else if (c.contains("laut") && g?.laut) k3?.gambar({ dt, belok: jarum, angin: G.sudutAngin(g), maju: m, laju: g.soal ? 0.25 : 0.8 + tepat * 0.4, soal: g.soal, berhenti: !$("tirai").hidden }); else if (g && c.contains("peta")) peta.gambar(now, g, u.ke, m, tenang, caraku() === "putar"); }
siapkanTekstur();
addEventListener("storage", (e) => { if (e.key !== KUNCI || basi) return; basi = true; bukaTirai(`<h2>Lanjut di tab lain</h2><p style="font-size:17px;margin:10px 0 14px">Permainan ini baru dimainkan di tab lain, jadi tab ini berhenti supaya simpanannya tidak tertimpa.</p><button class="utama" data-a="muatUlang">Main di sini</button>`, true); });
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ g, u }));
const nyala = (d) => { const s = G.naikkanVersi(d?.g); if (s) { g = s; Object.assign(u, d.u); dulu = kini = maju(); gambar(); } else awal(); $("muat")?.remove(); try { sessionStorage.removeItem("muat"); } catch {} requestAnimationFrame(bingkai); };
hot?.ready ? hot.ready(nyala) : nyala(hot?.data);
window.nakhoda = { get g() { return g; }, G, gambar, peta };
