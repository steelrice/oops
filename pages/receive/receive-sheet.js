// "Đã nhận": tích các khoản vợ đã đưa (mặc định tích hết). params.claims: chiều ngược lại, chồng đưa vợ.
import { Page } from '../page.js';
import { sheetLayout } from '../../layouts/page-layout.js';
import { esc } from '../../components/base/base-element.js';
import { store } from '../../core/store.js';
import { session } from '../../core/session.js';
import { words, claimWords } from '../../core/roles.js';
import { planSelected } from '../../core/ledger.js';
import { money } from '../../core/format.js';
import * as actions from '../../core/actions.js';
import { expenseTitle, expenseSub } from '../shared.js';

export class ReceiveSheet extends Page {
  constructor(app, params) {
    super(app, params);
    this.sel = new Set(this.book().unpaid.map(e => e.id));
  }

  book() { return this.params.claims ? store.claims() : store.summary(); }
  words() { return (this.params.claims ? claimWords : words)(session.role); }

  footer() {
    const w = this.words(), p = planSelected(this.book(), [...this.sel]);
    return `<div class="sum-row"><span>Còn lại chưa đưa</span><oops-amount value="${p.remaining}" tone="${p.remaining ? 'coral' : 'aqua'}"></oops-amount></div>
      <oops-button size="lg" block icon="check" data-action="confirm"${p.items.length ? '' : ' disabled'}>${w.receivedAmount(money(p.amount))}</oops-button>
      ${this.params.claims ? '' : '<oops-button variant="ghost" block data-action="other">Số tiền khác…</oops-button>'}`;
  }

  render() {
    const w = this.words(), s = this.book();
    const all = this.sel.size === s.unpaid.length;
    const header = `<div class="sheet-head"><h3>${w.pickTitle}</h3><oops-button variant="link" data-action="toggle-all">${all ? 'Bỏ chọn hết' : 'Chọn hết'}</oops-button></div><p class="t-caption">${w.pickHint}</p>`;
    const content = s.unpaid.map(e => `<oops-check-row eid="${esc(e.id)}" title="${esc(expenseTitle(e))}" sub="${esc(expenseSub(e))}" amount="${e.amount}"${this.sel.has(e.id) ? ' checked' : ''}></oops-check-row>`).join('');
    return sheetLayout({ cls: 'pick-sheet', header, content, footer: this.footer() });
  }

  bind() {
    this.on('check', ev => {
      ev.detail.checked ? this.sel.add(ev.detail.id) : this.sel.delete(ev.detail.id);
      this.$('.page-footer').innerHTML = this.footer();
      const all = this.sel.size === this.book().unpaid.length;
      const tg = this.$('[data-action="toggle-all"]'); tg.textContent = all ? 'Bỏ chọn hết' : 'Chọn hết';
    });
  }

  onStore() {}

  onAction(a) {
    const s = this.book(), w = this.words();
    if (a === 'toggle-all') {
      this.sel = this.sel.size === s.unpaid.length ? new Set() : new Set(s.unpaid.map(e => e.id));
      this.rerender();
    }
    if (a === 'other') { this.close(); this.app.openOther(); }
    if (a === 'confirm') {
      const p = planSelected(s, [...this.sel]);
      const undo = this.params.claims ? actions.payWife(p.items) : actions.receive(p.items, p.amount);
      navigator.vibrate?.(12);
      this.close();
      this.app.toast(`${w.received} ${money(p.amount)}`, { undo });
    }
  }
}
