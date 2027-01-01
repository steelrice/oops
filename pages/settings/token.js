// Dán token mới (màn 24).
import { Page } from '../page.js';
import { pageLayout } from '../../layouts/page-layout.js';
import { esc } from '../../components/base/base-element.js';
import { session, renewToken, tokenDaysLeft } from '../../core/session.js';
import { store } from '../../core/store.js';
import { fullDate, localISO } from '../../core/format.js';
import { CONFIG } from '../../config/app.config.js';
import { back, go } from '../../core/router.js';

export const nextYear = () => { const d = new Date(); d.setFullYear(d.getFullYear() + 1); d.setDate(d.getDate() - 1); return localISO(d); };
export const TOKEN_URL = 'https://github.com/settings/personal-access-tokens/new';

// Chọn chồng / vợ, dùng ở màn cài đặt và đặt lại PIN
export const roleChips = role => [['chong', 'Chồng'], ['vo', 'Vợ']].map(([id, name]) => `<oops-chip icon="user" data-action="role" data-role="${id}"${role === id ? ' selected' : ''}>${name}</oops-chip>`).join('');
export const pickRole = (el, t) => el.querySelectorAll('[data-action="role"]').forEach(c => { c.toggleAttribute('selected', c === t); c.update(); });

export class TokenPage extends Page {
  constructor(app, params) { super(app, params); this.state = { error: '', busy: false }; }
  render() {
    const exp = session.keys?.expires, days = tokenDaysLeft();
    const header = '<oops-header left="back" title="Kết nối GitHub"></oops-header>';
    const content = `
      <h2 class="h1">Dán token mới</h2>
      <p class="lead">Tạo token mới trên GitHub, chỉ cấp quyền <b class="t-strong">Contents: Read and write</b> cho repo <b class="t-strong">${esc(CONFIG.dataRepo)}</b>, hạn 1 năm.</p>
      <a class="btn-link-a mt-2" href="${TOKEN_URL}" target="_blank" rel="noopener">Mở trang tạo token trên GitHub</a>
      ${this.state.error ? `<oops-banner tone="warn" icon="alert">${esc(this.state.error)}</oops-banner>` : ''}
      <oops-field label="Token"><textarea class="input tk" placeholder="github_pat_…" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea></oops-field>
      <oops-field label="Hạn của token mới" hint="Chỉ cần dán trên 1 máy. Máy kia tự nhận nếu mở app trước khi token cũ hết hạn."><input type="date" class="input tk-exp" value="${nextYear()}"></oops-field>
      <oops-card><oops-list-item title="Hạn hiện tại" sub="Token cũ" value="${exp ? fullDate(exp.slice(0, 10)) : '—'}" tone="${days !== null && days <= CONFIG.tokenWarnDays ? 'coral' : ''}"></oops-list-item></oops-card>`;
    const footer = `<oops-button size="lg" block icon="check" data-action="save"${this.state.busy ? ' disabled' : ''}>${this.state.busy ? 'Đang kiểm tra…' : 'Lưu token'}</oops-button>`;
    return pageLayout({ header, content, footer });
  }
  async onAction(a) {
    if (a === 'back') back('/settings');
    if (a === 'save') {
      const token = this.$('.tk').value.trim(), exp = this.$('.tk-exp').value;
      if (!token) return this.$('.tk').focus();
      this.setState({ busy: true, error: '' });
      try {
        await renewToken(token, new Date(`${exp}T23:59:00`).toISOString());
        store.flush(); store.refresh();
        this.app.toast('Đã lưu token mới');
        go('/settings');
      } catch (e) { this.setState({ busy: false, error: e.message }); }
    }
  }
}
