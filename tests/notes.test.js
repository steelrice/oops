// Ghi chú: tách giá, thao tác lặp lại an toàn, chọn ghi chú cho thẻ màn chính.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyNotes, emptyNotes, parseItem, itemInput, featuredNote, sortNotes } from '../core/notes.js';

test('tách giá ở cuối dòng', () => {
  assert.deepEqual(parseItem('Sữa tươi 350k'), { text: 'Sữa tươi', price: 350000 });
  assert.deepEqual(parseItem('Gạo 1,2tr'), { text: 'Gạo', price: 1200000 });
  assert.deepEqual(parseItem('Trứng 45000'), { text: 'Trứng', price: 45000 });
  assert.deepEqual(parseItem('Trứng 45.000đ'), { text: 'Trứng', price: 45000 });
  assert.deepEqual(parseItem('Mua 2 hộp sữa'), { text: 'Mua 2 hộp sữa', price: 0 });   // số giữa câu không phải giá
  assert.deepEqual(parseItem('Phòng 302'), { text: 'Phòng 302', price: 0 });          // số nhỏ không đơn vị
  assert.deepEqual(parseItem('  Rau   '), { text: 'Rau', price: 0 });
  assert.equal(itemInput({ text: 'Sữa', price: 350000 }), 'Sữa 350k');
  assert.equal(itemInput({ text: 'Gạo', price: 2000000 }), 'Gạo 2tr');
});

test('thao tác lặp lại không nhân đôi (2 máy cùng gửi)', () => {
  const note = { id: 'n1', title: 'Đi chợ', items: [] };
  const item = { id: 'i1', text: 'Rau', price: 0, done: false };
  let d = emptyNotes();
  for (let k = 0; k < 2; k++) {
    d = applyNotes(d, { type: 'addNote', note });
    d = applyNotes(d, { type: 'addItem', noteId: 'n1', item });
  }
  assert.equal(d.notes.length, 1);
  assert.equal(d.notes[0].items.length, 1);
});

test('tích, bỏ tích, xóa rồi khôi phục đúng chỗ', () => {
  let d = applyNotes(emptyNotes(), { type: 'addNote', note: { id: 'n1', title: 'A', items: [] } });
  for (const [i, t] of ['a', 'b', 'c'].entries()) d = applyNotes(d, { type: 'addItem', noteId: 'n1', item: { id: t, text: t, done: false } });
  d = applyNotes(d, { type: 'updateItem', noteId: 'n1', id: 'b', patch: { done: true, doneBy: 'vo' }, at: 't2', by: 'vo' });
  assert.equal(d.notes[0].items[1].done, true);
  assert.equal(d.notes[0].by, 'vo');
  const b = d.notes[0].items[1];
  d = applyNotes(d, { type: 'deleteItem', noteId: 'n1', id: 'b' });
  d = applyNotes(d, { type: 'addItem', noteId: 'n1', item: b, index: 1 });
  assert.deepEqual(d.notes[0].items.map(i => i.id), ['a', 'b', 'c']);
});

test('thẻ màn chính: ghim còn việc → sửa gần nhất còn việc → không có', () => {
  const n = (id, pinned, at, done) => ({ id, pinned, at, items: [{ id: 'x', text: 'x', done }] });
  assert.equal(featuredNote({ notes: [n('a', false, '2'), n('b', true, '1')] }).id, 'b');
  assert.equal(featuredNote({ notes: [n('a', false, '1'), n('b', false, '2')] }).id, 'b');
  assert.equal(featuredNote({ notes: [n('a', true, '3', true), n('b', false, '1')] }).id, 'b'); // ghim nhưng xong hết
  assert.equal(featuredNote({ notes: [n('a', false, '1', true)] }), null);
  assert.equal(featuredNote({ notes: [] }), null);
});

test('sắp xếp danh sách: ghim, còn việc, xong hết', () => {
  const n = (id, pinned, at, done) => ({ id, pinned, at, items: [{ id: 'x', text: 'x', done }] });
  const out = sortNotes([n('done', false, '9', true), n('open', false, '1'), n('pin', true, '0')]).map(x => x.id);
  assert.deepEqual(out, ['pin', 'open', 'done']);
});
