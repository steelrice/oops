// Ý định của người dùng → thao tác lưu vào store. Trả về hàm hoàn tác khi có.
import { store } from './store.js';
import { session } from './session.js';
import { monthOf, nowISO, todayISO, currentMonth, addMonths, uid, money } from './format.js';
import { creditOverrun, dueRecurring } from './ledger.js';
import { CONFIG } from '../config/app.config.js';

const pathOf = date => `data/${monthOf(date)}.json`;
const groupByMonth = expenses => {
  const g = {};
  for (const e of expenses) (g[pathOf(e.date)] ||= []).push(e.id);
  return g;
};
const label = e => e.note || store.category(e.cat).name;

function payWithCredit(e) {
  if (store.book(e) !== 'vo') return e; // tháng chồng giữ tiền: không đụng tới tiền dư của vợ
  if (store.summary().credit >= e.amount) Object.assign(e, { paid: true, paidAt: e.at, paidBy: 'credit', receipt: 'credit' });
  return e;
}

// Sau khi tiền nhận bị bớt đi: khoản "trừ tiền dư" nào không còn đủ tiền thì quay về Chưa đưa.
export function reconcileCredit() {
  const over = creditOverrun(store.allMonths());
  if (!over.length) return;
  store.commit(Object.entries(groupByMonth(over)).map(([path, ids]) => ({ path, op: { type: 'unmarkIds', ids }, label: 'tính lại tiền dư' })));
}

export function addExpense({ amount, cat, note, date }) {
  const e = payWithCredit({ id: uid('e'), amount, cat, note: note || '', date, paid: false, by: session.role, at: nowISO() });
  store.commit([{ path: pathOf(date), op: { type: 'add', expense: e }, label: `thêm ${label(e)} ${money(amount)}` }]);
  return { expense: e, undo: () => deleteExpense(e, { silentLabel: 'hoàn tác' }) };
}

export function updateExpense(old, patch) {
  const next = { ...old, ...patch, editedBy: session.role, editedAt: nowISO() };
  if (monthOf(next.date) !== monthOf(old.date)) {
    store.commit([
      { path: pathOf(old.date), op: { type: 'delete', id: old.id }, label: `chuyển ${label(old)}` },
      { path: pathOf(next.date), op: { type: 'add', expense: next }, label: `chuyển ${label(next)}` },
    ]);
  } else {
    const { id, ...rest } = next;
    store.commit([{ path: pathOf(old.date), op: { type: 'update', id, patch: rest }, label: `sửa ${label(next)}` }]);
  }
  if (old.paidBy === 'credit' && next.amount > old.amount) reconcileCredit();
}

export function deleteExpense(e) {
  store.commit([{ path: pathOf(e.date), op: { type: 'delete', id: e.id }, label: `xóa ${label(e)}` }]);
  return () => store.commit([{ path: pathOf(e.date), op: { type: 'add', expense: e }, label: `khôi phục ${label(e)}` }]);
}

// Nhận tiền: ghi 1 lần nhận + đánh dấu các khoản đã đưa.
export function receive(itemIds, amount) {
  const at = nowISO(), day = todayISO();
  const receipt = { id: uid('r'), amount, items: itemIds, by: session.role, at };
  const items = itemIds.map(id => store.findExpense(id)).filter(Boolean);
  const entries = [{ path: pathOf(day), op: { type: 'addReceipt', receipt }, label: `nhận ${money(amount)}` }];
  for (const [path, ids] of Object.entries(groupByMonth(items))) {
    entries.push({ path, op: { type: 'markPaid', ids, receipt: receipt.id, at, by: session.role } });
  }
  store.commit(entries);
  return () => {
    const back = [{ path: pathOf(day), op: { type: 'removeReceipt', id: receipt.id }, label: `hoàn tác nhận ${money(amount)}` }];
    for (const path of Object.keys(groupByMonth(items))) back.push({ path, op: { type: 'unmarkReceipt', receipt: receipt.id } });
    store.commit(back);
    reconcileCredit();
  };
}

