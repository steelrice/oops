// Ý định của người dùng với tủ lạnh → thao tác lưu vào fridge.json. Hàm nào cũng trả về hàm hoàn tác.
import { store } from './store.js';
import { session } from './session.js';
import { todayISO, uid } from './format.js';
import { batchesFor, foodOf, zoneOf } from './fridge.js';

const commit = (label, ...ops) => store.commit(ops.map(op => ({ path: 'fridge.json', op: { id: uid('f'), ...op }, label })));
const text = (food, n) => `${n} ${foodOf(food).unit} ${foodOf(food).name.toLowerCase()}`;

export function addFood(food, zone, qty) {
  const b = { food, zone, qty, date: todayISO(), by: session.role };
  commit(`thêm ${text(food, qty)}`, { type: 'put', batches: [b] });
  return () => commit(`bỏ thêm ${text(food, qty)}`, { type: 'take', food, zone, qty, date: b.date });
}
export function takeFood(food, zone, qty) {
  const batches = batchesFor(store.fridge, { food, zone, qty });
  commit(`lấy ${text(food, qty)}`, { type: 'take', food, zone, qty });
  return () => commit(`trả lại ${text(food, qty)}`, { type: 'put', batches });
}
export function moveFood(food, zone, to, qty) {
  const batches = batchesFor(store.fridge, { food, zone, qty });
  commit(`chuyển ${text(food, qty)} sang ${zoneOf(to).name.toLowerCase()}`, { type: 'move', food, zone, to, qty });
  return () => commit(`chuyển lại ${text(food, qty)}`, ...batches.map(b => ({ type: 'move', food, zone: to, to: zone, qty: b.qty, date: b.date })));
}
