// Peta laut: daratan, angin muson, jalur, dan kapal yang bergerak. Tidak bisa tergeser, jadi pemain tidak tersesat.
import { DARATAN } from "./daratan.js";
import { LETAK } from "./aturan/data.js";
import { angin } from "./aturan/ekonomi.js";

const JALUR = {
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
const ttk = (p) => [LETAK[p].bujur, LETAK[p].lintang];
export function jalur(a, b) { const x = JALUR[`${a}|${b}`]; return x ? [ttk(a), ...x, ttk(b)] : [ttk(a), ...[...(JALUR[`${b}|${a}`] ?? [])].reverse(), ttk(b)]; }
export function titik(j, f) {
  const p = []; let t = 0; for (let i = 1; i < j.length; i++) { const l = Math.hypot(j[i][0] - j[i - 1][0], j[i][1] - j[i - 1][1]); p.push(l); t += l; }
  let s = Math.min(1, Math.max(0, f)) * t; for (let i = 0; i < p.length; i++) { if (s <= p[i] || i === p.length - 1) { const k = p[i] ? s / p[i] : 0, a = j[i], b = j[i + 1]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, b[0] - a[0]]; } s -= p[i]; }
}
const GUNUNG = [[105.42, -6.1, 0.6], [107.6, -7, 0.9], [110.4, -7.45, 1.1], [112.9, -8, 1.15], [115.4, -8.3, 0.8], [116.45, -8.4, 1.1], [118, -8.25, 1.1], [121.6, -8.7, 0.8], [119.95, -5.35, 1], [120.3, -3.1, 1.1], [121.3, -1.9, 1], [115.7, -2.6, 0.8], [113.6, -0.6, 1.1], [116.2, 0.8, 1], [110.4, 0.4, 0.8], [102.3, -2.6, 1], [104, -4.9, 0.9], [100.9, -1.4, 1], [127.8, 0.9, 0.8], [129.5, -3.15, 0.8], [126.6, -3.4, 0.7], [129.98, -4.35, 0.75], [124.7, -9.4, 0.8], [98.8, 2.5, 1], [96.9, 4.6, 1], [100.2, 0.3, 0.9], [101.3, -1.9, 1.1]];
const LABEL = { Banten: [-10, 22, "left"], Gresik: [2, 23, "center"], Banjarmasin: [0, -14, "center"], Makassar: [4, 23, "center"], Banda: [7, -13, "right"], Palembang: [-12, 5, "right"], Aceh: [12, -2, "left"] };

