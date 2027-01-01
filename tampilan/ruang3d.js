// Ruang 3D di belakang tiap menu: pasar, syahbandar, kedai, palka, dan kabin. Hiasan saja, hitungannya di aturan/permainan.js.
import { warnaKota } from "./lukis.js";

const WARNA_BARANG = { beras: "#f2ead2", garam: "#ffffff", lada: "#3a2a20", pala: "#b2703c", fuli: "#c4452a", cengkih: "#6b3a22", kain: "#24507a", cendana: "#d8a86a" };
/** Letak kamera dan titik yang dilihat. lebar = lebar benda yang harus masuk layar. */
const KAMERA = { pasar: { dari: [0, 2.3, 8.2], ke: [0, 1.45, 0], lebar: 7 }, kontrak: { dari: [0, 2.3, 7.6], ke: [0, 1.55, 0], lebar: 6.4 }, kedai: { dari: [0.4, 2.3, 7.6], ke: [0, 1.35, 0], lebar: 6.6 }, palka: { dari: [0, 2.3, 8.4], ke: [0, 1.0, 0], lebar: 6.2 }, kabin: { dari: [0, 3.5, 7.4], ke: [0, 1.75, 0], lebar: 5.4 } };
/** Titik benda di kabin yang membuka tiap buku. */
const TITIK = { kabin: { neraca: [-1.75, 3.3, -1.9], catatan: [-1.5, 1.45, 0.3], gelar: [1.75, 3.45, -1.9], capai: [1.75, 2.1, -1.5], legenda: [-1.7, 0.35, 2.2], peta: [0.15, 1.3, 0.9], surat: [1.75, 0.95, 1.9] } };

