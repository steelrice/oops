// Luồng "vợ đưa trước": đầu tháng đưa 3tr → ghi nhiều khoản tự trừ tiền dư → hết dư → bắt đầu nợ → hoàn tác.
// Mô phỏng đúng cách app làm: payWithCredit khi thêm khoản, planAmount khi nhận tiền, creditOverrun khi hoàn tác.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyOp, emptyMonth, summarize, planAmount, creditOverrun } from '../core/ledger.js';

function book() {
  let doc = emptyMonth('2026-12');
  const months = () => [doc];
  const sum = () => summarize(months());
  const op = o => { doc = applyOp(doc, o); };
  let n = 0;
  return {
    sum, months,
    add(amount) {
      const e = { id: `e${++n}`, amount, cat: 'food', date: `2026-12-${String(n).padStart(2, '0')}`, at: `t${n}`, paid: false };
      if (sum().credit >= amount) Object.assign(e, { paid: true, paidBy: 'credit', receipt: 'credit' }); // giống payWithCredit
      op({ type: 'add', expense: e });
      return e;
    },
    receive(amount) {
      const p = planAmount(sum(), amount), id = `r${++n}`;
      op({ type: 'addReceipt', receipt: { id, amount, items: p.items } });
      op({ type: 'markPaid', ids: p.items, receipt: id });
      return id;
    },
    undoReceive(id) {
      op({ type: 'removeReceipt', id });
      op({ type: 'unmarkReceipt', receipt: id });
      const over = creditOverrun(months()); // giống reconcileCredit
      if (over.length) op({ type: 'unmarkIds', ids: over.map(e => e.id) });
    },
    edit(id, amount) { op({ type: 'update', id, patch: { amount } }); const over = creditOverrun(months()); if (over.length) op({ type: 'unmarkIds', ids: over.map(e => e.id) }); },
  };
}
// Bất biến: tổng khoản "đã đưa" không bao giờ vượt tổng tiền đã nhận
const consistent = b => {
  const m = b.months()[0];
  const paid = m.expenses.filter(e => e.paid).reduce((s, e) => s + e.amount, 0);
  const got = m.receipts.reduce((s, r) => s + r.amount, 0);
  assert.ok(paid <= got, `đã đưa ${paid} > đã nhận ${got}`);
};

test('chưa nợ gì, đưa trước 3tr → thành tiền dư', () => {
  const b = book();
  b.receive(3000000);
  assert.equal(b.sum().credit, 3000000);
  assert.equal(b.sum().owed, 0);
});

test('khoản mới tự trừ tiền dư, hết dư thì bắt đầu nợ đúng số', () => {
  const b = book();
  b.receive(3000000);
  const a = b.add(1200000), c = b.add(1500000);
  assert.ok(a.paid && c.paid);
  assert.equal(b.sum().credit, 300000);
  const d = b.add(500000); // dư 300k < 500k → để Chưa đưa
  assert.equal(d.paid, false);
  assert.equal(b.sum().owed, 200000); // chỉ cần đưa phần thiếu
  assert.equal(b.sum().unpaid.length, 1);
  consistent(b);
});

test('hoàn tác lần đưa trước → các khoản đã trừ tiền dư quay về Chưa đưa', () => {
  const b = book();
  const r = b.receive(3000000);
  b.add(1200000); b.add(1500000);
  b.undoReceive(r);
  assert.equal(b.sum().owed, 2700000);
  assert.equal(b.sum().unpaid.length, 2);
  consistent(b);
});

test('hoàn tác chỉ bỏ những khoản không còn đủ tiền, khoản mới nhất trước', () => {
  const b = book();
  b.receive(1000000);            // lần 1
  const r2 = b.receive(2000000); // lần 2
  const a = b.add(800000), c = b.add(900000), d = b.add(1000000); // hết 2,7tr trong 3tr dư
  b.undoReceive(r2);             // còn 1tr: chỉ giữ được khoản cũ nhất
  const doc = b.months()[0];
  const paid = id => doc.expenses.find(e => e.id === id).paid;
  assert.deepEqual([paid(a.id), paid(c.id), paid(d.id)], [true, false, false]);
  assert.equal(b.sum().owed, 1700000);
  consistent(b);
});

test('sửa tăng số tiền khoản đã trừ dư, vượt quá tiền dư → về Chưa đưa', () => {
  const b = book();
  b.receive(1000000);
  const a = b.add(900000);
  b.edit(a.id, 1300000);
  assert.equal(b.months()[0].expenses[0].paid, false);
  assert.equal(b.sum().owed, 300000);
  consistent(b);
});
