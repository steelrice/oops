import { BaseElement, define, esc } from '../base/base-element.js';
// <oops-toast icon="check" action-label="Hoàn tác|Lặp lại hàng tháng">Đã lưu</oops-toast>
// Nhiều nút ngăn bằng |. Bấm nút phát sự kiện toast-action {index}.
class OopsToast extends BaseElement {
  template() {
    const act = this.attr('action-label');
    const many = act && act.includes('|');
    return `<div class="toast${many ? ' is-stacked' : ''}" role="status"><oops-icon name="${esc(this.attr('icon', 'check'))}"></oops-icon><span class="toast-text"><span data-slot="default"></span></span>${act ? `<span class="toast-acts">${act.split('|').map((a, i) => `<button type="button" class="toast-act" data-i="${i}">${esc(a)}</button>`).join('')}</span>` : ''}</div>`;
  }
  setup() { this.addEventListener('click', e => { const b = e.target.closest('.toast-act'); if (b) this.emit('toast-action', { index: +b.dataset.i }); }); }
}
define('oops-toast', OopsToast);