export function buatRuang(T, { taruh, kotak, tabung, orang, keranjang, atap }) {
  const acak = (n) => Math.abs((Math.sin(n * 91.7) * 4375.5) % 1);
  let adegan = null, kunci = "", gerak = [], titik = {};
  const buang = () => adegan?.traverse((m) => { m.geometry?.dispose(); if (m.material) { m.material.map?.dispose(); m.material.dispose(); } m.shadow?.dispose?.(); });
  const lentera = (x, y, z, kuat = 14) => { const o = new T.Group(); tabung(o, 0.16, 0.16, 0.07, "#3a2412", 0, 0.24, 0); tabung(o, 0.13, 0.13, 0.34, "#ffd27a", 0, 0.04, 0, 10).material.emissive.set("#ff9a2c"); tabung(o, 0.17, 0.17, 0.06, "#3a2412", 0, -0.16, 0); tabung(o, 0.012, 0.012, 2.8, "#3a2412", 0, 1.65, 0, 4); o.position.set(x, y, z); const s = new T.PointLight("#ffb45c", kuat, 12, 1.6); s.position.set(0, 0, 0.3); o.add(s); o.children.forEach((c) => { c.castShadow = false; }); adegan.add(o); gerak.push((t) => { o.rotation.z = Math.sin(t * 1.1 + x) * 0.07; s.intensity = kuat * (0.92 + 0.08 * Math.sin(t * 9 + x * 3)); }); return o; };
  const peti = (ke, x, y, z, s, warna = "#9a6b38", isi) => { kotak(ke, s, s * 0.8, s, warna, x, y + s * 0.4, z); for (const d of [-0.36, 0.36]) kotak(ke, s * 0.1, s * 0.84, s * 1.04, "#5a3a20", x + d * s, y + s * 0.4, z); if (isi) { const m = taruh(ke, new T.SphereGeometry(s * 0.44, 12, 6, 0, 7, 0, 1.5), isi, x, y + s * 0.78, z); m.scale.y = 0.42; } };
  const hartaKarun = (x, y, z, s = 1) => { const o = new T.Group(); kotak(o, 1, 0.5, 0.62, "#7a4420", 0, 0.25, 0); const t = taruh(o, new T.CylinderGeometry(0.31, 0.31, 1, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), "#8a5228", 0, 0.5, 0); t.rotation.x = -0.5; for (const d of [-0.38, 0, 0.38]) kotak(o, 0.08, 0.54, 0.66, "#e0b252", d, 0.25, 0); o.position.set(x, y, z); o.scale.setScalar(s); adegan.add(o); return o; };
  const gulungan = (x, y, z, warna = "#f1e2b8", putar = 0.4, s = 1) => { const m = tabung(adegan, 0.07 * s, 0.07 * s, 0.8 * s, warna, x, y, z, 10); m.rotation.set(Math.PI / 2, 0, putar); return m; };
  /** Ruang tertutup: lantai papan, dinding, tiang, dan jendela besar ke laut. */
  function bilik(r, w, h, d, jendela) {
    for (let i = 0; i < 14; i++) kotak(adegan, w / 14 - 0.02, 0.1, d + 6, ["#9a744a", "#8d6a42", "#a67e50"][i % 3], -w / 2 + (i + 0.5) * (w / 14), -0.05, 2);
    const z = -d / 2, [x0, y0, jw, jh] = jendela, kiri = x0 - jw / 2 + w / 2, kanan = w / 2 - x0 - jw / 2, m = r.dinding;
    kotak(adegan, kiri, h, 0.2, m, -w / 2 + kiri / 2, h / 2, z); kotak(adegan, kanan, h, 0.2, m, w / 2 - kanan / 2, h / 2, z); kotak(adegan, jw, y0 - jh / 2, 0.2, m, x0, (y0 - jh / 2) / 2, z); kotak(adegan, jw, h - y0 - jh / 2, 0.2, m, x0, (h + y0 + jh / 2) / 2, z);
    for (const s of [-1, 1]) { kotak(adegan, 0.2, h, d + 6, m, s * w / 2, h / 2, 2); tabung(adegan, 0.15, 0.17, h, r.tiang, s * (w / 2 - 0.35), h / 2, z + 0.3); }
    for (let i = 0; i < 4; i++) kotak(adegan, w, 0.18, 0.2, r.tiang, 0, h - 0.1, z + 0.5 + i * 1.6);
    for (const s of [-1, 1]) { kotak(adegan, 0.12, jh + 0.2, 0.3, r.kayu, x0 + s * jw / 2, y0, z); kotak(adegan, jw + 0.3, 0.12, 0.3, r.kayu, x0, y0 + s * jh / 2, z); } for (let i = 1; i < 3; i++) kotak(adegan, 0.06, jh, 0.12, r.kayu, x0 - jw / 2 + (i * jw) / 3, y0, z);
    langit(r, z - 14, 60, 30);
    // berkas cahaya dari jendela ke lantai
    const g = new T.BufferGeometry(), a = jw / 2, b = jw * 0.8; g.setAttribute("position", new T.Float32BufferAttribute([x0 - a, y0 + jh / 2, z + 0.15, x0 + a, y0 + jh / 2, z + 0.15, x0 - b - 0.8, 0.05, z + 4.6, x0 + b - 0.8, 0.05, z + 4.6], 3)); g.setAttribute("color", new T.Float32BufferAttribute([1, 1, 1, 0.3, 1, 1, 1, 0.3, 1, 1, 1, 0, 1, 1, 1, 0], 4)); g.setIndex([0, 2, 1, 1, 2, 3]);
    adegan.add(new T.Mesh(g, new T.MeshBasicMaterial({ color: r.langit[2], vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })));
  }
  function langit(r, z, w, h) {
    const c = document.createElement("canvas"); c.width = 4; c.height = 256; const x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, r.langit[0]); g.addColorStop(0.32, r.langit[1]); g.addColorStop(0.5, r.langit[2]); g.addColorStop(0.505, r.air); g.addColorStop(1, "#0b2148"); x.fillStyle = g; x.fillRect(0, 0, 4, 256);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, fog: false })); m.position.set(0, 2.1, z); adegan.add(m);
    for (const [bx, s, k] of [[-9, 5, 0], [-3, 3.4, 1], [8, 6, 0], [13, 4, 1]]) { const b = new T.Mesh(new T.ConeGeometry(s, s * 0.62, 20), new T.MeshBasicMaterial({ color: r.bukit[k], fog: false })); b.position.set(bx, 2.1 + s * 0.25, z + 0.6 + k * 0.3); adegan.add(b); }
  }
  /** Orang yang mengangguk pelan, supaya ruangnya hidup. */
  const tokoh = (baju, ikat, x, y, z, hadap = 0, s = 1.08) => { const o = orang(adegan, baju, ikat, x, y, z), f = acak(x * 7 + z) * 6; o.scale.setScalar(s); for (const d of [-1, 1]) { const l = tabung(o, 0.065, 0.075, 0.6, baju, d * 0.27, 1.02, 0.08, 6); l.rotation.set(-0.35, 0, d * 0.16); taruh(o, new T.SphereGeometry(0.075, 8, 6), "#8a5636", d * 0.32, 0.72, 0.2); } for (const d of [-1, 1]) taruh(o, new T.SphereGeometry(0.022, 6, 5), "#1d1712", d * 0.065, 1.54, 0.158); gerak.push((t) => { o.rotation.y = hadap + Math.sin(t * 0.6 + f) * 0.28; o.position.y = y + Math.abs(Math.sin(t * 1.3 + f)) * 0.025; }); return o; };

  const ISI = {
    pasar(r) {
      adegan.fog = new T.Fog(r.langit[2], 16, 60); langit(r, -30, 130, 64); kotak(adegan, 60, 0.2, 40, r.tanah, 0, -0.1, -8); const k = r.tenda ?? [r.kain[0], r.kain[2]];
      for (let i = 0; i < 6; i++) { const o = new T.Group(), w = 4 + acak(i) * 1.5; kotak(o, w, 2.6, 3.4, r.dinding, 0, 1.5, 0); kotak(o, w * 1.04, 0.14, 3.5, r.lis, 0, 2.75, 0); kotak(o, 0.9, 1.7, 0.1, r.kayu, 0, 1, 1.72); for (const d of [-1, 1]) kotak(o, 0.7, 0.8, 0.1, "#f7cf7a", d * w * 0.32, 1.7, 1.72); atap(o, r.bentuk, r.atap, w, 2.4, 3.6, 2.8); o.position.set((i - 2.5) * 6, 0, -9 - (i % 2) * 2.5); adegan.add(o); }
      const G = Object.entries(WARNA_BARANG); [-3.1, 0, 3.1].forEach((x, n) => { const o = new T.Group(); for (const u of [-1, 1]) { tabung(o, 0.05, 0.06, 2.9, r.tiang, u * 1.3, 1.45, -0.9, 7); tabung(o, 0.05, 0.06, 2.4, r.tiang, u * 1.3, 1.2, 0.9, 7); }
        for (let i = 0; i < 8; i++) { const m = kotak(o, 0.36, 0.05, 2.3, [k[0], k[1]][(i + n) % 2], -1.26 + i * 0.36, 2.66, 0); m.rotation.x = 0.27; kotak(o, 0.34, 0.24, 0.03, [k[0], k[1]][(i + n) % 2], -1.26 + i * 0.36, 2.26, 1.1); }
        kotak(o, 2.5, 0.1, 1.3, r.kayu, 0, 0.82, 0.2); kotak(o, 2.4, 0.76, 0.1, r.kain[n], 0, 0.42, 0.8); for (let i = 0; i < 3; i++) { const [nama, w] = G[(n * 3 + i) % 8]; if (nama === "kain") for (let j = 0; j < 3; j++) { const m = tabung(o, 0.13, 0.13, 0.66, r.kain[j], -0.8 + i * 0.8, 1 + (j === 2 ? 0.22 : 0), 0.1 + (j % 2) * 0.28, 12); m.rotation.z = Math.PI / 2; } else if (nama === "cendana") for (let j = 0; j < 4; j++) { const m = tabung(o, 0.08, 0.09, 0.8, w, -0.9 + i * 0.8 + j * 0.13, 0.95, 0.2, 8); m.rotation.x = Math.PI / 2; } else keranjang(o, w, -0.8 + i * 0.8, 0.86, 0.25, 0.86); }
        o.position.set(x, 0, 0); o.rotation.y = -x * 0.06; adegan.add(o); tokoh(r.kain[(n + 1) % 4], r.kain[n], x + (n - 1) * 0.3, 0.1, -0.75, 0); });
      for (let i = 0; i < 5; i++) { const x = (i - 2) * 1.6 + 0.3; i % 2 ? peti(adegan, x, 0, 2 + acak(i) * 0.3, 0.62, "#a57743", G[i][1]) : taruh(adegan, new T.SphereGeometry(0.36, 10, 8), "#d8c79a", x, 0.3, 2.1).scale.set(1, 1.05, 0.85); }
      [[-5, -3.5, 0.5], [4.6, -4.2, -0.4], [1.2, -5, 0.3]].forEach(([x, z, v], i) => { const o = tokoh(r.kain[i], r.kain[(i + 2) % 4], x, 0, z); gerak.push((t) => { o.position.x = x + Math.sin(t * v * 0.5 + i) * 2.6; o.rotation.y = Math.cos(t * v * 0.5 + i) * v > 0 ? Math.PI / 2 : -Math.PI / 2; o.position.y = Math.abs(Math.sin(t * 6)) * 0.04; }); });
    },
    kontrak(r, voc) {
      bilik(r, 10, 4.4, 6, [0, 2.4, 3.4, 1.7]); const k = voc ? ["#b5271d", "#f4f0e4", "#22407c"] : [r.kain[0], r.kain[1], r.kain[0]];
      for (const s of [-1, 1]) k.forEach((w, i) => kotak(adegan, 0.34, 2.3, 0.05, w, s * 2.75 + (i - 1) * 0.34, 2.75, -2.75));
      kotak(adegan, 3.6, 0.14, 1.3, r.kayu, 0, 1, 0.3); kotak(adegan, 3.4, 0.9, 0.1, r.kayu, 0, 0.5, 0.85); for (let i = 0; i < 4; i++) kotak(adegan, 0.62, 0.6, 0.05, r.lis, -1.25 + i * 0.83, 0.52, 0.92);
      tokoh(voc ? "#2c3a4c" : r.kain[1], voc ? "#22201e" : r.kain[0], 0, 0.28, -0.75, 0, 1.2); tokoh(r.kain[2], r.kain[0], -2.6, 0, -0.9, 0.5); tokoh(r.kain[3], r.kain[1], 2.7, 0, -0.5, -0.5);
      gulungan(-1.25, 1.14, 0.45, "#f1e2b8", 0.5); gulungan(-1.05, 1.14, 0.3, "#e4c98f", 1); kotak(adegan, 0.9, 0.03, 0.6, "#fbf0d2", 0, 1.09, 0.5).rotation.y = 0.12; kotak(adegan, 0.5, 0.14, 0.4, "#7a2430", 1.25, 1.14, 0.25); kotak(adegan, 0.46, 0.1, 0.38, "#24507a", 1.28, 1.26, 0.25).rotation.y = 0.2; tabung(adegan, 0.07, 0.09, 0.14, "#2b2a2c", 0.62, 1.14, 0.3); const bulu = tabung(adegan, 0.005, 0.02, 0.5, "#f6f1e0", 0.66, 1.4, 0.3, 5); bulu.rotation.z = -0.3;
      hartaKarun(-3.3, 0, 1.3, 1.1).rotation.y = 0.5; peti(adegan, 3.3, 0, 1, 0.9); peti(adegan, 3.2, 0.72, 1, 0.6, "#a57743"); lentera(-1.8, 3.2, 0.2); lentera(1.8, 3.2, 0.2);
    },
    kedai(r) {
      bilik(r, 11, 4.2, 6.4, [1.7, 2.3, 2.8, 1.5]);
      for (const [x, z] of [[-2.1, 0.5], [2.1, 0.9]]) { tabung(adegan, 0.95, 0.95, 0.1, r.kayu, x, 0.86, z, 22); tabung(adegan, 0.12, 0.2, 0.84, r.tiang, x, 0.42, z); for (let i = 0; i < 3; i++) { const a = i * 2.1 + x; tabung(adegan, 0.08, 0.065, 0.16, ["#c9a067", "#8f5a34", "#d8dcd2"][i], x + Math.cos(a) * 0.5, 0.99, z + Math.sin(a) * 0.5); } tabung(adegan, 0.3, 0.2, 0.1, "#e8dcc0", x, 0.96, z, 16); taruh(adegan, new T.SphereGeometry(0.22, 12, 6, 0, 7, 0, 1.5), "#fbf5e2", x, 0.98, z).scale.y = 0.6; }
      tokoh(r.kain[0], r.kain[1], -3.15, 0, -0.1, 1); tokoh(r.kain[2], r.kain[0], -1.35, 0, -0.55, -0.5); tokoh(r.kain[1], r.kain[2], 1.3, 0, 0, 0.6); tokoh(r.kain[3], r.kain[0], 3.1, 0, 0.2, -0.9);
      kotak(adegan, 3, 1.1, 0.7, r.kayu, -2, 0.55, -2.3); for (let y = 0; y < 2; y++) { kotak(adegan, 2.9, 0.08, 0.4, r.tiang, -2, 2 + y * 0.75, -3); for (let i = 0; i < 6; i++) { const h = 0.26 + acak(i + y * 9) * 0.22; tabung(adegan, 0.07, 0.14, h, ["#b3623a", "#4a6f6a", "#d8c79a", "#7a4420"][(i + y) % 4], -3.15 + i * 0.46, 2.04 + y * 0.75 + h / 2, -3, 10); } } tokoh("#e8dcc0", r.kain[0], -2, 0.15, -2.75, 0);
      for (const [x, y, z] of [[3.9, 0.45, -2.1], [4.7, 0.45, -1.7], [4.3, 1.35, -1.95]]) { tabung(adegan, 0.42, 0.42, 0.9, "#9a6b38", x, y, z, 14); for (const d of [-0.28, 0.28]) tabung(adegan, 0.44, 0.44, 0.05, "#2b2b2b", x, y + d, z, 14); }
      lentera(-2.1, 2.9, 0.6, 18); lentera(1.9, 3, 0.8, 18);
    },
    palka(r, voc, isi) {
      const rusuk = new T.TorusGeometry(4.3, 0.15, 6, 26, Math.PI); for (let i = 0; i < 7; i++) { const m = taruh(adegan, rusuk, "#5a3a20", 0, 3.4, -4.4 + i * 1.7); m.rotation.z = Math.PI; m.scale.y = 0.86; }
      const dinding = new T.CylinderGeometry(4.45, 4.45, 16, 26, 1, true, Math.PI / 2, Math.PI).rotateX(-Math.PI / 2); const d = taruh(adegan, dinding, "#8a6038", 0, 3.4, 0); d.scale.y = 0.86; for (let i = 0; i < 9; i++) kotak(adegan, 0.03, 0.04, 16, "#4a2f1a", Math.cos(Math.PI + (i + 0.5) * 0.349) * 4.4, 3.4 + Math.sin(Math.PI + (i + 0.5) * 0.349) * 3.77, 0);
      kotak(adegan, 9, 5, 0.2, "#6e4a2a", 0, 2.4, -5.2); for (let i = 0; i < 11; i++) kotak(adegan, 0.56, 0.08, 15, ["#a07a4e", "#93704a"][i % 2], -2.9 + i * 0.58, 0, 0); for (let i = 0; i < 5; i++) kotak(adegan, 9, 0.26, 0.26, "#5a3a20", 0, 3.75, -4 + i * 2); for (const x of [-2, 2]) tabung(adegan, 0.14, 0.16, 3.8, "#6e4a27", x, 1.9, -2.4);
      // tumpukan mengikuti isi palka yang sebenarnya: satu wadah untuk tiap seperempat belas muatan
      const daftar = []; for (const [b, bagian] of isi) for (let i = 0; i < Math.max(1, Math.round(bagian * 14)); i++) daftar.push(b); daftar.slice(0, 14).forEach((b, i) => { const n = i % 5, lapis = Math.floor(i / 5), x = (n - 2) * 1.02 + (lapis === 1 ? 0.1 : 0), y = 0.04 + (lapis === 2 ? 0.66 : 0), z = lapis === 1 ? 0.55 : -0.75; if (b === "titipan") peti(adegan, x, y, z, 0.8, "#1b6a72"); else if (b === "kain") { for (let j = 0; j < 3; j++) { const m = tabung(adegan, 0.2, 0.2, 0.84, r.kain[j], x + (j - 1) * 0.24 * (j < 2 ? 1 : 0), y + 0.2 + (j === 2 ? 0.34 : 0), z, 14); m.rotation.x = Math.PI / 2; } } else peti(adegan, x, y, z, 0.82, "#a57743", WARNA_BARANG[b]); });
      tabung(adegan, 0.42, 0.42, 1, "#9a6b38", -3, 0.55, 0.9, 14); tabung(adegan, 0.42, 0.42, 1, "#8a5a2e", 3, 0.55, 0.6, 14); for (const y of [0.14, 0.3]) taruh(adegan, new T.TorusGeometry(0.34, 0.09, 8, 20).rotateX(Math.PI / 2), "#c9a96a", 2.5, y, 1.8); lentera(0, 2.7, 1.2, 34); lentera(-2, 2.7, -3, 14);
      gerak.push((t) => { adegan.rotation.z = Math.sin(t * 0.7) * 0.018; });
    },
    kabin(r) {
      bilik({ ...r, dinding: "#8a5a34", tiang: "#4a2f1a", kayu: "#5a3a20" }, 7, 6.6, 5.2, [0, 2.9, 2.3, 1.7]);
      const kain = (x, warna, emas) => { kotak(adegan, 0.95, 1.5, 0.05, warna, x, 3, -2.4); kotak(adegan, 1.05, 0.08, 0.1, "#e0b252", x, 3.76, -2.38); taruh(adegan, new T.CylinderGeometry(0.24, 0.24, 0.04, 20).rotateX(Math.PI / 2), emas, x, 3.1, -2.35); }; kain(1.9, "#a8281a", "#f2c14e");
      kotak(adegan, 1.15, 1.35, 0.06, "#5a3a20", -1.9, 3, -2.4); kotak(adegan, 1, 1.2, 0.04, "#f1dfb4", -1.9, 3, -2.36); for (let i = 0; i < 6; i++) { kotak(adegan, 0.5, 0.035, 0.02, "#6a4a2a", -2.05, 3.42 - i * 0.16, -2.33); kotak(adegan, 0.18, 0.035, 0.02, i % 3 ? "#1c6b34" : "#a52a18", -1.58, 3.42 - i * 0.16, -2.33); }
      kotak(adegan, 1.4, 0.1, 0.5, "#5a3a20", 1.9, 1.62, -2.1); [["#e0b252", 1.45], ["#c9d2d6", 1.9], ["#c98a4c", 2.35]].forEach(([w, x]) => { tabung(adegan, 0.14, 0.05, 0.22, w, x, 1.98, -2.1, 14); tabung(adegan, 0.03, 0.03, 0.12, w, x, 1.82, -2.1, 8); tabung(adegan, 0.11, 0.12, 0.08, w, x, 1.72, -2.1, 14); });
      kotak(adegan, 4.4, 0.16, 1.9, "#7a4a26", 0, 1, 0.5); for (const a of [-1, 1]) for (const b of [-1, 1]) kotak(adegan, 0.2, 0.95, 0.2, "#5a3417", a * 2, 0.48, 0.5 + b * 0.75);
      // peta laut di meja, buku harga, lentera, jangka
      { const c = document.createElement("canvas"); c.width = 256; c.height = 160; const x = c.getContext("2d"); x.fillStyle = "#ecd9a6"; x.fillRect(0, 0, 256, 160); x.strokeStyle = "#8a5a2c88"; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(128, 80); x.lineTo(128 + Math.cos(i * 0.785) * 200, 80 + Math.sin(i * 0.785) * 200); x.stroke(); } x.fillStyle = "#7f9a5a"; for (const [a, b, w, h, q] of [[40, 62, 34, 11, 0.7], [102, 116, 42, 6, 0.1], [128, 58, 26, 24, 0], [172, 62, 9, 24, 0.2], [186, 54, 18, 5, -0.2], [224, 76, 9, 5, 0]]) { x.beginPath(); x.ellipse(a, b, w, h, q, 0, 7); x.fill(); x.stroke(); } x.strokeStyle = "#b23a22"; x.lineWidth = 3; x.setLineDash([7, 5]); x.beginPath(); x.moveTo(112, 108); x.quadraticCurveTo(150, 104, 170, 88); x.stroke(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(2.1, 1.3).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ map: t })); m.position.set(0.2, 1.1, 0.65); m.rotation.y = -0.06; m.receiveShadow = true; adegan.add(m); }
      for (const s of [-1, 1]) { const b = kotak(adegan, 0.46, 0.06, 0.62, "#fbf0d2", -1.62 + s * 0.23, 1.14, 0.5); b.rotation.z = s * 0.09; } kotak(adegan, 1, 0.03, 0.68, "#7a2430", -1.62, 1.1, 0.5); tabung(adegan, 0.18, 0.2, 0.1, "#e0b252", 1.55, 1.13, 0.1, 18); taruh(adegan, new T.SphereGeometry(0.26, 18, 12), "#4a8a92", 1.55, 1.46, 0.1);
      hartaKarun(-1.75, 0, 2.15, 1.05).rotation.y = 0.35; tabung(adegan, 0.42, 0.42, 0.72, "#8a5a2e", 1.8, 0.36, 1.95, 16); for (let i = 0; i < 4; i++) { const m = kotak(adegan, 0.5, 0.03, 0.34, ["#fbf0d2", "#f1dfb4"][i % 2], 1.75 + i * 0.04, 0.74 + i * 0.035, 1.95); m.rotation.y = i * 0.5; } tabung(adegan, 0.06, 0.06, 0.04, "#a5321b", 1.85, 0.9, 2, 12);
      lentera(0.9, 3.75, 0.2, 16); lentera(-0.9, 3.75, 0.2, 16); gerak.push((t) => { adegan.rotation.z = Math.sin(t * 0.6) * 0.012; });
    },
  };
  return {
    /** Mengembalikan adegan untuk menu ini. Dibangun ulang hanya kalau kota, penguasa, atau isi palkanya berubah. */
    siapkan(nama, kota, voc, isi) {
      const k = [nama, nama === "kabin" ? "" : kota, voc, nama === "palka" ? JSON.stringify(isi) : ""].join("|"); if (k === kunci) return adegan; kunci = k;
      buang(); gerak = []; titik = TITIK[nama] ?? {}; adegan = new T.Scene(); const r = warnaKota(kota), luar = nama === "pasar"; adegan.background = new T.Color(luar ? r.langit[2] : "#0a1230");
      adegan.add(new T.HemisphereLight(luar ? new T.Color(r.langit[1]).lerp(new T.Color("#ffffff"), 0.2) : "#5aa6e8", luar ? "#1a2a86" : "#141c66", luar ? 1.6 : 1.5)); const s = new T.DirectionalLight(luar ? "#ffd9a0" : "#9fd4f6", luar ? 3.4 : 1.3); s.position.set(-5, 9, 7); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -0.0008; s.shadow.normalBias = 0.03; Object.assign(s.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, far: 30 }); adegan.add(s);
      ISI[nama](r, voc, isi); return adegan;
    },
    jalan(waktu) { for (const f of gerak) f(waktu); },
    kamera: (nama) => KAMERA[nama], titik: () => titik,
  };
}
