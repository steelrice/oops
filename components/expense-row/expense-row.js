import { BaseElement, define, esc } from '../base/base-element.js';
// Một dòng khoản chi. Vuốt phải → "đã đưa", vuốt trái → xóa, chạm → mở sửa.
// <oops-expense-row eid icon title sub amount paid tag no-swipe no-mark right-label="Đã đưa">
// no-mark: không cho vuốt phải (khoản không cần ai đưa tiền)
// Sự kiện: row-open {id}, row-swipe {id, dir: 'right'|'left'}
const THRESHOLD = 90;
class OopsExpenseRow extends BaseElement {
  template() {
    const tag = this.attr('tag');
    return `<div class="erow${this.flag('paid') ? ' is-paid' : ''}">`
      + `<div class="erow-bg erow-bg-l"><oops-icon name="check"></oops-icon>${esc(this.attr('right-label', 'Đã đưa'))}</div>`
      + `<div class="erow-bg erow-bg-r">Xóa<oops-icon name="trash"></oops-icon></div>`
      + `<div class="erow-fg"><span class="erow-icon"><oops-icon name="${esc(this.attr('icon', 'dots'))}"></oops-icon></span>`
      + `<span class="erow-main"><span class="erow-title">${esc(this.attr('title'))}${tag ? `<span class="tag">${esc(tag)}</span>` : ''}</span><span class="erow-sub">${esc(this.attr('sub'))}</span></span>`
      + `<oops-amount value="${esc(this.attr('amount', 0))}" size="md"></oops-amount></div></div>`;
  }
  setup() {
    let x0 = null, y0 = 0, dx = 0, axis = null, fg = null, row = null;
    const reset = () => { if (fg) { fg.style.transition = ''; fg.style.transform = ''; } x0 = null; };
    this.addEventListener('pointerdown', e => {
      if (e.button) return;
      fg = this.querySelector('.erow-fg'); row = this.querySelector('.erow');
      x0 = e.clientX; y0 = e.clientY; dx = 0; axis = null;
      fg.style.transition = 'none';
    });
    this.addEventListener('pointermove', e => {
      if (x0 === null) return;
      const mx = e.clientX - x0, my = e.clientY - y0;
      if (!axis && (Math.abs(mx) > 8 || Math.abs(my) > 8)) axis = Math.abs(mx) > Math.abs(my) ? 'x' : 'y';
      if (axis !== 'x' || this.flag('no-swipe')) return;
      if (mx > 0 && (this.flag('paid') || this.flag('no-mark'))) return;
      dx = mx;
      row.dataset.dir = dx > 0 ? 'l' : 'r';
      fg.style.transform = `translateX(${dx}px)`;
    });
    this.addEventListener('pointerup', () => {
      if (x0 === null) return;
      const wasAxis = axis;
      fg.style.transition = '';
      x0 = null;
      if (wasAxis === 'x' && Math.abs(dx) > THRESHOLD) {
        const dir = dx > 0 ? 'right' : 'left';
        navigator.vibrate?.(10);
        fg.style.transform = `translateX(${dx > 0 ? '' : '-'}110%)`;
        setTimeout(() => { reset(); this.emit('row-swipe', { id: this.attr('eid'), dir }); }, 180);
      } else {
        fg.style.transform = '';
        if (!wasAxis) this.emit('row-open', { id: this.attr('eid') });
      }
    });
    this.addEventListener('pointercancel', reset);
  }
}
define('oops-expense-row', OopsExpenseRow);
