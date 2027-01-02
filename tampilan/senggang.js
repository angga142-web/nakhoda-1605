// Hiburan selama berlayar: mancing, rasi bintang, dan Onet. Hitungannya di aturan/senggang.ts, di sini hanya layar dan sentuhan.
import * as H from "./aturan/senggang.js";
import { badanIkan, gambarIkan, gambarKartu, gambarRasi, warnaKartu } from "./hewan.js";
const koma = (x) => x.toLocaleString("id-ID"), acak = (a, b) => a + Math.random() * (b - a);

/** Kerangka yang sama untuk ketiganya. x: { g, simpan, sisa } */
function rangka(el, judul, x) {
  el.innerHTML = `<div class="kepala"><div><b>${judul}</b><small></small></div><button data-a="tutupSenggang">Tutup</button></div><div class="arena"></div>`;
  const arena = el.lastElementChild, ket = el.querySelector("small"), tulis = (t) => { const s = `${x.sisa()}${t ? `. ${t}` : ""}`; if (ket.textContent !== s) ket.textContent = s; };
  const kartu = (isi) => { const d = document.createElement("div"); d.className = "hasil"; d.innerHTML = isi; arena.append(d); d.querySelector("button")?.focus({ preventScroll: true }); return d; };
  return { arena, tulis, kartu, W: arena.clientWidth, H: arena.clientHeight };
}
/** Titik sentuh dalam satuan gambar, tetap benar sesudah HP diputar. */
const titik = (svg, e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; };

