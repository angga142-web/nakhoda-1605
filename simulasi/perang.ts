/** Duel massal kapal Nusantara lawan VOC untuk mengecek keseimbangan. */
import { mkdirSync, writeFileSync } from "node:fs";
import { buatLaga, KAPAL, langkah, nakhoda, taktikVOC, type IdTempur, type Taktik } from "../aturan/perang.js";

const kita: IdTempur[] = ["mayang", "padewakang", "lancaran", "pencalang", "ghurab", "jong"];
const voc: IdTempur[] = ["jacht", "fluyt", "retour", "perompak"];
const taktik: Taktik[] = ["meriam", "serbu", "lari"];

export function duel(seed: number, a: IdTempur, b: IdTempur, t: Taktik) {
  const l = buatLaga(seed, a, b);
  while (!l.akhir) langkah(l, [nakhoda(l, 0, t), nakhoda(l, 1, taktikVOC(l, 1))]);
  return l;
}

if (process.argv[1]?.replaceAll("\\", "/").endsWith("simulasi/perang.ts")) {
  const N = Number(process.argv[2] ?? 300), peluang: Record<string, Record<string, number>> = {}, o: string[] = [`${N} duel per pasangan. M = menang, L = kita lolos, S = seri atau musuh lolos, K = kalah`, ""];
  for (const v of voc) {
    o.push(`Lawan ${KAPAL[v].nama}`);
    for (const k of kita) {
      const baris: string[] = [];
      for (const t of taktik) {
        if (k === "mayang" && t !== "lari") continue;
        let m = 0, lo = 0, s = 0, w = 0;
        for (let i = 0; i < N; i++) {
          const l = duel(i * 7919 + 13, k, v, t), e = l.akhir!;
          w += l.waktu;
          if (e.pemenang === 0) m++; else if (e.pemenang === null) { if ((e.cara === "lolos" && e.pelari === 0) || (e.cara === "malam" && t === "lari")) lo++; else s++; }
        }
        const p = (x: number) => ((x * 100) / N).toFixed(0).padStart(3);
        (peluang[`${k}-${v}`] ??= {})[t] = Math.round(((t === "lari" ? lo : m) * 100) / N);
        baris.push(`${t.padEnd(6)} M${p(m)} L${p(lo)} S${p(s)} K${p(N - m - lo - s)} ${(w / N).toFixed(0).padStart(3)}dtk`);
      }
      o.push(`  ${KAPAL[k].nama.padEnd(11)} ${baris.join("  |  ")}`);
    }
    o.push("");
  }
  console.log(o.join("\n"));
  mkdirSync("hasil", { recursive: true }); writeFileSync("hasil/perang.txt", o.join("\n"));
  writeFileSync("tampilan/aturan/peluang.js", "// Dibuat oleh simulasi/perang.ts\nexport const PELUANG = " + JSON.stringify(peluang) + ";\n");
}
