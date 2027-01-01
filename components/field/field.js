import { BaseElement, define, esc } from '../base/base-element.js';
// Ô nhập có nhãn. <oops-field label="Ghi chú" hint="…"><input …></oops-field>
class OopsField extends BaseElement {
  template() {
    const hint = this.attr('hint');
    // <label> chỉ hợp với ô nhập. Bọc nhóm nút bằng <label> thì bấm lệch sẽ bị chuyển sang nút đầu tiên.
    const isInput = this._slots.default?.some(n => n.matches?.('input, textarea, select')), label = esc(this.attr('label'));
    const [open, close] = isInput ? ['label', 'label'] : [`div role="group" aria-label="${label}"`, 'div'];
    return `<${open} class="field"><span class="t-label">${label}</span><span data-slot="default"></span>${hint ? `<span class="field-hint">${esc(hint)}</span>` : ''}</${close}>`;
  }
}
define('oops-field', OopsField);
