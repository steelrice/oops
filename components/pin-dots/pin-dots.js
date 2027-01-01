import { BaseElement, define } from '../base/base-element.js';
// <oops-pin-dots length="6" filled="3" error>
class OopsPinDots extends BaseElement {
  static observedAttributes = ['filled', 'error'];
  attributeChangedCallback() { if (this._ready) this.update(); }
  template() {
    const n = +this.attr('length', 6), f = +this.attr('filled', 0);
    return `<div class="pdots${this.flag('error') ? ' is-error' : ''}" role="status" aria-label="Đã nhập ${f}/${n} số">${Array.from({ length: n }, (_, i) => `<i class="${i < f ? 'f' : ''}"></i>`).join('')}</div>`;
  }
}
define('oops-pin-dots', OopsPinDots);
