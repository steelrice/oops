// Tab Tủ lạnh: nhìn hình biết còn bao nhiêu, chạm để thêm/lấy, kéo để chuyển ngăn.
import { Page } from '../page.js';
import { pageLayout } from '../../layouts/page-layout.js';
import { store } from '../../core/store.js';
import { todayISO } from '../../core/format.js';
import { esc, json } from '../../components/base/base-element.js';
import { groupItems, zoneOf } from '../../core/fridge.js';
import * as act from '../../core/fridge-actions.js';

export class FridgePage extends Page {
  get items() { return groupItems(store.fridge, todayISO()); }
  summary(items) {
    if (!items.length) return 'Tủ đang trống. Chạm vào một ngăn để bỏ đồ vào.';
    const old = [...new Set(items.filter(i => i.old).map(i => i.name))];
    const names = old.length > 2 ? `${old.slice(0, 2).join(', ')} và ${old.length - 2} món khác` : old.join(', ');
    return `${new Set(items.map(i => i.food)).size} món${old.length ? ` · <span class="tone-coral">Nên ăn sớm: ${esc(names)}</span>` : ''}`;
  }
  render() {
    const items = this.items;
    return pageLayout({ cls: 'with-nav fridge-page', header: '<oops-header large gear title="Tủ lạnh"></oops-header>',
      content: `<p class="lead fridge-sum">${this.summary(items)}</p><oops-fridge data="${json(items)}"></oops-fridge><p class="t-caption center mt-3">Chạm để thêm hoặc lấy · Kéo để chuyển ngăn</p>` });
  }
  // Chỉ thay dữ liệu, giữ nguyên bảng món đang mở
  onStore() {
    const items = this.items;
    this.$('.fridge-sum').innerHTML = this.summary(items);
    this.$('oops-fridge').setAttribute('data', JSON.stringify(items));
  }
  bind() {
    const toast = (t, undo, extra = {}) => this.app.toast(t, { undo, ...extra });
    this.on('fridge-zone', e => this.app.openFood({ zone: e.detail.zone }));
    this.on('fridge-add', e => { const i = e.detail.item; const undo = act.addFood(i.food, i.zone, 1); toast(`Đã thêm 1 ${i.unit} ${i.name.toLowerCase()}`, undo); });
    this.on('fridge-take', e => {
      const { item: i, qty } = e.detail, left = i.qty - qty, undo = act.takeFood(i.food, i.zone, qty);
      toast(left > 0 ? `Đã lấy ${qty} ${i.unit} ${i.name.toLowerCase()}, còn ${left}` : `Hết ${i.name.toLowerCase()} ở ${zoneOf(i.zone).name.toLowerCase()}`, undo);
    });
    this.on('fridge-move', e => {
      const { item: i, to } = e.detail, left = i.qty - 1, undo = act.moveFood(i.food, i.zone, to, 1);
      toast(`Đã chuyển 1 ${i.unit} ${i.name.toLowerCase()}`, undo, { icon: 'undo', actions: left > 0 ? [{ label: `Chuyển nốt ${left}`, run: () => {
        const undo2 = act.moveFood(i.food, i.zone, to, left);
        setTimeout(() => toast(`Đã chuyển hết ${i.name.toLowerCase()}`, () => { undo2(); undo(); }), 260);
      } }] : [] });
    });
  }
}
