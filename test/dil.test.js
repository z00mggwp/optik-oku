'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { METINLER, metin } = require('../src/dil.js');

test('iki dilde aynı anahtarlar var ve sayfadaki her anahtar tanımlı', () => {
  assert.deepEqual(Object.keys(METINLER.en).sort(), Object.keys(METINLER.tr).sort());
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const js = fs.readFileSync(path.join(__dirname, '..', 'src', 'arayuz.js'), 'utf8');
  const kullanilan = [...html.matchAll(/data-(?:metin|ipucu)="(\w+)"/g), ...js.matchAll(/\bm\('(\w+)'/g)].map((x) => x[1]);
  assert.ok(kullanilan.length > 50);
  for (const a of kullanilan) assert.ok(a in METINLER.tr, a);
  assert.equal(metin('en', 'ozet', 3, 80), '3 sheets · average 80');
});
