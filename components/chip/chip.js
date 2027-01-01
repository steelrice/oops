import { BaseElement, define, esc } from '../base/base-element.js';
// <oops-chip icon="food" selected>Ăn uống</oops-chip>
class OopsChip extends BaseElement {
  template() {
    const icon = this.attr('icon');
    return `<button type="button" class="chip${this.flag('selected') ? ' is-selected' : ''}">${icon ? `<oops-icon name="${esc(icon)}" size="sm"></oops-icon>` : ''}<span data-slot="default"></span></button>`;
  }
}
define('oops-chip', OopsChip);
