// So sánh với tháng trước: cùng kỳ khi tháng đang chạy, ngưỡng ±5% coi như ngang.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compare, compareMonth, emptyMonth } from '../core/ledger.js';

const m = (key, list) => ({ ...emptyMonth(key), expenses: list.map(([day, amount], i) => ({ id: `${key}${i}`, amount, date: `${key}-${String(day).padStart(2, '0')}` })) });

test('tăng, giảm, ngang, không có tháng trước', () => {
  assert.deepEqual(compare(112, 100), { pct: 12, dir: 'up', text: '↑ 12%' });
  assert.equal(compare(92, 100).dir, 'down');
  assert.equal(compare(103, 100).dir, 'flat');
  assert.equal(compare(97, 100).text, '≈ ngang');
  assert.equal(compare(100, 0).dir, null);
});

test('tháng đang chạy: so cùng kỳ, không so cả tháng trước', () => {
  const dec = m('2026-12', [[1, 5000000], [3, 400000]]);           // tới 6/12: 5,4tr
  const nov = m('2026-11', [[1, 5000000], [4, 500000], [20, 9000000]]); // cả tháng 14,5tr, tới 6/11: 5,5tr
  const c = compareMonth(dec, nov, '2026-12-06');
  assert.equal(c.samePeriod, true);
  assert.equal(c.dir, 'flat'); // 5,4tr vs 5,5tr ≈ -2%, chứ không phải ↓ 63%
});

test('tháng đã qua: so cả tháng', () => {
  const nov = m('2026-11', [[1, 5000000], [20, 6000000]]);
  const oct = m('2026-10', [[1, 5000000], [25, 3000000]]);
  const c = compareMonth(nov, oct, '2026-12-06');
  assert.equal(c.samePeriod, false);
  assert.equal(c.text, '↑ 38%');
});
