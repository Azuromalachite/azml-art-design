// Shared validation, hashing, bounded regular-file I/O, and scientific enums.
import {createHash} from 'node:crypto';
import {open} from 'node:fs/promises';

export const isObj = x => x !== null && typeof x === 'object' && !Array.isArray(x);
export const nonempty = x => typeof x === 'string' && x.trim().length > 0;
export const SHA256_RE = /^[a-f0-9]{64}$/;
export const isSha256 = x => typeof x === 'string' && SHA256_RE.test(x);
export const sha256 = x => createHash('sha256').update(x).digest('hex');
export const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));

export const escapeXML = x => String(x)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

export const OBSERVATION_STATES = Object.freeze([
  'measured',
  'rounded_or_thresholded',
  'missing',
  'excluded',
  'not_applicable',
  'below_detection',
  'estimator_refused',
]);

export const EVIDENCE_KINDS = Object.freeze([
  'observed',
  'predicted',
  'simulated',
  'illustrative',
]);

/**
 * Open a regular file descriptor, verify it is a regular file (rejecting FIFOs/devices),
 * and read at most `limit` bytes without a stat-then-read TOCTOU window.
 */
export async function readBoundedFile(path, limit = 8 * 1024 * 1024) {
  const fh = await open(path, 'r');
  try {
    const st = await fh.stat();
    if (!st.isFile()) throw Error('Regular file required');
    if (st.size > limit) throw Error('Input exceeds byte budget');
    const chunks = [];
    let total = 0;
    const chunkSize = Math.min(65536, limit + 1);
    while (true) {
      const buf = Buffer.allocUnsafe(chunkSize);
      const {bytesRead} = await fh.read(buf, 0, buf.length, null);
      if (bytesRead === 0) break;
      total += bytesRead;
      if (total > limit) throw Error('Input exceeds byte budget');
      chunks.push(buf.subarray(0, bytesRead));
    }
    return Buffer.concat(chunks, total);
  } finally {
    await fh.close();
  }
}
