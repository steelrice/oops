import { BaseElement, define, esc } from '../base/base-element.js';
import { short, todayISO } from '../../core/format.js';
// Lịch chi tiêu theo ngày, đậm nhạt theo số tiền.
// <oops-calendar month="2026-12" data='{"2026-12-05":120000}' selected="2026-12-05"> → sự kiện day {date}
class OopsCalendar extends BaseElement {
  template() {
    const key = this.attr('month'), data = this.data('data', {}), sel = this.attr('selected');
    const [y, m] = key.split('-').map(Number);
    const first = new Date(y, m - 1, 1), days = new Date(y, m, 0).getDate();
    const lead = (first.getDay() + 6) % 7; // tuần bắt đầu thứ Hai
    const max = Math.max(1, ...Object.values(data));
    const today = todayISO();
    let cells = '<span></span>'.repeat(lead);
    for (let d = 1; d <= days; d++) {
      const iso = `${key}-${String(d).padStart(2, '0')}`, v = data[iso] || 0;
      const a = v ? 0.15 + 0.75 * (v / max) : 0;
      cells += `<button type="button" class="cal-d${iso === sel ? ' is-sel' : ''}${iso === today ? ' is-today' : ''}" data-date="${iso}" style="${v ? `background:rgba(133,206,209,${a.toFixed(2)})` : ''}"><span>${d}</span>${v ? `<small>${short(v)}</small>` : ''}</button>`;
    }
    return `<div class="cal-h">${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(x => `<span>${x}</span>`).join('')}</div><div class="cal">${cells}</div>`;
  }
  setup() { this.addEventListener('click', e => { const b = e.target.closest('[data-date]'); if (b) this.emit('day', { date: b.dataset.date }); }); }
}
define('oops-calendar', OopsCalendar);