// Chồng đưa lại các khoản vợ đã chi (tháng chồng giữ tiền). Không ghi vào tiền nhận từ vợ.
export function payWife(itemIds) {
  const items = itemIds.map(id => store.findExpense(id)).filter(Boolean), id = uid('w');
  const amount = items.reduce((s, e) => s + e.amount, 0), paths = Object.entries(groupByMonth(items));
  store.commit(paths.map(([path, ids]) => ({ path, op: { type: 'markPaid', ids, receipt: id, at: nowISO(), by: session.role, book: 'chong' }, label: `chồng đưa vợ ${money(amount)}` })));
  return () => store.commit(paths.map(([path]) => ({ path, op: { type: 'unmarkReceipt', receipt: id }, label: `hoàn tác chồng đưa vợ ${money(amount)}` })));
}

// ---- Ai giữ tiền ----
export function setHolder(month, who) {
  const before = store.holders[month] || null;
  const put = (v, label) => store.commit([{ path: 'meta.json', op: { type: 'setHolder', month, who: v }, label }]);
  put(who, `tháng ${+month.slice(5)} ${who === 'vo' ? 'vợ' : 'chồng'} giữ tiền`);
  return () => put(before, 'hoàn tác người giữ tiền');
}

// Tiền hai vợ chồng nộp vào đầu tháng. 0 = tháng này không nộp.
export function setFund(month, amount) {
  const before = store.funds[month] ?? null;
  const put = (v, label) => store.commit([{ path: 'meta.json', op: { type: 'setFund', month, amount: v }, label }]);
  put(amount, `tháng ${+month.slice(5)} nộp vào ${money(amount)}`);
  return () => put(before, 'hoàn tác tiền nộp vào');
}

// ---- Nhóm chi ----
export function addCategory(name, icon) {
  const category = { id: uid('c'), name: name.trim(), icon, custom: true };
  store.commit([{ path: 'meta.json', op: { type: 'addCategory', category }, label: `thêm nhóm ${category.name}` }]);
}
export function deleteCategory(c) {
  store.commit([{ path: 'meta.json', op: { type: 'deleteCategory', id: c.id }, label: `xóa nhóm ${c.name}` }]);
}

// ---- Khoản lặp lại ----
export function saveRecurring(item) {
  const r = { id: item.id || uid('rec'), active: true, ...item };
  store.commit([{ path: 'meta.json', op: { type: 'saveRecurring', item: r }, label: `khoản lặp lại ${r.name}` }]);
  return r;
}
export function deleteRecurring(r) {
  store.commit([{ path: 'meta.json', op: { type: 'deleteRecurring', id: r.id }, label: `xóa khoản lặp lại ${r.name}` }]);
}

// Khoản định kỳ: đến ngày thì tự thêm vào Chưa đưa (chạy khi mở app và mỗi lần đồng bộ).
// Xét cả 2 tháng trước để bù tháng không ai mở app. Mỗi khoản chỉ thêm 1 lần mỗi kỳ, kể cả 2 máy cùng chạy.
export function runRecurring() {
  if (!session.role) return;
  const today = todayISO(), cur = currentMonth();
  for (let back = 2; back >= 0; back--) {
    const key = addMonths(cur, -back);
    for (const { r, id, date } of dueRecurring(store.meta.recurring || [], key, today, store.month(key), cur)) {
      const e = payWithCredit({ id, amount: r.amount, cat: r.cat, note: r.name, date, paid: false, by: 'auto', at: nowISO(), auto: true, approx: !!r.approx });
      store.commit([{ path: pathOf(date), op: { type: 'autoAdd', expense: e }, label: `tự thêm ${r.name}` }]); // từng khoản để tiền dư tính đúng
    }
  }
}

// Văn bản tóm tắt để gửi qua Zalo / tin nhắn.
export function summaryText(w, c) {
  const s = store.summary(), cl = store.claims();
  const lines = [`${CONFIG.appName} · ${w.owe}: ${money(s.owed)}`];
  if (s.credit) lines.push(`${w.credit} ${money(s.credit)}`);
  for (const e of s.unpaid) lines.push(`• ${label(e)} (${e.date.slice(8, 10)}/${e.date.slice(5, 7)}): ${money(e.amount)}`);
  if (cl.owed) lines.push(`${c.owe}: ${money(cl.owed)}`, ...cl.unpaid.map(e => `• ${label(e)} (${e.date.slice(8, 10)}/${e.date.slice(5, 7)}): ${money(e.amount)}`));
  return lines.join('\n');
}
