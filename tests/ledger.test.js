// Chạy: node --test tests/*.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyOp, emptyMonth, summarize, planSelected, planAmount } from '../core/ledger.js';

const ex = (id, amount, date, extra = {}) => ({ id, amount, date, cat: 'food', paid: false, ...extra });
function month(key, expenses, receipts = []) { return { ...emptyMonth(key), expenses, receipts }; }

test('số dư chung gộp mọi tháng', () => {
  const s = summarize([month('2026-10', [ex('a', 200000, '2026-10-20')]), month('2026-12', [ex('b', 120000, '2026-12-05'), ex('c', 470000, '2026-12-04')])]);
  assert.equal(s.owed, 790000);
  assert.deepEqual(s.unpaid.map(e => e.id), ['a', 'c', 'b']); // cũ nhất trước
});

test('chọn khoản: bỏ tích 1 khoản thì còn lại đúng khoản đó', () => {
  const s = summarize([month('2026-12', [ex('a', 120000, '2026-12-01'), ex('b', 350000, '2026-12-02'), ex('c', 120000, '2026-12-03')])]);
  const p = planSelected(s, ['a', 'b']);
  assert.equal(p.amount, 470000);
  assert.equal(p.remaining, 120000);
});

test('số khác: chuyển dư thành tiền dư, chuyển thiếu thì trừ khoản cũ trước', () => {
  const s = summarize([month('2026-12', [ex('a', 200000, '2026-12-01'), ex('b', 590000, '2026-12-02')])]);
  const over = planAmount(s, 1000000);
  assert.deepEqual(over.items, ['a', 'b']);
  assert.equal(over.credit, 210000);
  const under = planAmount(s, 500000);
  assert.deepEqual(under.items, ['a']);
  assert.equal(under.remaining, 290000);
});

test('nhận tiền rồi hoàn tác', () => {
  let d = month('2026-12', [ex('a', 100000, '2026-12-01')]);
  d = applyOp(d, { type: 'addReceipt', receipt: { id: 'r1', amount: 100000 } });
  d = applyOp(d, { type: 'markPaid', ids: ['a'], receipt: 'r1', at: 'x', by: 'chong' });
  assert.equal(summarize([d]).owed, 0);
  d = applyOp(d, { type: 'removeReceipt', id: 'r1' });
  d = applyOp(d, { type: 'unmarkReceipt', receipt: 'r1' });
  assert.equal(summarize([d]).owed, 100000);
  assert.equal(d.expenses[0].paid, false);
});

test('tiền dư trả một phần khoản mới: chỉ còn nợ phần thiếu', () => {
  // dư 210k, sau đó chi 300k chưa trả → nợ 90k, slack 210k
  const d = month('2026-12', [ex('old', 790000, '2026-12-01', { paid: true }), ex('n', 300000, '2026-12-06')], [{ id: 'r', amount: 1000000 }]);
  const s = summarize([d]);
  assert.equal(s.owed, 90000);
  assert.equal(planSelected(s, ['n']).amount, 90000);
});

test('thao tác lặp lại không nhân đôi dữ liệu (2 máy cùng gửi)', () => {
  const e = ex('rec_1_2026-12', 450000, '2026-12-01');
  let d = emptyMonth('2026-12');
  d = applyOp(d, { type: 'autoAdd', expense: e });
  d = applyOp(d, { type: 'autoAdd', expense: e });
  assert.equal(d.expenses.length, 1);
  d = applyOp(d, { type: 'delete', id: e.id });
  d = applyOp(d, { type: 'autoAdd', expense: e }); // đã xóa thì không tự thêm lại
  assert.equal(d.expenses.length, 0);
});

test('khôi phục: thay cả file tháng bằng bản sao lưu', () => {
  const backup = month('2026-12', [ex('a', 100000, '2026-12-01')]);
  let d = month('2026-12', [ex('b', 999000, '2026-12-02')]);
  d = applyOp(d, { type: 'replace', doc: backup });
  assert.deepEqual(d.expenses.map(e => e.id), ['a']);
});

import { suggestAmounts } from '../core/amount-input.js';
test('gợi ý số tiền', () => {
  assert.deepEqual(suggestAmounts('30'), [30000, 300000, 3000000]);
  assert.deepEqual(suggestAmounts('4888'), [4888000]);        // không gợi ý 48tr, 488tr
  assert.deepEqual(suggestAmounts('15'), [15000, 150000, 1500000]);
  assert.deepEqual(suggestAmounts('12000'), []);              // 12tr trở lên: không gợi ý
  assert.deepEqual(suggestAmounts('', [50000, 120000, 50000, 30000, 50000, 120000]).slice(0, 2), [50000, 120000]);
});
