// Toàn bộ luật tiền nằm ở đây. Hàm thuần: không đụng giao diện, không gọi mạng. Có test ở tests/.
export const emptyMonth = key => ({ month: key, expenses: [], receipts: [], autoAdded: [] });
const sum = list => list.reduce((s, x) => s + (x.amount || 0), 0);
const byDate = (a, b) => (a.date + (a.at || '')).localeCompare(b.date + (b.at || ''));

// Áp 1 thao tác lên file tháng. Lặp lại cùng thao tác không làm sai dữ liệu.
export function applyOp(doc, op) {
  if (op.type === 'replace') return structuredClone(op.doc);
  const d = structuredClone(doc);
  d.expenses ||= []; d.receipts ||= []; d.autoAdded ||= [];
  switch (op.type) {
    case 'add':
      if (!d.expenses.some(e => e.id === op.expense.id)) d.expenses.push(op.expense);
      break;
    case 'autoAdd':
      if (!d.autoAdded.includes(op.expense.id)) { d.autoAdded.push(op.expense.id); d.expenses.push(op.expense); }
      break;
    case 'skipRecurring':
      if (!d.autoAdded.includes(op.id)) d.autoAdded.push(op.id);
      break;
    case 'unskipRecurring':
      d.autoAdded = d.autoAdded.filter(id => id !== op.id || d.expenses.some(e => e.id === id));
      break;
    case 'update': {
      const e = d.expenses.find(x => x.id === op.id);
      if (e) Object.assign(e, op.patch);
      break;
    }
    case 'delete':
      d.expenses = d.expenses.filter(e => e.id !== op.id);
      break;
    case 'addReceipt':
      if (!d.receipts.some(r => r.id === op.receipt.id)) d.receipts.push(op.receipt);
      break;
    case 'removeReceipt':
      d.receipts = d.receipts.filter(r => r.id !== op.id);
      break;
    case 'markPaid':
      for (const e of d.expenses) if (op.ids.includes(e.id) && !e.paid) Object.assign(e, { paid: true, paidAt: op.at, paidBy: op.by, receipt: op.receipt, ...(op.book ? { book: op.book } : {}) });
      break;
    case 'unmarkIds':
      for (const e of d.expenses) if (op.ids.includes(e.id)) { e.paid = false; delete e.paidAt; delete e.paidBy; delete e.receipt; delete e.book; }
      break;
    case 'unmarkReceipt':
      for (const e of d.expenses) if (e.receipt === op.receipt) { e.paid = false; delete e.paidAt; delete e.paidBy; delete e.receipt; delete e.book; }
      break;
  }
  return d;
}

// Ai giữ tiền tháng key ('vo' | 'chong'): theo câu trả lời của tháng đó, chưa trả lời thì như tháng gần nhất trước nó, mặc định vợ.
export function holderOf(holders = {}, key) {
  const last = Object.keys(holders).filter(k => k <= key).sort().at(-1);
  return last ? holders[last] : 'vo';
}
// Khoản này thuộc sổ nào:
// 'vo'    vợ cần đưa chồng (tháng vợ giữ tiền)
// 'chong' chồng cần đưa vợ (tháng chồng giữ tiền mà vợ ghi, tức vợ đã bỏ tiền ra chi)
// 'self'  chồng tự chi từ tiền đang giữ, không ai nợ ai
// Đã đưa rồi thì giữ nguyên sổ lúc đưa, dù sau đó có đổi người giữ tiền.
export function bookOf(e, holders) {
  if (e.paid) return e.book || 'vo';
  if (holderOf(holders, e.date.slice(0, 7)) === 'vo') return 'vo';
  return e.by === 'vo' && !e.auto ? 'chong' : 'self'; // khoản định kỳ tự thêm: chồng trả từ tiền đang giữ
}
// Sổ chồng cần đưa vợ. Chỉ đưa đúng từng khoản nên không có tiền dư.
export function claims(months, holders = {}) {
  const list = months.flatMap(m => m.expenses || []).filter(e => bookOf(e, holders) === 'chong').sort(byDate);
  const unpaid = list.filter(e => !e.paid), owed = sum(unpaid);
  return { owed, balance: owed, slack: 0, credit: 0, unpaid, paid: list.filter(e => e.paid).reverse() };
}

