'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { anahtarOku, puanla } = require('../src/puanla.js');

test('cevap anahtarı: numaralı yazım kabul edilir, eksik ya da geçersiz olan reddedilir', () => {
  assert.deepEqual(anahtarOku('1.a 2.b, 3-c d x', 5, 4), ['A', 'B', 'C', 'D', 'X']);
  assert.throws(() => anahtarOku('AB', 3, 4), /2 cevap/);
  assert.throws(() => anahtarOku('ABE', 3, 4), /"E"/);
});

test('puan: boş, yanlış götürme ve iptal soru', () => {
  const r = puanla(['A', 'B', 'C', 'X'], ['A', 'C', '', 'D'], 0);
  assert.deepEqual([r.dogru, r.yanlis, r.bos, r.puan], [2, 1, 1, 50]);
  assert.equal(puanla(['A', 'B', 'C', 'D'], ['A', 'B', 'D', 'A'], 4).net, 1.5);
  assert.equal(puanla(['A'], ['*'], 0).yanlis, 1);
});

test('Sınav Analizi metni: eşit puan dağıtımı', () => {
  const { analizMetni } = require('../src/puanla.js');
  const sonuc = puanla(['A', 'B', 'C'], ['A', 'B', 'D']);
  assert.equal(analizMetni([{ numara: '7', ad: '', sonuc }]), '7\t?\t34\t33\t0');
});
