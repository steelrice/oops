import { BaseElement, define, esc } from '../base/base-element.js';
// <oops-icon name="food" size="sm|md|lg">
class OopsIcon extends BaseElement {
  template() {
    return `<svg class="icon icon-${esc(this.attr('size', 'md'))}" aria-hidden="true"><use href="#i-${esc(this.attr('name'))}"></use></svg>`;
  }
}
define('oops-icon', OopsIcon);