// Số dư chung của mọi tháng.
export function summarize(months, holders = {}) {
  const expenses = months.flatMap(m => m.expenses || []).filter(e => bookOf(e, holders) === 'vo');
  const receipts = months.flatMap(m => m.receipts || []);
  const spent = sum(expenses), received = sum(receipts);
  const balance = spent - received;
  const unpaid = expenses.filter(e => !e.paid).sort(byDate);
  const unpaidTotal = sum(unpaid);
  const owed = Math.max(0, balance);
  return {
    spent, received, balance, owed,
    credit: Math.max(0, -balance),
    unpaid, unpaidTotal,
    slack: Math.max(0, unpaidTotal - owed), // phần của các khoản chưa đưa đã được trả trước (tiền dư cũ)
    paid: expenses.filter(e => e.paid).sort(byDate).reverse(),
  };
}

// Vợ đưa đúng các khoản được tích.
export function planSelected(s, ids) {
  const items = s.unpaid.filter(e => ids.includes(e.id));
  const amount = Math.max(0, sum(items) - s.slack);
  const after = s.balance - amount;
  return { amount, items: items.map(e => e.id), remaining: Math.max(0, after), credit: Math.max(0, -after) };
}

// Vợ đưa một số tiền bất kỳ: trừ khoản cũ nhất trước, khoản nào đủ tiền mới thành "đã đưa".
export function planAmount(s, amount) {
  let pool = amount + s.slack;
  const items = [];
  for (const e of s.unpaid) {
    if (pool < e.amount) break;
    pool -= e.amount; items.push(e.id);
  }
  const after = s.balance - amount;
  return { amount, items, remaining: Math.max(0, after), credit: Math.max(0, -after) };
}

// Khoản đã "trừ tiền dư" mà tiền dư không còn đủ (vd. hoàn tác lần nhận tiền, sửa tăng số tiền).
// Trả về các khoản cần đưa lại về Chưa đưa, khoản mới nhất trước, đến khi tổng đã đưa ≤ tổng đã nhận.
export function creditOverrun(months) {
  const expenses = months.flatMap(m => m.expenses || []).filter(e => e.book !== 'chong');
  const received = sum(months.flatMap(m => m.receipts || []));
  let paid = sum(expenses.filter(e => e.paid));
  const out = [];
  for (const e of expenses.filter(e => e.paid && e.paidBy === 'credit').sort(byDate).reverse()) {
    if (paid <= received) break;
    paid -= e.amount; out.push(e);
  }
  return out;
}

