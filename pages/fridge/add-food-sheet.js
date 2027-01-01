// Sheet thêm đồ vào tủ: chọn món, ngăn, số lượng.
import { Page } from '../page.js';
import { sheetLayout } from '../../layouts/page-layout.js';
import { esc } from '../../components/base/base-element.js';
import { ZONES, FOODS } from '../../config/fridge.js';
import { foodOf } from '../../core/fridge.js';
import { addFood } from '../../core/fridge-actions.js';

const OTHER = 'x:', MAX = 60;
export class AddFoodSheet extends Page {
  constructor(app, params) { super(app, params); this.state = { zone: params.zone || 'dt', food: null, name: '', qty: 1 }; }
  get food() { const s = this.state; return s.food === OTHER ? (s.name.trim() ? OTHER + s.name.trim() : null) : s.food; }
  get label() { const f = this.food; return f ? `Thêm ${this.state.qty} ${foodOf(f).unit} ${foodOf(f).name.toLowerCase()}` : this.state.food ? 'Nhập tên món' : 'Chọn món'; }
  render() {
    const s = this.state;
    const tile = (id, name, icon) => `<button type="button" class="food-tile${s.food === id ? ' is-on' : ''}" aria-pressed="${s.food === id}" data-action="food" data-id="${id}"><svg viewBox="0 0 48 48"><use href="#f-${icon}"/></svg><span>${name}</span></button>`;
    const header = '<div class="sheet-head"><h3>Thêm vào tủ</h3><oops-button variant="glass" size="sm" icon="x" label="Đóng" data-action="close"></oops-button></div>';
    const content = `<select class="input food-zone" aria-label="Ngăn">${ZONES.map(z => `<option value="${z.id}"${z.id === s.zone ? ' selected' : ''}>${z.name}</option>`).join('')}</select>
      <div class="food-grid">${FOODS.map(f => tile(f.id, f.name, f.id)).join('')}${tile(OTHER, 'Món khác', 'box')}</div>
      ${s.food === OTHER ? `<input class="input food-name" value="${esc(s.name)}" placeholder="Tên món, vd: Bánh flan" aria-label="Tên món" maxlength="30" autocomplete="off" enterkeyhint="done">` : ''}`;
    const footer = `<div class="food-go"><div class="qty"><button type="button" data-action="less" aria-label="Bớt">−</button><b class="num" aria-live="polite">${s.qty}</b><button type="button" data-action="more" aria-label="Thêm">+</button></div>
      <oops-button size="lg" block data-action="save"${this.food ? '' : ' disabled'}>${esc(this.label)}</oops-button></div>`;
    return sheetLayout({ cls: 'food-sheet', header, content, footer });
  }
  setState(p) { const y = this.$('.sheet-content')?.scrollTop; super.setState(p); this.$('.sheet-content').scrollTop = y || 0; }
  bind() {
    this.on('change', e => { if (e.target.matches('.food-zone')) this.state.zone = e.target.value; });
    this.on('input', e => { // chỉ đổi nút, giữ con trỏ ở ô tên
      if (!e.target.matches('.food-name')) return;
      this.state.name = e.target.value;
      const b = this.$('oops-button[data-action="save"]'); b.querySelector('.btn').disabled = !this.food; b.toggleAttribute('disabled', !this.food);
      b.querySelector('.btn').textContent = this.label;
    });
    this.on('keydown', e => { if (e.key === 'Enter' && e.target.matches('.food-name')) this.save(); });
  }
  onStore() {}
  save() {
    const { zone, qty } = this.state, food = this.food;
    if (!food) return;
    const undo = addFood(food, zone, qty), f = foodOf(food);
    this.close();
    this.app.toast(`Đã thêm ${qty} ${f.unit} ${f.name.toLowerCase()}`, { undo });
  }
  onAction(a, t) {
    const s = this.state;
    if (a === 'close') this.close();
    if (a === 'food') { this.setState({ food: t.dataset.id }); if (t.dataset.id === OTHER) { this.$('.food-name').focus(); this.$('.food-name').scrollIntoView({ block: 'nearest' }); } }
    if (a === 'less') this.setState({ qty: Math.max(1, s.qty - 1) });
    if (a === 'more') this.setState({ qty: Math.min(MAX, s.qty + 1) });
    if (a === 'save') this.save();
  }
}
