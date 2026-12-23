/**
 * Ağırlıklı rastgele seçim. Rastgelelik kaynağı dışarıdan verilir: () => [0, 1)
 * Unity: () => UnityEngine.Random.value 1 dönebildiği için System.Random.NextDouble() kullan.
 */

/** Ağırlıkların toplamı 100 olmak zorunda değil. Ağırlığı 0 olan satır hiç seçilmez. */
export function pickWeighted(rows, getWeight, random) {
  let total = 0;
  for (const row of rows) total += getWeight(row);
  if (!(total > 0)) throw new Error('Seçilecek satır yok');
  let point = random() * total, last = null;
  for (const row of rows) {
    const weight = getWeight(row);
    if (weight <= 0) continue;
    last = row;
    point -= weight;
    if (point < 0) return row;
  }
  return last; // yalnız kayan nokta yuvarlamasında
}

export function pickUniform(rows, random) { return rows[Math.floor(random() * rows.length)]; }

/** min ve max dahil tam sayı */
export function randomInt(min, max, random) { return min + Math.floor(random() * (max - min + 1)); }

/** Tekrarlanabilir rastgelelik (mulberry32): testler ve denge simülasyonu için. */
export function createSeededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
