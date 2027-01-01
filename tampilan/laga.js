import * as P from "./aturan/perang.js";
import { PELUANG } from "./aturan/peluang.js";
import { aba } from "./aturan/panglima.js";
import { angga } from "./angga.js";
import { buatLaut, buatLangit, buatPulau, buatKapal, buatEfek, tinggiAir, LEPAS } from "./model.js";

const T = window.THREE, $ = (i) => document.getElementById(i);
const KITA = ["mayang", "padewakang", "lancaran", "pencalang", "ghurab", "jong"], VOC = ["perompak", "jacht", "fluyt", "retour"];
const tenang = matchMedia("(prefers-reduced-motion:reduce)").matches;
let pilA = "ghurab", pilB = "jacht", tugas = null;            // tugas = duel titipan dari permainan utama

/* ---------- panggung ---------- */
const mesin = new T.WebGLRenderer({ canvas: $("layar"), antialias: true, powerPreference: "high-performance" });
mesin.setPixelRatio(Math.min(devicePixelRatio, 1.75));
const adegan = new T.Scene(), kabut = LEPAS.bawah, surya = new T.Vector3(0.5, 0.2, -0.8).normalize();
adegan.fog = new T.Fog(kabut, 160, 1000);
const cam = new T.PerspectiveCamera(55, 1, 0.5, 2400), latar = new T.Group(), laut = buatLaut(kabut);
latar.add(buatLangit(LEPAS.atas, kabut, surya), buatPulau()); adegan.add(latar, laut);
const matahari = new T.DirectionalLight("#ffd9a0", 3.5); matahari.position.copy(surya).multiplyScalar(100).setY(70); adegan.add(matahari, new T.HemisphereLight("#9fdcf0", "#1a2a86", 1.6));
const efek = buatEfek(adegan);
const bola = new T.InstancedMesh(new T.SphereGeometry(0.55, 8, 6), new T.MeshLambertMaterial({ color: "#16181a" }), 120); bola.frustumCulled = false; adegan.add(bola);

/* jangkauan meriam di permukaan air */
const juring = (sudut, busur) => { const g = new T.CircleGeometry(1, 28, Math.PI / 2 - sudut - busur, busur * 2).rotateX(-Math.PI / 2); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: "#8f1d10", transparent: true, opacity: 0.2, depthWrite: false })); m.renderOrder = 1; return m; };
const bidik = new T.Group(), jur = [juring(-Math.PI / 2, P.BUSUR), juring(Math.PI / 2, P.BUSUR), juring(0, P.BUSUR_HALUAN)]; bidik.add(...jur); adegan.add(bidik);

function ukur() { const w = innerWidth, h = innerHeight; mesin.setSize(w, h, false); cam.clearViewOffset(); cam.aspect = w / h; cam.fov = w < h ? 62 : 48; cam.updateProjectionMatrix(); }
addEventListener("resize", ukur); ukur();

/* ---------- keadaan ---------- */
let l, model = [], dulu, mode = "tonton", jeda = false, sisa = 0, waktu = 0, karam = [0, 0], tutup = 0, tembakan, guncang = 0;
let kamIkut = true, orbit = 0, naikKam = 0, bisu = false, oto = false;
let sikap = "tahan", muatAwal = 0, yakinBuang = 0;
const perintah = { kemudi: 0, layar: 2, amunisi: "bulat" };
const salin = (k) => ({ x: k.x, y: k.y, h: k.h });