/* ---------- mancing ---------- */
export function mancing(el, x) {
  const { g } = x, { arena, tulis, kartu, W, H: T } = rangka(el, "Mancing", x), ufuk = T * 0.34, ombak = (y, a, w, c) => { let d = `M${-w * 2} ${y}`; for (let i = -2; i * w < W + w * 2; i++) d += `q${w / 4} ${-a} ${w / 2} 0t${w / 2} 0`; return `<path class="ombak" data-w="${w}" d="${d}V${T + 9}H${-w * 2}z" fill="${c}"/>`; };
  arena.innerHTML = `<svg viewBox="0 0 ${W} ${T}"><defs><linearGradient id="slangit" x2="0" y2="1"><stop stop-color="#2b6fb0"/><stop offset="1" stop-color="#ffc98a"/></linearGradient><linearGradient id="slaut" x2="0" y2="1"><stop stop-color="#2a9ab0"/><stop offset="1" stop-color="#10306e"/></linearGradient></defs>
    <rect width="${W}" height="${ufuk + 4}" fill="url(#slangit)"/><circle cx="${W * 0.28}" cy="${ufuk - 14}" r="26" fill="#fff0cf"/><path d="M${W * 0.5} ${ufuk}Q${W * 0.66} ${ufuk - 52} ${W * 0.78} ${ufuk - 20}T${W + 20} ${ufuk - 30}V${ufuk + 4}H${W * 0.5}z" fill="#3a6f9a"/><rect y="${ufuk}" width="${W}" height="${T}" fill="url(#slaut)"/>
    ${ombak(ufuk + T * 0.05, 3, 70, "#1f86a266")}${ombak(ufuk + T * 0.16, 5, 110, "#17699055")}${ombak(ufuk + T * 0.32, 7, 160, "#12508066")}
    <g id="sikan" opacity="0"><g transform="scale(.9) translate(-52 -32)"></g></g><g id="scipr" fill="none" stroke="#eafbff" stroke-width="2.5"></g><path id="stali" fill="none" stroke="#f2faf6" stroke-width="1.6"/><g id="spelampung"><circle r="8" fill="#f2faf6"/><path d="M-8 0a8 8 0 0 1 16 0z" fill="#e0452c"/><path d="M0-8v-7" stroke="#e0452c" stroke-width="3"/></g>
    <path id="sjoran" fill="none" stroke="#7a4a22" stroke-width="6" stroke-linecap="round"/><path d="M-5 ${T - 26}H${W + 5}V${T + 5}H-5z" fill="#5a3417"/><path d="M-5 ${T - 26}H${W + 5}" stroke="#a86a35" stroke-width="6"/></svg>
    <div class="aba"></div><div class="tegang" hidden><small>Tegangan tali</small><i><b></b></i></div>`;
  const q = (s) => arena.querySelector(s), aba = q(".aba"), bar = q(".tegang"), ikan = q("#sikan"), ombaks = [...arena.querySelectorAll(".ombak")];
  let keadaan = "siap", t = 0, tunggu = 0, tangkap = null, tarik = null, tahan = false, px = W * 0.4, py = ufuk + T * 0.2, sx = px, waktu = 0;
  const kata = (a, kelas = "") => { if (aba.dataset.t !== a + kelas) { aba.dataset.t = a + kelas; aba.textContent = a; aba.className = `aba ${kelas}`; } }, ke = (k) => { keadaan = k; t = 0; };
  function selesai(dapat) {
    const j = H.angkatKail(g, tangkap, dapat), i = H.IKAN[tangkap.id], sisa = H.sisaKail(g), sebab = tarik.akhir; ke("hasil"); tahan = false; bar.hidden = true; kata(""); x.simpan();
    const d = kartu(`${dapat ? `${gambarIkan(tangkap.id)}<h2>${i.nama}, ${koma(tangkap.kg)} kg</h2><p>${j.baru ? "<b>Jenis baru di catatan lo!</b> " : j.rekor ? "<b>Rekor baru!</b> " : ""}${j.pesan}.</p>` : `<h2>${sebab === "putus" ? "Talinya putus" : "Ikannya kabur"}</h2><p>${sebab === "putus" ? "Lepas jempol lo waktu ikannya melawan." : "Tahan layar supaya talinya tergulung."}</p>`}${sisa ? `<button class="utama">Lempar lagi, sisa ${sisa}</button>` : `<p>Umpan habis. Ada lagi di pelayaran berikutnya.</p><button class="utama" data-a="tutupSenggang">Selesai</button>`}`);
    if (sisa) d.querySelector("button").onclick = (e) => { e.stopPropagation(); d.remove(); ke("siap"); arena.focus({ preventScroll: true }); };
  }
  const tekan = () => {
    if (keadaan === "siap") { ke("lempar"); px = W * acak(0.25, 0.6); py = ufuk + T * acak(0.13, 0.24); sx = px; tunggu = acak(1.8, 4.5); }
    else if (keadaan === "tunggu" && t > 0.3) { ke("siap"); kata("Kecepetan. Tunggu pelampungnya tenggelam.", "merah"); tunggu = 1.6; }
    else if (keadaan === "sambar") { tarik = H.mulaiTarik(tangkap); ikan.firstElementChild.innerHTML = badanIkan(tangkap.id); bar.hidden = false; tahan = true; ke("tarik"); } else if (keadaan === "tarik") tahan = true;
  };
  arena.tabIndex = 0; arena.focus({ preventScroll: true }); arena.onpointerdown = (e) => { if (e.target.closest("button,.hasil")) return; arena.setPointerCapture(e.pointerId); tekan(); }; arena.onpointerup = arena.onpointercancel = arena.onblur = () => { tahan = false; };
  arena.onkeydown = (e) => { if (e.key === " " && !e.repeat && e.target === arena) { e.preventDefault(); tekan(); } }; arena.onkeyup = (e) => { if (e.key === " ") tahan = false; };
  return {
    gambar(dt) {
      waktu += dt; t += dt; tulis(keadaan === "hasil" ? "" : `Umpan ${H.sisaKail(g)}`); ombaks.forEach((o, i) => { const w = +o.dataset.w; o.setAttribute("transform", `translate(${(waktu * (9 + i * 7)) % w} ${Math.sin(waktu * 1.1 + i) * 2})`); });
      let tenggelam = 0, lengkung = 0, y = py, bx = px;
      if (keadaan === "siap") { tunggu -= dt; if (tunggu <= 0 || !aba.classList.contains("merah")) kata("Ketuk layar untuk melempar kail"); }
      else if (keadaan === "lempar") { kata(""); const k = Math.min(1, t / 0.55); bx = W * 0.7 + (px - W * 0.7) * k; y = T * 0.4 + (py - T * 0.4) * k - Math.sin(k * 3.14) * 60; if (k === 1) ke("tunggu"); }
      else if (keadaan === "tunggu") { kata("Tunggu sampai pelampungnya tenggelam"); tenggelam = Math.sin(t * 5) > 0.93 ? 3 : 0; if (t > tunggu) { tangkap = H.sambaran(g); ke("sambar"); navigator.vibrate?.(60); } }
      else if (keadaan === "sambar") { kata("Disambar! Ketuk sekarang!", "merah"); tenggelam = 13 + Math.sin(t * 30) * 3; if (t > 1.3) { ke("siap"); kata("Telat. Umpannya lepas.", "merah"); tunggu = 1.6; } }
      else if (keadaan === "tarik") {
        H.langkahTarik(tarik, tahan, dt); const k = tarik; kata(k.melawan ? "Ikannya melawan, LEPAS!" : "Tahan untuk menggulung", k.melawan ? "merah" : "hijau"); bar.querySelector("b").style.width = `${Math.min(1, k.tegang) * 100}%`; bar.classList.toggle("gawat", k.tegang > 0.7);
        sx += (W * (0.42 + Math.sin(waktu * (k.melawan ? 3.4 : 0.9)) * (k.melawan ? 0.24 : 0.1)) - sx) * Math.min(1, dt * 4); bx = sx; y = T - 60 - (T - 60 - ufuk - T * 0.1) * Math.min(1, Math.max(0, k.jarak)); lengkung = 14 + k.tegang * 46; tenggelam = 6;
        const s = 0.45 + (1 - Math.min(1, k.jarak)) * 0.75; ikan.setAttribute("opacity", 0.55); ikan.setAttribute("transform", `translate(${bx.toFixed(1)} ${(y + 16 * s).toFixed(1)}) rotate(${(Math.sin(waktu * (k.melawan ? 15 : 4)) * (k.melawan ? 16 : 5)).toFixed(1)}) scale(${s.toFixed(2)})`);
        if (k.akhir) selesai(k.akhir === "dapat");
      }
      if (keadaan !== "tarik") ikan.setAttribute("opacity", 0);
      const ada = ["lempar", "tunggu", "sambar", "tarik"].includes(keadaan), ux = W * 0.7 - lengkung * 0.9, uy = T * 0.4 + lengkung * 1.1; q("#spelampung").setAttribute("opacity", ada ? Math.max(0.15, 1 - tenggelam / 16) : 0); q("#spelampung").setAttribute("transform", `translate(${bx.toFixed(1)} ${(y + tenggelam + Math.sin(waktu * 2.2) * 1.6).toFixed(1)})`);
      q("#stali").setAttribute("d", ada ? `M${ux} ${uy}Q${(ux + bx) / 2} ${(uy + y) / 2 + (keadaan === "tarik" ? 0 : 26)} ${bx} ${y}` : `M${ux} ${uy}v34`); q("#sjoran").setAttribute("d", `M${W + 6} ${T - 20}Q${W * 0.86} ${T * 0.56} ${ux} ${uy}`);
      const riak = keadaan === "sambar" || (keadaan === "tarik" && tarik.melawan); q("#scipr").innerHTML = riak ? [0, 0.5].map((f) => { const k = (waktu * 1.8 + f) % 1; return `<ellipse cx="${bx}" cy="${y + 4}" rx="${8 + k * 34}" ry="${3 + k * 11}" opacity="${1 - k}"/>`; }).join("") : "";
    },
    /** Ditutup pemain di tengah tarikan: ikannya lepas. Kalau terhenti karena kejadian, umpannya tidak hilang. */
    tutup(sendiri) { if (sendiri && keadaan === "tarik") { H.angkatKail(g, tangkap, false); x.simpan(); } },
  };
}

