import { BaseElement, define } from '../base/base-element.js';
// Thanh menu nổi + nút +. <oops-nav-bar active="home|fridge|notes|months">
const TABS = [['home', 'home', 'Hiện tại'], ['fridge', 'fridge', 'Tủ lạnh'], ['notes', 'todo', 'Ghi chú'], ['months', 'chart', 'Báo cáo']]; // Cài đặt: nút bánh răng ở header (xem oops-header gear)
class OopsNavBar extends BaseElement {
  static observedAttributes = ['active'];
  attributeChangedCallback() { if (this._ready) this.update(); }
  template() {
    const a = this.attr('active');
    return `<nav class="nav" aria-label="Menu chính"><div class="nav-bar glass">${TABS.map(([id, icon, text]) => `<a href="#/${id}" class="nav-tab${a === id ? ' is-active' : ''}"${a === id ? ' aria-current="page"' : ''}><oops-icon name="${icon}"></oops-icon><span class="nav-text">${text}</span></a>`).join('')}</div>`
      + `<oops-fab data-action="add" label="${{ notes: 'Tạo ghi chú', fridge: 'Thêm đồ vào tủ' }[a] || 'Thêm khoản chi'}"></oops-fab></nav>`;
  }
}
define('oops-nav-bar', OopsNavBar);
