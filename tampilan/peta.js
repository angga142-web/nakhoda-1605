// Peta laut: daratan, angin muson, jalur, dan kapal yang bergerak. Bisa digeser; pelabuhan yang di luar layar ditunjuk di tepi.
import { DARATAN } from "./daratan.js";
import { LETAK } from "./aturan/data.js";
import { angin } from "./aturan/ekonomi.js";
import { jalur, jalurPutar, RAWAN, titik } from "./aturan/jalur.js";

const ttk = (p) => [LETAK[p].bujur, LETAK[p].lintang];
const GUNUNG = [[105.42, -6.1, 0.6], [107.6, -7, 0.9], [110.4, -7.45, 1.1], [112.9, -8, 1.15], [115.4, -8.3, 0.8], [116.45, -8.4, 1.1], [118, -8.25, 1.1], [121.6, -8.7, 0.8], [119.95, -5.35, 1], [120.3, -3.1, 1.1], [121.3, -1.9, 1], [115.7, -2.6, 0.8], [113.6, -0.6, 1.1], [116.2, 0.8, 1], [110.4, 0.4, 0.8], [102.3, -2.6, 1], [104, -4.9, 0.9], [100.9, -1.4, 1], [127.8, 0.9, 0.8], [129.5, -3.15, 0.8], [126.6, -3.4, 0.7], [129.98, -4.35, 0.75], [124.7, -9.4, 0.8], [98.8, 2.5, 1], [96.9, 4.6, 1], [100.2, 0.3, 0.9], [101.3, -1.9, 1.1]];
const LABEL = { Banten: [-10, 22, "left"], Gresik: [2, 23, "center"], Banjarmasin: [0, -14, "center"], Makassar: [4, 23, "center"], Banda: [7, -13, "right"], Palembang: [-12, 5, "right"], Aceh: [12, -2, "left"] };

/** Bagian bumi yang bisa dilihat dengan menggeser. */
const BUMI = { b0: 92, b1: 133, l0: -12, l1: 13 };

