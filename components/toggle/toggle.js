import { BaseElement, define, esc } from '../base/base-element.js';
// <oops-toggle name="approx" checked>Số tiền mỗi tháng khác nhau</oops-toggle> → sự kiện change {checked}
class OopsToggle extends BaseElement {
  template() {
    const on = this.flag('checked');
    return `<button type="button" class="tgl-row" role="switch" aria-checked="${on}"><span class="tgl-label" data-slot="default"></span><span class="tgl${on ? ' on' : ''}"></span></button>`;
  }
  setup() {
    this.addEventListener('click', () => { this.toggleAttribute('checked', !this.flag('checked')); this.update(); this.emit('change', { name: this.attr('name'), checked: this.flag('checked') }); });
  }
  get checked() { return this.flag('checked'); }
}
define('oops-toggle', OopsToggle);
