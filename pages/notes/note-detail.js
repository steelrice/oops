// Một ghi chú: tiêu đề, việc chưa xong (sửa tại chỗ), ô thêm mục, nhóm Đã xong.
import { Page } from '../page.js';
import { pageLayout } from '../../layouts/page-layout.js';
import { store } from '../../core/store.js';
import { ROLE_INITIAL } from '../../core/roles.js';
import { back } from '../../core/router.js';
import { esc } from '../../components/base/base-element.js';
import { openItems, doneItems, itemInput } from '../../core/notes.js';
import * as act from '../../core/note-actions.js';

export class NoteDetailPage extends Page {
  constructor(app, params) { super(app, params); this.state.doneOpen = false; }
  get note() { return store.note(this.params.id); }

  render() {
    const n = this.note;
    if (!n) return pageLayout({ header: '<oops-header left="back"></oops-header>', content: '<oops-empty icon="todo" title="Ghi chú này đã bị xóa"></oops-empty>' });
    const header = `<oops-header left="back">
      <oops-button slot="right" variant="glass" size="sm" icon="pin" label="${n.pinned ? 'Bỏ ghim' : 'Ghim'}" data-action="pin"${n.pinned ? ' class="is-on"' : ''}></oops-button>
      <oops-button slot="right" variant="glass" size="sm" icon="trash" label="Xóa ghi chú" data-action="delete"></oops-button>
    </oops-header>`;
    const open = openItems(n), done = doneItems(n);
    const todo = it => `<oops-todo editable tid="${it.id}" text="${esc(it.text)}" value="${esc(itemInput(it))}" price="${it.price || 0}"></oops-todo>`;
    const doneRow = it => `<oops-todo tid="${it.id}" text="${esc(it.text)}" price="${it.price || 0}" done who="${ROLE_INITIAL[it.doneBy] || ''}"></oops-todo>`;
    const content = `<input class="note-title" value="${esc(n.title)}" placeholder="Tiêu đề" aria-label="Tiêu đề ghi chú" autocomplete="off" enterkeyhint="next">
      <oops-card class="note-items">${open.map(todo).join('')}
        <div class="note-add-row"><oops-icon name="plus" size="sm"></oops-icon><input class="note-add" placeholder="Thêm mục… vd: Sữa 350k" aria-label="Thêm mục" autocomplete="off" enterkeyhint="done"></div>
      </oops-card>
      ${done.length ? `<oops-section id="done" title="Đã xong" count="${done.length}" collapsible${this.state.doneOpen ? '' : ' collapsed'}><oops-card>${done.map(doneRow).join('')}</oops-card></oops-section>` : ''}`;
    return pageLayout({ header, content });
  }

  mounted() { if (this.app.freshNote === this.params.id) { this.app.freshNote = null; this.$('.note-title')?.focus(); } }

  // Không vẽ lại khi đang gõ; vẽ sau khi rời ô.
  onStore() {
    const a = document.activeElement;
    if (a?.matches?.('.note-add')) { this.rerender(); this.$('.note-add')?.focus(); return; }
    if (a && this.el.contains(a) && a.matches('input')) { this.dirty = true; return; }
    this.rerender();
  }

  bind() {
    this.on('todo-toggle', e => {
      const n = this.note, it = n?.items.find(i => i.id === e.detail.id);
      if (!it) return;
      setTimeout(() => {
        const undo = act.toggleItem(n, it);
        if (!it.done && !openItems(this.note).length) this.app.toast(`Xong hết ${n.title || 'ghi chú'}`, { undo });
      }, 650);
    });
    this.on('todo-edit', e => { const n = this.note, it = n?.items.find(i => i.id === e.detail.id); if (it) { const undo = act.editItem(n, it, e.detail.value); if (undo) this.app.toast(`Đã xóa ${it.text}`, { undo, icon: 'trash' }); } });
    this.on('todo-next', () => this.$('.note-add')?.focus());
    this.on('keydown', e => {
      if (e.key !== 'Enter') return;
      if (e.target.matches('.note-title')) { e.preventDefault(); this.$('.note-add')?.focus(); }
      if (e.target.matches('.note-add')) {
        e.preventDefault();
        const v = e.target.value; e.target.value = '';
        if (v.trim() && this.note) act.addItem(this.note, v);
      }
    });
    this.on('focusout', e => {
      if (e.target.matches('.note-title') && this.note) act.renameNote(this.note, e.target.value.trim());
      if (e.target.matches('.note-add') && e.target.value.trim() && this.note) { act.addItem(this.note, e.target.value); e.target.value = ''; }
      setTimeout(() => {
        const a = document.activeElement;
        if (this.dirty && !(a && this.el?.contains(a) && a.matches('input'))) { this.dirty = false; this.rerender(); }
      });
    });
    this.on('section-toggle', e => { if (e.detail.id === 'done') this.state.doneOpen = !e.detail.collapsed; });
  }

  onAction(a) {
    const n = this.note;
    if (a === 'back') back('/notes');
    if (!n) return;
    if (a === 'pin') { act.pinNote(n); this.app.toast(n.pinned ? 'Đã bỏ ghim' : 'Đã ghim lên màn chính', { icon: 'pin' }); }
    if (a === 'delete' && (n.items.length < 2 || confirm(`Xóa ghi chú ${n.title || ''} (${n.items.length} mục)?`))) {
      const undo = act.deleteNote(n);
      back('/notes');
      this.app.toast(`Đã xóa ${n.title || 'ghi chú'}`, { undo, icon: 'trash' });
    }
  }

  destroy() {
    const t = this.$('.note-title');
    if (t && this.note) act.renameNote(this.note, t.value.trim());
    act.dropIfEmpty(this.params.id);
  }
}
