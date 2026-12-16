import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, writeFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {HEX, luminance, contrast, hexToLinearRGB, linearContrast} from './lib/color.mjs';
import {isObj, nonempty, isSha256, sha256, near, escapeXML, readBoundedFile, OBSERVATION_STATES, EVIDENCE_KINDS} from './lib/common.mjs';

test('WCAG luminance and contrast match reference endpoints and refuse non-strings', () => {
  assert.equal(HEX.test('#202E32'), true);
  assert.equal(luminance('#000000'), 0);
  assert.equal(luminance('#FFFFFF'), 1);
  assert.equal(contrast('#000000', '#FFFFFF'), 21);
  assert.ok(Math.abs(contrast('#202E32', '#F9F8F4') - linearContrast(hexToLinearRGB('#202E32'), hexToLinearRGB('#F9F8F4'))) < 1e-12);
  assert.throws(() => luminance(null), /#RRGGBB/);
  assert.throws(() => luminance(123456), /#RRGGBB/);
  assert.throws(() => luminance('#FFF'), /#RRGGBB/);
});

test('common validators, escaping, hashing, and shared enums', () => {
  assert.equal(isObj({a: 1}), true);
  assert.equal(isObj(null), false);
  assert.equal(isObj([]), false);
  assert.equal(nonempty('ok'), true);
  assert.equal(nonempty('   '), false);
  const h = sha256('azml');
  assert.equal(isSha256(h), true);
  assert.equal(isSha256('abc'), false);
  assert.equal(near(1, 1 + 1e-10), true);
  assert.equal(near(1, 1.01), false);
  assert.equal(escapeXML('<a "b"&c>'), '&lt;a &quot;b&quot;&amp;c&gt;');
  assert.equal(OBSERVATION_STATES.length, 7);
  assert.equal(EVIDENCE_KINDS.length, 4);
});

test('readBoundedFile enforces byte limits and rejects directories', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'azml-lib-'));
  try {
    const f = join(dir, 'sample.txt');
    await writeFile(f, '0123456789');
    const ok = await readBoundedFile(f, 10);
    assert.equal(ok.toString('utf8'), '0123456789');
    await assert.rejects(() => readBoundedFile(f, 9), /byte budget/);
    await assert.rejects(() => readBoundedFile(dir, 1024));
  } finally {
    await rm(dir, {recursive: true, force: true});
  }
});
