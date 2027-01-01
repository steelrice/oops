import { BaseElement, define } from '../base/base-element.js';
// <oops-keypad mode="amount|pin"> phát sự kiện "key" với detail.key = "0".."9" | "back"
// Dùng chung cho màn Thêm khoản chi và màn PIN. mode="amount" có thêm phím 000.
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'back'];
class OopsKeypad extends BaseElement {
  template() {
    const pin = this.attr('mode') === 'pin';
    const keys = pin ? KEYS : KEYS.map(k => (k === '' ? '000' : k));
    return `<div class="keypad${pin ? ' keypad-pin' : ''}">${keys.map(k => (k === ''
      ? '<span></span>'
      : `<button type="button" class="key${k === 'back' ? ' key-fn' : ''}" data-key="${k}" aria-label="${k === 'back' ? 'Xóa' : k === '000' ? 'Ba số 0' : k}">${k === 'back' ? '<oops-icon name="back" size="lg"></oops-icon>' : k}</button>`)).join('')}</div>`;
  }
  setup() {
    this.addEventListener('click', e => {
      const b = e.target.closest('[data-key]');
      if (!b) return;
      navigator.vibrate?.(8);
      this.emit('key', { key: b.dataset.key });
    });
    // Bàn phím thật (máy tính, iPad có bàn phím): số, Backspace, Enter.
    // Chỉ bàn phím số mới nhất trên màn mới nhận, và bỏ qua khi đang gõ trong ô nhập chữ.
    this._onKey = e => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('input, textarea, select')) return;
      const pads = [...document.querySelectorAll('oops-keypad:not([hidden])')];
      if (pads.at(-1) !== this) return;
      let key = null;
      if (/^[0-9]$/.test(e.key)) key = e.key;
      else if (e.key === 'Backspace' || e.key === 'Delete') key = 'back';
      else if (e.key === 'Enter') { e.preventDefault(); this.emit('submit'); return; }
      if (!key) return;
      e.preventDefault();
      const b = this.querySelector(`[data-key="${key}"]`);
      b?.classList.add('is-pressed'); setTimeout(() => b?.classList.remove('is-pressed'), 120);
      this.emit('key', { key });
    };
  }
  connectedCallback() {
    super.connectedCallback();
    document.addEventListener('keydown', this._onKey);
  }
  disconnectedCallback() {
    document.removeEventListener('keydown', this._onKey);
  }
}
define('oops-keypad', OopsKeypad);
