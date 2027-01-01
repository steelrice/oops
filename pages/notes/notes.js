// Danh sách ghi chú: ghim trước, rồi còn việc, rồi xong hết.
import { Page } from '../page.js';
import { pageLayout } from '../../layouts/page-layout.js';
import { store } from '../../core/store.js';
import { ROLE_NAME } from '../../core/roles.js';
import { timeLabel } from '../../core/format.js';
import { esc } from '../../components/base/base-element.js';
import { sortNotes, openItems } from '../../core/notes.js';

const sub = n => {
  const total = n.items.length, done = total - openItems(n).length;
  const state = !total ? 'Chưa có mục' : done === total ? 'Xong hết' : `${done}/${total} xong`;
  return `${state}${n.by ? ` · ${ROLE_NAME[n.by] || ''} sửa ${timeLabel(n.at)}` : ''}`;
};
const row = n => `<oops-list-item icon="${n.pinned ? 'pin' : 'todo'}" title="${esc(n.title || 'Không tên')}" sub="${esc(sub(n))}" href="#/note/${n.id}"${n.items.length && !openItems(n).length ? ' tone="muted"' : ''}></oops-list-item>`;

export class NotesPage extends Page {
  render() {
    const header = '<oops-header large gear title="Ghi chú"></oops-header>';
    const notes = sortNotes(store.notes);
    if (!notes.length) {
      return pageLayout({ cls: 'with-nav', header, content: `<oops-empty icon="todo" title="Tạo danh sách đầu tiên">Đồ cần mua, việc cần làm, hai máy cùng thấy.</oops-empty>
        <div class="ctas center"><oops-button icon="plus" data-action="new">Tạo ghi chú</oops-button></div>` });
    }
    const pinned = notes.filter(n => n.pinned), rest = notes.filter(n => !n.pinned);
    const content = (pinned.length ? `<oops-card title="Đã ghim">${pinned.map(row).join('')}</oops-card>` : '')
      + (rest.length ? `<oops-card title="${pinned.length ? 'Khác' : 'Tất cả'}">${rest.map(row).join('')}</oops-card>` : '');
    return pageLayout({ cls: 'with-nav', header, content });
  }
  onAction(a) { if (a === 'new') this.app.newNote(); }
}