function mulaiLaga(a, b, m) {
  model.forEach((x) => adegan.remove(x.G));
  l = tugas && m === "main" ? P.buatLaga(tugas.benih, a, b, tugas.muatan, undefined, tugas.bekas) : P.buatLaga((Math.random() * 1e9) | 0, a, b);
  model = l.kapal.map((k) => { const x = buatKapal(P.tipe(k)); adegan.add(x.G); return x; });
  dulu = l.kapal.map(salin); mode = m; karam = [0, 0]; tutup = 0; sisa = 0; orbit = naikKam = 0; tembakan = [0, 0, 0, 0]; jeda = false; kamA = null;
  Object.assign(perintah, { kemudi: 0, layar: 2, amunisi: "bulat", tembak: false, serbu: false, buang: false });
  sikap = "tahan"; muatAwal = l.kapal[0].muatan; $("yakin").hidden = true; yakinBuang = 0; $("buang").textContent = "Buang muatan";
  setOto(false); $("hud").hidden = m !== "main";
  if (m === "main") { for (const [id, k] of [["kita", 0], ["musuh", 1]]) { const t = P.tipe(l.kapal[k]); $(id).innerHTML = `<b>${t.nama}</b>` + ["Lambung", "Layar", "Kru"].map((n) => `<div class="bar"><span>${n}</span><i></i><span></span></div>`).join(""); } segar(); }
}

