import { acakDari, buatAcak } from "./acak.js";
import { DAFTAR_IKAN, DAFTAR_RASI, IKAN, IKAN_LAUT, RASI } from "./data.js";
import { bulanKe, simpanIkan } from "./permainan.js";
const JATAH_KAIL = 3, SEMANGAT_ONET = 4, BONUS_RASI = 0.5;
const bolehMain = (g) => !!g.laut && !g.soal && !g.laut.lewat;
const sisaKail = (g) => bolehMain(g) ? JATAH_KAIL - g.senggang.kail : 0;
const adaBintang = (g) => bolehMain(g) && !g.senggang.bintang;
const adaOnet = (g) => bolehMain(g) && !g.senggang.onet;
function sambaran(g) {
  const r = acakDari(g), v = g.laut, isi = IKAN_LAUT[v.sisa > v.total / 2 ? v.dari : v.ke], biasa = isi.length - 2, id = r() < 0.2 ? isi[biasa + Math.floor(r() * 2)] : isi[Math.floor(r() * biasa)], [a, b] = IKAN[id].kg;
  return { id, kg: Math.round((a + (b - a) * r() ** 2) * 10) / 10, benih: Math.floor(r() * 2 ** 32) };
}
const mulaiTarik = (t) => ({ kuat: IKAN[t.id].kuat, jarak: 0.85, tegang: 0.3, melawan: false, ganti: 1.6, r: buatAcak(t.benih), akhir: "" });
function langkahTarik(t, tahan, dt) {
  if (t.akhir) return;
  t.ganti -= dt;
  if (t.ganti <= 0) {
    t.melawan = !t.melawan;
    t.ganti = t.melawan ? 0.9 + t.r() * 0.5 * t.kuat : 1.6 + t.r() * 1.5;
  }
  if (tahan) {
    t.jarak -= dt * (t.melawan ? 0.03 : 0.15);
    t.tegang += dt * (t.melawan ? 0.62 * t.kuat : 0.14 * t.kuat);
  } else {
    t.jarak += dt * (t.melawan ? 0.05 * t.kuat : 0.02);
    t.tegang -= dt * 0.55;
  }
  t.tegang = Math.max(0, t.tegang);
  t.akhir = t.tegang >= 1 ? "putus" : t.jarak <= 0 ? "dapat" : t.jarak >= 1.2 ? "lepas" : "";
}
function angkatKail(g, t, dapat) {
  if (sisaKail(g) < 1) return { ok: false, pesan: "Umpannya sudah habis." };
  g.senggang.kail++;
  if (!dapat) return { ok: false, pesan: "Ikannya lepas." };
  const x = g.ikan[t.id], baru = !x, rekor = !!x && t.kg > x.kg;
  g.ikan[t.id] = { n: (x?.n ?? 0) + 1, kg: Math.max(x?.kg ?? 0, t.kg) };
  const bekal = simpanIkan(g, Math.ceil(g.kru * IKAN[t.id].isi));
  return { ok: true, pesan: bekal ? `${bekal} bekal` : "Palka penuh, jadi dimakan kru", baru, rekor, bekal };
}
function rasiMalam(g) {
  const b = (bulanKe(g.dunia.hari) % 12 + 12) % 12, ada = DAFTAR_RASI.filter((i) => RASI[i].bulan.includes(b)), baru = ada.filter((i) => !(i in g.rasi)), d = baru.length ? baru : ada;
  return d[g.hitung.pelayaran % d.length];
}
function catatRasi(g, id, salah) {
  if (!adaBintang(g)) return { ok: false, pesan: "Langitnya sudah tertutup awan." };
  const v = g.laut, baru = !(id in g.rasi), bagian = salah > 1 ? BONUS_RASI / 2 : BONUS_RASI;
  g.senggang.bintang = true;
  if (baru) g.rasi[id] = g.dunia.hari;
  v.sisa = Math.max(1, v.sisa - 147 * bagian);
  return { ok: true, baru, pesan: salah > 1 ? "Haluan agak tepat, kapal maju seperempat hari" : "Haluan tepat, kapal maju setengah hari" };
}
const HEWAN_ONET = ["udang", "kepiting", "cumi", "kakap", "layaran", "pari", "penyu", "gurita", "kudalaut", "bintanglaut", "uburubur", "hiu"];
const LEBAR_ONET = 5, TINGGI_ONET = 8;
function kocok(a, r) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function papanOnet(benih) {
  const r = buatAcak(benih), p = kocok([...HEWAN_ONET], r).flatMap((h, i) => Array(i < 8 ? 4 : 2).fill(h));
  kocok(p, r);
  return acakUlang(p, benih + 1, false);
}
function jalurOnet(p, a, b) {
  if (a === b || !p[a] || p[a] !== p[b]) return null;
  const W = LEBAR_ONET, H = TINGGI_ONET, titik = (i) => [i % W, Math.floor(i / W)], A = titik(a), B = titik(b);
  const kosong = (x, y) => x < 0 || y < 0 || x >= W || y >= H || !p[y * W + x] || x === A[0] && y === A[1] || x === B[0] && y === B[1];
  const lurus = (m, n) => {
    const dx = Math.sign(n[0] - m[0]), dy = Math.sign(n[1] - m[1]);
    if (dx && dy) return false;
    for (let x = m[0], y = m[1]; ; x += dx, y += dy) {
      if (!kosong(x, y)) return false;
      if (x === n[0] && y === n[1]) return true;
    }
  };
  let baik = null, pendek = 1e9;
  const coba = (c, d) => {
    const n = Math.abs(A[0] - c[0]) + Math.abs(A[1] - c[1]) + Math.abs(c[0] - d[0]) + Math.abs(c[1] - d[1]) + Math.abs(d[0] - B[0]) + Math.abs(d[1] - B[1]);
    if (n < pendek && lurus(A, c) && lurus(c, d) && lurus(d, B)) {
      pendek = n;
      baik = [A, c, d, B];
    }
  };
  for (let x = -1; x <= W; x++) coba([x, A[1]], [x, B[1]]);
  for (let y = -1; y <= H; y++) coba([A[0], y], [B[0], y]);
  return baik;
}
function pasanganOnet(p) {
  for (let a = 0; a < p.length; a++) if (p[a]) {
    for (let b = a + 1; b < p.length; b++) if (p[a] === p[b] && jalurOnet(p, a, b)) return [a, b];
  }
  return null;
}
function acakUlang(p, benih, paksa = true) {
  const r = buatAcak(benih);
  let q = [...p];
  if (q.every((x) => !x)) return q;
  while (paksa || !pasanganOnet(q)) {
    const isi = kocok(q.filter((x) => x), r);
    let i = 0;
    q = q.map((x) => x ? isi[i++] : null);
    paksa = false;
  }
  return q;
}
function tamatOnet(g, detik) {
  if (!adaOnet(g)) return { ok: false, pesan: "Kru sudah kembali bekerja." };
  g.senggang.onet = true;
  const o = g.onet, n = Math.max(1, Math.round(detik)), rekor = !o.cepat || n < o.cepat;
  o.menang++;
  if (rekor) o.cepat = n;
  g.semangat = Math.min(100, g.semangat + SEMANGAT_ONET);
  return { ok: true, pesan: `Kru terhibur, semangat +${SEMANGAT_ONET}`, rekor };
}
export {
  BONUS_RASI,
  DAFTAR_IKAN,
  DAFTAR_RASI,
  HEWAN_ONET,
  IKAN,
  JATAH_KAIL,
  LEBAR_ONET,
  RASI,
  SEMANGAT_ONET,
  TINGGI_ONET,
  acakUlang,
  adaBintang,
  adaOnet,
  angkatKail,
  catatRasi,
  jalurOnet,
  langkahTarik,
  mulaiTarik,
  papanOnet,
  pasanganOnet,
  rasiMalam,
  sambaran,
  sisaKail,
  tamatOnet
};
