/* Fotoğraftan optik form okuma. Girdi gri ton dizisi: { en, boy, veri }. */
(function (root) {
  'use strict';

  const F = typeof module !== 'undefined' ? require('./form.js') : root.OO.form;
  const ISARETLI = 0.45; // yuvarlak içindeki koyuluk oranı
  const SILIK = 0.25;

  /* Yerel ortalamaya göre koyu pikselleri bulur; gölgeli fotoğrafta da çalışır. */
  function esikle({ en, boy, veri }) {
    const top = new Float64Array((en + 1) * (boy + 1));
    for (let y = 0; y < boy; y++) {
      let satir = 0;
      for (let x = 0; x < en; x++) {
        satir += veri[y * en + x];
        top[(y + 1) * (en + 1) + x + 1] = top[y * (en + 1) + x + 1] + satir;
      }
    }
    const y2 = Math.max(8, Math.round(Math.max(en, boy) / 24));
    const ikili = new Uint8Array(en * boy);
    for (let y = 0; y < boy; y++) {
      const a = Math.max(0, y - y2);
      const b = Math.min(boy, y + y2 + 1);
      for (let x = 0; x < en; x++) {
        const c = Math.max(0, x - y2);
        const d = Math.min(en, x + y2 + 1);
        const ort = (top[b * (en + 1) + d] - top[a * (en + 1) + d] - top[b * (en + 1) + c] + top[a * (en + 1) + c]) / ((b - a) * (d - c));
        ikili[y * en + x] = veri[y * en + x] < ort * 0.7 ? 1 : 0;
      }
    }
    return ikili;
  }

  /* Dolu, kareye benzeyen koyu lekeler: köşe işareti adayları. */
  function adaylar(ikili, en, boy) {
    const gorulen = new Uint8Array(en * boy);
    const yigin = new Int32Array(en * boy);
    const enKucuk = (Math.min(en, boy) * 0.012) ** 2;
    const enBuyuk = (Math.min(en, boy) * 0.1) ** 2;
    const sonuc = [];
    for (let bas = 0; bas < en * boy; bas++) {
      if (!ikili[bas] || gorulen[bas]) continue;
      let n = 0;
      let ust = 0;
      let tx = 0;
      let ty = 0;
      let sxx = 0;
      let syy = 0;
      let sxy = 0;
      gorulen[bas] = 1;
      yigin[ust++] = bas;
      while (ust) {
        const p = yigin[--ust];
        const x = p % en;
        const y = (p - x) / en;
        n++;
        tx += x;
        ty += y;
        sxx += x * x;
        syy += y * y;
        sxy += x * y;
        for (const q of [x > 0 ? p - 1 : -1, x < en - 1 ? p + 1 : -1, p - en, p + en]) {
          if (q >= 0 && q < en * boy && ikili[q] && !gorulen[q]) {
            gorulen[q] = 1;
            yigin[ust++] = q;
          }
        }
      }
      if (n < enKucuk || n > enBuyuk) continue;
      const x = tx / n;
      const y = ty / n;
      const a = sxx / n - x * x;
      const c = syy / n - y * y;
      const b = sxy / n - x * y;
      // İkinci momentler dönmeden bağımsızdır: dolu karede iz = n/6 ve iki ana eksen eşittir.
      const fark = Math.sqrt((a - c) ** 2 + 4 * b * b);
      const iz = a + c;
      if (iz <= 0 || fark / iz > 0.45 || iz / (n / 6) > 1.2) continue;
      sonuc.push({ x, y, alan: n });
    }
    return sonuc;
  }

  function coz(A, b) {
    const n = b.length;
    for (let i = 0; i < n; i++) {
      let p = i;
      for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
      [A[i], A[p]] = [A[p], A[i]];
      [b[i], b[p]] = [b[p], b[i]];
      if (Math.abs(A[i][i]) < 1e-12) return null;
      for (let r = i + 1; r < n; r++) {
        const k = A[r][i] / A[i][i];
        for (let s = i; s < n; s++) A[r][s] -= k * A[i][s];
        b[r] -= k * b[i];
      }
    }
    const x = new Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) {
      let t = b[i];
      for (let s = i + 1; s < n; s++) t -= A[i][s] * x[s];
      x[i] = t / A[i][i];
    }
    return x;
  }

  /* Dört nokta eşlemesinden perspektif dönüşümü: form (mm) -> fotoğraf (piksel). */
  function donusum(kaynak, hedef) {
    const A = [];
    const b = [];
    kaynak.forEach(([x, y], i) => {
      const [u, v] = hedef[i];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]);
      b.push(u);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y]);
      b.push(v);
    });
    const h = coz(A, b);
    if (!h) return null;
    return (x, y) => {
      const w = h[6] * x + h[7] * y + 1;
      return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w];
    };
  }

  const gri = (g, x, y) => {
    const i = Math.round(x);
    const j = Math.round(y);
    return i < 0 || j < 0 || i >= g.en || j >= g.boy ? 255 : g.veri[j * g.en + i];
  };

  /* Formdaki bir dikdörtgen ya da daire içinden örnek alır. */
  function ortalama(g, T, x, y, en, boy, daire) {
    let toplam = 0;
    let n = 0;
    for (let i = -3; i <= 3; i++) {
      for (let j = -3; j <= 3; j++) {
        if (daire && i * i + j * j > 10) continue;
        toplam += gri(g, ...T(x + (i / 6) * en, y + (j / 6) * boy));
        n++;
      }
    }
    return toplam / n;
  }

  /* Dairenin çevresindeki kâğıdın parlaklığı. */
  function kagit(g, T, x, y) {
    const d = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 2 * Math.PI;
      d.push(gri(g, ...T(x + Math.cos(a) * (F.R + 0.9), y + Math.sin(a) * (F.R + 0.9))));
    }
    d.sort((p, q) => p - q);
    return Math.max(1, d[11]);
  }

  /* Köşe işaretlerini bulur ve doğru yöndeki dönüşümü döndürür. */
  function hizala(g) {
    const liste = adaylar(esikle(g), g.en, g.boy).sort((a, b) => b.alan - a.alan).slice(0, 60);
    let enIyi = null;
    const denendi = new Set();
    for (const ornek of liste) {
      const benzer = liste.filter((c) => c.alan > ornek.alan * 0.33 && c.alan < ornek.alan * 3);
      if (benzer.length < 4) continue;
      const uc = (f) => benzer.reduce((a, c) => (f(c) < f(a) ? c : a));
      // İki seçim: dik duran form için köşegen uçları, çok dönmüş form için eksen uçları.
      for (const dortlu of [
        [uc((c) => c.x + c.y), uc((c) => c.y - c.x), uc((c) => -c.x - c.y), uc((c) => c.x - c.y)],
        [uc((c) => c.y), uc((c) => -c.x), uc((c) => -c.y), uc((c) => c.x)],
      ]) {
        const ad = dortlu.map((c) => liste.indexOf(c)).join();
        if (new Set(dortlu).size < 4 || denendi.has(ad)) continue;
        denendi.add(ad);
        const n = dortlu.map((c) => [c.x, c.y]);
        const kenar = n.map((p, i) => Math.hypot(p[0] - n[(i + 1) % 4][0], p[1] - n[(i + 1) % 4][1]));
        const oran = (kenar[0] + kenar[2]) / (kenar[1] + kenar[3]);
        const kisaUzun = Math.min(oran, 1 / oran);
        if (kisaUzun < 0.45 || kisaUzun > 0.95 || Math.min(kenar[0] / kenar[2], kenar[2] / kenar[0]) < 0.6 || Math.min(kenar[1] / kenar[3], kenar[3] / kenar[1]) < 0.6) continue;
        const alan = Math.abs(n.reduce((t, p, i) => t + p[0] * n[(i + 1) % 4][1] - n[(i + 1) % 4][0] * p[1], 0)) / 2;
        if (enIyi && alan <= enIyi.alan) continue;
        for (let don = 0; don < 4; don++) {
          const T = donusum(F.KOSELER, [0, 1, 2, 3].map((i) => n[(i + don) % 4]));
          if (!T) continue;
          const beyaz = ortalama(g, T, F.YON.x + 14, F.YON.y, 6, 4);
          const isaret = ortalama(g, T, F.YON.x, F.YON.y, F.YON.en * 0.6, F.YON.boy * 0.5);
          if (isaret < beyaz * 0.6 && F.KOSELER.every(([x, y]) => ortalama(g, T, x, y, 4, 4) < beyaz * 0.6)) {
            enIyi = { alan, T };
            break;
          }
        }
      }
    }
    return enIyi?.T ?? null;
  }

  /* Bir soru ya da hane: hangi yuvarlak karalanmış? */
  function secim(g, T, yuvarlaklar) {
    const d = yuvarlaklar.map((c) => 1 - ortalama(g, T, c.x, c.y, F.R * 1.5, F.R * 1.5, true) / kagit(g, T, c.x, c.y));
    const sira = d.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]);
    const [en, ikinci] = [sira[0], sira[1] ?? [0, -1]];
    if (en[0] < SILIK) return { secim: -1, durum: 'bos' };
    if (en[0] < ISARETLI) return { secim: en[1], durum: 'supheli' };
    if (ikinci[0] >= ISARETLI && ikinci[0] > en[0] * 0.7) return { secim: -1, durum: 'cift' };
    // İyi silinmemiş ikinci işaret: en koyusu alınır ama öğretmene gösterilir.
    return { secim: en[1], durum: ikinci[0] > Math.max(SILIK + 0.05, en[0] * 0.55) ? 'supheli' : 'tamam' };
  }

  function formOku(g, yer) {
    const T = hizala(g);
    if (!T) throw Object.assign(new Error('Formun dört köşesindeki siyah kareler bulunamadı. Kâğıdın tamamı görünsün, düz ve aydınlık bir yerde yeniden çekin.'), { kod: 'bulunamadi', degerler: [] });
    const hane = yer.numara.map((s) => secim(g, T, s));
    const bosMu = hane.every((h) => h.durum === 'bos');
    return {
      numara: bosMu ? '' : hane.map((h) => (h.secim < 0 ? '?' : h.secim)).join(''),
      numaraSupheli: bosMu || hane.some((h) => h.durum !== 'tamam'),
      cevaplar: yer.sorular.map((s) => {
        const c = secim(g, T, s);
        return { cevap: c.durum === 'cift' ? '*' : c.secim < 0 ? '' : F.SIKLAR[c.secim], durum: c.durum };
      }),
      T,
    };
  }

  const api = { formOku, donusum, esikle, adaylar };
  if (typeof module !== 'undefined') module.exports = api;
  else (root.OO = root.OO || {}).oku = api;
})(this);
