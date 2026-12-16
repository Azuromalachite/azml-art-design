import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, writeFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {HEX, srgbToLin, linToSrgb, luminance, contrast, hexToLinearRGB, linearContrast} from './lib/color.mjs';
import {isObj, nonempty, isSha256, sha256, near, escapeXML, readBoundedFile, OBSERVATION_STATES, EVIDENCE_KINDS} from './lib/common.mjs';

test('WCAG sRGB transfer, luminance, and contrast match independent oracles', () => {
  assert.equal(HEX.test('#202E32'), true);
  assert.equal(luminance('#000000'), 0);
  assert.equal(luminance('#FFFFFF'), 1);
  assert.equal(contrast('#000000', '#FFFFFF'), 21);
  // Independent WCAG 2.x oracle for AZML ink (#202E32) on paper (#F9F8F4)
  assert.ok(Math.abs(contrast('#202E32', '#F9F8F4') - 13.189) < 0.002);
  assert.ok(Math.abs(contrast('#202E32', '#F9F8F4') - linearContrast(hexToLinearRGB('#202E32'), hexToLinearRGB('#F9F8F4'))) < 1e-12);
  // Piecewise linear & gamma branches + round-trip
  assert.ok(Math.abs(srgbToLin(0.02) - 0.02 / 12.92) < 1e-12);
  assert.ok(Math.abs(linToSrgb(srgbToLin(0.02)) - 0.02) < 1e-12);
  assert.ok(Math.abs(linToSrgb(srgbToLin(0.5)) - 0.5) < 1e-12);
  assert.throws(() => luminance(null), /#RRGGBB/);
  assert.throws(() => luminance(123456), /#RRGGBB/);
  assert.throws(() => luminance('#FFF'), /#RRGGBB/);
});

test('common validators, escaping, hashing, and frozen shared enums', () => {
  assert.equal(isObj({a: 1}), true);
  assert.equal(isObj(null), false);
  assert.equal(isObj([]), false);
  assert.equal(nonempty('ok'), true);
  assert.equal(nonempty('   '), false);
  const h = sha256('azml');
  assert.equal(isSha256(h), true);
  assert.equal(isSha256('A'.repeat(64)), false);
  assert.equal(isSha256('abc'), false);
  assert.equal(near(1, 1 + 1e-10), true);
  assert.equal(near(1, 1.01), false);
  assert.equal(escapeXML(`<a "b"&'c'>`), '&lt;a &quot;b&quot;&amp;&apos;c&apos;&gt;');
  assert.equal(Object.isFrozen(OBSERVATION_STATES), true);
  assert.deepEqual([...OBSERVATION_STATES], [
    'measured', 'rounded_or_thresholded', 'missing', 'excluded',
    'not_applicable', 'below_detection', 'estimator_refused',
  ]);
  assert.equal(Object.isFrozen(EVIDENCE_KINDS), true);
  assert.deepEqual([...EVIDENCE_KINDS], ['observed', 'predicted', 'simulated', 'illustrative']);
});

test('readBoundedFile handles 0-byte, multi-chunk (>64 KiB), bad limits, and directories', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'azml-lib-'));
  try {
    const empty = join(dir, 'empty.txt');
    await writeFile(empty, '');
    assert.equal((await readBoundedFile(empty, 0)).length, 0);

    const big = join(dir, 'big.bin');
    const payload = Buffer.alloc(140_000, 0x41);
    await writeFile(big, payload);
    const read = await readBoundedFile(big, 140_000);
    assert.equal(read.length, 140_000);
    assert.equal(read.equals(payload), true);

    await assert.rejects(() => readBoundedFile(big, 139_999), /byte budget/);
    await assert.rejects(() => readBoundedFile(big, 0), /byte budget/);
    await assert.rejects(() => readBoundedFile(big, Number.NaN), /Invalid byte limit/);
    await assert.rejects(() => readBoundedFile(big, Number.POSITIVE_INFINITY), /Invalid byte limit/);
    await assert.rejects(() => readBoundedFile(big, -1), /Invalid byte limit/);
    await assert.rejects(() => readBoundedFile(dir, 1024));
  } finally {
    await rm(dir, {recursive: true, force: true});
  }
});
