import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { findBrokenRefs } from '../tools/check-paths.mjs';

const tmp = mkdtempSync(join(tmpdir(), 'check-paths-'));
writeFileSync(join(tmp, 'a.jpg'), '');

test('reporta src inexistente', () => {
  assert.deepEqual(findBrokenRefs('<img src="a.jpg"><img src="b.jpg">', tmp), ['b.jpg']);
});

test('ignora http(s), #, mailto', () => {
  assert.deepEqual(findBrokenRefs('<a href="https://x.com"></a><a href="#top"></a><a href="mailto:a@b.c"></a>', tmp), []);
});

test('remove query e checa cada item do srcset', () => {
  assert.deepEqual(findBrokenRefs('<link href="a.jpg?v=3"><img srcset="a.jpg 800w, c.webp 1600w">', tmp), ['c.webp']);
});

test('caminho absoluto é erro', () => {
  assert.deepEqual(findBrokenRefs('<img src="/a.jpg">', tmp), ['/a.jpg']);
});
