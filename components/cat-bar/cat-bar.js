import { BaseElement, define, esc } from '../base/base-element.js';
import { money } from '../../core/format.js';
// Dòng nhóm chi + thanh tỉ lệ. <oops-cat-bar icon name amount pct count color>
class OopsCatBar extends BaseElement {
  template() {
    return `<div class="mbar"><span class="erow-icon"><oops-icon name="${esc(this.attr('icon'))}"></oops-icon></span><span class="mbar-main">`
      + `<span class="mbar-top"><span class="truncate">${esc(this.attr('name'))} <span class="t-caption">· ${esc(this.attr('count'))} khoản</span></span><span class="num">${money(+this.attr('amount'))}</span></span>`
      + `<span class="mbar-track"><span style="width:${+this.attr('pct')}%;background:${esc(this.attr('color', 'var(--chart-1)'))}"></span></span></span></div>`;
  }
}
define('oops-cat-bar', OopsCatBar);
