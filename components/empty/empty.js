import { BaseElement, define, esc } from '../base/base-element.js';
// <oops-empty icon="cash" title="…">Mô tả</oops-empty>
class OopsEmpty extends BaseElement {
  template() {
    return `<div class="empty"><div class="empty-icon"><oops-icon name="${esc(this.attr('icon', 'cash'))}" size="lg"></oops-icon></div><h4>${esc(this.attr('title'))}</h4><p><span data-slot="default"></span></p></div>`;
  }
}
define('oops-empty', OopsEmpty);
