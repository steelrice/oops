// Ý định của người dùng với ghi chú → thao tác lưu vào notes.json. Trả về hàm hoàn tác khi có.
import { store } from './store.js';
import { session } from './session.js';
import { nowISO, uid } from './format.js';
import { parseItem } from './notes.js';

const PATH = 'notes.json';
const stamp = () => ({ at: nowISO(), by: session.role });
const commit = (op, label) => store.commit([{ path: PATH, op: { ...op, ...stamp() }, label }]);
const name = n => n?.title || 'ghi chú';

export function createNote(title = '') {
  const note = { id: uid('n'), title, pinned: false, items: [], ...stamp() };
  commit({ type: 'addNote', note }, 'tạo ghi chú');
  return note;
}
export function renameNote(n, title) {
  if ((n.title || '') === title) return;
  commit({ type: 'updateNote', id: n.id, patch: { title } }, `đổi tên ${title}`);
}
export function pinNote(n, pinned = !n.pinned) {
  commit({ type: 'updateNote', id: n.id, patch: { pinned } }, `${pinned ? 'ghim' : 'bỏ ghim'} ${name(n)}`);
}
export function deleteNote(n) {
  commit({ type: 'deleteNote', id: n.id }, `xóa ${name(n)}`);
  return () => commit({ type: 'addNote', note: n }, `khôi phục ${name(n)}`);
}

export function addItem(n, raw, index) {
  const { text, price } = parseItem(raw);
  if (!text) return null;
  const item = { id: uid('i'), text, price, done: false };
  commit({ type: 'addItem', noteId: n.id, item, index }, `thêm ${text}`);
  return item;
}
export function editItem(n, it, raw) {
  const { text, price } = parseItem(raw);
  if (!text) return deleteItem(n, it);
  if (text === it.text && price === (it.price || 0)) return null;
  commit({ type: 'updateItem', noteId: n.id, id: it.id, patch: { text, price } }, `sửa ${text}`);
  return null;
}
export function toggleItem(n, it, done = !it.done) {
  const patch = done ? { done: true, doneBy: session.role, doneAt: nowISO() } : { done: false, doneBy: null, doneAt: null };
  commit({ type: 'updateItem', noteId: n.id, id: it.id, patch }, `${done ? 'xong' : 'bỏ tích'} ${it.text}`);
  return () => toggleItem(n, it, !done);
}
export function deleteItem(n, it) {
  const index = n.items.findIndex(i => i.id === it.id);
  commit({ type: 'deleteItem', noteId: n.id, id: it.id }, `xóa ${it.text}`);
  return () => commit({ type: 'addItem', noteId: n.id, item: it, index }, `khôi phục ${it.text}`);
}
// Bỏ ghi chú trống khi rời màn (mới tạo mà chưa gõ gì)
export function dropIfEmpty(id) {
  const n = store.note(id);
  if (n && !n.title.trim() && !n.items.length) store.commit([{ path: PATH, op: { type: 'deleteNote', id } }]);
}
