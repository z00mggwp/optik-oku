/* Cevap anahtarı ve puanlama. */
(function (root) {
  'use strict';

  /* "ABCD A" ya da "1.A 2.C" -> ['A','B',...]; iptal soru için X. */
  function anahtarOku(metin, soru, sik) {
    const harfler = String(metin).toLocaleUpperCase('tr').replace(/İ/g, 'I').replace(/[\d\s.,;:()\-]/g, '').split('');
    const gecerli = 'ABCDE'.slice(0, sik);
    const yanlis = harfler.find((h) => h !== 'X' && !gecerli.includes(h));
    if (yanlis) throw Object.assign(new Error(`Cevap anahtarında "${yanlis}" olamaz (${gecerli.split('').join(', ')} ya da iptal için X).`), { kod: 'gecersizHarf', degerler: [yanlis, gecerli.split('').join(', ')] });
    if (harfler.length !== soru) throw Object.assign(new Error(`Cevap anahtarında ${harfler.length} cevap var, sınavda ${soru} soru var.`), { kod: 'anahtarSayi', degerler: [harfler.length, soru] });
    return harfler;
  }

  /* goturen: kaç yanlış bir doğruyu götürür (0 = götürmez). Puan 100 üzerinden. */
  function puanla(anahtar, cevaplar, goturen = 0) {
    let dogru = 0;
    let yanlis = 0;
    let bos = 0;
    const sorular = anahtar.map((a, i) => {
      if (a === 'X') { dogru++; return 1; } // iptal edilen soru herkese doğru
      const c = cevaplar[i];
      if (!c) { bos++; return 0; }
      if (c === a) { dogru++; return 1; }
      yanlis++;
      return 0;
    });
    const net = Math.max(0, dogru - (goturen ? yanlis / goturen : 0));
    return { dogru, yanlis, bos, net: Math.round(net * 100) / 100, puan: Math.round((net / anahtar.length) * 10000) / 100, sorular };
  }

  /* Sınav Analizi sayfasının beklediği tablo: no, ad, soru puanları (100 puan eşit dağıtılır). */
  function analizMetni(kagitlar) {
    return kagitlar.map((k) => {
      const n = k.sonuc.sorular.length;
      const puanlar = k.sonuc.sorular.map((d, i) => (d ? Math.floor(100 / n) + (i < 100 % n ? 1 : 0) : 0));
      return [k.numara, k.ad || '?', ...puanlar].join('\t');
    }).join('\n');
  }

  const api = { anahtarOku, puanla, analizMetni };
  if (typeof module !== 'undefined') module.exports = api;
  else (root.OO = root.OO || {}).puanla = api;
})(this);
