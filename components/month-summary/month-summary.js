import { BaseElement, define, esc } from '../base/base-element.js';
import { money, short } from '../../core/format.js';
// Thẻ tổng quan tháng trên màn chính. Luôn có hai cột: còn lại (số lớn) và đã chi (số nhỏ). Chạm → mở chi tiết tháng.
// fund = tiền nộp đầu tháng, carry = dư tháng trước (âm = thiếu). Không có cả hai: cột trái là nút nhập (data-action="fund").
// <oops-month-summary href="#/month/2026-12" label="Tháng 12" total="1450000" fund="15000000" carry="500000" carry-label="Dư tháng 11"
//   dir="down" change="↓ 12%" note="so với cùng kỳ"
//   data='[{"name":"Hóa đơn","icon":"bulb","value":700000,"color":"var(--chart-1)"}]'>
class OopsMonthSummary extends BaseElement {
  template() {
    const d = this.data('data', []), total = +this.attr('total', 0);
    const paid = +this.attr('fund', 0), carry = +this.attr('carry', 0), tracked = !!(paid || carry), left = paid + carry - total;
    const leftCol = tracked
      ? `<span class="msum-label">${left < 0 ? 'Chi vượt' : 'Còn lại'}</span><oops-amount size="lg" value="${Math.abs(left)}"${left < 0 ? ' tone="coral"' : ''}></oops-amount>`
      : `<span class="msum-label">Còn lại</span><span class="msum-enter" role="button" tabindex="0" data-action="fund"><oops-icon name="plus" size="sm"></oops-icon>Nhập tiền nộp</span>`;
    const parts = [paid ? `<span>Nộp vào <b class="num">${money(paid)}</b></span>` : '',
      carry ? `<span>${esc(this.attr('carry-label'))} <b class="num">${carry < 0 ? '−' : '+'}${money(Math.abs(carry))}</b></span>` : ''].join('');
    const bars = d.map(x => `<span style="flex:${x.value} 0 0;background:${esc(x.color)}"></span>`).join('');
    const rest = tracked && left > 0 ? `<span class="msum-left" style="flex:${left} 0 0"></span>` : '';
    return `<a class="msum" href="${esc(this.attr('href'))}">
      <span class="msum-head"><span class="t-label">${esc(this.attr('label'))}</span><span class="msum-more">Chi tiết<oops-icon name="right" size="sm"></oops-icon></span></span>
      <span class="msum-cols">
        <span class="msum-col">${leftCol}</span>
        <span class="msum-col msum-col-spent"><span class="msum-label">Đã chi</span><oops-amount value="${total}"></oops-amount></span>
      </span>
      <span class="msum-bar">${bars + rest || '<span class="msum-left" style="flex:1"></span>'}</span>
      ${parts ? `<span class="msum-spent">${parts}</span>` : ''}
      ${d.length ? `<span class="msum-legend">${d.slice(0, 3).map(x => `<span class="msum-item"><i style="background:${esc(x.color)}"></i>${esc(x.name)}<b class="num">${short(x.value)}</b></span>`).join('')}${d.length > 3 ? `<span class="msum-item tone-soft">+${d.length - 3} nhóm</span>` : ''}</span>` : ''}
      ${this.attr('dir') ? `<span class="msum-change"><oops-change dir="${esc(this.attr('dir'))}" text="${esc(this.attr('change'))}"></oops-change>${esc(this.attr('note'))}</span>` : ''}
    </a>`;
  }
}
define('oops-month-summary', OopsMonthSummary);
