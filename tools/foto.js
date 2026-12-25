'use strict';
// Testler için: formu işaretleyip eğik, dönük, gölgeli bir "fotoğraf" üretir.
const F = require('../src/form.js');
const { donusum } = require('../src/oku.js');

function foto(yer, { koseler, en = 1200, boy = 1600, isaretler = [], koyu = 30, golge = 0.35, gurultu = 12, tohum = 1, masa = 90, bulanik = 0 }) {
  // fotoğraf pikseli -> form mm
  const geri = donusum(koseler, F.KOSELER);
  const kareler = F.cizim(yer).slice(1).filter(([t, o]) => t === 'rect' && o.fill === '#000').map(([, o]) => o);
  const bos = [...yer.numara, ...yer.sorular].flat();
  let t = tohum;
  const rastgele = () => ((t = (t * 48271) % 2147483647) / 2147483647);
  // Formu önce mm başına K piksellik bir tabakaya çiz, sonra oradan örnekle.
  const K = 8;
  const G = 210 * K;
  const tabaka = new Uint8Array(G * 297 * K).fill(235);
  const boya = (x0, y0, x1, y1, ton, icinde) => {
    for (let j = Math.floor(y0 * K); j < y1 * K; j++) {
      for (let i = Math.floor(x0 * K); i < x1 * K; i++) {
        if (!icinde || icinde((i + 0.5) / K, (j + 0.5) / K)) tabaka[j * G + i] = ton;
      }
    }
  };
  const disk = (c, r, ton, ic = 0) => boya(c.x - r, c.y - r, c.x + r, c.y + r, ton, (x, y) => { const d = Math.hypot(x - c.x, y - c.y); return d <= r && d >= ic; });
  for (const c of bos) { disk(c, F.R + 0.18, 110, F.R - 0.18); boya(c.x - 0.3, c.y - 1, c.x + 0.3, c.y + 1, 170); }
  for (const [c, ton] of isaretler) disk(c, F.R * 0.95, ton ?? koyu);
  for (const k of kareler) boya(k.x, k.y, k.x + k.width, k.y + k.height, 20);
  const nokta = (x, y) => (x < 0 || y < 0 || x >= 210 || y >= 297 ? masa : tabaka[Math.floor(y * K) * G + Math.floor(x * K)]);
  const veri = new Uint8ClampedArray(en * boy);
  for (let j = 0; j < boy; j++) {
    for (let i = 0; i < en; i++) {
      let s = 0;
      for (const [a, b] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) s += nokta(...geri(i + a, j + b));
      veri[j * en + i] = (s / 4) * (1 - golge * (i / en) * (j / boy)) + (rastgele() - 0.5) * gurultu;
    }
  }
  for (let k = 0; k < bulanik; k++) {
    const eski = veri.slice();
    for (let p = en + 1; p < en * boy - en - 1; p++) veri[p] = (eski[p] + eski[p - 1] + eski[p + 1] + eski[p - en] + eski[p + en]) / 5;
  }
  return { en, boy, veri };
}

module.exports = { foto };
