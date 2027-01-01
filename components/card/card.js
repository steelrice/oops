import { BaseElement, define, esc } from '../base/base-element.js';
// Khối bo góc chứa danh sách. <oops-card title="Máy này"> …oops-list-item… </oops-card>
class OopsCard extends BaseElement {
  template() {
    const t = this.attr('title');
    return `${t ? `<div class="t-label card-title">${esc(t)}</div>` : ''}<div class="card"><span data-slot="default"></span></div>`;
  }
}
define('oops-card', OopsCard);
