// Nhập số tiền hai vợ chồng nộp vào đầu tháng. Thẻ tháng ở màn Hiện tại lấy số này trừ dần thành "còn lại".
import { Page } from '../page.js';
import { sheetLayout } from '../../layouts/page-layout.js';
import { store } from '../../core/store.js';
import { monthStats, fundLeft } from '../../core/ledger.js';
import { money, short, monthShortName, addMonths } from '../../core/format.js';
import { pressKey, amountHTML } from '../../core/amount-input.js';
import { setFund } from '../../core/actions.js';

export class FundSheet extends Page {
  constructor(app, params) {
    super(app, params);
    this.month = params.month;
    this.digits = String(store.funds[this.month] || '');
  }
  get amount() { return +this.digits; }

  quick() {
    const last = store.funds[addMonths(this.month, -1)];
    const opts = [10000000, 15000000, 20000000].filter(v => v !== last).map(v => [v, short(v)]);
    if (last) opts.unshift([last, `Như tháng trước ${short(last)}`]);
    return opts.map(([v, l]) => `<oops-chip data-action="quick" data-v="${v}"${String(v) === this.digits ? ' selected' : ''}>${l}</oops-chip>`).join('');
  }

  previewHTML() {
    const spent = monthStats(store.month(this.month)).total, { carry } = store.fund(this.month), left = fundLeft(this.amount + carry, spent);
    if (!this.amount) return '<p class="t-caption center">Tổng số tiền hai vợ chồng nộp vào tháng này.</p>';
    return `<div class="preview">${carry ? `<div class="sum-row"><span>${carry < 0 ? 'Thiếu' : 'Dư'} ${monthShortName(addMonths(this.month, -1)).toLowerCase()}</span><oops-amount value="${Math.abs(carry)}" sign="${carry < 0 ? '−' : '+'}"${carry < 0 ? ' tone="coral"' : ''}></oops-amount></div>` : ''}<div class="sum-row"><span>Đã chi</span><oops-amount value="${spent}"></oops-amount></div>
      <div class="sum-row"><span>${left < 0 ? 'Chi vượt' : 'Còn lại'}</span><oops-amount value="${Math.abs(left)}" tone="${left < 0 ? 'coral' : 'aqua'}"></oops-amount></div></div>`;
  }

  render() {
    return sheetLayout({
      cls: 'expense-sheet',
      header: `<oops-header left="close" title="${monthShortName(this.month)} nộp vào"></oops-header>`,
      content: `<div class="amt-input num">${amountHTML(this.digits)}</div><div class="scroll-x quick">${this.quick()}</div><div class="preview-wrap mt-4">${this.previewHTML()}</div>`,
      footer: `<oops-keypad mode="amount"></oops-keypad><oops-button size="lg" block icon="check" data-action="confirm"${this.amount ? '' : ' disabled'}>Lưu</oops-button>`,
    });
  }

  refresh() {
    this.$('.amt-input').innerHTML = amountHTML(this.digits);
    this.$('.quick').innerHTML = this.quick();
    this.$('.preview-wrap').innerHTML = this.previewHTML();
    const b = this.$('oops-button[data-action="confirm"]');
    b.toggleAttribute('disabled', !this.amount); b.update();
  }

  bind() {
    this.on('key', ev => { this.digits = pressKey(this.digits, ev.detail.key); this.refresh(); });
    this.on('submit', () => this.onAction('confirm'));
  }
  onStore() {}

  onAction(a, t) {
    if (a === 'close') this.close();
    if (a === 'quick') { this.digits = t.dataset.v; this.refresh(); }
    if (a === 'confirm' && this.amount) {
      const undo = setFund(this.month, this.amount);
      navigator.vibrate?.(12);
      this.close();
      this.app.toast(`${monthShortName(this.month)} nộp vào ${money(this.amount)}`, { undo });
    }
  }
}
