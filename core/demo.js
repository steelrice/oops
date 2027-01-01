// Dữ liệu mẫu cho chế độ dùng thử. PIN: chồng 111111, vợ 222222.
// Sinh ~2 năm chi tiêu giống thật (cố định, lần nào tạo cũng ra cùng số liệu):
// tháng cũ đã đưa đủ, tháng trước đưa 1 phần, tháng này phần lớn chưa đưa.
import { LocalApi } from './local-api.js';
import { setup } from './session.js';
import { currentMonth, addMonths, todayISO, localISO } from './format.js';
import { DEFAULT_CATEGORIES } from '../config/categories.js';

const MONTHS = 24; // 2 năm tính tới tháng này

// Số ngẫu nhiên có hạt giống → dữ liệu ổn định
let seed = 20261204;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const pick = list => list[Math.floor(rnd() * list.length)];
const between = (a, b, step = 1000) => Math.round((a + rnd() * (b - a)) / step) * step;

const FOOD = ['Cà phê', 'Bún bò', 'Phở sáng', 'Cơm trưa', 'Trà sữa', 'Lẩu cuối tuần', 'Gọi đồ ăn', 'Bánh mì', 'Ăn tối ngoài', 'Nướng với bạn'];
const MARKET = ['Đi chợ', 'Siêu thị', 'Đi chợ tuần', 'Mua rau, thịt', 'Bách hóa Xanh', 'Coopmart'];
const MOVE = [['Đổ xăng', 60000, 150000], ['Đổ xăng', 60000, 150000], ['Gửi xe', 5000, 30000], ['Grab', 35000, 180000], ['Thay nhớt', 120000, 250000]];
const SHOP = [['Quần áo', 250000, 900000], ['Mỹ phẩm', 150000, 700000], ['Shopee', 80000, 500000], ['Đồ dùng nhà', 100000, 600000], ['Giày', 400000, 1200000]];
const HEALTH = [['Thuốc cảm', 50000, 200000], ['Khám răng', 300000, 900000], ['Vitamin', 150000, 450000], ['Khám tổng quát', 600000, 1500000]];
const GIFT = [['Mừng cưới', 500000, 1000000], ['Sinh nhật mẹ', 300000, 800000], ['Thăm ốm', 200000, 500000], ['Quà Tết', 1000000, 3000000]];

