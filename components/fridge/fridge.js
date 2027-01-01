import { BaseElement, define, esc } from '../base/base-element.js';
import { ZONES } from '../../config/fridge.js';
import { VIEW, R, frame, trays } from './fridge-art.js';
// Hình tủ lạnh, mỗi phần đồ là một hình. <oops-fridge data='[{food,zone,qty,name,unit,icon,days,old}]'>
// Rê chuột: hiện tên. Chạm món: bảng Lấy 1 / Thêm 1 / Lấy hết. Chạm ngăn: thêm đồ. Kéo món sang ngăn khác: chuyển 1.
// Sự kiện: fridge-zone {zone} · fridge-take {item, qty} · fridge-add {item} · fridge-move {item, to}
const DRAG_FROM = 6; // px: nhích quá mức này mới tính là kéo
const SIZE_MAX = 46;
const key = i => `${i.zone}|${i.food}`;
const pic = (icon, x, y, z) => `<use href="#f-${icon}" x="${x}" y="${y}" width="${z}" height="${z}"/>`;

// Xếp thẳng hàng từ sàn lên; chọn cỡ hình lớn nhất (≤ SIZE_MAX) vẫn vừa ngăn
function place(items, w, h) {
  for (let z = SIZE_MAX; ; z--) {
    const out = []; let x = 0, row = 0;
    for (const it of items) {
      if (x > 0 && x + Math.min(it.qty * z, w) > w) { x = 0; row++; }
      for (let n = 0; n < it.qty; n++) { if (x + z > w + .5) { x = 0; row++; } out.push({ it, x, row }); x += z; }
      x += 8;
    }
    if ((row + 1) * (z + 2) <= h || z <= 7) return { z, out };
  }
}

class OopsFridge extends BaseElement {
  static observedAttributes = ['data'];
  attributeChangedCallback() { if (this._ready) { this.update(); const p = this.pin && this.find(this.pin); p ? this.show(p, true) : this.hide(); } }
  get items() { return this.data('data', []); }
  find(k) { return this.items.find(i => key(i) === k); }

  template() {
    const zones = ZONES.map(z => `<g class="fz" data-zone="${z.id}" role="button" tabindex="0" aria-label="Thêm vào ${esc(z.name.toLowerCase())}">${R(z.x - 8, z.floor - z.h - 2, z.w + 16, z.h + (z.lip ? 5 : 2), 8, 'currentColor', 'class="fz-bg"')}</g>`).join('');
    const food = ZONES.map(z => {
      const lift = z.lip ? 3 : 0, { z: size, out } = place(this.items.filter(i => i.zone === z.id), z.w, z.h - lift);
      return out.map(({ it, x, row }, n) => {
        const X = z.x + x, Y = z.floor - lift - (size + 2) * (row + 1), first = out.findIndex(o => o.it === it) === n;
        return `<g class="fi" data-key="${esc(key(it))}"${first ? ` role="button" tabindex="0" aria-label="${esc(`${it.name}, ${it.qty} ${it.unit}${it.old ? ', nên ăn sớm' : ''}`)}"` : ' aria-hidden="true"'}>${R(X, Y - 1, size, size + 2, 4, 'transparent')}${pic(it.icon, X, Y, size)}${it.old && first ? `<circle class="fi-old" cx="${X + size - 3}" cy="${Y + 3}" r="4"/>` : ''}</g>`;
      }).join('');
    }).join('');
    return `<div class="fridge"><svg viewBox="${VIEW}">${frame()}${zones}${food}<g pointer-events="none">${trays()}</g></svg><div class="ftip" hidden></div></div>`;
  }

