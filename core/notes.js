// File notes.json: ghi chú dạng danh sách việc, dùng chung 2 máy. Hàm thuần, có test ở tests/notes.test.js.
// doc = { notes: [{ id, title, pinned, at, by, items: [{ id, text, price, done, doneBy, doneAt }] }] }
// Mỗi thao tác lặp lại không làm sai dữ liệu (2 máy cùng gửi, thử lại khi xung đột).

export const emptyNotes = () => ({ notes: [] });

export function applyNotes(doc, op) {
  if (op.type === 'replace') return structuredClone(op.doc);
  const d = structuredClone(doc);
  d.notes ||= [];
  const note = id => d.notes.find(n => n.id === id);
  const touch = n => { if (n && op.at) { n.at = op.at; n.by = op.by; } };
  switch (op.type) {
    case 'addNote':
      if (!note(op.note.id)) d.notes.push(structuredClone(op.note));
      break;
    case 'updateNote': { const n = note(op.id); if (n) { Object.assign(n, op.patch); touch(n); } break; }
    case 'deleteNote':
      d.notes = d.notes.filter(n => n.id !== op.id);
      break;
    case 'addItem': {
      const n = note(op.noteId);
      if (n && !n.items.some(i => i.id === op.item.id)) {
        const at = Math.max(0, Math.min(op.index ?? n.items.length, n.items.length));
        n.items.splice(at, 0, structuredClone(op.item)); touch(n);
      }
      break;
    }
    case 'updateItem': {
      const n = note(op.noteId), it = n?.items.find(i => i.id === op.id);
      if (it) { Object.assign(it, op.patch); touch(n); }
      break;
    }
    case 'deleteItem': {
      const n = note(op.noteId);
      if (n) { n.items = n.items.filter(i => i.id !== op.id); touch(n); }
      break;
    }
  }
  return d;
}

// "Sữa 350k" → { text: 'Sữa', price: 350000 }. Giá phải ở cuối và có đơn vị k / tr / đ, hoặc là số ≥ 1.000.
const PRICE_RE = /\s+(\d+(?:[.,]\d+)*)\s*(k|nghìn|ngàn|tr|triệu|đ|₫)?$/i;
export function parseItem(raw) {
  const s = String(raw || '').replace(/\s+/g, ' ').trim();
  const m = s.match(PRICE_RE);
  if (!m) return { text: s, price: 0 };
  const unit = (m[2] || '').toLowerCase();
  const num = unit === 'k' || unit === 'nghìn' || unit === 'ngàn' || unit === 'tr' || unit === 'triệu'
    ? parseFloat(m[1].replace(',', '.')) : +m[1].replace(/[.,]/g, '');
  const mult = { k: 1e3, 'nghìn': 1e3, 'ngàn': 1e3, tr: 1e6, 'triệu': 1e6 }[unit] || 1;
  const price = Math.round(num * mult);
  const text = s.slice(0, m.index).trim();
  if (!text || !price || (!unit && price < 1000)) return { text: s, price: 0 };
  return { text, price };
}
// Ngược lại: để sửa trong ô nhập
export const itemInput = it => it.price ? `${it.text} ${it.price % 1e6 === 0 ? it.price / 1e6 + 'tr' : it.price % 1e3 === 0 ? it.price / 1e3 + 'k' : it.price}` : it.text;

export const openItems = n => n.items.filter(i => !i.done);
export const doneItems = n => n.items.filter(i => i.done);

// Ghi chú cho thẻ ở màn chính: ghim mà còn việc → sửa gần nhất còn việc. Không còn việc nào → null.
export function featuredNote(doc) {
  const live = (doc.notes || []).filter(n => openItems(n).length);
  if (!live.length) return null;
  const recent = (a, b) => (b.at || '').localeCompare(a.at || '');
  return live.filter(n => n.pinned).sort(recent)[0] || live.sort(recent)[0];
}

// Danh sách: ghim trước, rồi còn việc, rồi xong hết; trong mỗi nhóm sửa gần nhất trước.
export function sortNotes(notes) {
  const rank = n => (n.pinned ? 0 : 2) + (openItems(n).length || !n.items.length ? 0 : 1);
  return [...notes].sort((a, b) => rank(a) - rank(b) || (b.at || '').localeCompare(a.at || ''));
}
