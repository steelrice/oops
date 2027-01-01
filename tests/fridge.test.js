// Tủ lạnh: cộng/trừ theo đợt, 2 máy cùng bấm, gửi lại không trừ 2 lần, nhắc ăn sớm.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyFridge, emptyFridge, batchesFor, groupItems } from '../core/fridge.js';

const run = (...ops) => ops.reduce(applyFridge, emptyFridge());
const put = (id, food, zone, qty, date) => ({ id, type: 'put', batches: [{ food, zone, qty, date, by: 'vo' }] });
const qty = (d, food, zone) => d.items.filter(i => i.food === food && (!zone || i.zone === zone)).reduce((n, i) => n + i.qty, 0);

test('hai máy cùng lấy 1 thì trừ 2, gửi lại cùng thao tác không trừ thêm', () => {
  const a = { id: 'a', type: 'take', food: 'meat', zone: 'dt', qty: 1 }, b = { ...a, id: 'b' };
  assert.equal(qty(run(put('p', 'meat', 'dt', 3, '2026-12-01'), a, b, a, b), 'meat'), 1);
});
test('lấy đợt cũ trước, hoàn tác trả đúng ngày', () => {
  const d = run(put('p', 'meat', 'dt', 2, '2026-12-01'), put('q', 'meat', 'dt', 2, '2026-12-10'));
  const q = { food: 'meat', zone: 'dt', qty: 3 }, back = batchesFor(d.items, q);
  const left = applyFridge(d, { id: 't', type: 'take', ...q });
  assert.deepEqual(left.items.map(i => [i.date, i.qty]), [['2026-12-10', 1]]);
  const undo = applyFridge(left, { id: 'u', type: 'put', batches: back });
  assert.deepEqual(undo.items.map(i => [i.date, i.qty]).sort(), [['2026-12-01', 2], ['2026-12-10', 2]]);
});
test('lấy quá số đang có thì về 0, không âm', () => {
  assert.deepEqual(run(put('p', 'egg', 'k1', 2, '2026-12-01'), { id: 't', type: 'take', food: 'egg', zone: 'k1', qty: 9 }).items, []);
});
test('chuyển ngăn giữ tổng số và ngày bỏ vào', () => {
  const d = run(put('p', 'meat', 'dt', 3, '2026-12-01'), { id: 'm', type: 'move', food: 'meat', zone: 'dt', to: 'kg', qty: 1 });
  assert.equal(qty(d, 'meat', 'dt'), 2); assert.equal(qty(d, 'meat', 'kg'), 1);
  assert.ok(d.items.every(i => i.date === '2026-12-01'));
});
test('nhắc ăn sớm ở ngăn mát, không nhắc ở ngăn đá', () => {
  const d = run(put('a', 'wing', 'kg', 6, '2026-12-01'), put('b', 'wing', 'dt', 2, '2026-12-01'), put('c', 'x:Bánh flan', 'kt', 1, '2026-12-05'));
  const g = groupItems(d.items, '2026-12-05');
  assert.deepEqual(g.map(x => [x.name, x.days, x.old]), [['Cánh gà', 4, true], ['Cánh gà', 4, false], ['Bánh flan', 0, false]]);
});
