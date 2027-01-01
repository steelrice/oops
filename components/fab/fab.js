import { BaseElement, define, esc } from '../base/base-element.js';
// Nút + tròn kính Aqua. <oops-fab label="Thêm">
class OopsFab extends BaseElement {
  template() { return `<button type="button" class="fab" aria-label="${esc(this.attr('label', 'Thêm'))}"><oops-icon name="plus" size="lg"></oops-icon></button>`; }
}
define('oops-fab', OopsFab);
