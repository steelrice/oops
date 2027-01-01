import { BaseElement, define, esc } from '../base/base-element.js';
import { short } from '../../core/format.js';
// Biểu đồ cột theo tháng.
// <oops-bar-chart data='[{"key":"2026-12","label":"T12","value":3200000,"active":true}]' avg="2500000" compact>
//   avg: vẽ đường trung bình chấm chấm. compact: chỉ ghi số trên cột đang chọn và cột cao nhất (hợp khi có 12 cột).
// Chạm cột → sự kiện bar {key}
class OopsBarChart extends BaseElement {
  template() {
    const d = this.data('data', []);
    const max = Math.max(1, ...d.map(x => x.value));
    const avg = +this.attr('avg', 0);
    const compact = this.flag('compact');
    const showV = x => x.value && (!compact || x.active || x.value === max);
    return `<div class="bars${compact ? ' is-compact' : ''}">`
      + d.map(x => `<button type="button" class="bar${x.active ? ' is-active' : ''}${x.value > avg && avg ? ' is-over' : ''}" data-key="${esc(x.key)}" aria-label="${esc(x.label)}: ${short(x.value)}">`
        + `<span class="bar-v">${showV(x) ? short(x.value) : ''}</span><span class="bar-plot"><span class="bar-col" style="height:${Math.max(2, (x.value / max) * 100)}%"></span></span><span class="bar-l">${esc(x.label)}</span></button>`).join('')
      + (avg ? `<span class="bar-avg" style="--avg:${(avg / max).toFixed(3)}"><span>TB ${short(avg)}</span></span>` : '')
      + '</div>';
  }
  setup() { this.addEventListener('click', e => { const b = e.target.closest('[data-key]'); if (b) this.emit('bar', { key: b.dataset.key }); }); }
}
define('oops-bar-chart', OopsBarChart);
