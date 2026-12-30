/** Pengacak dengan seed. Seed sama = hasil sama, jadi setiap kejadian bisa diputar ulang. */
export interface Acak { (): number }

export function buatAcak(seed: number): Acak {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Sebaran normal, rata-rata 0 dan simpangan 1. */
export function normal(r: Acak): number {
  return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
}

/** Pengacak yang keadaannya ikut tersimpan di objek permainan. */
export function acakDari(o: { rng: number }): Acak {
  return () => {
    o.rng = (o.rng + 0x6d2b79f5) >>> 0;
    let t = o.rng;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
