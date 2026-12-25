'use strict';
(function () {
  const { form: F, oku: O, puanla: P, xlsx, dil: D } = globalThis.OO;
  const DILLER = Object.keys(D.METINLER);
  const $ = (id) => document.getElementById(id);
  const ANAHTAR = 'optik-oku';
  const AYARLAR = ['dil', 'baslik', 'soru', 'sik', 'hane', 'anahtar', 'goturen', 'liste'];
  let kagitlar = [];
  let acik = null;

  function el(etiket, ozellik = {}, ...cocuk) {
    const e = Object.assign(document.createElement(etiket), ozellik);
    e.append(...cocuk);
    return e;
  }
  const yerlesim = () => F.yerlesim({ soru: Number($('soru').value), sik: Number($('sik').value), hane: Number($('hane').value) });
  const tr = (n) => n.toLocaleString($('dil').value === 'en' ? 'en' : 'tr-TR');
  const m = (anahtar, ...d) => D.metin($('dil').value, anahtar, ...d);
  const hataMetni = (h) => (h.kod ? m(h.kod, ...h.degerler) : h.message);

  function dilUygula() {
    document.documentElement.lang = $('dil').value;
    document.title = m('baslikSayfa');
    $('analiz-baglanti').hidden = $('dil').value !== 'tr';
    for (const e of document.querySelectorAll('[data-metin]')) e.textContent = D.metin($('dil').value, e.dataset.metin);
    for (const e of document.querySelectorAll('[data-ipucu]')) e.placeholder = D.metin($('dil').value, e.dataset.ipucu);
  }

  function kaydet() {
    const ayar = Object.fromEntries(AYARLAR.map((a) => [a, $(a).value]));
    // Görüntüler depoya sığmaz; yalnızca okunan bilgiler saklanır.
    const sade = kagitlar.map(({ numara, ad, cevaplar, supheli, dosya }) => ({ numara, ad, cevaplar, supheli, dosya }));
    try { localStorage.setItem(ANAHTAR, JSON.stringify({ ayar, kagitlar: sade })); } catch { /* depo kapalı ya da dolu */ }
  }
  function yukle() {
    try {
      const v = JSON.parse(localStorage.getItem(ANAHTAR));
      for (const a of AYARLAR) if (typeof v.ayar[a] === 'string') $(a).value = v.ayar[a];
      kagitlar = v.kagitlar.filter((k) => Array.isArray(k.cevaplar));
    } catch { /* kayıt yok */ }
  }

  function listeAdi(numara) {
    const sade = (s) => s.replace(/^0+/, '');
    for (const satir of $('liste').value.split('\n')) {
      const m = satir.trim().match(/^(\d+)[\s;,.)\-]+(.+)$/);
      if (m && sade(m[1]) === sade(numara)) return m[2].replace(/\s+/g, ' ').trim();
    }
    return '';
  }

  /* Formdaki mm dikdörtgeni fotoğraftan düz olarak keser. */
  function duzelt(renkli, T, x0, y0, en, boy, olcek) {
    const c = el('canvas', { width: Math.round(en * olcek), height: Math.round(boy * olcek) });
    const hedef = c.getContext('2d').createImageData(c.width, c.height);
    for (let j = 0; j < c.height; j++) {
      for (let i = 0; i < c.width; i++) {
        const [u, v] = T(x0 + (i + 0.5) / olcek, y0 + (j + 0.5) / olcek);
        const k = (Math.max(0, Math.min(renkli.height - 1, Math.round(v))) * renkli.width + Math.max(0, Math.min(renkli.width - 1, Math.round(u)))) * 4;
        const p = (j * c.width + i) * 4;
        hedef.data.set(renkli.data.subarray(k, k + 3), p);
        hedef.data[p + 3] = 255;
      }
    }
    c.getContext('2d').putImageData(hedef, 0, 0);
    return c.toDataURL('image/jpeg', 0.8);
  }

  function tuvaldenOku(tuval, dosya) {
    const renkli = tuval.getContext('2d').getImageData(0, 0, tuval.width, tuval.height);
    const veri = new Uint8ClampedArray(tuval.width * tuval.height);
    for (let i = 0; i < veri.length; i++) veri[i] = 0.3 * renkli.data[i * 4] + 0.59 * renkli.data[i * 4 + 1] + 0.11 * renkli.data[i * 4 + 2];
    const yer = yerlesim();
    const s = O.formOku({ en: tuval.width, boy: tuval.height, veri }, yer);
    kagitlar.push({
      dosya,
      numara: s.numara,
      ad: listeAdi(s.numara),
      supheli: s.numaraSupheli,
      cevaplar: s.cevaplar,
      adResmi: duzelt(renkli, s.T, yer.ad.x, yer.ad.y, yer.ad.en, yer.ad.boy, 4),
      sayfa: duzelt(renkli, s.T, 0, 0, 210, 297, 3),
    });
  }

  async function dosyaOku(f) {
    const resim = await createImageBitmap(f);
    const k = Math.min(1, 1800 / Math.max(resim.width, resim.height));
    const tuval = el('canvas', { width: Math.round(resim.width * k), height: Math.round(resim.height * k) });
    tuval.getContext('2d', { willReadFrequently: true }).drawImage(resim, 0, 0, tuval.width, tuval.height);
    resim.close();
    tuvaldenOku(tuval, f.name);
  }

  function anahtar() {
    const yer = yerlesim();
    return P.anahtarOku($('anahtar').value, yer.soru, yer.sik);
  }

  function hesapla() {
    const a = anahtar();
    return kagitlar.map((k) => ({ ...k, sonuc: P.puanla(a, k.cevaplar.map((c) => c.cevap), Number($('goturen').value)) }));
  }

  const supheliMi = (k) => k.supheli || k.cevaplar.some((c) => c.durum === 'supheli' || c.durum === 'cift');

  function ciz() {
    $('sonuc').hidden = !kagitlar.length;
    if (!kagitlar.length) return;
    let satirlar;
    let uyari = '';
    try { satirlar = hesapla(); } catch (h) { satirlar = kagitlar; uyari = $('anahtar').value.trim() ? hataMetni(h) : m('anahtarYaz'); }
    // Ayarlar değiştiyse eski okumalar yeni forma uymaz.
    if (kagitlar.some((k) => k.cevaplar.length !== yerlesim().soru)) { satirlar = kagitlar; uyari = m('soruFarkli'); }

    const sayi = new Map();
    for (const k of kagitlar) sayi.set(k.numara, (sayi.get(k.numara) || 0) + 1);
    const puanlar = satirlar.filter((s) => s.sonuc).map((s) => s.sonuc.puan);
    $('ozet').textContent = uyari || m('ozet', kagitlar.length, tr(Math.round((puanlar.reduce((a, b) => a + b, 0) / puanlar.length) * 100) / 100));

    $('tablo').replaceChildren(el('thead', {}, el('tr', {}, ...[m('kagittakiAd'), m('numara'), m('adSoyad'), m('d'), m('y'), m('b'), m('puan'), ''].map((b) => el('th', {}, b)))),
      el('tbody', {}, ...satirlar.map((s, i) => {
        const k = kagitlar[i];
        const no = el('input', { className: 'no', value: k.numara, inputMode: 'numeric' });
        no.setAttribute('aria-label', m('numara'));
        no.addEventListener('change', () => { k.numara = no.value.trim(); k.ad = listeAdi(k.numara) || k.ad; k.supheli = false; yenile(); });
        const ad = el('input', { className: 'ad', value: k.ad });
        ad.setAttribute('aria-label', m('adSoyad'));
        ad.addEventListener('change', () => { k.ad = ad.value.trim(); kaydet(); });
        const bak = el('button', { type: 'button', textContent: m('kontrol') });
        bak.addEventListener('click', () => kontrol(k));
        const sil = el('button', { type: 'button', textContent: '×', title: m('satirSil') });
        sil.addEventListener('click', () => { kagitlar.splice(i, 1); yenile(); });
        const tekrar = k.numara && sayi.get(k.numara) > 1;
        return el('tr', { className: supheliMi(k) || tekrar ? 'supheli' : '', title: tekrar ? m('tekrar') : k.dosya },
          el('td', {}, k.adResmi ? el('img', { src: k.adResmi, alt: m('adKutusu') }) : k.dosya),
          el('td', {}, no), el('td', {}, ad),
          ...['dogru', 'yanlis', 'bos', 'puan'].map((a) => el('td', {}, s.sonuc ? tr(s.sonuc[a]) : '-')),
          el('td', {}, bak, ' ', sil));
      })));
  }
  const yenile = () => { kaydet(); ciz(); };

  function onizle(k) {
    const g = $('onizleme').getContext('2d');
    g.clearRect(0, 0, 630, 891);
    if (!k.sayfa) { g.fillStyle = '#888'; g.font = '20px sans-serif'; g.fillText(m('saklanmadi'), 60, 100); return; }
    const resim = new Image();
    resim.onload = () => {
      if (acik !== k) return;
      g.drawImage(resim, 0, 0);
      let a = null;
      try { a = anahtar(); } catch { /* anahtar henüz yok */ }
      g.lineWidth = 3;
      yerlesim().sorular.forEach((siklar, i) => {
        const c = k.cevaplar[i]?.cevap;
        for (const d of siklar) {
          const secili = d.yazi === c;
          const dogru = a && d.yazi === a[i];
          if (!secili && !dogru) continue;
          g.strokeStyle = !a ? '#0b6bcb' : dogru ? '#1a8f2e' : '#d32f2f';
          g.setLineDash(secili ? [] : [4, 3]);
          g.beginPath();
          g.arc(d.x * 3, d.y * 3, F.R * 3 + 2, 0, 2 * Math.PI);
          g.stroke();
        }
      });
      g.setLineDash([]);
    };
    resim.src = k.sayfa;
  }

  function kontrol(k) {
    acik = k;
    $('kontrol-baslik').textContent = [k.numara, k.ad].filter(Boolean).join(' · ') || k.dosya;
    const siklar = F.SIKLAR.slice(0, yerlesim().sik).split('');
    $('duzelt').replaceChildren(...k.cevaplar.map((c, i) => {
      const s = el('select', {}, ...[['', m('bos')], ...siklar.map((h) => [h, h]), ['*', m('cift')]].map(([v, ad]) => el('option', { value: v, textContent: ad })));
      s.value = c.cevap;
      const kutu = el('label', { className: c.durum === 'supheli' || c.durum === 'cift' ? 'supheli' : '' }, `${i + 1}.`, s);
      s.addEventListener('change', () => { k.cevaplar[i] = { cevap: s.value, durum: 'tamam' }; kutu.className = ''; onizle(k); yenile(); });
      return kutu;
    }));
    onizle(k);
    $('kontrol').showModal();
  }

  $('fotolar').addEventListener('change', async (o) => {
    const dosyalar = [...o.target.files];
    o.target.value = '';
    $('hatalar').replaceChildren();
    for (const [i, f] of dosyalar.entries()) {
      $('durum').textContent = m('okunuyor', i + 1, dosyalar.length);
      await new Promise((r) => setTimeout(r)); // ekran güncellensin
      try { await dosyaOku(f); } catch (h) {
        const mesaj = h.name === 'InvalidStateError' ? m('bicim') : hataMetni(h);
        $('hatalar').append(el('li', {}, `${f.name}: ${mesaj}`));
      }
      yenile();
    }
    $('durum').textContent = dosyalar.length ? m('bitti') : '';
  });

  const SVG = 'http://www.w3.org/2000/svg';
  function baskiHazirla() {
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', '0 0 210 297');
    for (const [etiket, ozellik, metin] of F.cizim(yerlesim(), $('baslik').value.trim(), D.METINLER[$('dil').value])) {
      const e = document.createElementNS(SVG, etiket);
      for (const [a, v] of Object.entries(ozellik)) e.setAttribute(a, v);
      if (metin) e.textContent = metin;
      svg.append(e);
    }
    $('baski').replaceChildren(svg);
  }
  $('yazdir').addEventListener('click', () => { baskiHazirla(); print(); });
  addEventListener('beforeprint', baskiHazirla);

  for (const a of AYARLAR) $(a).addEventListener('change', () => {
    if (a === 'liste') for (const k of kagitlar) k.ad = k.ad || listeAdi(k.numara);
    if (a === 'dil') { dilUygula(); $('durum').textContent = ''; $('hatalar').replaceChildren(); }
    yenile();
  });

  $('excel').addEventListener('click', () => {
    let s;
    try { s = hesapla(); } catch (h) { $('ozet').textContent = hataMetni(h); return; }
    const n = yerlesim().soru;
    const veri = xlsx.workbook([{
      name: m('sayfaAdi'),
      columns: [{ title: m('numara'), width: 12 }, { title: m('adSoyad'), width: 26 }, ...[m('dogru'), m('yanlis'), m('bosSutun'), m('net'), m('puan')].map((title) => ({ title, type: 'sayi', width: 9 })), ...Array.from({ length: n }, (_, i) => ({ title: String(i + 1), width: 4 }))],
      rows: s.map((k) => [k.numara, k.ad, k.sonuc.dogru, k.sonuc.yanlis, k.sonuc.bos, k.sonuc.net, k.sonuc.puan, ...k.cevaplar.map((c) => c.cevap)]),
    }]);
    const a = el('a', { href: URL.createObjectURL(new Blob([veri], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })), download: m('dosya') });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  $('kopyala').addEventListener('click', async () => {
    let s;
    try { s = hesapla(); } catch (h) { $('ozet').textContent = hataMetni(h); return; }
    const metin = P.analizMetni(s);
    try { await navigator.clipboard.writeText(metin); $('kopyala').textContent = m('kopyalandi'); } catch { $('kopyala').textContent = m('kopyalanamadi'); }
    setTimeout(() => ($('kopyala').textContent = m('kopyala')), 2000);
  });

  $('temizle').addEventListener('click', () => {
    if (!confirm(m('silSoru'))) return;
    kagitlar = [];
    $('hatalar').replaceChildren();
    $('durum').textContent = '';
    yenile();
  });

  /* Örnek: kâğıtları tuvale çizip karalar, hafif döndürür ve gerçek okuyucudan geçirir. */
  function ornekTuval(numara, cevaplar, aci, ad) {
    const tuval = el('canvas', { width: 1200, height: 1600 });
    const g = tuval.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#6b5a48';
    g.fillRect(0, 0, 1200, 1600);
    g.translate(600, 800);
    g.rotate(aci);
    g.scale(5, 5);
    g.translate(-105, -148.5);
    for (const [etiket, o, metin] of F.cizim(yerlesim(), $('baslik').value, D.METINLER[$('dil').value])) {
      g.beginPath();
      if (etiket === 'rect') {
        if (o.fill !== 'none') { g.fillStyle = o.fill; g.fillRect(o.x, o.y, o.width, o.height); } else { g.strokeStyle = o.stroke; g.lineWidth = o['stroke-width']; g.strokeRect(o.x, o.y, o.width, o.height); }
      } else if (etiket === 'circle') {
        g.arc(o.cx, o.cy, o.r, 0, 2 * Math.PI);
        g.strokeStyle = o.stroke;
        g.lineWidth = o['stroke-width'];
        g.stroke();
      } else {
        g.fillStyle = o.fill;
        g.font = `${o['font-weight'] || ''} ${o['font-size']}px Arial, sans-serif`;
        g.textAlign = { middle: 'center', end: 'right' }[o['text-anchor']] || 'left';
        g.fillText(metin, o.x, o.y);
      }
    }
    const yer = yerlesim();
    g.fillStyle = '#223';
    g.font = 'italic 8px cursive';
    g.textAlign = 'left';
    g.fillText(ad, yer.ad.x + 4, yer.ad.y + 12);
    const karala = (d) => { g.fillStyle = '#333'; g.beginPath(); g.arc(d.x, d.y, F.R * 0.9, 0, 2 * Math.PI); g.fill(); };
    [...numara].forEach((r, h) => karala(yer.numara[h][Number(r)]));
    cevaplar.forEach((c, i) => c && [...c].forEach((h) => karala(yer.sorular[i][F.SIKLAR.indexOf(h)])));
    return tuval;
  }

  $('ornek').addEventListener('click', () => {
    if (kagitlar.length && !confirm(m('ornekSoru'))) return;
    const adlar = D.METINLER[$('dil').value].ornekAdlar;
    const degerler = { baslik: m('ornekBaslik'), soru: '10', sik: '4', hane: '4', anahtar: 'ABCDA BCDAB', goturen: '0', liste: adlar.map((a, i) => `010${i + 1} ${a}`).join('\n') };
    for (const [a, v] of Object.entries(degerler)) $(a).value = v;
    kagitlar = [];
    $('hatalar').replaceChildren();
    const ogrenciler = [['0101', 'ABCDABCDAB'.split(''), 0.04], ['0102', ['A', 'B', 'D', 'D', '', 'B', 'C', 'A', 'A', 'B'], -0.07], ['0103', ['A', 'B', 'C', 'D', 'A', 'BC', 'C', 'D', 'B', 'B'], 0.02]];
    for (const [no, c, aci] of ogrenciler) tuvaldenOku(ornekTuval(no, c, aci, listeAdi(no)), `örnek ${no}`);
    yenile();
    $('sonuc').scrollIntoView();
  });

  // Dil: adresteki ?dil= / ?lang=, kayıtlı seçim, yoksa tarayıcı dili.
  $('dil').value = (navigator.language || 'tr').toLowerCase().startsWith('tr') ? 'tr' : 'en';
  yukle();
  const istenen = new URLSearchParams(location.search).get('lang');
  if (DILLER.includes(istenen)) $('dil').value = istenen;
  dilUygula();
  ciz();
  if (location.hash === '#ornek' && !kagitlar.length) $('ornek').click();
})();
