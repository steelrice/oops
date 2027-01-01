import { BaseElement, define, esc } from '../base/base-element.js';
// <oops-button variant="primary|secondary|ghost|glass|link|danger" size="sm|md|lg" icon="check" block disabled>Chữ</oops-button>
// Không có chữ → nút tròn chỉ có icon (nhớ đặt label="…" cho trình đọc màn hình).
class OopsButton extends BaseElement {
  template() {
    const v = this.attr('variant', 'primary'), s = this.attr('size', 'md'), icon = this.attr('icon');
    const text = this.has();
    const cls = ['btn', `btn-${v}`, `btn-${s}`, this.flag('block') && 'btn-block', !text && 'btn-icon'].filter(Boolean).join(' ');
    const label = this.attr('label');
    return `<button type="${esc(this.attr('type', 'button'))}" class="${cls}"${this.flag('disabled') ? ' disabled' : ''}${label ? ` aria-label="${esc(label)}"` : ''}>`
      + (icon ? `<oops-icon name="${esc(icon)}" size="${s === 'lg' ? 'md' : 'sm'}"${this.flag('spin') ? ' class="spin"' : ''}></oops-icon>` : '')
      + (text ? '<span data-slot="default"></span>' : '') + '</button>';
  }
}
define('oops-button', OopsButton);
