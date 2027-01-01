import { BaseElement, define, esc } from '../base/base-element.js';
import { short } from '../../core/format.js';
// Một dòng việc có vòng tròn tích. Dùng ở màn ghi chú (editable) và thẻ màn chính (gọn).
// <oops-todo tid="i1" text="Sữa" price="350000" who="V" done editable compact>
// Sự kiện: todo-toggle {id} · todo-edit {id, value} (rời ô / Enter) · todo-next {id} (Enter: thêm dòng mới sau dòng này)
class OopsTodo extends BaseElement {
  template() {
    const done = this.flag('done'), price = +this.attr('price', 0), who = this.attr('who');
    const text = this.flag('editable')
      ? `<input class="todo-input" value="${esc(this.attr('value', this.attr('text')))}" enterkeyhint="next" autocomplete="off" aria-label="Nội dung việc">`
      : `<span class="todo-text">${esc(this.attr('text'))}</span>`;
    return `<div class="todo${done ? ' is-done' : ''}${this.flag('compact') ? ' is-compact' : ''}">
      <button type="button" class="todo-cb${done ? ' on' : ''}" role="checkbox" aria-checked="${done}" aria-label="${done ? 'Bỏ tích' : 'Tích xong'} ${esc(this.attr('text'))}">${done ? '<oops-icon name="check" size="sm"></oops-icon>' : ''}</button>
      ${text}
      ${price && !this.flag('editable') ? `<span class="todo-price num">${short(price)}</span>` : ''}
      ${done && who ? `<span class="todo-who" title="${who === 'V' ? 'Vợ' : 'Chồng'} tích">${esc(who)}</span>` : ''}
    </div>`;
  }
  setup() {
    this.addEventListener('click', e => {
      if (!e.target.closest('.todo-cb') || this._pending) return;
      navigator.vibrate?.(6);
      // Hiện ngay trạng thái mới + khóa, rồi màn mới chuyển mục đi (sau ~0,4–0,7s)
      this._pending = true;
      const done = !this.flag('done'), row = this.querySelector('.todo'), cb = this.querySelector('.todo-cb');
      row.classList.toggle('is-done', done); row.classList.add('is-pending');
      cb.classList.toggle('on', done); cb.setAttribute('aria-checked', done); cb.disabled = true;
      cb.innerHTML = done ? '<oops-icon name="check" size="sm"></oops-icon>' : '';
      this.querySelector('.todo-input')?.setAttribute('readonly', '');
      this.emit('todo-toggle', { id: this.attr('tid') });
    });
    this.addEventListener('keydown', e => {
      if (e.key !== 'Enter' || !e.target.matches('.todo-input')) return;
      e.preventDefault();
      this.emit('todo-edit', { id: this.attr('tid'), value: e.target.value });
      this.emit('todo-next', { id: this.attr('tid') });
    });
    this.addEventListener('focusout', e => {
      if (e.target.matches('.todo-input')) this.emit('todo-edit', { id: this.attr('tid'), value: e.target.value });
    });
  }
}
define('oops-todo', OopsTodo);
