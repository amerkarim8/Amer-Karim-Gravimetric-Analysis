import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import g from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const libSource = readFileSync(path.join(root, 'lib.js'), 'utf8');
const pageSource = readFileSync(path.join(root, 'index.html'), 'utf8');

test('the molar masses of the weighed precipitates are right', () => {
  assert.ok(Math.abs(g.molarMass('AgCl') - 143.318) < 1e-3);
  assert.ok(Math.abs(g.molarMass('BaSO4') - 233.383) < 1e-3);
  assert.ok(Math.abs(g.molarMass('Fe2O3') - 159.687) < 1e-3);
  assert.ok(Math.abs(g.molarMass('Mg2P2O7') - 222.551) < 1e-3);
});

test('one gram of silver chloride carries 0.24735 g of chloride', () => {
  assert.ok(Math.abs(g.factor('agcl') - 0.24735) < 1e-5);
  assert.ok(Math.abs(g.ionMass('agcl', 1) - 0.24735) < 1e-5);
  assert.ok(Math.abs(g.ionMass('agcl', 2.5) - 0.618375) < 1e-5);
});

test('the iron factor counts two iron atoms per Fe2O3', () => {
  assert.ok(Math.abs(g.factor('fe2o3') - (2 * 55.845) / 159.687) < 1e-12);
  assert.ok(Math.abs(g.factor('fe2o3') - 0.69943) < 1e-5);
});

test('the magnesium factor counts two magnesium atoms per Mg2P2O7', () => {
  assert.ok(Math.abs(g.factor('mg2p2o7') - (2 * 24.305) / 222.551) < 1e-12);
  assert.ok(Math.abs(g.factor('mg2p2o7') - 0.21842) < 1e-5);
});

test('a percentage of the sample comes out of the weighed precipitate', () => {
  assert.ok(Math.abs(g.percentOfIon('agcl', 1, 2) - 12.3676) < 1e-3);
  assert.ok(Math.abs(g.percentOfIon('baso4', 0.5, 1.2) - 17.149) < 1e-2);
});

test('the percentage goes back to the precipitate mass it came from', () => {
  const percent = g.percentOfIon('fe2o3', 0.8, 1.5);
  const back = g.precipitateForPercent('fe2o3', percent, 1.5);
  assert.ok(Math.abs(back - 0.8) < 1e-9);
});

test('the comparison table covers every precipitate at one mass', () => {
  const rows = g.table(1);
  assert.equal(rows.length, g.precipitates.length);
  rows.forEach((row) => {
    assert.ok(Math.abs(row.ionMass - g.factor(row.key)) < 1e-12, row.key);
  });
  const sorted = rows.slice().sort((a, b) => b.factor - a.factor);
  assert.equal(sorted[0].key, 'fe2o3');
  assert.equal(sorted[sorted.length - 1].key, 'mg2p2o7');
});

test('every refusal carries its Arabic message', () => {
  assert.throws(() => g.ionMass('agcl', 0), /كتلة الراسب لازم تكون أكبر من صفر/);
  assert.throws(() => g.percentOfIon('agcl', 1, 0), /كتلة العينة لازم تكون أكبر من صفر/);
  assert.throws(() => g.percentOfIon('agcl', 1, 0.2), /الناتج أكبر من 100%/);
  assert.throws(() => g.precipitateForPercent('agcl', 120, 1), /مش ممكن تزيد عن 100/);
  assert.throws(() => g.precipitateForPercent('agcl', -1, 1), /النسبة المئوية لازم تكون صفر أو أكبر/);
  assert.throws(() => g.byKey('nope'), /الراسب غير معروف/);
  assert.throws(() => g.molarMass('Zz2'), /العنصر غير معروف في الصيغة/);
});

test('the library works in a bare context with no module object', () => {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(libSource, sandbox);
  assert.ok(sandbox.Gravimetric);
  assert.ok(Math.abs(sandbox.Gravimetric.factor('caco3') - 0.40044) < 1e-5);
});

test('the page loads the same library the tests run', () => {
  const tags = pageSource.match(/<script src="lib\.js[^"]*"><\/script>/g) || [];
  assert.equal(tags.length, 1);
  assert.ok(pageSource.includes('Gravimetric.ionMass'));
  assert.ok(pageSource.includes('Gravimetric.percentOfIon'));
  assert.ok(pageSource.includes('Gravimetric.precipitateForPercent'));
  assert.ok(pageSource.includes('Gravimetric.table'));
  assert.ok(!/107\.868/.test(pageSource), 'the page must not carry its own copy of the atomic masses');
  assert.ok(/[\u0600-\u06FF]/.test(libSource), 'the messages the page shows are Arabic');
});
