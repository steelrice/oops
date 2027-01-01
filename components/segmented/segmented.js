import { BaseElement, define, esc } from '../base/base-element.js';
// <oops-segmented options="Theo nhóm|Danh sách|Lịch" value="0"> → sự kiện change {value}
class OopsSegmented extends BaseElement {
  template() {
    const v = +this.attr('value', 0);
    return `<div class="seg" role="tablist">${this.attr('options').split('|').map((o, i) => `<button type="button" role="tab" aria-selected="${i === v}" class="${i === v ? 'on' : ''}" data-i="${i}">${esc(o)}</button>`).join('')}</div>`;
  }
  setup() {
    this.addEventListener('click', e => {
      const b = e.target.closest('[data-i]');
      if (b) { this.setAttribute('value', b.dataset.i); this.update(); this.emit('change', { value: +b.dataset.i }); }
    });
  }
}
define('oops-segmented', OopsSegmented);