// ---- Khoản định kỳ ----
// r = { id, name, amount, cat, day, every (số tháng/lần, mặc định 1), start ('YYYY-MM' lần đầu), active }
export const monthsBetween = (a, b) => (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(5, 7) - +a.slice(5, 7));
const daysIn = key => new Date(+key.slice(0, 4), +key.slice(5, 7), 0).getDate();
export const recurringDate = (r, key) => `${key}-${String(Math.min(r.day, daysIn(key))).padStart(2, '0')}`;
export function isDueMonth(r, key, fallbackStart) {
  const diff = monthsBetween(r.start || fallbackStart || key, key);
  return diff >= 0 && diff % (r.every || 1) === 0;
}
// Các khoản cần tự thêm vào tháng key: đến hạn, đã tới ngày, chưa thêm (kể cả đã thêm rồi bị xóa).
export function dueRecurring(list, key, today, doc, fallbackStart) {
  const done = new Set([...(doc.autoAdded || []), ...(doc.expenses || []).map(e => e.id)]);
  return list.filter(r => r.active && isDueMonth(r, key, fallbackStart))
    .map(r => ({ r, id: `rec_${r.id}_${key}`, date: recurringDate(r, key) }))
    .filter(x => x.date <= today && !done.has(x.id));
}
// Lần thêm kế tiếp (ngày ISO) tính từ hôm nay
export function nextRecurring(r, today) {
  const cur = today.slice(0, 7);
  for (let i = 0; i < 24; i++) {
    const d = new Date(+cur.slice(0, 4), +cur.slice(5, 7) - 1 + i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (isDueMonth(r, key, cur) && recurringDate(r, key) >= today) return recurringDate(r, key);
  }
  return null;
}

// ---- So sánh chi tiêu ----
// Tổng chi của tháng tính đến ngày `day` (để so cùng kỳ khi tháng đang chạy)
export function totalUpTo(doc, day) {
  return sum((doc.expenses || []).filter(e => +e.date.slice(8, 10) <= day));
}
// So 2 kỳ: { pct, dir: 'up' | 'down' | 'flat' | null, text }. Chênh dưới 5% coi như ngang.
export const FLAT_PCT = 5;
export function compare(now, before) {
  if (!before) return { pct: null, dir: null, text: '—' };
  const pct = Math.round(((now - before) / before) * 100);
  if (Math.abs(pct) < FLAT_PCT) return { pct, dir: 'flat', text: '≈ ngang' };
  return { pct, dir: pct > 0 ? 'up' : 'down', text: `${pct > 0 ? '↑' : '↓'} ${Math.abs(pct)}%` };
}
// Tháng key so với tháng trước. Tháng đang chạy thì so cùng kỳ (từ ngày 1 tới hôm nay).
export function compareMonth(doc, prevDoc, today, key = doc.month) {
  const running = key === today.slice(0, 7);
  const day = running ? +today.slice(8, 10) : 31;
  return { ...compare(totalUpTo(doc, day), totalUpTo(prevDoc, day)), samePeriod: running };
}

// Tiền nộp đầu tháng trừ mọi khoản đã chi trong tháng, bất kể ai chi, đã đưa hay chưa. Âm = chi vượt.
export const fundLeft = (fund, spent) => fund - spent;
// Quỹ của tháng: tiền nộp vào + phần dư (carry > 0) hoặc phần thiếu do chi vượt (carry < 0) của các tháng trước.
// Tháng không nộp hoặc chưa nhập thì không phát sinh thiếu mới: chỉ tiêu bớt tiền dư, còn phần thiếu cũ giữ nguyên.
// tracked = tháng này có số còn lại để hiện hay không.
// Tính lại từ tháng đầu tiên có nộp, nên sửa khoản chi cũ thì số dư tự đúng theo. spentOf(key) = tổng chi của tháng.
export function fundOf(key, funds, spentOf) {
  const next = k => { const [y, m] = k.split('-').map(Number); return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`; };
  let carry = 0;
  const first = Object.keys(funds).filter(k => funds[k] > 0).sort()[0];
  if (first) for (let k = first; k < key; k = next(k)) {
    const left = fundLeft(carry + (funds[k] || 0), spentOf(k));
    carry = funds[k] > 0 ? left : carry > 0 ? Math.max(0, left) : carry;
  }
  const fund = funds[key] || 0, left = fundLeft(fund + carry, spentOf(key));
  return { fund, carry, left, tracked: fund > 0 || (carry > 0 && left >= 0) };
}

// Thống kê 1 tháng.
// unpaid: vợ còn cần đưa · toWife: chồng còn cần đưa vợ · self: chồng tự chi · byWife: mọi khoản thuộc sổ chồng đưa vợ
export function monthStats(doc, holders = {}) {
  const ex = doc.expenses || [];
  const inBook = b => ex.filter(e => bookOf(e, holders) === b);
  const byCat = {};
  for (const e of ex) byCat[e.cat] = (byCat[e.cat] || 0) + e.amount;
  const byDay = {};
  for (const e of ex) byDay[e.date] = (byDay[e.date] || 0) + e.amount;
  return { total: sum(ex), count: ex.length, unpaid: sum(inBook('vo').filter(e => !e.paid)), toWife: sum(inBook('chong').filter(e => !e.paid)), self: sum(inBook('self')), byWife: sum(inBook('chong')), byCat, byDay };
}
