// Laut dilihat dari belakang roda kemudi. Hiasan saja: semua hitungan tetap di aturan/permainan.js.
import * as P from "./aturan/perang.js";
let T, M;
/** Three.js baru diunduh saat pertama kali dipakai. Dicoba tiga kali, karena satu unduhan yang gagal di sinyal jelek jangan sampai mematikan layar 3D. */
export async function siapkan() {
  for (let n = 1; !M; n++) try {
    if (!window.THREE) await new Promise((ya, gagal) => { const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.min.js"; s.onload = ya; s.onerror = gagal; document.head.append(s); });
    T = window.THREE; M = await import(n > 1 ? `./model.js?ulang=${n}` : "./model.js");      // alamat baru, karena browser bisa mengingat impor yang gagal
  } catch (e) { if (n > 2) throw e; await new Promise((ya) => setTimeout(ya, 1500 * n)); }
  return M;
}

export function buatKemudi(cv) {
  const mesin = new T.WebGLRenderer({ canvas: cv, antialias: true }), adegan = new T.Scene(), cam = new T.PerspectiveCamera(58, 1, 0.2, 2400);
  let rasio = Math.min(devicePixelRatio, 1.5), lambat = 0; mesin.setPixelRatio(rasio);
  const kabut = new T.Color(M.LEPAS.bawah), surya = new T.Vector3(0.5, 0.2, -0.8).normalize();
  adegan.fog = new T.Fog(kabut, 130, 950);
  const laut = M.buatLaut(M.LEPAS.bawah), langit = M.buatLangit(M.LEPAS.atas, M.LEPAS.bawah, surya), pulau = M.buatPulau(), latar = new T.Group(); latar.add(langit, pulau); adegan.add(latar, laut);
  const sinar = new T.DirectionalLight("#ffd9a0", 3.3); sinar.position.set(40, 70, -60); const rata = new T.HemisphereLight("#9fdcf0", "#1a2a86", 1.6); adegan.add(sinar, rata);
  const efek = M.buatEfek(adegan), mat = (c, x = {}) => new T.MeshLambertMaterial({ color: c, side: T.DoubleSide, ...x });

  /* geladak sendiri: dilihat dari buritan, haluan ke arah -z */
  const kapal = new T.Group(); adegan.add(kapal);
  const L = 17, lebar = (u) => 3.1 * Math.min(1, (1 - Math.max(0, (u - 0.35) / 0.65) ** 2.1)) + 0.05, naik = (u) => 1.5 * Math.max(0, u - 0.55) ** 2 * 4;
  const papan = document.createElement("canvas"); papan.width = 256; papan.height = 512; { const x = papan.getContext("2d"); for (let i = 0; i < 16; i++) { x.fillStyle = ["#b88a52", "#ad7f49", "#c2955c", "#a97a44"][(i * 7) % 4]; x.fillRect(i * 16, 0, 16, 512); x.fillStyle = "#6d4822"; x.fillRect(i * 16, 0, 1.5, 512); for (let j = 0; j < 3; j++) x.fillRect(i * 16, (i * 83 + j * 190) % 512, 16, 2); } }
  const kayu = new T.CanvasTexture(papan); kayu.colorSpace = T.SRGBColorSpace; kayu.anisotropy = 4;
  const bidang = (f, m) => { const p = [], uv = [], idx = [], N = 24; for (let i = 0; i <= N; i++) { const [a, b] = f(i / N); p.push(...a, ...b); uv.push(a[0] / 6 + 0.5, i / N * 2, b[0] / 6 + 0.5, i / N * 2); if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const o = new T.Mesh(g, m); kapal.add(o); return o; };
  bidang((u) => [[-lebar(u), naik(u), -u * L + 3], [lebar(u), naik(u), -u * L + 3]], mat("#ffffff", { map: kayu }));
  for (const s of [-1, 1]) {
    bidang((u) => [[s * lebar(u), naik(u) - 0.1, -u * L + 3], [s * (lebar(u) + 0.12), naik(u) + 0.95, -u * L + 3]], mat("#8a3a22"));
    bidang((u) => [[s * (lebar(u) - 0.08), naik(u) + 0.96, -u * L + 3], [s * (lebar(u) + 0.24), naik(u) + 0.98, -u * L + 3]], mat("#f0d9a4"));
  }
  const tiang = (x, z, h, r, mx = 0, mz = 0) => { const m = new T.Mesh(new T.CylinderGeometry(r * 0.7, r, h, 10), mat("#6e4a27")); m.position.set(x, h / 2, z); m.rotation.set(mx, 0, mz); kapal.add(m); return m; };
  const linggi = tiang(0, -L + 2.7, 3.4, 0.17, -0.5); linggi.position.y = 2.6;
  tiang(-1.15, -4.6, 13, 0.16, 0, -0.09); tiang(1.15, -4.6, 13, 0.16, 0, 0.09); tiang(0, -6, 13, 0.16, 0.1);
  // layar tanja di sisi atas, supaya cakrawala tetap terbuka
  const kc = document.createElement("canvas"); kc.width = kc.height = 256; { const x = kc.getContext("2d"); x.fillStyle = "#dcbb82"; x.fillRect(0, 0, 256, 256); x.fillStyle = "#c9a468"; for (let i = 0; i < 16; i += 2) x.fillRect(i * 16, 0, 16, 256); x.fillStyle = "#b23a22"; x.fillRect(0, 214, 256, 22); x.fillStyle = "#f0d9a4"; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(i * 32 + 16, 216); x.lineTo(i * 32 + 25, 225); x.lineTo(i * 32 + 16, 234); x.lineTo(i * 32 + 7, 225); x.fill(); } }
  const kt = new T.CanvasTexture(kc); kt.colorSpace = T.SRGBColorSpace;
  const kg = new T.PlaneGeometry(11, 7, 14, 8), kp = kg.attributes.position; for (let i = 0; i < kp.count; i++) { const a = kp.getX(i) / 11, b = kp.getY(i) / 7; kp.setZ(i, -(1 - (2 * a) ** 2) * (1 - (2 * b) ** 2 * 0.5) * 1.5); } kg.computeVertexNormals();
  const poros = new T.Group(); poros.position.set(0, 9.3, -5.2); const kain = new T.Mesh(kg, mat("#ffffff", { map: kt, emissive: "#6b522f" })); kain.rotation.z = 0.24; for (const y of [-3.5, 3.5]) { const b = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 11.6, 6).rotateZ(Math.PI / 2), mat("#5a3a20")); b.position.y = y; kain.add(b); } poros.add(kain); kapal.add(poros);
  const tali = (a, b) => { const g = new T.BufferGeometry().setFromPoints([new T.Vector3(...a), new T.Vector3(...b)]); kapal.add(new T.Line(g, new T.LineBasicMaterial({ color: "#3b2a18" }))); };
  for (const s of [-1, 1]) { tali([s * 2.9, 1, -2], [s * 0.4, 12, -5]); tali([s * 2.7, 1.2, -6.5], [s * 0.4, 12, -5]); } tali([0, 4, -L + 2], [0, 12.5, -5.4]);
  for (const [x, z, w] of [[-1.7, -2.4, "#9a6b38"], [-1.9, -3.5, "#8a5a2e"], [1.8, -7.6, "#a57743"]]) { const p = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.95, 12), mat(w)); p.position.set(x, 0.48, z); kapal.add(p); for (const y of [-0.28, 0.28]) { const c = new T.Mesh(new T.TorusGeometry(0.44, 0.035, 5, 16).rotateX(Math.PI / 2), mat("#2b2b2b")); c.position.y = y; p.add(c); } }
  const orang = (x, z, baju, ikat) => { const o = new T.Group(), b = (g, w, y) => { const m = new T.Mesh(g, mat(w)); m.position.y = y; o.add(m); }; b(new T.CylinderGeometry(0.2, 0.27, 0.75, 8), "#5b3b57", 0.38); b(new T.CapsuleGeometry(0.22, 0.42, 3, 8), baju, 1.0); b(new T.SphereGeometry(0.17, 10, 8), "#8a5636", 1.52); b(new T.CylinderGeometry(0.18, 0.19, 0.1, 10), ikat, 1.6); o.position.set(x, 0, z); kapal.add(o); return o; };
  const awak = [orang(2.1, -3.6, "#e2c888", "#a8281a"), orang(-2.1, -7.4, "#a8543a", "#f0d9a4"), orang(0.5, -9.6, "#d8cdb2", "#275a5e")]; awak[2].position.y = naik(0.74);

  /* kapal lain dan pelabuhan tujuan */
  const lain = new Map(), ambil = (id) => { if (!lain.has(id)) { const m = M.buatKapal(P.KAPAL[id]); m.k = { x: 0, y: 0, h: 0, v: 6, putar: 0, lambung: P.KAPAL[id].lambung, layar: 100, kru: P.KAPAL[id].kru, naik: 2 }; m.G.visible = false; adegan.add(m.G); lain.set(id, m); } return lain.get(id); };
  const darat = new T.Group(); adegan.add(darat); { const b = (x, z, r, h, c) => { const g = new T.ConeGeometry(r, h, 24, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)); const s = 1 + 0.14 * Math.sin(a * 5) + 0.08 * Math.sin(a * 9); p.setX(i, p.getX(i) * s); p.setZ(i, p.getZ(i) * s); } g.computeVertexNormals(); const m = new T.Mesh(g, mat(c)); m.position.set(x, h / 2 - 3, z); darat.add(m); }; b(-40, -60, 130, 46, "#6d8f63"); b(80, -40, 110, 30, "#7c9d6a"); b(10, -110, 160, 80, "#5f8468"); const rumah = (x, z, s, c) => { const d = new T.Mesh(new T.BoxGeometry(9 * s, 6 * s, 7 * s), mat("#e8d3a4")), a = new T.Mesh(new T.ConeGeometry(8.5 * s, 6 * s, 4).rotateY(Math.PI / 4), mat(c)); d.position.set(x, 3 * s, z); a.position.set(x, 9 * s, z); darat.add(d, a); }; for (let i = 0; i < 13; i++) rumah(-62 + i * 11, 84 - Math.abs(i - 6) * 3.4 + (i % 2) * 5, 0.7 + (i % 4) * 0.16, ["#8d6a35", "#a5331f", "#7a4a26"][i % 3]); const dm = new T.Mesh(new T.BoxGeometry(6, 1.5, 40), mat("#7a5a35")); dm.position.set(8, 1.2, 106); darat.add(dm); }

  let W = 0, H = 0, gelap = 0, putar = 0, waktu = 0, jalan = 0, muncul = 0, muncul0 = "";
  const ukur = () => { const r = cv.getBoundingClientRect(); if (!r.width || !r.height) return; W = r.width; H = r.height; mesin.setSize(W, H, false); cam.aspect = W / H; cam.fov = W < H ? 66 : 54; cam.updateProjectionMatrix(); };
  new ResizeObserver(ukur).observe(cv); ukur();
  const cerah = [new T.Color(M.LEPAS.atas), new T.Color(M.LEPAS.bawah)], badai = [new T.Color("#16304f"), new T.Color("#6691b3")], c1 = new T.Color(), c2 = new T.Color(), v1 = new T.Vector3(), v2 = new T.Vector3(), acak = (a) => (Math.random() - 0.5) * 2 * a;
  return {
    /** s: { dt, belok (-1..1), angin (radian terhadap haluan), maju (0..1), laju, soal, berhenti } */
    gambar(s) {
      if (!W) return; const dt = s.dt;
      lambat += ((dt > 0.028 && dt < 0.3 ? 1 : 0) - lambat) * 0.03; if (lambat > 0.6 && rasio > 0.7) { rasio *= 0.8; lambat = 0; mesin.setPixelRatio(rasio); ukur(); }
      waktu += dt * (1 + gelap * 0.7); jalan += s.berhenti ? 0 : dt * 9 * s.laju;
      const badaiKah = s.soal?.jenis === "badai"; gelap += ((badaiKah ? 1 : 0) - gelap) * Math.min(1, dt * 3); putar += (s.belok - putar) * Math.min(1, dt * 2.5);
      c1.lerpColors(cerah[0], badai[0], gelap); c2.lerpColors(cerah[1], badai[1], gelap);
      langit.material.uniforms.a.value.copy(c1); langit.material.uniforms.b.value.copy(c2); laut.material.uniforms.kabut.value.copy(c2); adegan.fog.color.copy(c2); sinar.intensity = 3.3 - gelap * 2.5; rata.intensity = 1.6 - gelap * 0.9;
      const z = -jalan, om = 1 + gelap * 1.2, y1 = M.tinggiAir(0, z - 7, waktu), y0 = M.tinggiAir(0, z + 5, waktu), kn = M.tinggiAir(3, z, waktu), kr = M.tinggiAir(-3, z, waktu);
      kapal.position.set(0, 2.1 + (y0 + y1) * 0.3 * om, z); kapal.rotation.set(Math.atan2(y1 - y0, 14) * om, 0, Math.atan2(kn - kr, 9) * om - putar * 0.07 + Math.sin(waktu * 0.9) * 0.012);
      poros.rotation.y += (Math.max(-0.7, Math.min(0.7, -s.angin * 0.4)) - poros.rotation.y) * Math.min(1, dt * 2); kain.scale.z = 0.7 + 0.4 * Math.sin(waktu * 1.3) * 0.2 + s.laju * 0.3;
      awak.forEach((o, i) => { o.rotation.y = Math.sin(waktu * 0.5 + i * 2) * 0.7; });
      cam.position.set(0, 3.25, 4.9); kapal.updateMatrixWorld(); kapal.localToWorld(cam.position); v1.set(putar * 2.2, 2.9, -14); kapal.localToWorld(v1); v1.y = v1.y * 0.45 + (cam.position.y - 1.1) * 0.55; cam.lookAt(v1); cam.rotateZ(kapal.rotation.z * 0.4);
      latar.position.set(0, 0, z); latar.rotation.y = -putar * 0.25 + 0.55; laut.position.set(0, 0, z); laut.material.uniforms.geser.value.set(0, z); laut.material.uniforms.t.value = waktu;
      // pelabuhan membesar saat mendekat
      const f = Math.max(0, (s.maju - 0.72) / 0.28); darat.visible = f > 0; if (f > 0) { const d = 660 - f * 440; darat.position.set(20 - putar * 30, 0, z - d); darat.scale.setScalar(1); }
      // kapal lain sesuai kejadian
      const id = s.soal?.musuh ?? ({ papasan: "padewakang", barter: "padewakang", cakrawala: "padewakang" }[s.soal?.jenis] ?? null), kunci = id ? s.soal.judul + id : ""; if (kunci !== muncul0) { muncul0 = kunci; muncul = 0; } muncul = Math.min(1, muncul + dt * 0.35);
      for (const [k, m] of lain) m.G.visible = k === id;
      if (id) { const m = ambil(id), q = s.soal.terpojok ? 46 : s.soal.jenis === "cakrawala" ? 190 : 92, d = q + (1 - muncul) ** 2 * 170; m.G.visible = true; m.k.x = (1 - muncul) * 60 - 6; m.k.y = -(z - d); m.k.h = s.soal.jenis === "papasan" ? 2.7 : 1.9 + muncul * 0.35; m.perbarui(m.k, m.k.h + 1, waktu, dt, 0); }
      if (Math.random() < dt * 14 * s.laju) { const k = Math.random() < 0.5 ? -1 : 1; efek.lepas(v1.set(k * 3.6, 0.9, z - 9 + acak(2)), v2.set(k * 2.2, 1.6 + Math.random(), 3), "#f2fbf7", 1.1, 0.5, 2.6, 0.55, 3); }
      if (gelap > 0.4) for (let i = 0; i < 3; i++) efek.lepas(v1.set(acak(12), 11, z - 6 + acak(9)), v2.set(-5, -26, 3), "#cfe3e6", 0.4, 0.09, 0.09, 0.7);
      if (s.soal?.jenis === "ikan" && Math.random() < dt * 9) efek.lepas(v1.set(acak(9), 0.6, z - 18 + acak(7)), v2.set(acak(2), 6, 2), "#e9fbff", 0.8, 0.7, 0.4, 1, 12);
      efek.jalan(dt); mesin.render(adegan, cam);
    },
  };
}
