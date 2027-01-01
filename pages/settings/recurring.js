// Khoản định kỳ (màn 26) + sheet thêm/sửa.
import { Page } from '../page.js';
import { pageLayout, sheetLayout } from '../../layouts/page-layout.js';
import { esc } from '../../components/base/base-element.js';
import { store } from '../../core/store.js';
import { money, num, currentMonth, addMonths, monthShortName, todayISO } from '../../core/format.js';
import { nextRecurring } from '../../core/ledger.js';
import { back } from '../../core/router.js';
import * as actions from '../../core/actions.js';

export class RecurringPage extends Page {
  render() {
    const list = store.meta.recurring || [];
    const today = todayISO();
    const ddmm = iso => iso ? `${+iso.slice(8, 10)}/${+iso.slice(5, 7)}` : '';
    // Hàng tháng: "Ngày 1 hàng tháng". Chu kỳ dài: "3 tháng/lần · tới 20/1"
    const cycle = r => (r.every || 1) === 1 ? `Ngày ${r.day} hàng tháng` : `${r.every === 12 ? 'Mỗi năm' : `${r.every} tháng/lần`} · tới ${ddmm(nextRecurring(r, today))}`;
    const header = '<oops-header left="back" title="Khoản định kỳ"><oops-button slot="right" variant="glass" size="sm" icon="plus" label="Thêm khoản định kỳ" data-action="add"></oops-button></oops-header>';
    const content = `
      <p class="lead mt-6">Đến ngày, Oops tự thêm vào <b class="t-strong">Chưa đưa</b>. Số tiền tháng đó khác thì sửa như khoản thường.</p>
      ${list.length ? `<oops-card>${list.map(r => `<oops-list-item icon="${esc(store.category(r.cat).icon)}" title="${esc(r.name)}" sub="${r.active ? cycle(r) : 'Đang tạm dừng'}" value="${r.approx ? '~' : ''}${money(r.amount)}" tone="${r.active ? '' : 'muted'}" data-action="edit" data-id="${esc(r.id)}"></oops-list-item>`).join('')}</oops-card>
`
      : '<oops-empty icon="cal" title="Chưa có khoản định kỳ">Ví dụ: tiền điện, nước, internet. Bấm + để thêm.</oops-empty>'}`;
    return pageLayout({ header, content });
  }
  onAction(a, t) {
    if (a === 'back') back('/settings');
    if (a === 'add') this.app.openSheet(RecurringSheet, {}, { full: true });
    if (a === 'edit') this.app.openSheet(RecurringSheet, { item: (store.meta.recurring || []).find(r => r.id === t.dataset.id) }, { full: true });
  }
}

export class RecurringSheet extends Page {
  constructor(app, params) {
    super(app, params);
    const r = params.item;
    const cur = currentMonth();
    this.state = r ? { every: 1, start: cur, ...r, amountText: num(r.amount) } : { name: '', amountText: '', cat: 'bill', day: 1, every: 1, start: addMonths(cur, 1), approx: false, active: true };
  }
  render() {
    const s = this.state, edit = !!this.params.item;
    const header = `<oops-header left="close" title="${edit ? 'Sửa khoản định kỳ' : 'Khoản định kỳ mới'}">${edit ? '<oops-button slot="right" variant="glass" size="sm" icon="trash" label="Xóa" data-action="delete"></oops-button>' : ''}</oops-header>`;
    const content = `
      <oops-field label="Tên"><input class="input" data-f="name" value="${esc(s.name)}" placeholder="Tiền điện" maxlength="40" autocomplete="off"></oops-field>
      <oops-field label="Số tiền" hint="Nếu mỗi lần một khác, nhập số ước chừng rồi bật nút bên dưới."><input class="input num" data-f="amountText" value="${esc(s.amountText)}" inputmode="numeric" placeholder="450.000" autocomplete="off"></oops-field>
      <oops-field label="Nhóm"><div class="scroll-x">${store.categories.map(c => `<oops-chip icon="${esc(c.icon)}" data-action="cat" data-id="${esc(c.id)}"${c.id === s.cat ? ' selected' : ''}>${esc(c.name)}</oops-chip>`).join('')}</div></oops-field>
      <oops-field label="Ngày"><select class="input" data-f="day">${Array.from({ length: 28 }, (_, i) => `<option value="${i + 1}"${i + 1 === +s.day ? ' selected' : ''}>Ngày ${i + 1}</option>`).join('')}</select></oops-field>
      <oops-field label="Chu kỳ"><select class="input" data-f="every">${[[1, 'Hàng tháng'], [2, '2 tháng 1 lần'], [3, '3 tháng 1 lần'], [6, '6 tháng 1 lần'], [12, 'Mỗi năm']].map(([v, l]) => `<option value="${v}"${v === +s.every ? ' selected' : ''}>${l}</option>`).join('')}</select></oops-field>
      <oops-field label="Bắt đầu từ" hint="Lần đầu Oops tự thêm. Các lần sau cách nhau theo chu kỳ."><select class="input" data-f="start">${[...new Set([s.start, ...Array.from({ length: 13 }, (_, i) => addMonths(currentMonth(), i))])].sort().map(k => `<option value="${k}"${k === s.start ? ' selected' : ''}>${monthShortName(k)}/${k.slice(0, 4)}</option>`).join('')}</select></oops-field>
      <div class="mt-4"><oops-toggle name="approx"${s.approx ? ' checked' : ''}>Số tiền mỗi lần khác nhau</oops-toggle>
      ${edit ? `<oops-toggle name="paused"${s.active ? '' : ' checked'}>Tạm dừng</oops-toggle>` : ''}</div>`;
    const footer = '<oops-button size="lg" block icon="check" data-action="save">Lưu</oops-button>';
    return sheetLayout({ header, content, footer });
  }
  bind() {
    this.on('input', e => {
      const f = e.target.dataset.f;
      if (!f) return;
      if (f === 'amountText') { const d = e.target.value.replace(/\D/g, '').slice(0, 10); e.target.value = d ? num(+d) : ''; }
      this.state[f] = e.target.value;
    });
    this.on('change', e => {
      if (e.target.dataset.f === 'day') this.state.day = +e.target.value;
      if (e.target.dataset.f === 'every') this.state.every = +e.target.value;
      if (e.target.dataset.f === 'start') this.state.start = e.target.value;
      if (e.detail?.name === 'approx') this.state.approx = e.detail.checked;
      if (e.detail?.name === 'paused') this.state.active = !e.detail.checked;
    });
  }
  onStore() {}
  onAction(a, t) {
    const s = this.state;
    if (a === 'close') this.close();
    if (a === 'cat') { s.cat = t.dataset.id; this.el.querySelectorAll('oops-chip[data-action="cat"]').forEach(c => { c.toggleAttribute('selected', c === t); c.update(); }); }
    if (a === 'delete' && confirm(`Xóa khoản định kỳ ${this.params.item.name}? Các khoản đã thêm vẫn giữ.`)) { actions.deleteRecurring(this.params.item); this.close(); }
    if (a === 'save') {
      const amount = +String(s.amountText).replace(/\D/g, '');
      if (!s.name.trim()) return this.$('[data-f="name"]').focus();
      if (!amount) return this.$('[data-f="amountText"]').focus();
      actions.saveRecurring({ id: this.params.item?.id, name: s.name.trim(), amount, cat: s.cat, day: +s.day, every: +s.every || 1, start: s.start, approx: !!s.approx, active: s.active !== false });
      this.close();
      this.app.toast('Đã lưu khoản định kỳ');
    }
  }
}
