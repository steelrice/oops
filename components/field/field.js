import { BaseElement, define, esc } from '../base/base-element.js';
// Ô nhập có nhãn. <oops-field label="Ghi chú" hint="…"><input …></oops-field>
class OopsField extends BaseElement {
  template() {
    const hint = this.attr('hint');
    return `<label class="field"><span class="t-label">${esc(this.attr('label'))}</span><span data-slot="default"></span>${hint ? `<span class="field-hint">${esc(hint)}</span>` : ''}</label>`;
  }
}
define('oops-field', OopsField);
