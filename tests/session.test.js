// Giả lập hai điện thoại: mỗi máy một localStorage riêng, chung dữ liệu "trên mạng" (demo:fs).
import test from 'node:test';
import assert from 'node:assert/strict';

const shared = new Map();
const phone = () => { const own = new Map(), m = k => (k === 'oops:demo:fs' ? shared : own); return { own, getItem: k => m(k).get(k) ?? null, setItem: (k, v) => m(k).set(k, v), removeItem: k => m(k).delete(k) }; };
globalThis.location = { search: '', hostname: 'localhost', pathname: '/' };
const A = phone(), B = phone();
const use = p => { globalThis.localStorage = p; };
const a = await import('../core/session.js?a'), b = await import('../core/session.js?b');
const C = await import('../core/crypto.js');
const tokenOf = s => C.openToken(s.session.K, s.session.keys.token);

test('mỗi máy tự cài đặt, token không nằm trên mạng', async () => {
  use(A); await a.setup({ token: 'github_pat_CU', pins: { chong: '123456' }, expires: '2027-12-31' });
  use(B); await b.setup({ token: 'github_pat_CU', pins: { vo: '654321' }, expires: '2027-12-31' });
  assert.deepEqual([a.session.role, b.session.role], ['chong', 'vo']);
  const cloud = JSON.stringify([...shared]);
  assert.ok(!cloud.includes('github_pat') && !cloud.includes('"ct') && !cloud.includes('ct\\"'));
  assert.ok(![...A.own.values()].join().includes('github_pat')); // trong máy cũng được khóa
  await assert.rejects(a.setup({ token: 'x', pins: { chong: '12' } }), /6 số/);
});

test('gia hạn trên 1 máy, máy kia tự nhận', async () => {
  use(A); await a.renewToken('github_pat_MOI', '2028-12-31');
  assert.ok(!JSON.stringify([...shared]).includes('github_pat'));
  use(B); assert.equal(await b.adoptRenewed({ force: true }), true);
  assert.equal(await tokenOf(b), 'github_pat_MOI');
  assert.equal(b.session.keys.expires, '2028-12-31');
  assert.equal(await b.adoptRenewed({ force: true }), false); // không đổi lại lần nữa
  use(A); assert.equal(await a.adoptRenewed({ force: true }), false);
});

test('mở lại app, đổi PIN, quên PIN', async () => {
  use(B); b.loadKeys(); assert.equal(await b.resume(), true);
  await b.changePin('654321', '111222');
  assert.equal(await b.unlock('654321'), null);
  assert.equal(await b.unlock('111222'), 'vo');
  await b.setup({ token: 'github_pat_MOI', pins: { vo: '999000' }, expires: '2028-12-31' });
  assert.equal(await b.unlock('999000'), 'vo');
});