export async function seedDemo() {
  localStorage.removeItem('oops:demo:fs');
  seed = 20261204;
  const api = new LocalApi();
  const cur = currentMonth(), today = todayISO();
  const at = new Date().toISOString();
  let n = 0;
  const pad = d => String(d).padStart(2, '0');
  const keys = Array.from({ length: MONTHS }, (_, i) => addMonths(cur, i - MONTHS + 1));
  const files = Object.fromEntries(keys.map(k => [k, { month: k, expenses: [], receipts: [], autoAdded: [] }]));

  for (const k of keys) {
    const m = +k.slice(5), days = new Date(+k.slice(0, 4), m, 0).getDate();
    const list = files[k].expenses;
    const add = (amount, cat, note, day, extra = {}) => {
      const date = `${k}-${pad(Math.min(day, days))}`;
      if (date > today) return;
      list.push({ id: `e_demo${n++}`, amount, cat, note, date, by: rnd() < 0.85 ? 'chong' : 'vo', at, paid: false, ...extra, ...(extra.auto ? { by: 'auto' } : {}) });
    };
    // Tiền nhà: thuê nhà, điện (mùa hè cao), nước, mạng
    add(5000000, 'bill', 'Tiền thuê nhà', 1, { id: `rec_rent_${k}`, auto: true });
    add(between(m >= 5 && m <= 8 ? 900000 : 450000, m >= 5 && m <= 8 ? 1400000 : 750000, 100), 'bill', 'Tiền điện', 5, { id: `rec_power_${k}`, auto: true });
    add(between(110000, 190000, 100), 'bill', 'Tiền nước', 6);
    add(250000, 'bill', 'Internet', 10, { id: `rec_net_${k}`, auto: true });
    if ((m - 1) % 3 === 0) add(between(280000, 420000), 'gas', 'Bảo dưỡng xe', 20, { id: `rec_service_${k}`, auto: true }); // 3 tháng/lần
    // Đi chợ mỗi tuần
    for (let w = 0; w < 4; w++) add(between(280000, 950000), 'market', pick(MARKET), 2 + w * 7 + Math.floor(rnd() * 3));
    // Ăn uống
    for (let i = 0, c = 5 + Math.floor(rnd() * 6); i < c; i++) { const note = pick(FOOD); add(note.includes('Lẩu') || note.includes('Nướng') || note.includes('tối') ? between(300000, 750000) : between(30000, 140000), 'food', note, 1 + Math.floor(rnd() * days)); }
    // Đi lại
    for (let i = 0, c = 3 + Math.floor(rnd() * 3); i < c; i++) { const [note, a, b] = pick(MOVE); add(between(a, b), 'gas', note, 1 + Math.floor(rnd() * days)); }
    // Mua sắm, sức khỏe, quà: thỉnh thoảng
    for (let i = 0, c = Math.floor(rnd() * 3); i < c; i++) { const [note, a, b] = pick(SHOP); add(between(a, b), 'shop', note, 1 + Math.floor(rnd() * days)); }
    if (rnd() < 0.45) { const [note, a, b] = pick(HEALTH); add(between(a, b), 'health', note, 1 + Math.floor(rnd() * days)); }
    if (m === 1 || m === 2) add(between(1500000, 3000000, 100000), 'gift', 'Quà Tết, lì xì', 20);
    else if (rnd() < 0.35) { const [note, a, b] = pick(GIFT.slice(0, 3)); add(between(a, b, 100000), 'gift', note, 1 + Math.floor(rnd() * days)); }
    if (rnd() < 0.15) add(between(100000, 600000), 'other', pick(['Cắt tóc', 'Sửa điện thoại', 'Phí ngân hàng']), 1 + Math.floor(rnd() * days));
    list.sort((a, b) => a.date.localeCompare(b.date));
  }

  // Vợ đưa tiền đầu tháng sau cho cả tháng trước (thỉnh thoảng làm tròn lên → có tiền dư)
  const pay = (k, items, amount, day) => {
    const id = `r_demo_${k}_${n++}`;
    const date = `${k}-${pad(day)}`;
    files[k].receipts.push({ id, amount, items: items.map(e => e.id), by: 'vo', at: `${date}T20:00:00.000Z` });
    for (const e of items) Object.assign(e, { paid: true, paidAt: `${date}T20:00:00.000Z`, paidBy: 'vo', receipt: id });
  };
  for (let i = 0; i < keys.length - 2; i++) {
    const items = files[keys[i]].expenses;
    const sum = items.reduce((s, e) => s + e.amount, 0);
    pay(keys[i + 1], items, sum, 2 + Math.floor(rnd() * 4));
  }
  // Tháng trước: mới đưa các khoản đến ngày 20
  const last = files[keys[keys.length - 2]].expenses.filter(e => +e.date.slice(8) <= 20);
  pay(cur, last, last.reduce((s, e) => s + e.amount, 0), Math.min(3, +today.slice(8)));
  // Tháng này đánh dấu các khoản định kỳ đã có
  files[cur].autoAdded = files[cur].expenses.filter(e => e.auto).map(e => e.id);

  for (const k of keys) await api.put(`data/${k}.json`, files[k]);
  await api.put('meta.json', {
    // Tháng này chưa trả lời → màn Hiện tại sẽ hỏi
    holders: { [keys.at(-2)]: 'vo' },
    funds: { [keys.at(-2)]: 15000000 },
    categories: DEFAULT_CATEGORIES,
    recurring: [
      { id: 'rent', name: 'Tiền thuê nhà', amount: 5000000, cat: 'bill', day: 1, every: 1, start: keys[0], approx: false, active: true },
      { id: 'power', name: 'Tiền điện', amount: 600000, cat: 'bill', day: 5, every: 1, start: keys[0], approx: true, active: true },
      { id: 'net', name: 'Internet', amount: 250000, cat: 'bill', day: 10, every: 1, start: keys[0], approx: false, active: true },
      { id: 'service', name: 'Bảo dưỡng xe', amount: 350000, cat: 'gas', day: 20, every: 3, start: keys[0], approx: true, active: true },
      { id: 'netflix', name: 'Netflix', amount: 260000, cat: 'shop', day: 15, every: 1, start: cur, approx: false, active: true },
    ],
  });
  const ago = h => new Date(Date.now() - h * 3600e3).toISOString();
  const it = (id, text, price = 0, doneBy = null) => ({ id, text, price, done: !!doneBy, doneBy, doneAt: doneBy ? ago(2) : null });
  await api.put('notes.json', { notes: [
    { id: 'n_market', title: 'Đi siêu thị', pinned: true, at: ago(1), by: 'vo', items: [
      it('i1', 'Sữa tắm', 180000), it('i2', 'Trứng gà'), it('i3', 'Giấy vệ sinh', 120000), it('i4', 'Nước giặt', 230000),
      it('i5', 'Rau cải'), it('i6', 'Thịt bò', 350000, 'vo'), it('i7', 'Gạo', 0, 'chong') ] },
    { id: 'n_month', title: 'Việc tháng 12', pinned: false, at: ago(26), by: 'chong', items: [
      it('j1', 'Đóng học phí bơi', 800000), it('j2', 'Đổi dầu xe'), it('j3', 'Gửi quà sinh nhật mẹ', 0, 'vo') ] },
    { id: 'n_fix', title: 'Sửa nhà', pinned: false, at: ago(24 * 9), by: 'chong', items: [
      it('k1', 'Thay bóng đèn bếp', 0, 'chong'), it('k2', 'Sửa vòi nước', 150000, 'chong') ] },
  ] });
  const day = n => localISO(new Date(Date.now() - n * 86400e3));
  await api.put('fridge.json', { seen: [], items: [
    ['meat', 'dt', 3, 6], ['chicken', 'dt', 1, 10], ['mince', 'dd', 2, 3], ['shrimp', 'dd', 1, 8], ['ribs', 'dd', 3, 5], ['tub', 'c1', 2, 20], ['milk', 'kt', 3, 1],
    ['can', 'kt', 2, 9], ['wing', 'kg', 6, 4], ['greens', 'hr', 2, 2], ['carrot', 'hr', 3, 2], ['egg', 'k1', 6, 3], ['bottle', 'k2', 3, 9],
  ].map(([food, zone, qty, ago]) => ({ food, zone, qty, date: day(ago), by: 'vo' })) });
  const exp = new Date(); exp.setDate(exp.getDate() + 12);
  await setup({ token: 'demo', pins: { chong: '111111', vo: '222222' }, expires: exp.toISOString() });
}
