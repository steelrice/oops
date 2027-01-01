// Lớp cha của mọi component <oops-*>.
// Dùng light DOM để CSS chung (tokens) áp thẳng vào. Con của thẻ được giữ lại và đặt vào chỗ có data-slot.
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const json = v => esc(JSON.stringify(v));

export class BaseElement extends HTMLElement {
  connectedCallback() {
    if (this._ready) return;
    this._ready = true;
    this._slots = this.captureSlots();
    this.update();
    this.setup?.();
  }
  captureSlots() {
    const slots = {};
    for (const n of [...this.childNodes]) {
      if (n.nodeType === 3 && !n.textContent.trim()) continue;
      const name = (n.nodeType === 1 && n.getAttribute('slot')) || 'default';
      (slots[name] ||= []).push(n);
    }
    return slots;
  }
  update() {
    this.innerHTML = this.template();
    this.querySelectorAll('[data-slot]').forEach(ph => ph.replaceWith(...(this._slots[ph.dataset.slot] || [])));
    this.afterRender?.();
  }
  has(slot = 'default') { return !!this._slots?.[slot]; }
  attr(name, fallback = '') { return this.getAttribute(name) ?? fallback; }
  flag(name) { return this.hasAttribute(name) && this.getAttribute(name) !== 'false'; }
  data(name = 'data', fallback = null) { try { return JSON.parse(this.getAttribute(name)) ?? fallback; } catch { return fallback; } }
  emit(name, detail) { this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true })); }
  template() { return ''; }
}

export const define = (tag, cls) => { if (!customElements.get(tag)) customElements.define(tag, cls); };
