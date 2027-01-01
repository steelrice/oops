import { BaseElement, define, esc } from '../base/base-element.js';
// Thẻ ghi chú trên màn chính: tối đa 3 việc chưa xong, tích được tại chỗ.
// <oops-notes-card nid="n1" title="Đi siêu thị" done="3" total="7" more="2" data='[{"id","text","price","done"}]'>
// Khi vừa xong hết: thêm finished → hiện "Xong hết …" + Hoàn tác (data-action="note-undo").
class OopsNotesCard extends BaseElement {
  template() {
    const id = esc(this.attr('nid')), title = esc(this.attr('title') || 'Ghi chú');
    if (this.flag('finished')) {
      return `<div class="ncard is-finished"><oops-icon name="check" size="sm"></oops-icon><span class="ncard-done-text">Xong hết ${title}</span><button type="button" class="ncard-undo" data-action="note-undo">Hoàn tác</button></div>`;
    }
    const items = this.data('data', []), more = +this.attr('more', 0);
    return `<div class="ncard">
      <a class="ncard-head" href="#/note/${id}"><span class="t-label">${title} · ${esc(this.attr('done'))}/${esc(this.attr('total'))}</span><span class="ncard-open">Mở<oops-icon name="right" size="sm"></oops-icon></span></a>
      ${items.map(i => `<oops-todo compact tid="${esc(i.id)}" text="${esc(i.text)}" price="${+i.price || 0}"${i.done ? ' done' : ''}></oops-todo>`).join('')}
      ${more ? `<a class="ncard-more" href="#/note/${id}">+${more} việc nữa</a>` : ''}
    </div>`;
  }
}
define('oops-notes-card', OopsNotesCard);
