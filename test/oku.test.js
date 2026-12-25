'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const F = require('../src/form.js');
const { formOku } = require('../src/oku.js');
const { foto } = require('../tools/foto.js');

const yer = F.yerlesim({ soru: 40, sik: 5, hane: 4 });
const numara = '0427';
const cevap = Array.from({ length: 40 }, (_, i) => (i % 7 === 3 ? '' : F.SIKLAR[(i * 3) % 5]));
const isaretler = [
  ...[...numara].map((r, h) => [yer.numara[h][Number(r)]]),
  ...cevap.flatMap((c, i) => (c ? [[yer.sorular[i][F.SIKLAR.indexOf(c)]]] : [])),
];
const DURUSLAR = {
  dik: [[90, 80], [1110, 90], [1100, 1520], [80, 1510]],
  egik: [[180, 140], [1050, 60], [1150, 1500], [70, 1430]],
  bas_asagi: [[1100, 1520], [90, 1500], [100, 80], [1110, 100]],
  yan: [[1480, 110], [1500, 1090], [110, 1100], [90, 90]],
};

for (const [ad, koseler] of Object.entries(DURUSLAR)) {
  test(`${ad} çekilmiş form doğru okunur`, () => {
    const g = foto(yer, { koseler, isaretler, ...(ad === 'yan' ? { en: 1600, boy: 1200 } : {}) });
    const s = formOku(g, yer);
    assert.equal(s.numara, numara);
    assert.equal(s.numaraSupheli, false);
    assert.deepEqual(s.cevaplar.map((c) => c.cevap), cevap);
  });
}

test('çift işaret, silik işaret ve boş numara bildirilir', () => {
  const g = foto(yer, {
    koseler: DURUSLAR.dik,
    isaretler: [[yer.sorular[0][0]], [yer.sorular[0][1]], [yer.sorular[1][2], 160]],
  });
  const s = formOku(g, yer);
  assert.equal(s.numara, '');
  assert.equal(s.numaraSupheli, true);
  assert.deepEqual(s.cevaplar.slice(0, 3), [{ cevap: '*', durum: 'cift' }, { cevap: 'C', durum: 'supheli' }, { cevap: '', durum: 'bos' }]);
});

test('form olmayan fotoğraf anlaşılır hata verir', () => {
  const veri = new Uint8ClampedArray(400 * 500).fill(200);
  assert.throws(() => formOku({ en: 400, boy: 500, veri }, yer), /köşesindeki/);
});
