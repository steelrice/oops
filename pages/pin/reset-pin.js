// Quên PIN: dán lại token để đặt mã mới.
import { Page } from '../page.js';
import { pageLayout } from '../../layouts/page-layout.js';
import { esc } from '../../components/base/base-element.js';
import { setup, session } from '../../core/session.js';
import { CONFIG } from '../../config/app.config.js';
import { localISO } from '../../core/format.js';
import { back } from '../../core/router.js';
import { TOKEN_URL, nextYear, roleChips, pickRole } from '../settings/token.js';

export class ResetPinPage extends Page {
  constructor(app, params) { super(app, params); this.state = { role: session.role || Object.keys(session.keys?.users || {})[0] || 'chong', error: '', busy: false }; }
  render() {
    const s = this.state;
    const header = '<oops-header left="back" title="Đặt lại mã PIN"></oops-header>';
    const content = `
      <p class="lead mt-4">Dán lại token GitHub để chứng minh bạn là chủ dữ liệu, rồi đặt mã PIN mới cho máy này.</p>
      <a class="btn-link-a mt-2" href="${TOKEN_URL}" target="_blank" rel="noopener">Tạo token mới trên GitHub</a>
      ${s.error ? `<oops-banner tone="warn" icon="alert">${esc(s.error)}</oops-banner>` : ''}
      <oops-field label="Token"><textarea class="input tk" placeholder="github_pat_…" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea></oops-field>
      <oops-field label="Hạn của token"><input type="date" class="input tk-exp" value="${session.keys?.expires ? localISO(new Date(session.keys.expires)) : nextYear()}"></oops-field>
      <oops-field label="Bạn là"><div class="row-flex">${roleChips(s.role)}</div></oops-field>
      <oops-field label="Mã PIN mới (${CONFIG.pinLength} số)"><input class="input pin-in num" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="${CONFIG.pinLength}" autocomplete="off"></oops-field>`;
    const footer = `<oops-button size="lg" block icon="check" data-action="save"${s.busy ? ' disabled' : ''}>${s.busy ? 'Đang kiểm tra…' : 'Đặt mã mới'}</oops-button>`;
    return pageLayout({ header, content, footer });
  }
  async onAction(a, t) {
    if (a === 'back') back(session.role ? '/settings' : '/pin');
    if (a === 'role') { this.state.role = t.dataset.role; pickRole(this.el, t); }
    if (a === 'save') {
      const token = this.$('.tk').value.trim(), pin = this.$('.pin-in').value.trim(), exp = this.$('.tk-exp').value || nextYear();
      if (!token) return this.$('.tk').focus();
      if (!new RegExp(`^\\d{${CONFIG.pinLength}}$`).test(pin)) return this.setState({ error: `Mã PIN phải gồm ${CONFIG.pinLength} số` });
      this.setState({ busy: true, error: '' });
      try { await setup({ token, pins: { [this.state.role]: pin }, expires: new Date(`${exp}T23:59:00`).toISOString() }); this.app.toast('Đã đặt mã PIN mới'); this.app.enter(); }
      catch (e) { this.setState({ busy: false, error: e.message }); }
    }
  }
}
