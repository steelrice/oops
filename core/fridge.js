// File fridge.json: đồ trong tủ lạnh, dùng chung 2 máy. Hàm thuần, có test ở tests/fridge.test.js.
// doc = { items: [{ food, zone, qty, date, by }], seen: [id thao tác đã áp] }
// Mỗi dòng là 1 đợt mua (cùng món, ngăn, ngày). Lấy ra thì trừ đợt cũ nhất trước.
// Thao tác là cộng/trừ nên 2 máy cùng bấm vẫn đúng; seen chặn gửi lại bị trừ 2 lần.
// Món tự gõ có food = 'x:Tên món'.
import { ZONES, FOODS } from '../config/fridge.js';
import { parseISO } from './format.js';

const SEEN_MAX = 200;
export const emptyFridge = () => ({ items: [], seen: [] });

export const zoneOf = id => ZONES.find(z => z.id === id);
export const foodOf = id => FOODS.find(f => f.id === id) || { id, name: String(id).replace(/^x:/, ''), unit: 'phần', custom: true };
export const foodIcon = id => FOODS.some(f => f.id === id) ? id : 'box';

function put(items, b) {
  const same = items.find(i => i.food === b.food && i.zone === b.zone && i.date === b.date);
  if (same) same.qty += b.qty; else items.push({ ...b });
}
// Lấy qty phần, đợt cũ trước (hoặc đúng đợt `date`). Trả về các đợt đã lấy, items bị sửa tại chỗ.
function pull(items, { food, zone, qty, date }) {
  const out = [];
  const src = items.filter(i => i.food === food && i.zone === zone && (!date || i.date === date)).sort((a, b) => a.date.localeCompare(b.date));
  for (const b of src) {
    const n = Math.min(b.qty, qty);
    if (n <= 0) break;
    b.qty -= n; qty -= n; out.push({ ...b, qty: n });
  }
  return out;
}

export function applyFridge(doc, op) {
  if (op.type === 'replace') return structuredClone(op.doc);
  const d = structuredClone(doc);
  d.items ||= []; d.seen ||= [];
  if (op.id && d.seen.includes(op.id)) return d;
  if (op.type === 'put') op.batches.forEach(b => put(d.items, b));
  if (op.type === 'take') pull(d.items, op);
  if (op.type === 'move') pull(d.items, op).forEach(b => put(d.items, { ...b, zone: op.to }));
  d.items = d.items.filter(i => i.qty > 0);
  if (op.id) d.seen = [...d.seen, op.id].slice(-SEEN_MAX);
  return d;
}
// Các đợt sẽ bị lấy, để hoàn tác trả lại đúng ngày cũ
export const batchesFor = (items, q) => pull(structuredClone(items), q);

// Gộp các đợt cùng món cùng ngăn để hiển thị. days: tuổi của đợt cũ nhất.
export function groupItems(items, today) {
  const map = new Map();
  for (const i of items) {
    const k = `${i.zone}|${i.food}`, g = map.get(k);
    if (g) { g.qty += i.qty; if (i.date < g.date) g.date = i.date; } else map.set(k, { food: i.food, zone: i.zone, qty: i.qty, date: i.date });
  }
  // Thứ tự cố định theo FOODS để món không nhảy chỗ khi thêm/lấy/hoàn tác
  const rank = g => { const i = FOODS.findIndex(f => f.id === g.food); return i < 0 ? FOODS.length : i; };
  return [...map.values()].sort((a, b) => rank(a) - rank(b) || a.food.localeCompare(b.food)).map(g => {
    const f = foodOf(g.food), days = Math.max(0, Math.round((parseISO(today) - parseISO(g.date)) / 86400000));
    return { ...g, name: f.name, unit: f.unit, icon: foodIcon(g.food), days, old: !zoneOf(g.zone)?.cold && !!f.keep && days > f.keep };
  });
}
