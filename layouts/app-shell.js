// Khung ngoài cùng: màn hiện tại + thanh menu + sheet + toast.
import { store } from '../core/store.js';

export class Shell {
  constructor(root) {
    this.root = root;
    root.innerHTML = '<div id="view"></div><oops-nav-bar hidden></oops-nav-bar><div id="sheets"></div>';
    this.view = root.querySelector('#view');
    this.nav = root.querySelector('oops-nav-bar');
    this.sheets = root.querySelector('#sheets');
    this.page = null;
    this.nav.addEventListener('click', e => { if (e.target.closest('[data-action="add"]')) this.onAdd?.(); });
    this.view.addEventListener('click', e => { if (e.target.closest('[data-action="settings"]')) location.hash = '/settings'; }); // nút bánh răng ở mọi tab
    store.addEventListener('change', () => { this.page?.onStore(); this.sheetStack().forEach(s => s.onStore?.()); });
    // Esc đóng sheet trên cùng (khi dùng bàn phím thật)
    document.addEventListener('keydown', e => { if (e.key === 'Escape') this.sheetStack().at(-1)?.close(); });
    store.addEventListener('status', () => this.page?.onStatus?.());
  }

  show(PageClass, params = {}, { nav = null } = {}) {
    const same = this.page && this.page.constructor === PageClass && JSON.stringify(this.page.params) === JSON.stringify(params);
    if (same) return this.page;
    this.page?.destroy();
    this.view.innerHTML = '';
    const el = document.createElement('div');
    this.view.append(el);
    this.page = new PageClass(this, params);
    this.page.mount(el);
    this.nav.hidden = !nav;
    if (nav) this.nav.setAttribute('active', nav);
    window.scrollTo(0, 0);
    return this.page;
  }

  sheetStack() { return [...this.sheets.children].map(w => w._sheet).filter(Boolean); }

  openSheet(SheetClass, params = {}, { full = false } = {}) {
    const wrap = document.createElement('div');
    wrap.className = 'sheet-wrap';
    wrap.innerHTML = `<div class="sheet-scrim"></div><div class="sheet${full ? ' is-full' : ''}" role="dialog" aria-modal="true">${full ? '' : '<div class="sheet-grab"></div>'}<div class="sheet-body"></div></div>`;
    this.sheets.append(wrap);
    document.body.classList.add('has-sheet');
    const sheet = new SheetClass(this, params);
    sheet.close = () => this.closeSheet(wrap);
    wrap._sheet = sheet;
    wrap.querySelector('.sheet-scrim').addEventListener('click', () => sheet.close());
    sheet.mount(wrap.querySelector('.sheet-body'));
    return sheet;
  }

  closeSheet(wrap) {
    if (!wrap.isConnected || wrap.classList.contains('is-leaving')) return;
    wrap.classList.add('is-leaving');
    wrap._sheet?.destroy();
    setTimeout(() => { wrap.remove(); if (!this.sheets.children.length) document.body.classList.remove('has-sheet'); }, 260);
  }
  closeAllSheets() { [...this.sheets.children].forEach(w => this.closeSheet(w)); }

  // actions: [{ label, run }] thêm nút ngoài Hoàn tác
  toast(text, { undo, actions = [], icon = 'check', ms = 4500 } = {}) {
    this.root.querySelector('oops-toast')?.remove();
    const t = document.createElement('oops-toast');
    t.setAttribute('icon', icon);
    const acts = [...(undo ? [{ label: 'Hoàn tác', run: undo }] : []), ...actions];
    if (acts.length) t.setAttribute('action-label', acts.map(a => a.label).join('|'));
    t.textContent = text;
    const remove = () => { t.classList.add('is-leaving'); setTimeout(() => t.remove(), 250); };
    t.addEventListener('toast-action', e => { acts[e.detail.index]?.run(); remove(); navigator.vibrate?.(8); });
    this.root.append(t);
    setTimeout(remove, acts.length > 1 ? ms + 2000 : ms);
  }
}
