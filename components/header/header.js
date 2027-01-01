import { BaseElement, define, esc } from '../base/base-element.js';
import { weekdayLong } from '../../core/format.js';
// <oops-header left="date|back|close|none" title="…" large gear>   gear: nút Cài đặt ở góc phải (màn có tab)
//   <… slot="right">…</…>
// </oops-header>
class OopsHeader extends BaseElement {
  template() {
    const left = this.attr('left', 'none'), title = this.attr('title'), large = this.flag('large');
    const L = {
      back: '<oops-button variant="glass" size="sm" icon="left" label="Quay lại" data-action="back"></oops-button>',
      close: '<oops-button variant="glass" size="sm" icon="x" label="Đóng" data-action="close"></oops-button>',
      date: `<span class="header-date">${esc(weekdayLong())}</span>`,
    }[left] || '';
    const gear = this.flag('gear') ? '<oops-button variant="glass" size="sm" icon="settings" label="Cài đặt" data-action="settings"></oops-button>' : '';
    if (large) return `<div class="header header-large"><h1 class="t-title">${esc(title)}</h1><div class="header-side header-right"><span data-slot="right"></span>${gear}</div></div>`;
    return `<div class="header"><div class="header-side">${L}<span data-slot="left"></span></div>`
      + `<div class="header-title truncate">${esc(title)}</div>`
      + `<div class="header-side header-right"><span data-slot="right"></span>${gear}</div></div>`;
  }
}
define('oops-header', OopsHeader);