/* ---------- suara ---------- */
let ac, derau;
function bunyi(keras, rendah, lama) {
  if (bisu || !ac) return;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime;
  s.buffer = derau; s.playbackRate.value = 0.7 + Math.random() * 0.5; f.type = "lowpass"; f.frequency.setValueAtTime(rendah * 3, t); f.frequency.exponentialRampToValueAtTime(rendah * 0.3, t + lama);
  g.gain.setValueAtTime(keras, t); g.gain.exponentialRampToValueAtTime(0.001, t + lama); s.connect(f).connect(g).connect(ac.destination); s.start(t); s.stop(t + lama);
}
function nyalakan() { if (ac) return void ac.resume?.(); try { ac = new AudioContext(); derau = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = derau.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch { ac = null; } }

/* ---------- peristiwa jadi efek ---------- */
const v1 = new T.Vector3(), v2 = new T.Vector3(), acak = (a) => (Math.random() - 0.5) * 2 * a;
function tampilkan(e) {
  const jauh = l ? Math.hypot((e.x ?? 0) - l.kapal[0].x, (e.y ?? 0) - l.kapal[0].y) : 0, kecil = 1 / (1 + jauh / 120);
  if (e.t === "tembak") {
    tembakan[e.dari]++; const H = model[e.dari].H, dx = Math.sin(e.h), dz = -Math.cos(e.h), lb = P.tipe(l.kapal[e.dari]).lebar * 0.55 + 1;
    v1.set(e.x + dx * lb, H * 0.6, -e.y + dz * lb); efek.lepas(v1, v2.set(dx * 3, 0, dz * 3), "#ffb347", 0.16, 3, 6, 1);
    for (let i = 0; i < 3; i++) efek.lepas(v1, v2.set(dx * (6 + i * 7) + acak(2), 1.5 + Math.random() * 2, dz * (6 + i * 7) + acak(2)), "#efe6da", 2 + Math.random() * 1.4, 1.6, 9 + i * 2, 0.75);
    bunyi(0.5 * kecil, 260, 1.1); if (e.dari === 0) guncang = 0.5;
  } else if (e.t === "ciprat") { v1.set(e.x, 0.5, -e.y); for (let i = 0; i < 4; i++) efek.lepas(v1, v2.set(acak(1.5), 9 + Math.random() * 7, acak(1.5)), "#eefaf6", 0.9 + Math.random() * 0.4, 1, 4.5, 0.9, 14); bunyi(0.12 * kecil, 900, 0.5); }
  else if (e.t === "kena") {
    tembakan[2 + e.dari]++; const m = model[1 - e.dari]; v1.set(e.x, e.jenis === "rantai" ? m.L * 0.4 : m.H * 0.5, -e.y);
    efek.lepas(v1, v2.set(0, 0, 0), "#ffcf70", 0.2, 3, 5, 1);
    for (let i = 0; i < 6; i++) efek.lepas(v1, v2.set(acak(9), 4 + Math.random() * 8, acak(9)), e.jenis === "rantai" ? "#e8d6ab" : "#5a3a20", 0.9, 0.9, 0.5, 1, 16);
    efek.lepas(v1, v2.set(0, 2, 0), "#8a7f74", 1.6, 2, 7, 0.6); bunyi(0.4 * kecil, 520, 0.4); if (e.dari === 1) guncang = 1;
  } else if (e.t === "buang") { for (let i = 0; i < 12; i++) efek.lepas(v1.set(e.x + acak(6), 2, -e.y + acak(6)), v2.set(acak(4), 5, acak(4)), "#eefaf6", 1, 1, 4, 0.9, 12); }
  else if (e.t === "serbu") { sikap = "tahan"; bunyi(0.4, 700, 0.9); } else if (e.t === "lepas") bunyi(0.3, 900, 0.5); else if (e.t === "tolak") bunyi(0.25, 300, 0.4);
}

/* ---------- kamera ---------- */
let kamA = null; const kamP = new T.Vector3(), kamT = new T.Vector3(), tuju = new T.Vector3();
function kamera(a, b, dt) {
  const d = Math.hypot(b.x - a.x, b.y - a.y), ke = Math.atan2(b.x - a.x, b.y - a.y), t = P.tipe(l.kapal[0]), tegak = cam.aspect < 1;
  let s, r, y, fx, fy;
  if (mode === "tonton") { s = a.h + 2.2 + waktu * 0.06; r = t.panjang * (tegak ? 2.4 : 1.7) + 6; y = t.panjang * 0.42 + 4; fx = a.x; fy = a.y; }
  else { s = (kamIkut ? ke : a.h) + orbit; r = t.panjang * (tegak ? 1.55 : 1.35) + 20; y = t.panjang * 0.95 + 14 + naikKam; const f = Math.min(d * 0.42, 75); fx = a.x + Math.sin(s) * f; fy = a.y + Math.cos(s) * f; }
  if (kamA === null) kamA = s; kamA += P.bungkus(s - kamA) * Math.min(1, dt * 3.2);
  const px = mode === "tonton" ? fx : a.x, py = mode === "tonton" ? fy : a.y;
  tuju.set(px - Math.sin(kamA) * r + (mode === "tonton" ? 0 : Math.cos(kamA) * t.panjang * 0.22), y, -(py - Math.cos(kamA) * r - (mode === "tonton" ? 0 : Math.sin(kamA) * t.panjang * 0.22))); kamP.copy(tuju); cam.position.copy(kamP);
  if (guncang > 0 && !tenang) { cam.position.x += acak(guncang * 0.5); cam.position.y += acak(guncang * 0.4); guncang = Math.max(0, guncang - dt * 2.4); }
  // panel menutup bagian bawah layar, jadi titik pandang diturunkan
  kamT.set(fx, mode === "tonton" ? t.panjang * 0.27 : tegak ? 1 : 4, -fy); cam.lookAt(kamT);
  const geser = mode === "tonton" ? innerHeight * 0.35 : 0;   // kapal tampil di atas lembar pilihan
  if (!cam.view?.enabled || cam.view.offsetY !== geser) cam.setViewOffset(innerWidth, innerHeight, 0, geser, innerWidth, innerHeight);
}

/* ---------- papan ---------- */
const pc = $("peta").getContext("2d");
function gambarPeta() {
  const [a, b] = l.kapal, S = 208, sk = 92 / 340; pc.clearRect(0, 0, S, S); pc.save(); pc.translate(104, 104);
  pc.strokeStyle = "#ffffff26"; pc.lineWidth = 2; for (const r of [46, 92]) { pc.beginPath(); pc.arc(0, 0, r, 0, 7); pc.stroke(); }
  pc.save(); pc.rotate(l.angin); pc.fillStyle = "#b9d3d0"; for (const y of [58, 0, -58]) { pc.beginPath(); pc.moveTo(0, y - 14); pc.lineTo(7, y + 2); pc.lineTo(2, y); pc.lineTo(2, y + 14); pc.lineTo(-2, y + 14); pc.lineTo(-2, y); pc.lineTo(-7, y + 2); pc.fill(); } pc.restore();
  const kapal = (x, y, h, w) => { pc.save(); pc.translate(x, y); pc.rotate(h); pc.fillStyle = w; pc.beginPath(); pc.moveTo(0, -17); pc.quadraticCurveTo(10, 0, 6, 14); pc.lineTo(-6, 14); pc.quadraticCurveTo(-10, 0, 0, -17); pc.fill(); pc.restore(); };
  kapal(0, 0, a.h, "#f7c65a"); let dx = (b.x - a.x) * sk, dy = -(b.y - a.y) * sk; const r = Math.hypot(dx, dy); if (r > 90) { dx *= 90 / r; dy *= 90 / r; } kapal(dx, dy, b.h, "#e5532d"); pc.restore();
}
let abaT = -9; $("muka").innerHTML = angga("waspada");
function segar() {
  const [a, b] = l.kapal, d = P.jarakLaga(l);
  for (const [id, k] of [["kita", a], ["musuh", b]]) { const t = P.tipe(k), n = [k.lambung / t.lambung, k.layar / 100, k.kru / t.kru]; $(id).querySelectorAll(".bar").forEach((e, i) => { e.children[1].style.cssText = `--n:${n[i] * 100}%;--w:${n[i] < 0.35 ? "var(--api)" : "var(--surya)"}`; e.children[2].textContent = i === 2 ? Math.ceil(k.kru) : Math.ceil(n[i] * 100); }); }
  const t = P.tipe(a), s = P.sisiBidik(a, b), jk = P.AMUNISI[a.pilih].jauh, dekat = d < jk, siap = s !== null && dekat && P.siap(a, s);
  $("jauh").textContent = l.serbuan !== null ? "Tarung di geladak!" : `Jarak ${Math.round(d)} m, laju ${a.v.toFixed(0)}`;
  if (waktu - abaT > 0.9 || l.serbuan !== null) { const x = aba(l); if ($("saran").textContent !== x) { $("saran").textContent = x; abaT = waktu; } }
  const te = $("tembak"), sisi = s ?? (P.bungkus(P.arahKe(a, b) - a.h) > 0 ? 1 : 0), penuh = P.ISI_ULANG * 1.2, isi = t.meriam ? Math.max(0, 1 - a.isi[sisi] / penuh) : 0;
  te.classList.toggle("siap", siap); te.disabled = !t.meriam; te.style.setProperty("--isi", isi * 100 + "%");
  te.querySelector("small").textContent = !t.meriam ? "tak ada" : a.isi[sisi] > 0 ? "mengisi" : ["kiri", "kanan", "haluan"][sisi];
  $("serbu").disabled = !(P.bisaSerbu(l) && l.serbuan === null); $("buang").disabled = a.muatan <= 0;
  for (const [id, v] of [["kain", String(a.naik)], ["peluru", a.pilih]]) for (const e of $(id).children) e.setAttribute("aria-pressed", e.dataset.v === (oto ? v : String(id === "kain" ? perintah.layar : perintah.amunisi)));
  const tarung = l.serbuan !== null; $("geladak").hidden = !tarung; $("kendali").hidden = tarung;
  if (tarung) {
    const g = l.geladak, s = g.sikap[1], el = $("lawanSikap");
    el.className = "papan" + (s === "goyah" ? " goyah" : "");
    el.children[0].textContent = g.sikap[0] === "goyah" ? "Kru lo kehabisan napas!" : { tekan: "Musuh merangsek maju", tahan: "Musuh merapatkan barisan", goyah: "Musuh goyah!" }[s];
    el.children[1].textContent = g.sikap[0] === "goyah" ? "Tunggu sebentar" : { tekan: "Bertahan, biar mereka capek", tahan: "Jangan buang tenaga", goyah: "Tekan sekarang" }[s];
    el.children[2].style.setProperty("--n", Math.min(100, (g.lelah[0] / P.BATAS_TEKAN) * 100) + "%");
    for (const b of $("geladak").querySelectorAll("[data-g]")) { const x = b.dataset.g; b.setAttribute("aria-pressed", x === g.sikap[0]); b.disabled = g.goyah[0] > 0 || ((x === "seru" || x === "mundur") && g.mulai < 2) || (x === "seru" && g.seru > 0); }
  }
  gambarPeta();
}

/* kalau HP kewalahan, turunkan ketajaman gambar pelan-pelan */
let rasio = Math.min(devicePixelRatio, 1.75), lambat = 0;
function ukurLaju(ms) { lambat += ((ms > 27 && ms < 400 ? 1 : 0) - lambat) * 0.03; if (lambat > 0.6 && rasio > 0.75) { rasio = Math.max(0.75, rasio * 0.8); lambat = 0; mesin.setPixelRatio(rasio); ukur(); } }

/* ---------- putaran utama ---------- */
const campur = (a, b, f) => ({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, h: a.h + P.bungkus(b.h - a.h) * f });
const mtx = new T.Matrix4(); let akhirT = performance.now(), hitung = 0;
function bingkai(now) {
  requestAnimationFrame(bingkai);
  ukurLaju(now - akhirT);
  const dt = Math.max(0, Math.min(0.1, (now - akhirT) / 1000)); akhirT = now;
  if (!l) return;
  if (!jeda) {
    waktu += dt; sisa += dt;
    while (sisa >= P.LANGKAH) {
      sisa -= P.LANGKAH; dulu = l.kapal.map(salin);
      if (!l.akhir) {
        const lawan = P.nakhoda(l, 1, P.taktikVOC(l, 1));
        const a = l.kapal[0], b = l.kapal[1], tak = P.tipe(a).meriam === 0 ? "lari" : a.kru * P.tipe(a).geladak > b.kru * P.tipe(b).geladak * 1.2 ? "serbu" : "meriam";
        P.langkah(l, [mode === "tonton" || oto ? P.nakhoda(l, 0, tak) : { ...perintah, kemudi: tombol.kanan - tombol.kiri, geladak: sikap }, lawan]);
        perintah.tembak = perintah.buang = false; if (sikap === "seru" || sikap === "mundur") { if (l.geladak.mulai > 2 || l.serbuan === null) sikap = "tahan"; } l.peristiwa.forEach(tampilkan);
        if (l.serbuan !== null && Math.random() < 0.12) { const k = l.kapal[Math.random() < 0.5 ? 0 : 1]; efek.lepas(v1.set(k.x + acak(6), model[0].H + 2, -k.y + acak(6)), v2.set(0, 2, 0), "#efe6da", 1, 1, 4, 0.8); bunyi(0.1, 1200, 0.15); }
        if (!l.akhir) for (const [i, k] of l.kapal.entries()) if (k.lambung < P.tipe(k).lambung * 0.4 && Math.random() < 0.12) efek.lepas(v1.set(k.x + acak(3), model[i].H, -k.y + acak(3)), v2.set(Math.sin(l.angin) * 4, 5, -Math.cos(l.angin) * 4), "#3b3a3a", 3, 2, 11, 0.55);
      }
    }
    if (l.akhir) { tutup += dt; if (l.akhir.cara === "tenggelam") karam[1 - l.akhir.pemenang] = Math.min(1, tutup / 7); if (tutup > (l.akhir.cara === "tenggelam" ? 4.5 : 2)) { if (mode === "tonton") mulaiLaga(pilA, pilB, "tonton"); else if ($("selesai").hidden) tampilAkhir(); } }
    efek.jalan(dt);
  }
  const f = Math.min(1, sisa / P.LANGKAH), pos = l.kapal.map((k, i) => campur(dulu[i], k, f));
  l.kapal.forEach((k, i) => { model[i].perbarui({ ...k, ...pos[i] }, l.angin, waktu, dt, karam[i]); if (!jeda && k.v > 3 && Math.random() < 0.35) { const L = model[i].L, s = Math.random() < 0.5 ? 1 : -1; efek.lepas(v1.set(k.x + Math.sin(k.h) * L * 0.38 + Math.cos(k.h) * s * 1.5, 0.4, -(k.y + Math.cos(k.h) * L * 0.38 - Math.sin(k.h) * s * 1.5)), v2.set(Math.cos(k.h) * s * 2.5, 0.6, Math.sin(k.h) * s * 2.5), "#f2fbf7", 2.2, 0.8, 5, 0.42); } });
  let n = 0; for (const p of l.peluru) if (p.tunda <= 0 && n < 120) { const u = Math.min(1, p.jalan / p.jatuh); mtx.makeTranslation(p.x, 2.5 * (1 - u) + 4 * u * (1 - u) * p.jatuh * 0.07, -p.y); bola.setMatrixAt(n++, mtx); } bola.count = n; bola.instanceMatrix.needsUpdate = true;
  kamera(pos[0], pos[1], dt);
  latar.position.set(cam.position.x, 0, cam.position.z); laut.position.set(cam.position.x, 0, cam.position.z); laut.material.uniforms.geser.value.set(cam.position.x, cam.position.z); laut.material.uniforms.t.value = waktu;
  const t0 = P.tipe(l.kapal[0]); bidik.visible = mode === "main" && !l.akhir && t0.meriam > 0;
  if (bidik.visible) { bidik.position.set(pos[0].x, 1.7, -pos[0].y); bidik.rotation.y = -pos[0].h; const j = P.AMUNISI[l.kapal[0].pilih].jauh, s = P.sisiBidik(l.kapal[0], l.kapal[1]); jur.forEach((m, i) => { m.scale.set(j, 1, j); m.visible = i < 2 || t0.haluan > 0; m.material.opacity = s === i && P.jarakLaga(l) < j ? (P.siap(l.kapal[0], i) ? 0.36 : 0.2) : 0.1; }); }
  if (mode === "main" && hitung++ % 4 === 0) segar();
  mesin.render(adegan, cam);
}

/* ---------- lembar ---------- */
function pilihan() {
  for (const [id, daftar, kini] of [["pilihKita", KITA, pilA], ["pilihMusuh", VOC, pilB]]) $(id).innerHTML = daftar.map((k) => `<button data-k="${k}" aria-pressed="${k === kini}">${P.KAPAL[k].nama.replace(" VOC", "")}</button>`).join("");
  const a = P.KAPAL[pilA], b = P.KAPAL[pilB], p = PELUANG[`${pilA}-${pilB}`] ?? {};
  $("ket").innerHTML = `<b>${a.ket}</b> Kru ${a.kru}, meriam ${a.meriam}. Lawan: kru ${b.kru}, meriam ${b.meriam}.<br>Hasil 300 duel komputer: ` + (a.meriam ? `adu meriam menang <b>${p.meriam}%</b>, menyerbu menang <b>${p.serbu}%</b>, ` : "") + `kabur lolos <b>${p.lari}%</b>.`;
}
for (const [id, set] of [["pilihKita", (k) => (pilA = k)], ["pilihMusuh", (k) => (pilB = k)]]) $(id).onclick = (e) => { const k = e.target.dataset.k; if (k) { set(k); pilihan(); mulaiLaga(pilA, pilB, "tonton"); } };
const buka = (id) => { for (const s of ["awal", "selesai", "jedaLembar"]) $(s).hidden = s !== id; };
const main = () => { nyalakan(); buka(null); mulaiLaga(pilA, pilB, "main"); };
$("mulai").onclick = main; $("ulang").onclick = () => (tugas ? lapor(ringkas()) : main());
const keAwal = () => { buka("awal"); pilihan(); mulaiLaga(pilA, pilB, "tonton"); };
const kirim = (x) => parent !== window && parent.postMessage({ nakhoda: x }, "*");
const lapor = (h) => { jeda = true; ac?.suspend?.(); kirim({ hasil: h }); };
const ringkas = () => { const a = l.kapal[0], e = l.akhir; return { hasil: e.pemenang === 0 ? "menang" : e.pemenang === 1 ? "kalah" : e.cara === "lolos" && e.pelari === 0 ? "lolos" : "seri", cara: e.cara, lambung: (a.lambung / P.tipe(a).lambung) * 100, layar: a.layar, kru: a.kru, buang: a.muatan === 0 && muatAwal > 0 }; };
$("ganti").onclick = keAwal; $("pulang").onclick = () => lapor(null);
$("menyerah").onclick = () => { if (!tugas) return keAwal(); if ($("yakin").hidden) return void ($("yakin").hidden = false); l.akhir = { pemenang: 1, cara: "menyerah" }; lapor(ringkas()); };
const setJeda = (j) => { if (mode !== "main" || l.akhir) return; jeda = j; $("hud").hidden = j; buka(j ? "jedaLembar" : null); };
$("jeda").onclick = () => setJeda(true); $("lanjut").onclick = () => setJeda(false);
$("kamera").onclick = (e) => { kamIkut = !kamIkut; e.target.textContent = `Kamera: ${kamIkut ? "ikut musuh" : "ikut haluan"}`; };
$("suara").onclick = (e) => { bisu = !bisu; e.target.textContent = `Suara: ${bisu ? "mati" : "nyala"}`; };
document.addEventListener("visibilitychange", () => { if (document.hidden) setJeda(true); });
function tampilAkhir() {
  const e = l.akhir, m = P.tipe(l.kapal[1]).nama;
  const [j, c] = e.pemenang === 0 ? [{ tenggelam: "Musuh karam", menyerah: "Musuh menyerah", direbut: "Kapal direbut" }[e.cara], { tenggelam: `${m} tenggelam bersama muatannya.`, menyerah: `Awak ${m} habis dan menurunkan bendera.`, direbut: `Awak lo menguasai geladak ${m}. Kapal dan muatannya jadi milik lo.` }[e.cara]]
    : e.pemenang === 1 ? [{ tenggelam: "Kapal lo karam", menyerah: "Lo menyerah", direbut: "Geladak dikuasai musuh" }[e.cara], "Coba jaga jarak, atau pakai peluru rantai supaya lo bisa kabur."]
    : e.cara === "lolos" ? (e.pelari === 0 ? ["Lo lolos", `${m} kehilangan jejak.${l.kapal[0].muatan ? " Muatan lo utuh." : " Muatan sudah lo buang."}`] : ["Musuh kabur", `${m} lolos. Robek layarnya dulu dengan peluru rantai.`]) : ["Malam turun", "Kedua kapal hilang dari pandangan."];
  $("judulAkhir").textContent = j; $("ceritaAkhir").textContent = c;
  $("angka").innerHTML = [[`${Math.floor(l.waktu / 60)}:${String(Math.floor(l.waktu % 60)).padStart(2, "0")}`, "lama duel"], [`${tembakan[2]}/${tembakan[0]}`, "peluru kena"], [`${Math.ceil(l.kapal[0].kru)}`, "kru selamat"]].map(([a, b]) => `<div><b>${a}</b>${b}</div>`).join("");
  $("ganti").hidden = !!tugas; $("ulang").textContent = tugas ? "Lanjut berlayar" : "Duel lagi"; $("ulang").parentNode.style.gridTemplateColumns = tugas ? "1fr" : "";
  $("hud").hidden = true; buka("selesai");
}

/* ---------- masukan ---------- */
const tombol = { kiri: 0, kanan: 0 };
for (const id of ["kiri", "kanan"]) { const e = $(id), set = (v) => { tombol[id] = v; e.classList.toggle("on", !!v); if (v) setOto(false); }; e.onpointerdown = (x) => { x.preventDefault(); e.setPointerCapture(x.pointerId); set(1); }; e.onpointerup = e.onpointercancel = e.onlostpointercapture = () => set(0); }
function setOto(v) { oto = v; $("oto").classList.toggle("on", v); $("oto").setAttribute("aria-pressed", v); }
$("oto").onclick = () => setOto(!oto);
$("tembak").onpointerdown = () => { perintah.tembak = true; }; $("tembak").onkeydown = (e) => { if (e.key === "Enter") perintah.tembak = true; };
$("serbu").onclick = () => { perintah.serbu = true; setTimeout(() => (perintah.serbu = false), 6000); };
$("buang").onclick = (e) => { if (performance.now() - yakinBuang < 3000) perintah.buang = true; else { yakinBuang = performance.now(); e.target.textContent = "Yakin? Tekan lagi"; setTimeout(() => (e.target.textContent = "Buang muatan"), 3000); } };
$("geladak").onclick = (e) => { const b = e.target.closest("[data-g]"); if (b && !b.disabled) { sikap = b.dataset.g; setOto(false); } };
$("kain").onclick = (e) => { if (e.target.dataset.v) { perintah.layar = +e.target.dataset.v; setOto(false); } };
$("peluru").onclick = (e) => { if (e.target.dataset.v) { perintah.amunisi = e.target.dataset.v; setOto(false); } };
const lk = $("layar"); let seret = null;
lk.onpointerdown = (e) => { seret = [e.clientX, e.clientY]; lk.setPointerCapture(e.pointerId); };
lk.onpointermove = (e) => { if (!seret) return; orbit += (e.clientX - seret[0]) * 0.006; naikKam = Math.max(-12, Math.min(90, naikKam + (e.clientY - seret[1]) * 0.25)); seret = [e.clientX, e.clientY]; };
lk.onpointerup = lk.onpointercancel = () => (seret = null);
addEventListener("keydown", (e) => {
  if (mode !== "main") return; const k = e.key.toLowerCase();
  if (k === "p" || k === "escape") return setJeda(!jeda);
  if (k === "a" || k === "arrowleft") { tombol.kiri = 1; setOto(false); } else if (k === "d" || k === "arrowright") { tombol.kanan = 1; setOto(false); }
  else if (e.repeat) return; else if (k === "w" || k === "arrowup") perintah.layar = Math.min(2, perintah.layar + 1); else if (k === "s" || k === "arrowdown") perintah.layar = Math.max(0, perintah.layar - 1);
  else if ("123".includes(k)) perintah.amunisi = ["bulat", "rantai", "sebar"][+k - 1]; else if (k === " ") { e.preventDefault(); perintah.tembak = true; } else if (k === "f" && !$("serbu").disabled) $("serbu").click();
});
addEventListener("keyup", (e) => { const k = e.key.toLowerCase(); if (k === "a" || k === "arrowleft") tombol.kiri = 0; if (k === "d" || k === "arrowright") tombol.kanan = 0; });
addEventListener("blur", () => { tombol.kiri = tombol.kanan = 0; });

/* ---------- mulai ---------- */
addEventListener("message", (e) => {
  if (e.source !== parent || !e.data?.nakhoda) return;
  const x = e.data.nakhoda; $("pulang").hidden = false;
  if (x.duel) { tugas = x.duel; pilA = tugas.kita; pilB = tugas.musuh; bisu = !!x.bisu; $("menyerah").textContent = "Menyerah"; if (l) main(); else tungguMulai = true; }
});
let tungguMulai = false;
const hot = parent === window ? window.claude?.hot : null; hot?.snapshot?.(() => ({ a: pilA, b: pilB }));
const nyala = (d) => { if (P.KAPAL[d?.a]) pilA = d.a; if (P.KAPAL[d?.b]) pilB = d.b; $("muat").hidden = true; pilihan(); mulaiLaga(pilA, pilB, "tonton"); requestAnimationFrame(bingkai); if (tungguMulai) main(); };
hot?.ready ? hot.ready(nyala) : nyala(hot?.data);
kirim("siap");
window.nakhoda = { get laga() { return l; }, tinggiAir };
