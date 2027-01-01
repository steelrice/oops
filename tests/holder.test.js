// Ai giữ tiền từng tháng: tháng chồng giữ thì khoản chi không thành nợ.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyOp, emptyMonth, summarize, holderOf, monthStats, claims, creditOverrun, planSelected, fundLeft, fundOf } from '../core/ledger.js';
import { applyMeta, defaultMeta } from '../core/meta.js';

const ex = (id, amount, date, extra = {}) => ({ id, amount, date, cat: 'food', paid: false, ...extra });
const month = (key, expenses, receipts = []) => ({ ...emptyMonth(key), expenses, receipts });

test('chưa trả lời thì theo tháng gần nhất trước đó, chưa từng trả lời thì vợ', () => {
  assert.equal(holderOf({}, '2026-12'), 'vo');
  assert.equal(holderOf(undefined, '2026-12'), 'vo');
  const h = { '2026-12': 'chong', '2027-02': 'vo' };
  assert.deepEqual(['2026-11', '2026-12', '2027-01', '2027-02', '2027-03'].map(k => holderOf(h, k)), ['vo', 'chong', 'chong', 'vo', 'vo']);
});

test('tháng chồng giữ: không cộng vào số cần đưa, nợ tháng cũ vẫn còn', () => {
  const ms = [month('2026-11', [ex('a', 200000, '2026-11-20')]), month('2026-12', [ex('b', 500000, '2026-12-05')])];
  const s = summarize(ms, { '2026-12': 'chong' });
  assert.equal(s.owed, 200000);
  assert.deepEqual(s.unpaid.map(e => e.id), ['a']);
  assert.equal(summarize(ms, { '2026-12': 'vo' }).owed, 700000); // đổi lại vợ: nợ trở về đủ
});

test('đổi sang chồng giữa tháng: khoản vợ đã đưa không biến thành tiền dư', () => {
  const m = month('2026-12', [ex('a', 300000, '2026-12-01', { paid: true, receipt: 'r' }), ex('b', 100000, '2026-12-10')], [{ id: 'r', amount: 300000 }]);
  const s = summarize([m], { '2026-12': 'chong' });
  assert.deepEqual([s.owed, s.credit], [0, 0]);
  const st = monthStats(m, { '2026-12': 'chong' });
  assert.deepEqual([st.total, st.unpaid, st.self], [400000, 0, 100000]); // báo cáo vẫn đủ
});

test('tiền dư của vợ giữ nguyên qua tháng chồng giữ', () => {
  const s = summarize([month('2026-12', [ex('a', 400000, '2026-12-05')], [{ id: 'r', amount: 1000000 }])], { '2026-12': 'chong' });
  assert.equal(s.credit, 1000000);
});

test('lưu, đổi, hoàn tác về chưa trả lời; file cũ chưa có holders vẫn chạy', () => {
  let d = defaultMeta(); delete d.holders;
  d = applyMeta(d, { type: 'setHolder', month: '2026-12', who: 'chong' });
  assert.deepEqual(d.holders, { '2026-12': 'chong' });
  d = applyMeta(d, { type: 'setHolder', month: '2026-12', who: null });
  assert.deepEqual(d.holders, {});
});

const CH = { '2026-12': 'chong' };
test('tháng chồng giữ: khoản vợ ghi thành nợ vợ, khoản chồng ghi và định kỳ thì không', () => {
  const m = month('2026-12', [ex('a', 300000, '2026-12-01', { by: 'vo' }), ex('b', 100000, '2026-12-02', { by: 'chong' }), ex('c', 20000, '2026-12-03', { by: 'auto' }), ex('d', 30000, '2026-12-03', { by: 'vo', auto: true })]);
  assert.equal(claims([m], CH).owed, 300000);
  assert.equal(summarize([m], CH).owed, 0);
  const st = monthStats(m, CH);
  assert.deepEqual([st.toWife, st.self, st.unpaid], [300000, 150000, 0]);
  assert.equal(claims([m], {}).owed, 0); // vợ giữ tiền: tính như cũ
  assert.equal(summarize([m], {}).owed, 450000);
});

