import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const load = async (hostname, search = '') => { globalThis.location = { hostname, search, pathname: '/' }; return (await import(`../config/app.config.js?${hostname}${search}`)).CONFIG; };

test('tên miền thật lưu lên GitHub, chỗ khác là chạy thử', async () => {
  const domain = readFileSync(new URL('../CNAME', import.meta.url), 'utf8').trim();
  const pick = c => [c.demo, c.owner];
  assert.deepEqual(pick(await load(domain)), [false, 'steelrice']);
  assert.deepEqual(pick(await load('steelrice.github.io')), [false, 'steelrice']);
  assert.equal((await load(domain, '?demo')).demo, true);
  for (const h of ['localhost', '127.0.0.1', '192.168.1.5', 'oops.sonthao.io.vn.example.com']) assert.equal((await load(h)).demo, true);
});