export function buatPeta(cv, tinggiAtas, saatKetuk) {
  const x = cv.getContext("2d"), dasar = document.createElement("canvas"); let W = 0, H = 0, sk = 1, dpr = 1;
  // pusat adalah titik bumi di tengah layar. Selama pemain tidak menggeser, peta menyesuaikan sendiri supaya tujuan atau kapalnya kelihatan.
  let pusat = null, kunci = "", geser = false, tuju = null, BW = 0, BH = 0, tepi = [], atap = 0;   // atap: tinggi label di atas peta, jangan ada pelabuhan di baliknya
  const PD = (b, l) => [(BW - (BUMI.b1 - BUMI.b0) * sk) / 2 + (b - BUMI.b0) * sk, (BH - (BUMI.l1 - BUMI.l0) * sk) / 2 + (BUMI.l1 - l) * sk];
  const P = (b, l) => [W / 2 + (b - pusat[0]) * sk, H / 2 - (l - pusat[1]) * sk];
  const jepit = (v, a, z, r) => a + r > z - r ? (a + z) / 2 : Math.max(a + r, Math.min(z - r, v)), batasi = ([b, l]) => [jepit(b, BUMI.b0, BUMI.b1, W / 2 / sk), jepit(l, BUMI.l0, BUMI.l1, H / 2 / sk)];
  /** Pusat terdekat dari c yang membuat titik itu tidak mepet tepi atau tertutup label. */
  const muatkan = ([b, l], [pb, pl]) => { const s = Math.min(75, W / 3) / sk, hb = W / 2 / sk - s, hl = H / 2 / sk, va = Math.min(atap + 22, H * 0.6) / sk, vb = Math.min(40, H / 4) / sk; return batasi([Math.max(pb - hb, Math.min(pb + hb, b)), Math.max(pl - hl + va, Math.min(pl + hl - vb, l))]); };
  const butir = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), u: Math.random() }));
  function ukur() {
    const r = cv.getBoundingClientRect(); if (!r.width || !r.height) return;
    dpr = Math.min(devicePixelRatio, 2); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr;
    sk = Math.max(16, Math.min(W / 37.2, H / 15.5)); BW = Math.max(W, (BUMI.b1 - BUMI.b0) * sk); BH = Math.max(H, (BUMI.l1 - BUMI.l0) * sk);
    const d = Math.min(dpr, 4096 / BW); dasar.width = BW * d; dasar.height = BH * d; if (pusat) pusat = batasi(pusat); gambarDasar(d, BW, BH, PD);
  }
  function gambarDasar(d0, W, H, P) {
    const c = dasar.getContext("2d"); c.setTransform(d0, 0, 0, d0, 0, 0);
    const g = c.createLinearGradient(0, 0, W * 0.3, H); g.addColorStop(0, "#1390a8"); g.addColorStop(1, "#0c3f78"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const bentuk = () => { c.beginPath(); for (const p of DARATAN) { for (let i = 0; i < p.length; i += 2) { const [a, b] = P(p[i], p[i + 1]); i ? c.lineTo(a, b) : c.moveTo(a, b); } c.closePath(); } };
    c.lineJoin = "round"; bentuk();
    for (const [w, k] of [[0.95, "#23a6ba66"], [0.55, "#4cc8cc80"], [0.24, "#a6f0e4a0"]]) { c.lineWidth = w * sk; c.strokeStyle = k; c.stroke(); }
    c.save(); c.translate(0, Math.max(2, sk * 0.1)); bentuk(); c.fillStyle = "#14244f"; c.fill(); c.restore();
    const d = c.createLinearGradient(0, 0, 0, H); d.addColorStop(0, "#3f9a5c"); d.addColorStop(0.45, "#7dbb62"); d.addColorStop(1, "#d3d977"); bentuk(); c.fillStyle = d; c.fill(); c.lineWidth = 1; c.strokeStyle = "#14244f"; c.stroke();
    for (const [b, l, s] of GUNUNG) { const [a, e] = P(b, l), h = sk * 0.62 * s, w = h * 0.95; c.beginPath(); c.moveTo(a - w, e); c.quadraticCurveTo(a - w * 0.25, e - h * 0.35, a - w * 0.12, e - h); c.lineTo(a + w * 0.12, e - h); c.quadraticCurveTo(a + w * 0.25, e - h * 0.35, a + w, e); c.closePath(); c.fillStyle = "#2f8560"; c.fill(); c.beginPath(); c.moveTo(a, e); c.lineTo(a, e - h); c.lineTo(a + w * 0.12, e - h); c.quadraticCurveTo(a + w * 0.25, e - h * 0.35, a + w, e); c.fillStyle = "#1a4a5a"; c.fill(); }
    const u = P(0, 9.2)[1], v = P(0, 6.6)[1], f = c.createLinearGradient(0, u, 0, v); f.addColorStop(0, "#138ca6"); f.addColorStop(1, "#138ca600"); c.fillStyle = f; c.fillRect(0, 0, W, v);   // tepi utara data memudar ke laut
    c.fillStyle = "#e6f6ee80"; c.textAlign = "center"; c.font = `italic 500 ${Math.max(13, sk * 0.72)}px "Alegreya Sans",sans-serif`;
    for (const [t, b, l] of [["Laut Jawa", 110.3, -4.6], ["Laut Banda", 126.6, -6.4], ["Samudra Hindia", 99.5, -7.6]]) { const [a, e] = P(b, l); c.fillText(t, a, e); }
  }
  function perahu(a, b, s, badan, layar, balik, goyang) {
    x.save(); x.translate(a, b); x.scale(balik ? -s : s, s); x.rotate(goyang);
    x.fillStyle = "#0a133066"; x.beginPath(); x.ellipse(0, 6, 11, 3, 0, 0, 7); x.fill();
    x.fillStyle = badan; x.beginPath(); x.moveTo(-10, 0); x.quadraticCurveTo(-6, 6, 0, 6); x.quadraticCurveTo(8, 6, 12, -2); x.quadraticCurveTo(4, 2, -10, 0); x.fill();
    x.fillStyle = "#241f45"; x.fillRect(-0.7, -15, 1.4, 17); x.fillStyle = layar; x.beginPath(); x.moveTo(-7, -13); x.lineTo(8, -17); x.quadraticCurveTo(11, -9, 7, -3); x.lineTo(-7, -1); x.quadraticCurveTo(-3, -7, -7, -13); x.fill(); x.restore();
  }
  /** Mawar angin: huruf mata angin tetap, panah menunjuk ke arah angin bertiup dan makin panjang kalau kencang. */
  function mawar(m) {
    const R = 21, a = 36, e = H - 36, s = Math.atan2(m.x, m.y), l = 9 + 9 * m.kuat; x.save(); x.translate(a, e);
    x.beginPath(); x.arc(0, 0, R + 8, 0, 7); x.fillStyle = "#0a1330cc"; x.fill(); x.lineWidth = 1.5; x.strokeStyle = "#f2a65a"; x.stroke();
    x.font = '800 12px "Alegreya Sans",sans-serif'; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#f2faf6"; for (const [t, i, k] of [["U", 0, -1], ["T", 1, 0], ["S", 0, 1], ["B", -1, 0]]) x.fillText(t, i * R, k * R + 0.5);
    x.rotate(s); x.strokeStyle = x.fillStyle = "#ffb25e"; x.lineWidth = 3; x.lineCap = "round"; x.beginPath(); x.moveTo(0, l * 0.75); x.lineTo(0, -l * 0.3); x.stroke(); x.beginPath(); x.moveTo(0, -l * 0.85); x.lineTo(5.5, -l * 0.1); x.lineTo(-5.5, -l * 0.1); x.closePath(); x.fill(); x.restore();
  }
  function tengkorak(a, e, r) {
    x.save(); x.translate(a, e); x.scale(r / 10, r / 10); x.fillStyle = "#fff1ea"; x.beginPath(); x.arc(0, -2, 8, 0, 7); x.fill(); x.fillRect(-4.5, 4, 9, 5.5);
    x.fillStyle = "#3a1030"; x.beginPath(); x.arc(-3.2, -1.5, 2.2, 0, 7); x.arc(3.2, -1.5, 2.2, 0, 7); x.fill(); x.fillRect(-0.8, 2, 1.6, 2); x.fillRect(-2, 6.5, 1, 3); x.fillRect(1, 6.5, 1, 3); x.restore();
  }
  const lewat = (g, a, b, putar) => g.laut?.putar ? jalurPutar(a, b, g.laut.putar) : putar && !g.laut ? jalurPutar(a, b, g.rawan.di) : jalur(a, b);
  function arahkan(g, ke, maju, dt, tenang, putar) {
    if (!g) { pusat ??= batasi([112.6, -2.2]); return; }
    const k = `${g.di} ${g.laut?.ke} ${ke}`; if (k !== kunci) { kunci = k; geser = false; tuju = null; }
    const kapal = g.laut ? titik(lewat(g, g.laut.dari, g.laut.ke, putar), maju) : ttk(g.di); if (!pusat) pusat = batasi(kapal);
    atap = tinggiAtas(); const c = tuju ?? (geser ? null : g.laut ? batasi(kapal) : ke ? muatkan(muatkan(pusat, kapal), ttk(ke)) : muatkan(pusat, kapal)); if (!c) return;
    const f = tenang ? 1 : Math.min(1, dt * 8); pusat = [pusat[0] + (c[0] - pusat[0]) * f, pusat[1] + (c[1] - pusat[1]) * f];
  }
  /** Satu penunjuk per tepi, menyebut pelabuhan terdekat di arah itu. Diketuk untuk menggeser ke sana. */
  function penunjuk() {
    const dekat = {};
    for (const p in LETAK) {
      const [a, e] = P(...ttk(p)), dx = a < 8 ? 8 - a : a > W - 8 ? a - W + 8 : 0, dy = e < 8 ? 8 - e : e > H - 8 ? e - H + 8 : 0; if (!dx && !dy) continue;
      const s = dx >= dy ? (a < 8 ? "kiri" : "kanan") : e < 8 ? "atas" : "bawah", d = dx + dy; if (!dekat[s] || d < dekat[s].d) dekat[s] = { p, d };
    }
    x.font = '800 14px "Alegreya Sans",sans-serif'; x.textAlign = "center"; x.textBaseline = "middle"; tepi = [];
    for (const s in dekat) {
      const { p } = dekat[s], t = { kiri: `‹ ${p}`, kanan: `${p} ›`, atas: `↑ ${p}`, bawah: `↓ ${p}` }[s], w = x.measureText(t).width + 20;
      const tempat = { kiri: [0.22, 0.38, 0.5].map((f) => [6 + w / 2, atap + (H - atap) * f]), kanan: [0.3, 0.5, 0.7, 0.1].map((f) => [W - 6 - w / 2, atap + (H - atap) * f]), atas: [0.5, 0.7, 0.3].map((f) => [W * f, atap + 24]), bawah: [0.5, 0.65, 0.38].map((f) => [W * f, H - 24]) }[s];
      const bebas = ([a, e]) => Object.keys(LETAK).every((q) => { const [i, j] = P(...ttk(q)); return Math.abs(i - a) > w / 2 + 14 || Math.abs(j - e) > 34; }), [a, e] = tempat.find(bebas) ?? tempat[0];
      x.beginPath(); x.roundRect(a - w / 2, e - 15, w, 30, 9); x.fillStyle = "#0a1330d9"; x.fill(); x.lineWidth = 1.5; x.strokeStyle = "#f2a65a"; x.stroke(); x.fillStyle = "#f2faf6"; x.fillText(t, a, e + 0.5); tepi.push({ p, a, e, w });
    }
    x.textBaseline = "alphabetic";
  }
  let akhir = 0;
  function gambar(now, g, ke, maju, tenang, putar = false) {
    if (!W) return; if (now - akhir > 500) { geser = false; tuju = null; }   // peta baru dibuka lagi
    const dt = Math.min(0.05, (now - akhir) / 1000); akhir = now; arahkan(g, ke, maju, dt, tenang, putar);
    x.setTransform(dpr, 0, 0, dpr, 0, 0); { const [a, e] = PD(...pusat); x.drawImage(dasar, W / 2 - a, H / 2 - e, BW, BH); }
    const m = angin(g ? g.dunia.hari : 100), v = m.x * 60, vy = -m.y * 60;
    if (!tenang) { x.lineCap = "round"; for (const b of butir) { b.x += (v * dt) / W; b.y += (vy * dt) / H; b.u += dt * 0.4; if (b.x > 1.05) b.x = -0.05; if (b.x < -0.05) b.x = 1.05; if (b.y > 1) b.y = 0; if (b.y < 0) b.y = 1; const a = b.x * W, e = b.y * H, l = v * 0.34; x.strokeStyle = `rgba(255,255,255,${0.32 * m.kuat * (0.5 + 0.5 * Math.sin(b.u * 3))})`; x.lineWidth = 1.4; x.beginPath(); x.moveTo(a, e); x.quadraticCurveTo(a - l * 0.5, e - 2, a - l, e - l * 0.13); x.stroke(); } }
    if (!g) return;
    const garis = (j, w, l, d) => { x.beginPath(); j.forEach(([b, t], i) => { const [a, e] = P(b, t); i ? x.lineTo(a, e) : x.moveTo(a, e); }); x.setLineDash(d); x.lineWidth = l; x.strokeStyle = w; x.stroke(); x.setLineDash([]); };
    if (!g.rawan.bubar) { const z = RAWAN[g.rawan.di], [za, ze] = P(z.bujur, z.lintang), zr = z.jari * sk;
    x.beginPath(); x.arc(za, ze, zr, 0, 7); x.fillStyle = "#c8243a4d"; x.fill(); x.setLineDash([5, 5]); x.lineWidth = 2; x.strokeStyle = "#ff8a7a"; x.stroke(); x.setLineDash([]); tengkorak(za, ze, Math.max(10, zr * 0.6)); }
    const dari = g.laut ? g.laut.dari : g.di, sampai = g.laut ? g.laut.ke : ke;
    if (sampai && sampai !== dari) { const j = lewat(g, dari, sampai, putar); garis(j, "#0a133090", 5, []); garis(j, "#ffb25e", 2.6, [7, 6]); }
    for (const s of [...g.saingan].reverse()) if (s.tiba > g.dunia.hari && s.dari !== s.di) { const [b, l, d] = titik(jalur(s.dari, s.di), (g.dunia.hari - s.berangkat) / (s.tiba - s.berangkat)), [a, e] = P(b, l); s === g.saingan[0] ? perahu(a, e, 0.9, "#0d3340", "#4fd08a", d < 0, 0) : perahu(a, e, 0.62, "#5a3a20", "#e9ddc0", d < 0, 0); }
    const { hitungBesar } = { hitungBesar: Math.max(14, Math.min(17, sk * 0.9)) };
    for (const p in LETAK) {
      const [a, e] = P(...ttk(p)), pilih = p === sampai, sini = !g.laut && p === g.di;
      if (pilih) { x.beginPath(); x.arc(a, e, 13 + (tenang ? 0 : Math.sin(now / 260) * 2.5), 0, 7); x.fillStyle = "#ffb25e55"; x.fill(); }
      x.beginPath(); x.arc(a, e, 6.5, 0, 7); x.fillStyle = pilih ? "#ffb25e" : sini ? "#e5532d" : "#f2faf6"; x.fill(); x.lineWidth = 2.5; x.strokeStyle = "#0a1330"; x.stroke();
      const [dx, dy, al] = LABEL[p]; x.font = `800 ${hitungBesar}px "Alegreya Sans",sans-serif`; x.textAlign = al; x.lineWidth = 4; x.lineJoin = "round"; x.strokeStyle = "#0a1330cc"; x.strokeText(p, a + dx, e + dy); x.fillStyle = pilih ? "#ffb25e" : "#f2faf6"; x.fillText(p, a + dx, e + dy);
    }
    penunjuk(); mawar(m);
    const j = g.laut ? titik(lewat(g, g.laut.dari, g.laut.ke, putar), maju) : [...ttk(g.di), 1], [a, e] = P(j[0], j[1]);
    perahu(a + (g.laut ? 0 : 17), e + (g.laut ? 0 : 3), 1.25, "#7a2417", "#ffb25e", j[2] < 0, tenang ? 0 : Math.sin(now / 420) * 0.07);
  }
  let jari = null, seret = false;
  cv.onpointerdown = (ev) => { if (!ev.isPrimary) return; seret = false; jari = [ev.clientX, ev.clientY]; cv.setPointerCapture(ev.pointerId); };
  cv.onpointermove = (ev) => {
    if (!jari || !ev.isPrimary || !pusat) return; const dx = ev.clientX - jari[0], dy = ev.clientY - jari[1]; if (!seret && Math.hypot(dx, dy) < 8) return;
    seret = geser = true; tuju = null; jari = [ev.clientX, ev.clientY]; pusat = batasi([pusat[0] - dx / sk, pusat[1] + dy / sk]);
  };
  cv.onpointercancel = (ev) => { if (ev.isPrimary) jari = null; };
  // Bukan onclick: di layar sentuh, ketukan sesudah menggeser kadang tidak menghasilkan click.
  cv.onpointerup = (ev) => { if (!jari || !ev.isPrimary) return; jari = null; if (seret || !pusat) return; const r = cv.getBoundingClientRect(), a = ev.clientX - r.left, e = ev.clientY - r.top;
    const c = tepi.find((c) => Math.abs(a - c.a) < Math.max(22, c.w / 2) && Math.abs(e - c.e) < 22); if (c) { geser = true; tuju = muatkan(ttk(c.p), ttk(c.p)); return; }
    let t = null, d = 46; for (const p in LETAK) { const [b, l] = P(...ttk(p)), s = Math.hypot(a - b, e - l); if (s < d) { d = s; t = p; } } if (t) saatKetuk(t); };
  const mata = new ResizeObserver(ukur); mata.observe(cv); ukur(); document.fonts?.ready.then(ukur);
  return { gambar, letak: (p) => P(...ttk(p)) };
}