export function buatPeta(cv, saatKetuk) {
  const x = cv.getContext("2d"), dasar = document.createElement("canvas"); let W = 0, H = 0, sk = 1, dpr = 1;
  const tengah = [112.6, -2.2], P = (b, l) => [W / 2 + (b - tengah[0]) * sk, H / 2 - (l - tengah[1]) * sk];
  const butir = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), u: Math.random() }));
  function ukur() {
    const r = cv.getBoundingClientRect(); if (!r.width || !r.height) return;
    dpr = Math.min(devicePixelRatio, 2); W = r.width; H = r.height; cv.width = dasar.width = W * dpr; cv.height = dasar.height = H * dpr;
    sk = Math.min(W / 37.2, H / 15.5); gambarDasar();
  }
  function gambarDasar() {
    const c = dasar.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = c.createLinearGradient(0, 0, W * 0.3, H); g.addColorStop(0, "#1c7f86"); g.addColorStop(1, "#0d5661"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const bentuk = () => { c.beginPath(); for (const p of DARATAN) { for (let i = 0; i < p.length; i += 2) { const [a, b] = P(p[i], p[i + 1]); i ? c.lineTo(a, b) : c.moveTo(a, b); } c.closePath(); } };
    c.lineJoin = "round"; bentuk();
    for (const [w, k] of [[0.95, "#2f959a66"], [0.55, "#4bb0ae80"], [0.24, "#8fd4c8a0"]]) { c.lineWidth = w * sk; c.strokeStyle = k; c.stroke(); }
    c.save(); c.translate(0, Math.max(2, sk * 0.1)); bentuk(); c.fillStyle = "#8d6a35"; c.fill(); c.restore();
    const d = c.createLinearGradient(0, 0, 0, H); d.addColorStop(0, "#9dbb74"); d.addColorStop(0.45, "#c6c47c"); d.addColorStop(1, "#ecc987"); bentuk(); c.fillStyle = d; c.fill(); c.lineWidth = 1; c.strokeStyle = "#5f5230"; c.stroke();
    for (const [b, l, s] of GUNUNG) { const [a, e] = P(b, l), h = sk * 0.62 * s, w = h * 0.95; c.beginPath(); c.moveTo(a - w, e); c.quadraticCurveTo(a - w * 0.25, e - h * 0.35, a - w * 0.12, e - h); c.lineTo(a + w * 0.12, e - h); c.quadraticCurveTo(a + w * 0.25, e - h * 0.35, a + w, e); c.closePath(); c.fillStyle = "#6f9159"; c.fill(); c.beginPath(); c.moveTo(a, e); c.lineTo(a, e - h); c.lineTo(a + w * 0.12, e - h); c.quadraticCurveTo(a + w * 0.25, e - h * 0.35, a + w, e); c.fillStyle = "#4c6d47"; c.fill(); }
    const u = P(0, 9.2)[1], v = P(0, 6.6)[1], f = c.createLinearGradient(0, u, 0, v); f.addColorStop(0, "#1a7980"); f.addColorStop(1, "#1a798000"); c.fillStyle = f; c.fillRect(0, u - 14, W, v - u + 14);   // tepi utara data memudar ke laut
    c.fillStyle = "#e6f6ee80"; c.textAlign = "center"; c.font = `italic 500 ${Math.max(13, sk * 0.72)}px "Alegreya Sans",sans-serif`;
    for (const [t, b, l] of [["Laut Jawa", 110.3, -4.6], ["Laut Banda", 126.6, -6.4], ["Samudra Hindia", 99.5, -7.6]]) { const [a, e] = P(b, l); c.fillText(t, a, e); }
  }
  function perahu(a, b, s, badan, layar, balik, goyang) {
    x.save(); x.translate(a, b); x.scale(balik ? -s : s, s); x.rotate(goyang);
    x.fillStyle = "#04212a55"; x.beginPath(); x.ellipse(0, 6, 11, 3, 0, 0, 7); x.fill();
    x.fillStyle = badan; x.beginPath(); x.moveTo(-10, 0); x.quadraticCurveTo(-6, 6, 0, 6); x.quadraticCurveTo(8, 6, 12, -2); x.quadraticCurveTo(4, 2, -10, 0); x.fill();
    x.fillStyle = "#4a2f1a"; x.fillRect(-0.7, -15, 1.4, 17); x.fillStyle = layar; x.beginPath(); x.moveTo(-7, -13); x.lineTo(8, -17); x.quadraticCurveTo(11, -9, 7, -3); x.lineTo(-7, -1); x.quadraticCurveTo(-3, -7, -7, -13); x.fill(); x.restore();
  }
  /** Mawar angin: huruf mata angin tetap, panah menunjuk ke arah angin bertiup dan makin panjang kalau kencang. */
  function mawar(m) {
    const R = 21, a = 36, e = H - 36, s = Math.atan2(m.x, m.y), l = 9 + 9 * m.kuat; x.save(); x.translate(a, e);
    x.beginPath(); x.arc(0, 0, R + 8, 0, 7); x.fillStyle = "#07262ecc"; x.fill(); x.lineWidth = 1.5; x.strokeStyle = "#d9a441"; x.stroke();
    x.font = '800 12px "Alegreya Sans",sans-serif'; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#fdf3dc"; for (const [t, i, k] of [["U", 0, -1], ["T", 1, 0], ["S", 0, 1], ["B", -1, 0]]) x.fillText(t, i * R, k * R + 0.5);
    x.rotate(s); x.strokeStyle = x.fillStyle = "#f7c65a"; x.lineWidth = 3; x.lineCap = "round"; x.beginPath(); x.moveTo(0, l * 0.75); x.lineTo(0, -l * 0.3); x.stroke(); x.beginPath(); x.moveTo(0, -l * 0.85); x.lineTo(5.5, -l * 0.1); x.lineTo(-5.5, -l * 0.1); x.closePath(); x.fill(); x.restore();
  }
  let akhir = 0;
  function gambar(now, g, ke, maju, tenang) {
    if (!W) return; const dt = Math.min(0.05, (now - akhir) / 1000); akhir = now;
    x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(dasar, 0, 0); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const m = angin(g ? g.dunia.hari : 100), v = m.x * 60, vy = -m.y * 60;
    if (!tenang) { x.lineCap = "round"; for (const b of butir) { b.x += (v * dt) / W; b.y += (vy * dt) / H; b.u += dt * 0.4; if (b.x > 1.05) b.x = -0.05; if (b.x < -0.05) b.x = 1.05; if (b.y > 1) b.y = 0; if (b.y < 0) b.y = 1; const a = b.x * W, e = b.y * H, l = v * 0.34; x.strokeStyle = `rgba(255,255,255,${0.32 * m.kuat * (0.5 + 0.5 * Math.sin(b.u * 3))})`; x.lineWidth = 1.4; x.beginPath(); x.moveTo(a, e); x.quadraticCurveTo(a - l * 0.5, e - 2, a - l, e - l * 0.13); x.stroke(); } }
    if (!g) return;
    const garis = (j, w, l, d) => { x.beginPath(); j.forEach(([b, t], i) => { const [a, e] = P(b, t); i ? x.lineTo(a, e) : x.moveTo(a, e); }); x.setLineDash(d); x.lineWidth = l; x.strokeStyle = w; x.stroke(); x.setLineDash([]); };
    const dari = g.laut ? g.laut.dari : g.di, sampai = g.laut ? g.laut.ke : ke;
    if (sampai && sampai !== dari) { const j = jalur(dari, sampai); garis(j, "#07262e90", 5, []); garis(j, "#f7c65a", 2.6, [7, 6]); }
    for (const s of g.saingan) if (s.tiba > g.dunia.hari && s.dari !== s.di) { const [b, l, d] = titik(jalur(s.dari, s.di), (g.dunia.hari - s.berangkat) / (s.tiba - s.berangkat)), [a, e] = P(b, l); perahu(a, e, 0.62, "#5a3a20", "#e9ddc0", d < 0, 0); }
    const { hitungBesar } = { hitungBesar: Math.max(14, Math.min(17, sk * 0.9)) };
    for (const p in LETAK) {
      const [a, e] = P(...ttk(p)), pilih = p === sampai, sini = !g.laut && p === g.di;
      if (pilih) { x.beginPath(); x.arc(a, e, 13 + (tenang ? 0 : Math.sin(now / 260) * 2.5), 0, 7); x.fillStyle = "#f7c65a55"; x.fill(); }
      x.beginPath(); x.arc(a, e, 6.5, 0, 7); x.fillStyle = pilih ? "#f7c65a" : sini ? "#e5532d" : "#fdf3dc"; x.fill(); x.lineWidth = 2.5; x.strokeStyle = "#07262e"; x.stroke();
      const [dx, dy, al] = LABEL[p]; x.font = `800 ${hitungBesar}px "Alegreya Sans",sans-serif`; x.textAlign = al; x.lineWidth = 4; x.lineJoin = "round"; x.strokeStyle = "#07262ecc"; x.strokeText(p, a + dx, e + dy); x.fillStyle = pilih ? "#f7c65a" : "#fdf3dc"; x.fillText(p, a + dx, e + dy);
    }
    mawar(m);
    const j = g.laut ? titik(jalur(g.laut.dari, g.laut.ke), maju) : [...ttk(g.di), 1], [a, e] = P(j[0], j[1]);
    perahu(a + (g.laut ? 0 : 17), e + (g.laut ? 0 : 3), 1.25, "#7a2417", "#f7c65a", j[2] < 0, tenang ? 0 : Math.sin(now / 420) * 0.07);
  }
  cv.onclick = (ev) => { const r = cv.getBoundingClientRect(), a = ev.clientX - r.left, e = ev.clientY - r.top; let t = null, d = 46; for (const p in LETAK) { const [b, l] = P(...ttk(p)), s = Math.hypot(a - b, e - l); if (s < d) { d = s; t = p; } } if (t) saatKetuk(t); };
  const mata = new ResizeObserver(ukur); mata.observe(cv); ukur(); document.fonts?.ready.then(ukur);
  return { gambar };
}
