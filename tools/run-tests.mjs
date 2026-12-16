#!/usr/bin/env node
// Run every Node test suite across tools/ and studies/ in one command.
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const suites = [
  'tools/lib.test.mjs',
  'tools/core.test.mjs',
  'tools/federation.test.mjs',
  'tools/figure-doctor.test.mjs',
  'tools/figure-doctor-semantics-cvd.test.mjs',
  'studies/pov-lab.test.cjs',
  'studies/pov-foundations.test.cjs',
  'studies/tool-atlas.test.cjs',
].map(p => resolve(root, p));

const res = spawnSync(process.execPath, ['--test', ...suites], {stdio: 'inherit'});
process.exit(res.status ?? 1);
