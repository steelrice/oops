// Nhóm chi: xem, thêm nhóm riêng, xóa nhóm tự tạo.
import { Page } from '../page.js';
import { pageLayout } from '../../layouts/page-layout.js';
import { esc } from '../../components/base/base-element.js';
import { store } from '../../core/store.js';
import { CATEGORY_ICONS } from '../../config/categories.js';
import { back } from '../../core/router.js';
import * as actions from '../../core/actions.js';

export class CategoriesPage extends Page {
  constructor(app, params) { super(app, params); this.state = { icon: 'dots', name: '' }; }
  render() {
    const header = '<oops-header left="back" title="Nhóm chi"></oops-header>';
    const content = `
      <oops-card>${store.categories.map(c => `<oops-list-item icon="${esc(c.icon)}" title="${esc(c.name)}">${c.custom ? `<oops-button slot="value" variant="danger" size="sm" icon="trash" label="Xóa ${esc(c.name)}" data-action="delete" data-id="${esc(c.id)}"></oops-button>` : ''}</oops-list-item>`).join('')}</oops-card>
      <oops-card title="Thêm nhóm">
        <div class="form-pad">
          <input class="input cat-name" placeholder="Tên nhóm, ví dụ: Thú cưng" maxlength="24" value="${esc(this.state.name)}" autocomplete="off">
          <div class="row-flex wrap mt-3">${CATEGORY_ICONS.map(i => `<oops-chip icon="${i}" data-action="icon" data-icon="${i}"${i === this.state.icon ? ' selected' : ''}></oops-chip>`).join('')}</div>
          <oops-button class="mt-4" block icon="plus" data-action="add">Thêm nhóm</oops-button>
        </div>
      </oops-card>
      <p class="t-caption mt-4">Nhóm mặc định không xóa được. Xóa nhóm tự tạo không xóa khoản chi cũ, các khoản đó sẽ hiện là "Khác".</p>`;
    return pageLayout({ header, content });
  }
  bind() { this.on('input', e => { if (e.target.matches('.cat-name')) this.state.name = e.target.value; }); }
  onAction(a, t) {
    if (a === 'back') back('/settings');
    if (a === 'icon') this.setState({ icon: t.dataset.icon });
    if (a === 'add') {
      const name = this.state.name.trim();
      if (!name) return this.$('.cat-name').focus();
      if (store.categories.some(c => c.name.toLowerCase() === name.toLowerCase())) return this.app.toast('Đã có nhóm này', { icon: 'alert' });
      actions.addCategory(name, this.state.icon);
      this.state.name = '';
      this.app.toast(`Đã thêm nhóm ${name}`);
    }
    if (a === 'delete') {
      const c = store.categories.find(x => x.id === t.dataset.id);
      if (c && confirm(`Xóa nhóm ${c.name}?`)) actions.deleteCategory(c);
    }
  }
}
