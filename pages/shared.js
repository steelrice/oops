// Mảnh dùng chung giữa các màn: dòng khoản chi, xử lý vuốt, gửi tóm tắt.
import { esc } from '../components/base/base-element.js';
import { store } from '../core/store.js';
import { session } from '../core/session.js';
import { words, claimWords, ROLE_NAME } from '../core/roles.js';
import { planSelected } from '../core/ledger.js';
import { dayLabel, timeLabel, monthOf, currentMonth, monthShortName, money } from '../core/format.js';
import * as actions from '../core/actions.js';

// Chọn người giữ tiền tháng này (câu hỏi ở màn Hiện tại và nút chọn trong Cài đặt)
export function chooseHolder(app, month, who) {
  const undo = actions.setHolder(month, who);
  app.toast(`${monthShortName(month)} ${who === 'vo' ? 'vợ' : 'chồng'} giữ tiền`, { undo });
}

export const expenseTitle = e => e.note || store.category(e.cat).name;

export function expenseSub(e) {
  if (e.paid) return e.paidBy === 'credit' ? `${dayLabel(e.date)} · Trừ vào tiền dư` : `${ROLE_NAME[e.paidBy] || ''} đánh dấu · ${timeLabel(e.paidAt)}`;
  const parts = [dayLabel(e.date)];
  if (store.book(e) === 'self') parts.push('Chồng giữ tiền');
  if (monthOf(e.date) < currentMonth()) parts.push(monthShortName(monthOf(e.date)));
  if (e.by && e.by !== session.role && ROLE_NAME[e.by] && e.by !== 'auto') parts.push(`${ROLE_NAME[e.by]} thêm`);
  return parts.join(' · ');
}

export function expenseRow(e, { noSwipe = false } = {}) {
  return `<oops-expense-row eid="${esc(e.id)}" icon="${esc(store.category(e.cat).icon)}" title="${esc(expenseTitle(e))}" sub="${esc(expenseSub(e))}" amount="${e.amount}"`
    + `${e.paid ? ' paid' : ''}${e.auto ? ' tag="Định kỳ"' : ''}${noSwipe ? ' no-swipe' : ''}${store.book(e) === 'self' ? ' no-mark' : ''} right-label="${esc(words(session.role).paid)}"></oops-expense-row>`;
}

// Gắn xử lý chạm / vuốt dòng cho 1 màn.
export function bindRows(page) {
  page.on('row-open', ev => {
    const e = store.findExpense(ev.detail.id);
    if (e) page.app.openExpense(e);
  });
  page.on('row-swipe', ev => {
    const e = store.findExpense(ev.detail.id);
    if (!e) return;
    if (ev.detail.dir === 'left') {
      const undo = actions.deleteExpense(e);
      page.app.toast(`Đã xóa ${expenseTitle(e)}`, { undo, icon: 'trash' });
    } else if (!e.paid && store.book(e) === 'chong') {
      const undo = actions.payWife([e.id]);
      page.app.toast(`Đã đánh dấu ${expenseTitle(e)}`, { undo });
    } else if (!e.paid && store.book(e) === 'vo') {
      const p = planSelected(store.summary(), [e.id]);
      const undo = actions.receive(p.items, p.amount);
      page.app.toast(`Đã đánh dấu ${expenseTitle(e)}`, { undo });
    }
  });
}

// Máy có bảng chia sẻ thì gửi, không thì sao chép: icon và chữ phải khớp việc nút làm
export const summaryAction = () => (navigator.share
  ? { icon: 'share', label: 'Gửi tóm tắt', sub: 'Gửi danh sách chưa đưa qua Zalo, tin nhắn' }
  : { icon: 'copy', label: 'Sao chép tóm tắt', sub: 'Chép danh sách chưa đưa để dán vào tin nhắn' });

export async function shareSummary(app) {
  const text = actions.summaryText(words(session.role), claimWords(session.role));
  try {
    if (navigator.share) await navigator.share({ text });
    else { await navigator.clipboard.writeText(text); app.toast('Đã sao chép tóm tắt'); }
  } catch { /* người dùng bấm hủy */ }
}

export const sumOf = list => list.reduce((s, e) => s + e.amount, 0);
export { money };
