// Thêm / Sửa khoản chi (cùng 1 màn). Gõ đủ số đồng, có phím 000.
import { Page } from '../page.js';
import { sheetLayout } from '../../layouts/page-layout.js';
import { esc } from '../../components/base/base-element.js';
import { store } from '../../core/store.js';
import { LS } from '../../core/storage.js';
import { money, addMonths, todayISO, yesterdayISO, fullDate } from '../../core/format.js';
import { pressKey, amountHTML, suggestAmounts } from '../../core/amount-input.js';
import * as actions from '../../core/actions.js';
import { expenseTitle } from '../shared.js';

function orderedCategories() {
  const count = {};
  for (const m of store.allMonths()) for (const e of m.expenses) count[e.cat] = (count[e.cat] || 0) + 1;
  return store.categories.map((c, i) => ({ ...c, i })).sort((a, b) => (count[b.id] || 0) - (count[a.id] || 0) || a.i - b.i);
}

export class ExpenseSheet extends Page {
  constructor(app, params) {
    super(app, params);
    const e = params.expense;
    this.cats = orderedCategories();
    const last = LS.get('lastCat');
    this.state = e
      ? { digits: String(e.amount), cat: e.cat, date: e.date, note: e.note || '' }
      : { digits: '', cat: this.cats.some(c => c.id === last) ? last : this.cats[0].id, date: todayISO(), note: '' };
  }

  // Số tiền hay dùng, khoản cùng nhóm được tính gấp đôi
  history() {
    const out = [];
    for (const m of store.allMonths()) for (const e of m.expenses) { out.push(e.amount); if (e.cat === this.state.cat) out.push(e.amount); }
    return out;
  }
  suggestHTML() {
    const list = suggestAmounts(this.state.digits, this.history());
    return list.map(v => `<oops-chip data-action="suggest" data-v="${v}">${money(v)}</oops-chip>`).join('');
  }

  render() {
    const e = this.params.expense, s = this.state;
    const t = todayISO(), y = yesterdayISO();
    const other = s.date !== t && s.date !== y;
    const header = `<oops-header left="close" title="${e ? 'Sửa khoản chi' : 'Thêm khoản chi'}">${e ? '<oops-button slot="right" variant="glass" size="sm" icon="trash" label="Xóa khoản này" data-action="delete"></oops-button>' : ''}</oops-header>`;
    const content = `
      <div class="amt-input num" aria-live="polite">${amountHTML(this.state.digits)}</div>
      <div class="suggest">${this.suggestHTML()}</div>
      <div class="scroll-x">${this.cats.map(c => `<oops-chip icon="${esc(c.icon)}" data-action="cat" data-id="${esc(c.id)}"${c.id === s.cat ? ' selected' : ''}>${esc(c.name)}</oops-chip>`).join('')}</div>
      <div class="scroll-x mt-3">
        <oops-chip data-action="date" data-value="${t}"${s.date === t ? ' selected' : ''}>Hôm nay</oops-chip>
        <oops-chip data-action="date" data-value="${y}"${s.date === y ? ' selected' : ''}>Hôm qua</oops-chip>
        <label class="date-pick"><oops-chip icon="cal"${other ? ' selected' : ''}>${other ? fullDate(s.date) : 'Chọn ngày'}</oops-chip><input type="date" class="date-input" value="${s.date}" max="${t}" aria-label="Chọn ngày"></label>
      </div>
      <input class="input note-input mt-3" placeholder="Ghi chú (không bắt buộc)" value="${esc(s.note)}" maxlength="60" enterkeyhint="done" autocomplete="off">`;
    const footer = `<oops-keypad mode="amount"></oops-keypad>
      <oops-button size="lg" block icon="check" data-action="save"${s.digits ? '' : ' disabled'}>${e ? 'Lưu thay đổi' : 'Lưu khoản chi'}</oops-button>`;
    return sheetLayout({ cls: 'expense-sheet', header, content, footer });
  }

  bind() {
    this.on('submit', () => { const b = this.$('oops-button[data-action="save"]'); if (b && !b.hasAttribute('disabled')) this.onAction('save', b); });
    this.on('key', ev => {
      const k = ev.detail.key;
      const d = pressKey(this.state.digits, k);
      this.state.digits = d;
      this.$('.amt-input').innerHTML = amountHTML(this.state.digits);
      this.$('.suggest').innerHTML = this.suggestHTML();
      const btn = this.$('oops-button[data-action="save"]');
      btn.toggleAttribute('disabled', !d); btn.update();
    });
    this.on('input', ev => { if (ev.target.matches('.note-input')) this.state.note = ev.target.value; });
    this.on('change', ev => { if (ev.target.matches('.date-input') && ev.target.value) this.setState({ date: ev.target.value }); });
    this.on('click', ev => { if (ev.target.matches('.date-input')) { try { ev.target.showPicker(); } catch { /* iOS tự mở */ } } });
    this.on('keydown', ev => { if (ev.key === 'Enter' && ev.target.matches('.note-input')) ev.target.blur(); });
  }

  onStore() {} // không vẽ lại khi đang nhập

  onAction(a, t) {
    const e = this.params.expense;
    if (a === 'close') this.close();
    if (a === 'cat') this.setState({ cat: t.dataset.id });
    if (a === 'suggest') { navigator.vibrate?.(8); this.setState({ digits: t.dataset.v }); }
    if (a === 'date') this.setState({ date: t.dataset.value });
    if (a === 'delete') {
      const undo = actions.deleteExpense(e);
      this.close();
      this.app.toast(`Đã xóa ${expenseTitle(e)}`, { undo, icon: 'trash' });
    }
    if (a === 'save') {
      const s = this.state;
      const data = { amount: +s.digits, cat: s.cat, date: s.date, note: s.note.trim() };
      navigator.vibrate?.(12);
      this.close();
      if (e) {
        actions.updateExpense(e, data);
        this.app.toast('Đã lưu thay đổi');
      } else {
        LS.set('lastCat', s.cat);
        const { expense, undo } = actions.addExpense(data);
        const makeRecurring = () => {
          // Biến khoản vừa lưu thành khoản định kỳ, khoản này tính là lần của tháng này.
          const r = actions.saveRecurring({ name: data.note || store.category(data.cat).name, amount: data.amount, cat: data.cat, day: Math.min(+data.date.slice(8, 10), 28), every: 1, start: addMonths(data.date.slice(0, 7), 1), approx: false, active: true });
          this.app.toast(`Tháng sau Oops sẽ gợi ý ${r.name}`, { icon: 'sync' });
        };
        this.app.toast(`Đã lưu ${expenseTitle(expense)} · ${money(expense.amount)}${expense.paid ? ' (trừ tiền dư)' : ''}`, { undo, actions: [{ label: 'Lặp lại hàng tháng', run: makeRecurring }] });
      }
    }
  }
}
