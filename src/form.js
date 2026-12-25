/* Optik formun yerleşimi (mm). Çizim de okuma da aynı ölçüleri kullanır. */
(function (root) {
  'use strict';

  const SIKLAR = 'ABCDE';
  const KOSELER = [[13, 13], [197, 13], [197, 284], [13, 284]]; // sol üst, sağ üst, sağ alt, sol alt
  const KOSE = 9;
  // Formun hangi yönde durduğunu belli eden tek işaret, sol üst karenin sağında.
  const YON = { x: 27, y: 13, en: 9, boy: 5 };
  const R = 2.6;

  function yerlesim({ soru = 20, sik = 4, hane = 4 } = {}) {
    soru = Math.min(40, Math.max(1, Math.round(soru) || 20));
    sik = sik === 5 ? 5 : 4;
    hane = Math.min(8, Math.max(1, Math.round(hane) || 4));
    const numara = [];
    for (let h = 0; h < hane; h++) {
      numara.push(Array.from({ length: 10 }, (_, r) => ({ x: 24 + h * 8, y: 56 + r * 6.6, yazi: String(r) })));
    }
    const sorular = [];
    for (let i = 0; i < soru; i++) {
      const sutun = Math.floor(i / 20);
      const x = 38 + sutun * 90;
      const y = 138 + (i % 20) * 6.9;
      sorular.push(Array.from({ length: sik }, (_, s) => ({ x: x + s * 9, y, yazi: SIKLAR[s] })));
    }
    return { soru, sik, hane, numara, sorular, ad: { x: 92, y: 52, en: 98, boy: 18 } };
  }

  /* Formu SVG öğe listesi olarak verir: [etiket, özellikler, metin]. */
  function cizim(y, baslik = '', m = {}) {
    const c = [['rect', { x: 0, y: 0, width: 210, height: 297, fill: '#fff' }]];
    const kare = (x, yy, en, boy) => c.push(['rect', { x: x - en / 2, y: yy - boy / 2, width: en, height: boy, fill: '#000' }]);
    for (const [x, yy] of KOSELER) kare(x, yy, KOSE, KOSE);
    kare(YON.x, YON.y, YON.en, YON.boy);
    const yaz = (x, yy, metin, ek = {}) => c.push(['text', { x, y: yy, 'font-size': 3.6, 'font-family': 'Arial, sans-serif', fill: '#000', ...ek }, metin]);
    const daire = (d) => {
      c.push(['circle', { cx: d.x, cy: d.y, r: R, fill: 'none', stroke: '#555', 'stroke-width': 0.3 }]);
      yaz(d.x, d.y + 1.1, d.yazi, { 'font-size': 3, fill: '#999', 'text-anchor': 'middle' });
    };
    yaz(105, 30, baslik || m.formBaslik || 'Sınav cevap kâğıdı', { 'font-size': 6, 'font-weight': 'bold', 'text-anchor': 'middle' });
    yaz(105, 38, m.formNot || 'Kurşun kalemle yuvarlağın içini tamamen karalayın.', { 'text-anchor': 'middle' });
    yaz(20, 46, m.formNo || 'Okul numarası', { 'font-weight': 'bold' });
    yaz(20, 50, m.formNoNot || 'Sağa yaslayın, baştaki boşlukları 0 kodlayın.', { 'font-size': 2.6 });
    y.numara.forEach((sutun) => sutun.forEach(daire));
    yaz(y.ad.x, y.ad.y - 3, m.formAd || 'Ad soyad', { 'font-weight': 'bold' });
    c.push(['rect', { x: y.ad.x, y: y.ad.y, width: y.ad.en, height: y.ad.boy, fill: 'none', stroke: '#555', 'stroke-width': 0.3 }]);
    yaz(20, 129, m.formCevap || 'Cevaplar', { 'font-weight': 'bold' });
    y.sorular.forEach((siklar, i) => {
      yaz(siklar[0].x - 7, siklar[0].y + 1.3, `${i + 1}.`, { 'text-anchor': 'end' });
      siklar.forEach(daire);
    });
    return c;
  }

  const api = { SIKLAR, KOSELER, KOSE, YON, R, yerlesim, cizim };
  if (typeof module !== 'undefined') module.exports = api;
  else (root.OO = root.OO || {}).form = api;
})(this);
