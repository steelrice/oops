import { BaseElement, define, esc } from '../base/base-element.js';
// Dòng có dấu tích tròn (sheet "Đã nhận"). <oops-check-row eid title sub amount checked>
// Sự kiện: check {id, checked}
class OopsCheckRow extends BaseElement {
  template() {
    const on = this.flag('checked');
    return `<button type="button" class="crow${on ? '' : ' is-off'}" role="checkbox" aria-checked="${on}">`
      + `<span class="cb${on ? ' on' : ''}">${on ? '<oops-icon name="check" size="sm"></oops-icon>' : ''}</span>`
      + `<span class="crow-main"><span class="truncate">${esc(this.attr('title'))}</span><span class="crow-sub">${esc(this.attr('sub'))}</span></span>`
      + `<oops-amount value="${esc(this.attr('amount', 0))}" size="md"></oops-amount></button>`;
  }
  setup() {
    this.addEventListener('click', () => {
      this.toggleAttribute('checked', !this.flag('checked'));
      this.update();
      navigator.vibrate?.(6);
      this.emit('check', { id: this.attr('eid'), checked: this.flag('checked') });
    });
  }
}
define('oops-check-row', OopsCheckRow);
