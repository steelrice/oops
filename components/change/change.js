import { BaseElement, define, esc } from '../base/base-element.js';
// Nhãn tăng/giảm chi tiêu. <oops-change dir="up|down|flat" text="↑ 12%" note="so cùng kỳ tháng trước">
// Chi tăng → san hô (cần để ý), giảm → xanh (tốt), ngang → xám.
class OopsChange extends BaseElement {
  template() {
    const dir = this.attr('dir');
    if (!dir) return '';
    const note = this.attr('note');
    return `<span class="chg chg-${esc(dir)}">${esc(this.attr('text'))}</span>${note ? `<span class="chg-note">${esc(note)}</span>` : ''}`;
  }
}
define('oops-change', OopsChange);