/* ---------- rasi bintang ---------- */
export function bintang(el, x) {
  const { g } = x, id = H.rasiMalam(g), R = H.RASI[id], { arena, tulis, kartu, W, H: T } = rangka(el, "Baca bintang", x), bawah = Math.min(112, T * 0.34), tinggi = T - bawah;
  // rasinya dimiringkan sedikit, dipaskan ke layar, lalu ditaburi bintang lain
  const a = acak(-0.45, 0.45), putar = R.bintang.map(([p, q]) => [p * Math.cos(a) - q * Math.sin(a), p * Math.sin(a) + q * Math.cos(a)]), rentang = (i) => { const v = putar.map((p) => p[i]); return [Math.min(...v), Math.max(...v)]; }, [x0, x1] = rentang(0), [y0, y1] = rentang(1), skala = Math.min((W * 0.68) / (x1 - x0), (tinggi * 0.66) / (y1 - y0), R.bintang.length < 5 ? 210 / Math.max(x1 - x0, y1 - y0) : 1e9);
  const w = (x1 - x0) * skala, h = (y1 - y0) * skala, ox = acak(28, W - 28 - w), oy = acak(24, tinggi - 20 - h), p = putar.map(([m, n]) => [ox + (m - x0) * skala, oy + (n - y0) * skala]), palsu = [];
  for (let i = 0; i < 500 && palsu.length < 15; i++) { const c = [acak(18, W - 18), acak(18, tinggi - 14)]; if ([...p, ...palsu].every((b) => Math.hypot(b[0] - c[0], b[1] - c[1]) > 40)) palsu.push(c); }
  const nyala = new Set(); let salah = 0, selesai = false, waktu = 0; const bola = ([m, n], i, k) => `<g class="bintang ${k}" data-i="${i}" transform="translate(${m.toFixed(1)} ${n.toFixed(1)})"><circle r="9" fill="#fff3cf" opacity=".16"/><circle r="3.6" fill="#fff3cf" style="animation-delay:${-acak(0, 3).toFixed(2)}s"/></g>`;
  const semua = [...p.map((c, i) => [c, i, "asli"]), ...palsu.map((c, i) => [c, i, "palsu"])].sort(() => Math.random() - 0.5);
  arena.innerHTML = `<svg viewBox="0 0 ${W} ${T}"><defs><linearGradient id="smalam" x2="0" y2="1"><stop stop-color="#070d2c"/><stop offset=".8" stop-color="#1f3a80"/><stop offset="1" stop-color="#2f5f9a"/></linearGradient></defs><rect width="${W}" height="${T}" fill="url(#smalam)"/><g fill="#cfe0ff">${Array.from({ length: 70 }, () => `<circle cx="${acak(0, W).toFixed(0)}" cy="${acak(0, tinggi).toFixed(0)}" r="${acak(0.4, 1).toFixed(1)}" opacity="${acak(0.3, 0.7).toFixed(1)}"/>`).join("")}</g><path d="M0 ${tinggi + 6}q${W / 4}-16 ${W / 2} 0t${W / 2} 0V${T}H0z" fill="#0a1638"/><path id="sgaris" fill="none" stroke="#8fd0ff" stroke-width="2.5" stroke-linecap="round"/>${semua.map((s) => bola(...s)).join("")}</svg><div class="cari"><span>${gambarRasi(id)}</span><p>Cari bentuk ini di langit, lalu ketuk <b>${p.length} bintangnya</b>. Letaknya bisa agak miring.</p></div>`;
  const svg = arena.firstElementChild, el1 = (k, i) => svg.querySelector(`.${k}[data-i="${i}"]`), sentak = (e, k) => { e.classList.remove(k); void e.getBoundingClientRect(); e.classList.add(k); };
  svg.onpointerdown = (e) => {
    if (selesai) return; const [m, n] = titik(svg, e), jauh = (c) => Math.hypot(c[0] - m, c[1] - n), calon = [...p.map((c, i) => [jauh(c), "asli", i]).filter((c) => !nyala.has(c[2])), ...palsu.map((c, i) => [jauh(c), "palsu", i])].sort((u, v) => u[0] - v[0])[0]; if (!calon || calon[0] > 34) return;
    const b = el1(calon[1], calon[2]); if (calon[1] === "palsu") { salah++; sentak(b, "salah"); if (salah % 2 === 0) sentak(el1("asli", p.findIndex((_, i) => !nyala.has(i))), "petunjuk"); return; }
    nyala.add(calon[2]); b.classList.add("nyala"); svg.querySelector("#sgaris").setAttribute("d", R.garis.filter(([i, j]) => nyala.has(i) && nyala.has(j)).map(([i, j]) => `M${p[i]}L${p[j]}`).join(""));
    if (nyala.size === p.length) { selesai = true; const j = H.catatRasi(g, id, salah); x.simpan(); setTimeout(() => { if (!arena.isConnected) return; arena.querySelector(".cari").remove(); kartu(`<h2>${R.nama}</h2><p><b>${R.kini}.</b> ${R.kisah}</p><p>${j.baru ? "<b>Rasi baru di catatan lo!</b> " : ""}${j.pesan}.</p><p class="redup">Namanya dicatat dari pelaut masa kini, belum tentu sama persis di tahun 1605.</p><button class="utama" data-a="tutupSenggang">Selesai</button>`); }, 900); }
  };
  return { gambar(dt) { waktu += dt; tulis(selesai ? "" : `${nyala.size} dari ${p.length} bintang${salah ? `, salah ${salah}` : ""}`); } };
}

