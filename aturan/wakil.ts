/** Kejadian di jalan yang diputuskan penasihat. Pilihannya sama persis dengan saran yang tampil di layar. */
import { saran } from "./asisten.js";
import { caraTerbaik, NAMA_TAKTIK } from "./panglima.js";
import * as G from "./permainan.js";

export interface Putusan { oleh: "asih" | "angga"; judul: string; pilih: string; hasil: string }
export function putuskan(g: G.Permainan): Putusan {
  const s = g.soal!, n = saran(g)[0], id = n.aksi?.jenis === "soal" ? n.aksi.id : s.pilihan.find((p) => !p.mati)!.id, oleh = n.oleh ?? "asih";
  if (id === "duel" || id === "oto") {
    const { taktik } = caraTerbaik(g, s).p, d = G.siapkanDuel(g), j = G.terapkanDuel(g, G.bacaHasil(G.adu(d, taktik), d.muatan));
    return { oleh, judul: s.judul, pilih: `${NAMA_TAKTIK[taktik][0].toUpperCase()}${NAMA_TAKTIK[taktik].slice(1)}`, hasil: j.pesan };
  }
  return { oleh, judul: s.judul, pilih: s.pilihan.find((p) => p.id === id)!.label, hasil: G.jawab(g, id).pesan || "Perjalanan lanjut." };
}
