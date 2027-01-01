// Lớp cha của mọi màn và sheet. Màn chỉ ghép component, không tự viết style màu/cỡ.
export class Page {
  constructor(app, params = {}) { this.app = app; this.params = params; this.state = {}; }
  render() { return ''; }
  mount(el) {
    this.el = el;
    el.innerHTML = this.render();
    el.addEventListener('click', e => {
      const t = e.target.closest('[data-action]');
      if (!t || !el.contains(t) || t.hasAttribute('disabled')) return;
      this.onAction?.(t.dataset.action, t, e);
    });
    this.bind?.();
    this.mounted?.();
  }
  rerender() { if (!this.el) return; this.el.innerHTML = this.render(); this.mounted?.(); }
  setState(patch) { Object.assign(this.state, patch); this.rerender(); }
  on(type, fn) { this.el.addEventListener(type, fn); }
  $(sel) { return this.el.querySelector(sel); }
  onStore() { this.rerender(); }
  onStatus() {}
  destroy() {}
}
