import { BaseElement, define, esc } from '../base/base-element.js';
// <oops-list-item icon title sub value tone href action chevron>
class OopsListItem extends BaseElement {
  template() {
    const icon = this.attr('icon'), href = this.attr('href'), tone = this.attr('tone');
    const inner = (icon ? `<span class="li-icon"><oops-icon name="${esc(icon)}"></oops-icon></span>` : '')
      + `<span class="li-main"><span class="truncate${tone ? ` tone-${esc(tone)}` : ''}">${esc(this.attr('title'))}<span data-slot="title"></span></span>${this.attr('sub') ? `<span class="li-sub">${esc(this.attr('sub'))}</span>` : ''}</span>`
      + `<span class="li-value">${esc(this.attr('value'))}<span data-slot="value"></span></span>`
      + (href || this.flag('chevron') ? '<oops-icon name="right" size="sm" class="li-chev"></oops-icon>' : '');
    return href ? `<a class="li" href="${esc(href)}">${inner}</a>` : `<div class="li">${inner}</div>`;
  }
}
define('oops-list-item', OopsListItem);
