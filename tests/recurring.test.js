// Khoản định kỳ: tự thêm đúng ngày, đúng chu kỳ, không thêm trùng.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dueRecurring, nextRecurring, emptyMonth } from '../core/ledger.js';

const rent = { id: 'rent', name: 'Thuê nhà', amount: 5000000, cat: 'bill', day: 1, every: 1, start: '2026-01', active: true };
const car = { id: 'car', name: 'Bảo dưỡng xe', amount: 350000, cat: 'gas', day: 20, every: 3, start: '2026-01', active: true };
const ids = list => list.map(x => x.id);

test('hàng tháng: tới ngày mới thêm', () => {
  assert.deepEqual(ids(dueRecurring([rent], '2026-12', '2026-12-01', emptyMonth('2026-12'))), ['rec_rent_2026-12']);
  const late = { ...rent, day: 10 };
  assert.deepEqual(dueRecurring([late], '2026-12', '2026-12-09', emptyMonth('2026-12')), []);
});

test('3 tháng/lần: chỉ tháng 1, 4, 7, 10', () => {
  const months = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-07', '2026-10', '2026-11'];
  const due = months.filter(k => dueRecurring([car], k, '2026-12-31', emptyMonth(k)).length);
  assert.deepEqual(due, ['2026-01', '2026-04', '2026-07', '2026-10']);
});

test('chưa tới tháng bắt đầu thì không thêm', () => {
  assert.deepEqual(dueRecurring([{ ...rent, start: '2027-01' }], '2026-12', '2026-12-31', emptyMonth('2026-12')), []);
});

test('đã thêm, hoặc đã thêm rồi bị xóa, thì không thêm lại', () => {
  const added = { ...emptyMonth('2026-12'), expenses: [{ id: 'rec_rent_2026-12', amount: 1 }] };
  assert.deepEqual(dueRecurring([rent], '2026-12', '2026-12-05', added), []);
  const deleted = { ...emptyMonth('2026-12'), autoAdded: ['rec_rent_2026-12'] };
  assert.deepEqual(dueRecurring([rent], '2026-12', '2026-12-05', deleted), []);
});

test('tạm dừng thì không thêm', () => {
  assert.deepEqual(dueRecurring([{ ...rent, active: false }], '2026-12', '2026-12-05', emptyMonth('2026-12')), []);
});

test('ngày 31 ở tháng ngắn thì lùi về ngày cuối tháng', () => {
  const r = { ...rent, day: 31 };
  assert.equal(dueRecurring([r], '2026-02', '2026-02-28', emptyMonth('2026-02'))[0].date, '2026-02-28');
});

test('lần tới', () => {
  assert.equal(nextRecurring(rent, '2026-12-06'), '2027-01-01');
  assert.equal(nextRecurring(car, '2026-12-06'), '2027-01-20');
  assert.equal(nextRecurring({ ...rent, day: 10 }, '2026-12-06'), '2026-12-10');
});