test('hai chiều nợ không trộn nhau', () => {
  const ms = [month('2026-11', [ex('a', 200000, '2026-11-20', { by: 'vo' })]), month('2026-12', [ex('b', 70000, '2026-12-05', { by: 'vo' })])];
  assert.equal(summarize(ms, CH).owed, 200000);
  assert.equal(claims(ms, CH).owed, 70000);
});

test('chồng đưa vợ rồi hoàn tác; không thành tiền vợ đưa, không đụng tiền dư', () => {
  let d = month('2026-12', [ex('a', 300000, '2026-12-01', { by: 'vo' }), ex('b', 80000, '2026-12-02', { by: 'vo' })]);
  assert.deepEqual(planSelected(claims([d], CH), ['a']), { amount: 300000, items: ['a'], remaining: 80000, credit: 0 });
  d = applyOp(d, { type: 'markPaid', ids: ['a'], receipt: 'w1', at: 'x', by: 'chong', book: 'chong' });
  assert.equal(claims([d], CH).owed, 80000);
  assert.deepEqual([summarize([d], CH).owed, summarize([d], CH).credit], [0, 0]);
  assert.equal(summarize([d], {}).owed, 80000); // đổi lại vợ giữ: khoản đã đưa không tính lại
  assert.equal(creditOverrun([d]).length, 0);
  d = applyOp(d, { type: 'unmarkReceipt', receipt: 'w1' });
  assert.equal(claims([d], CH).owed, 380000);
  assert.equal('book' in d.expenses[0], false);
});

test('tiền nộp vào: còn lại, chi vượt, sửa, không nộp, xóa', () => {
  assert.equal(fundLeft(15000000, 11513900), 3486100);
  assert.equal(fundLeft(1000000, 1200000), -200000);
  let d = defaultMeta(); delete d.funds; // file cũ
  const put = amount => { d = applyMeta(d, { type: 'setFund', month: '2026-12', amount }); return d.funds; };
  assert.deepEqual(put(15000000), { '2026-12': 15000000 });
  assert.deepEqual(put(0), { '2026-12': 0 });
  assert.deepEqual(put(null), {});
});

test('tiền dư và phần chi vượt đều chuyển sang tháng sau', () => {
  const spent = { '2026-11': 12000000, '2026-12': 14000000, '2027-01': 1000000 }, of = (k, f) => fundOf(k, f, m => spent[m] || 0);
  const f = { '2026-11': 15000000, '2026-12': 15000000 };
  assert.deepEqual(of('2026-11', f), { fund: 15000000, carry: 0, left: 3000000, tracked: true });
  assert.deepEqual(of('2026-12', f), { fund: 15000000, carry: 3000000, left: 4000000, tracked: true });
  assert.deepEqual(of('2027-01', f), { fund: 0, carry: 4000000, left: 3000000, tracked: true }); // qua năm, chưa nộp
  assert.equal(of('2027-03', f).carry, 3000000); // bỏ trống vài tháng vẫn còn
  // chi vượt: thiếu 2tr mang sang, rồi mang tiếp
  const g = { '2026-11': 10000000, '2026-12': 15000000 };
  assert.deepEqual(of('2026-12', g), { fund: 15000000, carry: -2000000, left: -1000000, tracked: true });
  assert.equal(of('2027-01', { ...g, '2027-01': 5000000 }).left, 3000000);
  // tháng không nộp: không phát sinh thiếu mới, phần thiếu cũ giữ nguyên
  assert.equal(of('2027-01', { '2026-11': 10000000, '2026-12': 0 }).carry, -2000000);
  assert.equal(of('2027-01', { '2026-11': 15000000 }).carry, 0);
  assert.equal(of('2026-12', { '2026-11': 10000000 }).tracked, false);
  assert.equal(of('2026-12', {}).tracked, false);
});