  show(it, pinned) {
    this.pin = pinned ? key(it) : null;
    const all = [...this.querySelectorAll('.fi')], mine = all.filter(g => g.dataset.key === key(it));
    all.forEach(g => g.classList.toggle('is-dim', !mine.includes(g)));
    const tip = this.querySelector('.ftip');
    tip.innerHTML = `<div><b>${esc(it.name)}</b> · ${it.qty} ${esc(it.unit)}</div><div class="ftip-age${it.old ? ' is-old' : ''}">${it.days ? `để ${it.days} ngày` : 'bỏ vào hôm nay'}${it.old ? ', nên ăn sớm' : ''}</div>`
      + (pinned ? `<div class="ftip-acts"><button type="button" data-do="take">Lấy 1</button><button type="button" data-do="add">Thêm 1</button><button type="button" data-do="all">Lấy hết</button></div>` : '');
    tip.classList.toggle('is-pinned', !!pinned); tip.hidden = false;
    // Đặt trên nhóm món; hết chỗ thì đặt dưới. Luôn nằm trong bề ngang hình tủ.
    const box = this.getBoundingClientRect(), rs = mine.map(g => g.getBoundingClientRect());
    const left = Math.min(...rs.map(r => r.left)), right = Math.max(...rs.map(r => r.right)), top = Math.min(...rs.map(r => r.top)), bottom = Math.max(...rs.map(r => r.bottom));
    const up = top - box.top - tip.offsetHeight - 6;
    tip.style.left = `${Math.max(0, Math.min(box.width - tip.offsetWidth, (left + right) / 2 - box.left - tip.offsetWidth / 2))}px`;
    tip.style.top = `${up >= 0 ? up : bottom - box.top + 6}px`;
  }
  hide() { this.pin = null; const t = this.querySelector('.ftip'); if (t) t.hidden = true; this.querySelectorAll('.is-dim').forEach(g => g.classList.remove('is-dim')); }

  zoneAt(cx, cy) {
    const p = new DOMPoint(cx, cy).matrixTransform(this.querySelector('svg').getScreenCTM().inverse());
    return ZONES.find(z => p.x >= z.x - 14 && p.x <= z.x + z.w + 14 && p.y >= z.floor - z.h - 4 && p.y <= z.floor + 12)?.id;
  }

  setup() {
    const itemOf = el => { const g = el.closest?.('.fi'); return g && this.find(g.dataset.key); };
    this.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || this.pin || this.dragging || e.target.closest('.ftip')) return;
      const it = itemOf(e.target); it ? this.show(it) : this.hide();
    });
    this.addEventListener('pointerleave', () => { if (!this.pin) this.hide(); });
    this.addEventListener('click', e => {
      if (this.justDragged) return;
      const act = e.target.closest('[data-do]')?.dataset.do;
      if (act) { const item = this.find(this.pin); if (item) this.emit(act === 'add' ? 'fridge-add' : 'fridge-take', { item, qty: act === 'all' ? item.qty : 1 }); return; }
      if (e.target.closest('.ftip')) return;
      const it = itemOf(e.target);
      if (it) return this.show(it, true);
      if (this.pin) return this.hide();
      const z = e.target.closest('.fz'); if (z) this.emit('fridge-zone', { zone: z.dataset.zone });
    });
    this.addEventListener('keydown', e => {
      if (e.key === 'Escape') this.hide();
      if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.fi, .fz')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
    });
    this.addEventListener('pointerdown', e => { const it = itemOf(e.target); if (it && e.isPrimary && !e.button) this.startDrag(e, it); });
  }

  startDrag(e, item) {
    const x0 = e.clientX, y0 = e.clientY, id = e.pointerId, node = e.target.closest('.fi');
    let ghost = null;
    const target = ev => { const z = this.zoneAt(ev.clientX, ev.clientY); return z !== item.zone ? z : null; };
    const move = ev => {
      if (ev.pointerId !== id) return;
      if (!ghost) {
        if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < DRAG_FROM) return;
        this.dragging = true; this.hide(); node.classList.add('is-dim');
        ghost = document.createElement('div'); ghost.className = 'fghost';
        ghost.innerHTML = `<svg viewBox="0 0 48 48"><use href="#f-${item.icon}"/></svg><span></span>`;
        document.body.append(ghost);
      }
      ghost.style.left = `${ev.clientX}px`; ghost.style.top = `${ev.clientY}px`;
      const z = target(ev);
      this.querySelectorAll('.fz').forEach(g => g.classList.toggle('is-target', g.dataset.zone === z));
      ghost.lastChild.textContent = ZONES.find(k => k.id === z)?.name || '';
    };
    const end = ev => {
      if (ev.pointerId !== id) return;
      ['pointermove', 'pointerup', 'pointercancel'].forEach(t => removeEventListener(t, t === 'pointermove' ? move : end));
      if (!ghost) return;
      ghost.remove(); this.dragging = false; this.justDragged = true; setTimeout(() => { this.justDragged = false; }, 50);
      this.querySelectorAll('.is-target, .is-dim').forEach(g => g.classList.remove('is-target', 'is-dim'));
      const to = ev.type === 'pointerup' && target(ev);
      if (to) { navigator.vibrate?.(8); this.emit('fridge-move', { item, to }); }
    };
    addEventListener('pointermove', move); addEventListener('pointerup', end); addEventListener('pointercancel', end);
  }
}
define('oops-fridge', OopsFridge);
