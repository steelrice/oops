import { BaseElement, define } from '../base/base-element.js';
// Trạng thái đồng bộ nhỏ ở góc. <oops-sync-pill status="syncing|offline|error|auth|pending|ok">
const MAP = {
  syncing: ['sync', 'Đang lưu', 'spin'],
  pending: ['sync', 'Chờ lưu', ''],
  offline: ['cloudoff', 'Mất mạng', ''],
  error: ['alert', 'Có lỗi', 'err'],
  auth: ['alert', 'Token lỗi', 'err'],
};
class OopsSyncPill extends BaseElement {
  static observedAttributes = ['status'];
  attributeChangedCallback() { if (this._ready) this.update(); }
  template() {
    const m = MAP[this.attr('status')];
    if (!m) return '';
    return `<button type="button" class="pill glass${m[2] === 'err' ? ' is-err' : ''}" data-action="sync"><oops-icon name="${m[0]}" size="sm"${m[2] === 'spin' ? ' class="spin"' : ''}></oops-icon>${m[1]}</button>`;
  }
}
define('oops-sync-pill', OopsSyncPill);
