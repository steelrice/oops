import { BaseElement, define, esc } from '../base/base-element.js';
import { num } from '../../core/format.js';
// <oops-amount value="790000" size="hero|lg|md|sm" tone="muted|coral|aqua" sign="+">
class OopsAmount extends BaseElement {
  static observedAttributes = ['value'];
  attributeChangedCallback() { if (this._ready) this.update(); }
  template() {
    const tone = this.attr('tone');
    return `<span class="amount amount-${esc(this.attr('size', 'md'))} num${tone ? ` tone-${esc(tone)}` : ''}">${esc(this.attr('sign'))}${num(+this.attr('value', 0))}<sup>₫</sup></span>`;
  }
}
define('oops-amount', OopsAmount);
