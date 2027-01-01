import { BaseElement, define, esc } from '../base/base-element.js';
// <oops-section title="Chưa đưa" count="4" meta="790.000₫" collapsible collapsed> …các dòng… </oops-section>
class OopsSection extends BaseElement {
  template() {
    const col = this.flag('collapsible');
    const count = this.attr('count');
    return `<section class="sec${this.flag('collapsed') ? ' is-collapsed' : ''}">`
      + `<button type="button" class="sec-head"${col ? '' : ' tabindex="-1"'}><span class="t-label">${esc(this.attr('title'))}${count !== '' ? ` · ${esc(count)}` : ''}</span>`
      + `<span class="sec-meta">${esc(this.attr('meta'))}${col ? '<oops-icon name="down" size="sm" class="sec-chev"></oops-icon>' : ''}</span></button>`
      + `<div class="sec-body"><span data-slot="default"></span></div></section>`;
  }
  setup() {
    this.addEventListener('click', e => {
      if (!this.flag('collapsible') || e.target.closest('oops-section') !== this || !e.target.closest('.sec-head')) return;
      const c = !this.flag('collapsed');
      this.toggleAttribute('collapsed', c);
      this.querySelector('.sec').classList.toggle('is-collapsed', c);
      this.emit('section-toggle', { id: this.id, collapsed: c });
    });
  }
}
define('oops-section', OopsSection);
