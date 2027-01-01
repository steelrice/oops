// "Số khác": nhập số tiền thực nhận. Trừ khoản cũ nhất trước, báo thiếu hoặc dư.
import { Page } from '../page.js';
import { sheetLayout } from '../../layouts/page-layout.js';
import { esc } from '../../components/base/base-element.js';
import { store } from '../../core/store.js';
import { session } from '../../core/session.js';
import { words } from '../../core/roles.js';
import { planAmount } from '../../core/ledger.js';
import { money, short } from '../../core/format.js';
import { pressKey, amountHTML } from '../../core/amount-input.js';
import * as actions from '../../core/actions.js';
import { expenseTitle } from '../shared.js';

export class OtherAmountSheet extends Page {
  constructor(app, params) {
    super(app, params);
    // Đưa trước: không có số gợi ý sẵn, chọn chip hoặc tự gõ
    this.digits = params.advance ? '' : String(store.summary().owed || '');
  }
  get amount() { return +this.digits; }

  previewHTML() {
    const s = store.summary(), a = this.amount;
    if (!a) return `<p class="t-caption">${this.params.advance ? 'Số này thành tiền dư. Khoản chi ghi sau sẽ tự trừ vào đây.' : 'Nhập số tiền thực nhận.'}</p>`;
    const p = planAmount(s, a);
    const names = p.items.map(id => expenseTitle(s.unpaid.find(e => e.id === id)));
    return `<div class="preview">
      ${s.unpaid.length ? `<div class="t-label">Sẽ đánh dấu đã đưa</div>
      <p class="preview-items">${names.length ? esc(names.join(', ')) : 'Chưa đủ cho khoản nào. Số tiền vẫn được trừ vào tổng.'}</p>` : ''}
      ${p.credit ? `<div class="sum-row"><span>Dư, trừ vào khoản chi sau</span><oops-amount value="${p.credit}" sign="+" tone="aqua"></oops-amount></div>`
        : `<div class="sum-row"><span>${p.remaining ? 'Sau lần này còn cần đưa' : 'Vừa đủ'}</span><oops-amount value="${p.remaining}" tone="${p.remaining ? 'coral' : 'aqua'}"></oops-amount></div>`}
    </div>`;
  }

  quick() {
    const owed = store.summary().owed;
    // Gợi ý thêm số của lần nhận gần nhất (thường mỗi tháng đưa cùng 1 số)
    const last = store.allMonths().flatMap(m => m.receipts).sort((a, b) => b.at.localeCompare(a.at))[0]?.amount;
    const base = this.params.advance ? [[1000000, '1tr'], [2000000, '2tr'], [3000000, '3tr'], [5000000, '5tr']] : [[owed, `Đủ ${short(owed)}`], [1000000, '1tr'], [2000000, '2tr']];
    if (last && !base.some(([v]) => v === last)) base.splice(this.params.advance ? 0 : 1, 0, [last, `Như lần trước ${short(last)}`]);
    const opts = base.filter(([v]) => v > 0).slice(0, 4);
    return opts.map(([v, l]) => `<oops-chip data-action="quick" data-v="${v}"${String(v) === this.digits ? ' selected' : ''}>${l}</oops-chip>`).join('');
  }

  render() {
    const w = words(session.role);
    const header = `<oops-header left="close" title="${this.params.advance ? w.advanceTitle : w.otherTitle}"></oops-header>`;
    const content = `<div class="amt-input num">${amountHTML(this.digits)}</div><div class="scroll-x quick">${this.quick()}</div><div class="preview-wrap mt-4">${this.previewHTML()}</div>`;
    const footer = `<oops-keypad mode="amount"></oops-keypad><oops-button size="lg" block icon="check" data-action="confirm"${this.amount ? '' : ' disabled'}>${w.receivedAmount(money(this.amount))}</oops-button>`;
    return sheetLayout({ cls: 'expense-sheet', header, content, footer });
  }

  refresh() {
    const w = words(session.role);
    this.$('.amt-input').innerHTML = amountHTML(this.digits);
    this.$('.quick').innerHTML = this.quick();
    this.$('.preview-wrap').innerHTML = this.previewHTML();
    const b = this.$('oops-button[data-action="confirm"]');
    b.toggleAttribute('disabled', !this.amount);
    b._slots = { default: [document.createTextNode(w.receivedAmount(money(this.amount)))] };
    b.update();
  }

  bind() {
    this.on('submit', () => { const b = this.$('oops-button[data-action="confirm"]'); if (b && !b.hasAttribute('disabled')) this.onAction('confirm', b); });
    this.on('key', ev => {
      const k = ev.detail.key;
      this.digits = pressKey(this.digits, k);
      this.refresh();
    });
  }
  onStore() {}

  onAction(a, t) {
    if (a === 'close') this.close();
    if (a === 'quick') { this.digits = t.dataset.v; this.refresh(); }
    if (a === 'confirm') {
      const p = planAmount(store.summary(), this.amount);
      const undo = actions.receive(p.items, p.amount);
      navigator.vibrate?.(12);
      this.close();
      const w = words(session.role), advance = p.credit === p.amount; // trước đó không nợ gì
      this.app.toast(advance ? `${w.advance} ${money(p.amount)}` : `${w.received} ${money(p.amount)}${p.credit ? ` · dư ${money(p.credit)}` : ''}`, { undo });
    }
  }
}