/* ---------- Onet ---------- */
/** Papan yang belum selesai dalam pelayaran yang sama bisa dilanjutkan. */
let simpanan = null;
export function onet(el, x) {
  const { g } = x, kunci = `${g.hitung.pelayaran}|${g.laut.berangkat}|${g.laut.ke}`; if (simpanan?.kunci !== kunci) simpanan = { kunci, papan: H.papanOnet((Math.random() * 2 ** 32) >>> 0), detik: 0, bantu: 3 };
  const s = simpanan, { arena, tulis, kartu } = rangka(el, "Onet laut", x), L = H.LEBAR_ONET; let pilih = null, sibuk = false, selesai = false, tegak = true, sel = 50, ukuran = "";
  arena.innerHTML = `<div class="papan"></div><div class="kaki"><button data-o="bantu"></button><button data-o="acak">Acak</button></div>`; const papan = arena.firstElementChild, bantu = arena.querySelector("[data-o=bantu]");
  const tempat = ([m, n]) => (tegak ? [m, n] : [n, m]), ketBantu = () => { bantu.textContent = `Petunjuk ${s.bantu}`; bantu.disabled = !s.bantu; };
  function susun() {
    const W = papan.clientWidth, T = papan.clientHeight; tegak = W < T; const k = tegak ? L : H.TINGGI_ONET, b = tegak ? H.TINGGI_ONET : L; sel = Math.floor(Math.min(70, (W - 6) / (k + 0.5), (T - 6) / (b + 0.5))); ukuran = `${W}|${T}`;
    papan.innerHTML = `<div style="width:${k * sel}px;height:${b * sel}px">${s.papan.map((h, i) => { if (!h) return ""; const [m, n] = tempat([i % L, Math.floor(i / L)]); return `<button data-i="${i}" aria-label="${h}" style="left:${m * sel + 1}px;top:${n * sel + 1}px;width:${sel - 2}px;height:${sel - 2}px;background:${warnaKartu(h)}">${gambarKartu(h)}</button>`; }).join("")}<svg style="left:${-sel}px;top:${-sel}px;width:${(k + 2) * sel}px;height:${(b + 2) * sel}px"></svg></div>`; ketBantu(); pilih = null;
  }
  const kotak = (i) => papan.querySelector(`[data-i="${i}"]`), sentak = (i, k) => { const e = kotak(i); e.classList.remove(k); void e.offsetWidth; e.classList.add(k); }, kocok = () => { s.papan = H.acakUlang(s.papan, (Math.random() * 2 ** 32) >>> 0); susun(); };
  function ketuk(i) {
    if (sibuk || selesai) return; if (pilih === null || pilih === i) { kotak(i).classList.toggle("pilih"); pilih = pilih === i ? null : i; return; }
    const a = pilih, j = H.jalurOnet(s.papan, a, i); kotak(a).classList.remove("pilih"); pilih = null; if (!j) { if (s.papan[a] === s.papan[i]) { sentak(a, "salah"); sentak(i, "salah"); } else { kotak(i).classList.add("pilih"); pilih = i; } return; }
    sibuk = true; s.papan = [...s.papan]; s.papan[a] = s.papan[i] = null; for (const n of [a, i]) kotak(n).classList.add("cocok"); papan.querySelector("div>svg:last-child").innerHTML = `<path d="M${j.map((c) => tempat(c).map((v) => (v + 1.5) * sel)).join("L")}"/>`;
    setTimeout(() => { sibuk = false; if (!arena.isConnected) return; if (s.papan.every((h) => !h)) { selesai = true; const r = H.tamatOnet(g, s.detik); x.simpan(); papan.innerHTML = ""; arena.querySelector(".kaki").hidden = true; kartu(`<h2>Papan habis!</h2><p>${Math.round(s.detik)} detik. ${r.rekor ? "<b>Rekor baru!</b>" : `Rekor lo ${g.onet.cepat} detik.`}</p><p>${r.pesan}.</p><button class="utama" data-a="tutupSenggang">Selesai</button>`); return; } if (!H.pasanganOnet(s.papan)) kocok(); else { for (const n of [a, i]) kotak(n)?.remove(); papan.querySelector("div>svg:last-child").innerHTML = ""; } }, 300);
  }
  papan.onpointerdown = (e) => { const b = e.target.closest("[data-i]"); if (b) ketuk(+b.dataset.i); }; papan.onclick = (e) => { const b = e.target.closest("[data-i]"); if (b && !e.detail) ketuk(+b.dataset.i); };      // klik tanpa sentuhan datang dari papan ketik
  arena.querySelector(".kaki").onclick = (e) => { const o = e.target.dataset.o; if (!o || sibuk || selesai) return; if (o === "acak") return kocok(); const k = H.pasanganOnet(s.papan); if (!k || !s.bantu) return; s.bantu--; ketBantu(); for (const i of k) sentak(i, "petunjuk"); };
  susun();
  return { gambar(dt) { if (!selesai) { s.detik += dt; if (!sibuk && ukuran !== `${papan.clientWidth}|${papan.clientHeight}`) susun(); } tulis(selesai ? "" : `${s.papan.filter((h) => h).length / 2} pasang lagi, ${Math.floor(s.detik)} detik`); } };
}
