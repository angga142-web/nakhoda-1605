// Kapal 3D yang jadi layar utama: bersandar di dermaga kota, atau berlayar di laut lepas. Hiasan saja, hitungannya di aturan/permainan.js.
import * as P from "./aturan/perang.js";
import { warnaKota } from "./lukis.js";

export function buatDermaga(cv, M) {
  const T = window.THREE, mesin = new T.WebGLRenderer({ canvas: cv, antialias: true }), adegan = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, 0.5, 2400);
  let rasio = Math.min(devicePixelRatio, 1.75), lambat = 0; mesin.setPixelRatio(rasio); mesin.shadowMap.enabled = true; mesin.shadowMap.type = T.PCFSoftShadowMap;
  const mat = (c, x = {}) => new T.MeshLambertMaterial({ color: c, side: T.DoubleSide, ...x });
  adegan.fog = new T.Fog("#f3c594", 260, 1100);
  const surya = new T.Vector3(-0.45, 0.3, -0.75).normalize(), laut = M.buatLaut("#f3c594"), langit = M.buatLangit("#2f86a0", "#f3c594", surya), pulau = M.buatPulau(), jauh = new T.Group(); jauh.add(langit, pulau); adegan.add(jauh, laut);
  const sinar = new T.DirectionalLight("#ffe2b4", 2.6), rata = new T.HemisphereLight("#dcecf0", "#5d6a58", 2); sinar.castShadow = true; sinar.shadow.mapSize.set(1024, 1024); sinar.shadow.bias = -0.0006; sinar.shadow.normalBias = 0.08; adegan.add(sinar, sinar.target, rata);
  const efek = M.buatEfek(adegan);
  const taruh = (ke, geo, warna, x, y, z, x2) => { const m = new T.Mesh(geo, typeof warna === "string" ? mat(warna, x2) : warna); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; ke.add(m); return m; };
  const kotak = (ke, w, h, d, warna, x, y, z) => taruh(ke, new T.BoxGeometry(w, h, d), warna, x, y, z), tabung = (ke, a, b, h, warna, x, y, z, n = 10) => taruh(ke, new T.CylinderGeometry(a, b, h, n), warna, x, y, z);
  const orang = (ke, baju, ikat, x, y, z) => { const o = new T.Group(); tabung(o, 0.2, 0.27, 0.75, "#5b3b57", 0, 0.38, 0, 8); taruh(o, new T.CapsuleGeometry(0.22, 0.42, 3, 8), baju, 0, 1, 0); taruh(o, new T.SphereGeometry(0.17, 10, 8), "#8a5636", 0, 1.52, 0); tabung(o, 0.18, 0.19, 0.1, ikat, 0, 1.6, 0); o.position.set(x, y, z); ke.add(o); return o; };
  const keranjang = (ke, isi, x, y, z, s = 1) => { tabung(ke, 0.42 * s, 0.3 * s, 0.45 * s, "#a8743c", x, y + 0.22 * s, z); const m = taruh(ke, new T.SphereGeometry(0.38 * s, 10, 6, 0, 7, 0, 1.5), isi, x, y + 0.4 * s, z); m.scale.y = 0.5; };
  const buang = (o) => { adegan.remove(o); o.traverse((m) => { m.geometry?.dispose(); if (m.material && !m.material.map) m.material.dispose(); }); };

  /* ---------- dermaga: bentuk dan warna ikut kota ---------- */
  let kota = null, namaKota = "", pejalan = [];
  const atap = (ke, bentuk, warna, w, h, d, y) => {
    if (["pelana", "rumbia", "tinggi"].includes(bentuk)) { const t = bentuk === "tinggi" ? h * 1.5 : h, s = new T.Shape(); s.moveTo(-w * 0.62, 0); s.lineTo(0, t); s.lineTo(w * 0.62, 0); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: d * 1.25, bevelEnabled: false }); g.translate(0, 0, -d * 0.625); g.rotateY(Math.PI / 2); taruh(ke, g, warna, 0, y, 0); return; }
    const bawah = new T.CylinderGeometry(0.42, 1, 1, 4, 1).rotateY(Math.PI / 4), puncak = new T.ConeGeometry(0.44, 1, 4).rotateY(Math.PI / 4), r = Math.max(w, d) * 0.92;
    taruh(ke, bawah, warna, 0, y + h * 0.28, 0).scale.set(r, h * 0.56, r * 0.86); taruh(ke, puncak, warna, 0, y + h * (bentuk === "joglo" ? 0.95 : 0.8), 0).scale.set(r, h * (bentuk === "joglo" ? 0.9 : 0.55), r * 0.86);
  };
  function bangunKota(nama, tepi) {
    if (kota) buang(kota); kota = new T.Group(); adegan.add(kota); pejalan = []; const r = warnaKota(nama), q = (n) => (Math.sin(n * 91.7 + nama.length * 13) * 4375.5) % 1, a = (n) => Math.abs(q(n));
    kotak(kota, 46, 5, 150, r.lantai === "papan" ? "#9a744a" : r.tanah, tepi + 23, -0.3, 0); kotak(kota, 1.1, 5.3, 150, r.lantai === "batu" ? "#8d8577" : "#6d4a2a", tepi + 0.5, -0.2, 0);
    for (let i = -9; i <= 9; i++) { tabung(kota, 0.28, 0.32, 6, "#5a3a20", tepi - 0.3, 0, i * 7.5, 8); if (i % 2 === 0) tabung(kota, 0.34, 0.4, 0.9, "#3d3128", tepi + 0.9, 2.8, i * 7.5, 8); }
    const y = 2.2, rumah = (x, z, w, h, d, s) => { const o = new T.Group(), k = r.panggung ? 1.5 : 0.25; if (r.panggung) for (const i of [-1, 1]) for (const j of [-1, 1]) tabung(o, 0.16, 0.18, k, r.tiang, i * w * 0.42, k / 2, j * d * 0.42, 6); else kotak(o, w * 1.1, k, d * 1.1, "#a59a86", 0, k / 2, 0);
      kotak(o, w, h, d, r.dinding, 0, k + h / 2, 0); kotak(o, w * 1.03, 0.16, d * 1.03, r.lis, 0, k + h * 0.96, 0); kotak(o, 0.1, h * 0.66, d * 0.2, r.kayu, -w / 2 - 0.04, k + h * 0.33, 0); for (const j of [-1, 1]) kotak(o, 0.1, h * 0.3, d * 0.15, "#f7cf7a", -w / 2 - 0.04, k + h * 0.55, j * d * 0.3); atap(o, r.bentuk, r.atap, w, h * 1.05 * s, d, k + h); o.position.set(x, y, z); kota.add(o); };
    for (let i = 0; i < 9; i++) rumah(tepi + 15 + a(i) * 3, (i - 4) * 11.5, 6 + a(i + 20) * 1.6, 3 + a(i + 40) * 0.8, 7.2, 1); for (let i = 0; i < 8; i++) rumah(tepi + 28 + a(i + 60) * 4, (i - 3.5) * 13, 7.5, 3.6 + a(i + 80), 8, 1.25);
    const t = r.tenda ?? [r.kain[0], r.kain[2]]; for (let i = 0; i < 5; i++) { const o = new T.Group(), z = (i - 2) * 9.5 + 4; for (const u of [-1, 1]) for (const v of [-1, 1]) tabung(o, 0.07, 0.07, 2.3, "#6b4526", u * 1.1, 1.15, v * 1.5, 6); for (let k = 0; k < 6; k++) { const m = kotak(o, 2.9, 0.07, 0.6, t[k % 2], -0.1, 2.4, -1.5 + k * 0.6); m.rotation.z = 0.18; } kotak(o, 1.3, 0.8, 2.9, r.kayu, 0, 0.4, 0); ["#f2ead2", "#3a2a20", "#b2542c", "#d8a83c"].forEach((w, k) => keranjang(o, w, 0, 0.8, -1 + k * 0.68, 0.7)); o.position.set(tepi + 7, y, z); kota.add(o); }
    for (let i = 0; i < 9; i++) { const o = new T.Group(), h = 6 + a(i + 7) * 3, l = 0.5 - a(i + 9); let m; for (let k = 0; k < 6; k++) { m = tabung(o, 0.17, 0.22, h / 6 + 0.1, "#8a6a45", l * (k / 5) ** 2 * 2, h / 12 + (k * h) / 6, 0, 7); m.rotation.z = -l * (k / 5) * 0.5; } for (let k = 0; k < 9; k++) { const g = new T.PlaneGeometry(3.4, 0.75, 5, 1), p = g.attributes.position; for (let n = 0; n < p.count; n++) { const u = p.getX(n) / 3.4 + 0.5; p.setZ(n, -(u ** 2) * 1.5 + 0.35 * u); p.setY(n, p.getY(n) * (1 - u * 0.8)); } g.translate(1.7, 0, 0).rotateX(-Math.PI / 2).rotateY((k / 9) * 6.283); g.computeVertexNormals(); taruh(o, g, k % 2 ? "#5f8f45" : "#4c7c3c", l * 2, h, 0); } o.position.set(tepi + 11 + a(i + 3) * 2, y, (i - 4) * 11 + 6); kota.add(o); }
    for (let i = 0; i < 9; i++) { const z = (i - 4) * 5.4 + a(i + 11) * 2, x = tepi + 2.6 + a(i + 12) * 1.6; i % 3 ? kotak(kota, 1, 0.9, 1, ["#a57743", "#8a5a2e"][i % 2], x, y + 0.45, z) : tabung(kota, 0.45, 0.45, 1, "#9a6b38", x, y + 0.5, z, 12); }
    for (let i = 0; i < 9; i++) pejalan.push({ o: orang(kota, r.kain[i % 4], r.kain[(i + 2) % 4], tepi + 3.6 + (i % 3) * 0.9, y, (i - 4) * 6), v: (i % 2 ? 1 : -1) * (0.7 + a(i) * 0.7), z: (i - 4) * 6 });
    const b = new T.ConeGeometry(1, 1, 26, 5), p = b.attributes.position; for (let i = 0; i < p.count; i++) { const s = 1 + 0.15 * Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 5); p.setX(i, p.getX(i) * s); p.setZ(i, p.getZ(i) * s); } b.computeVertexNormals();
    [[95, -70, 75, 34, 0], [120, 30, 95, 46, 1], [88, 95, 60, 24, 0]].forEach(([x, z, w, h, k]) => { const m = taruh(kota, b, r.bukit[k], tepi + x, h / 2 - 2, z); m.scale.set(w, h, w); m.castShadow = false; });
  }

  /* ---------- kapal dan alat di geladaknya ---------- */
  let kapal = null, idKapal = "", alat = {}, kunciAlat = "", kait = {}, geladak = null, buih = 0, dayung = [];
  const L = () => kapal.L, t = () => P.KAPAL[idKapal];
  function bangunKapal(id) { if (kapal) buang(kapal.G); idKapal = id; kapal = M.buatKapal(P.KAPAL[id]); kapal.k = { x: 0, y: 0, h: 0, v: 0, putar: 0, lambung: t().lambung, layar: 100, kru: t().kru, naik: 0 }; dayung = []; kapal.G.traverse((m) => { if (m.name === "d") dayung.push(m); if (m.isMesh) m.castShadow = m.receiveShadow = true; }); adegan.add(kapal.G); kunciAlat = ""; kota && (namaKota = ""); }
  function bangunAlat(k) {
    if (geladak) { kapal.G.remove(geladak); geladak.traverse((m) => m.geometry?.dispose()); } geladak = new T.Group(); kapal.G.add(geladak);
    const B = t().lebar, s = Math.min(1.5, Math.max(0.72, B / 6)), y = kapal.H * 0.44, grup = (x, z) => { const o = new T.Group(); o.position.set(x, y, z); o.scale.setScalar(s); geladak.add(o); return o; };
    { const o = grup(-B * 0.42, -L() * 0.13), u = 0.8 + 0.14 * k.jala; for (const z of [-1, 1]) { const g = tabung(o, 0.06, 0.08, 4.2, "#7a5a34", -1.4, 1.5, z * u, 6); g.rotation.z = 1.05; } const g = new T.PlaneGeometry(2.3 * u, 2.1 * u, 9, 9), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -0.5 * (1 - (p.getX(i) / (1.15 * u)) ** 2)); g.rotateX(-Math.PI / 2 - 0.5).rotateY(Math.PI / 2); o.add(Object.assign(new T.Mesh(g, new T.MeshBasicMaterial({ color: "#f3ead0", wireframe: true })), { name: "jala" })); o.children.at(-1).position.set(-3.1, 1.5, 0); for (let i = 0; i < k.jala; i++) keranjang(o, "#9fc4cf", 0.35 + (i % 2) * 0.5, 0, -1.1 + i * 0.55, 0.62); orang(o, "#e2c888", "#a8281a", 0.1, 0, 1.5); kait.jala = new T.Vector3(-B * 0.42 - 2.6 * s, y + 2.6 * s, -L() * 0.13); }
    { const o = grup(B * 0.05, L() * 0.17); kotak(o, 1.5, 0.35, 1.2, "#8a7a6a", 0, 0.17, 0); tabung(o, 0.48, 0.34, 0.5, "#2b2a2c", 0, 0.75, 0, 14); taruh(o, new T.SphereGeometry(0.2, 8, 6), "#ff9a3c", 0, 0.42, 0.45, { emissive: "#ff6a1c" }); for (let i = 1; i < k.dapur; i++) { const x = (i % 2 ? -1 : 1) * 1.1, z = i > 2 ? 0.8 : -0.6; tabung(o, 0.05, 0.05, 2, "#5a3a20", x, 1, z, 6); taruh(o, new T.SphereGeometry(0.2, 10, 8), ["#c4452a", "#f2c14e"][i % 2], x, 1.95, z, { emissive: "#8a4a10" }); } orang(o, "#a8543a", "#f0d9a4", -0.95, 0, 0.1); kait.dapur = new T.Vector3(B * 0.05, y + 3 * s, L() * 0.17); }
    { const o = grup(B * 0.08, -L() * 0.29); for (const z of [-0.8, 0.8]) kotak(o, 0.9, 0.6, 0.14, "#6b4526", 0, 0.3, z); for (let i = 0; i < k.tukang + 1; i++) kotak(o, 0.28, 0.12, 2.8, ["#d3a566", "#c2955c"][i % 2], -0.35 + (i % 3) * 0.33, 0.66 + Math.floor(i / 3) * 0.13, 0); alat.tukang = orang(o, "#d8cdb2", "#275a5e", -0.8, 0, 0.1); kait.tukang = new T.Vector3(B * 0.08, y + 3 * s, -L() * 0.31); }
    { const o = grup(-B * 0.16, L() * 0.03); for (const x of [-0.8, 0.8]) for (const z of [-1, 1]) tabung(o, 0.05, 0.05, 2, "#6b4526", x, 1, z, 6); for (let i = 0; i < 6; i++) kotak(o, 2.1, 0.06, 0.42, ["#1b6a72", "#f6e7bf"][i % 2], 0, 2.05 + Math.sin((i / 5) * 3.14) * 0.22, -1.05 + i * 0.42); kotak(o, 0.8, 0.55, 1.9, "#8a5a2e", 0, 0.28, 0); ["#f2ead2", "#3a2a20", "#b2542c", "#d8a83c", "#7a2f6a"].slice(0, k.lapak).forEach((w, i) => keranjang(o, w, 0, 0.55, -0.72 + i * 0.36, 0.5)); kait.lapak = new T.Vector3(-B * 0.2, y + 3.4 * s, L() * 0.04); }
  }
  const peti = new T.Group(); { kotak(peti, 1.5, 1, 1, "#9a6b38", 0, 0, 0); for (const x of [-0.5, 0.5]) kotak(peti, 0.14, 1.06, 1.06, "#e0b252", x, 0, 0); peti.visible = false; adegan.add(peti); }

  /* ---------- kamera: geser untuk memutar ---------- */
  let W = 0, H = 0, waktu = 0, jalan = 0, sudut = 0, naik = 0, putar = 0, pegang = null, dilaut = null;
  cv.style.touchAction = "none"; cv.style.cursor = "grab";
  cv.onpointerdown = (e) => { pegang = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); }; cv.onpointerup = cv.onpointercancel = () => { pegang = null; };
  cv.onpointermove = (e) => { if (!pegang) return; putar = -(e.clientX - pegang[0]) * 0.006; sudut += putar; naik = Math.max(-0.22, Math.min(0.5, naik + (e.clientY - pegang[1]) * 0.004)); pegang = [e.clientX, e.clientY]; };
  const ukur = () => { const r = cv.getBoundingClientRect(); if (!r.width || !r.height) return; W = r.width; H = r.height; mesin.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); };
  new ResizeObserver(ukur).observe(cv); ukur();
  const v1 = new T.Vector3(), v2 = new T.Vector3(), acak = (a) => (Math.random() - 0.5) * 2 * a;
  return {
    /** s: { dt, kapal, kota, laut, tingkat, kru, lambung, layar, angin, laju, peti, percik } */
    gambar(s) {
      if (!W) return; const dt = s.dt, k = JSON.stringify(s.tingkat);
      lambat += ((dt > 0.03 && dt < 0.3 ? 1 : 0) - lambat) * 0.03; if (lambat > 0.6 && rasio > 0.7) { rasio *= 0.8; lambat = 0; mesin.setPixelRatio(rasio); ukur(); if (rasio < 1) mesin.shadowMap.autoUpdate = false; }
      if (s.kapal !== idKapal) bangunKapal(s.kapal); if (k !== kunciAlat) { kunciAlat = k; bangunAlat(s.tingkat); } const tepi = t().lebar / 2 + 2.2;
      if (!s.laut && s.kota !== namaKota) { namaKota = s.kota; bangunKota(s.kota, tepi); const r = warnaKota(s.kota); langit.material.uniforms.a.value.set(r.langit[0]); langit.material.uniforms.b.value.set(r.langit[2]); laut.material.uniforms.kabut.value.set(r.langit[2]); adegan.fog.color.set(r.langit[2]); }
      if (s.laut !== dilaut) { dilaut = s.laut; sudut = naik = 0; if (s.laut) { langit.material.uniforms.a.value.set("#2f86a0"); langit.material.uniforms.b.value.set("#f3c594"); laut.material.uniforms.kabut.value.set("#f3c594"); adegan.fog.color.set("#f3c594"); namaKota = ""; } }
      if (kota) kota.visible = !s.laut; waktu += dt * (s.laut ? 1 : 0.55); if (s.laut) jalan += dt * 7 * s.laju; else jalan = 0;
      const z = -jalan, K = kapal.k, G = kapal.G, l = L(); dayung.forEach((m) => { m.visible = s.laut; }); K.y = -z; K.v = s.laut ? 7 : 0; K.naik = s.laut ? 2 : 0; K.kru = Math.max(1, Math.min(t().kru, s.kru)); K.lambung = (t().lambung * s.lambung) / 100; K.layar = s.layar; kapal.perbarui(K, s.laut ? s.angin : 0.6, waktu, dt, 0);
      jauh.position.set(0, 0, z); laut.position.set(0, 0, z); laut.material.uniforms.geser.value.set(0, z); laut.material.uniforms.t.value = waktu;
      for (const p of pejalan) { p.z += p.v * dt; if (Math.abs(p.z) > 34) p.v = -p.v; p.o.position.z = p.z; p.o.rotation.y = p.v > 0 ? 0 : Math.PI; p.o.position.y = 2.2 + Math.abs(Math.sin(waktu * 9 + p.v * 9)) * 0.07; }
      if (alat.tukang) alat.tukang.rotation.x = Math.sin(waktu * 7) * 0.16;
      // kamera dari sisi laut, sedikit dari haluan, mundur sampai seluruh kapal masuk
      if (!pegang) { putar *= 1 - Math.min(1, dt * 4); sudut += putar; } const az = (s.laut ? -0.95 : -0.98) + sudut + Math.sin(waktu * 0.12) * 0.04, el = 0.42 + naik, lebar = 2 * Math.atan(Math.tan((cam.fov * Math.PI) / 360) * cam.aspect), d = Math.max((l * 0.56) / Math.tan(Math.min(lebar, 0.9) / 2), l * (cam.aspect > 1.3 ? 1.5 : 1.2)) + 4;
      cam.position.set(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d + 1, z - Math.cos(az) * Math.cos(el) * d); cam.lookAt(0, l * 0.17, z);
      sinar.position.set(-40, 62, z - 26); sinar.target.position.set(4, 0, z); const c = sinar.shadow.camera, j = l * 0.9 + 14; if (c.right !== j) { c.left = c.bottom = -j; c.right = c.top = j; c.far = 190; c.updateProjectionMatrix(); }
      G.updateMatrixWorld(); if (Math.random() < dt * 5) { v1.copy(kait.dapur); v1.y -= 1.6; G.localToWorld(v1); efek.lepas(v1, v2.set(acak(0.3), 1.5, s.laut ? 2.5 : 0.3), "#efe8dc", 1.9, 0.35, 1.7, 0.4, -0.25); }
      if (s.laut && Math.random() < dt * 16) { buih = -buih || 1; efek.lepas(v1.set(buih * t().lebar * 0.42, 0.6, z - l * 0.36 + acak(1)), v2.set(buih * 1.7, 1.1, 4), "#f4fbf7", 1.1, 0.4, 2.1, 0.55, 2.4); }
      if (s.percik) { v1.copy(kait[s.percik] ?? peti.position); if (kait[s.percik]) G.localToWorld(v1); for (let i = 0; i < 12; i++) efek.lepas(v1, v2.set(acak(3), 2 + Math.random() * 3, acak(3)), "#ffd98a", 0.7, 0.35, 0.1, 1, 7); }
      peti.visible = s.peti; if (s.peti) { const x = -t().lebar / 2 - 4.5, pz = z - l * 0.34; peti.position.set(x, M.tinggiAir(x, pz, waktu) + 0.25, pz); peti.rotation.set(Math.sin(waktu) * 0.2, 0.6, Math.sin(waktu * 1.3) * 0.2); }
      efek.jalan(dt); mesin.render(adegan, cam);
    },
    /** Letak gelembung tiap alat di layar, dalam piksel. */
    titik() { const o = {}; if (!W || !kapal) return o; for (const [n, p] of [...Object.entries(kait), ["peti", peti.visible ? peti.position : null]]) { if (!p) continue; v1.copy(p); if (n === "peti") v1.y += 1.6; else kapal.G.localToWorld(v1); v1.project(cam); o[n] = [(v1.x * 0.5 + 0.5) * W, (0.5 - v1.y * 0.5) * H]; } return o; },
  };
}
