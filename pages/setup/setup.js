// Cài đặt: làm 1 lần trên từng máy. Dán token, chọn máy của ai, đặt PIN.
import { Page } from '../page.js';
import { pageLayout } from '../../layouts/page-layout.js';
import { esc } from '../../components/base/base-element.js';
import { setup } from '../../core/session.js';
import { seedDemo } from '../../core/demo.js';
import { CONFIG } from '../../config/app.config.js';
import { ROLE_NAME } from '../../core/roles.js';
import { nextYear, TOKEN_URL, roleChips, pickRole } from '../settings/token.js';

export class SetupPage extends Page {
  constructor(app, params) { super(app, params); this.state = { error: '', busy: false, role: '', token: '', exp: nextYear() }; }
  render() {
    const s = this.state;
    const content = `
      <div class="logo glass mt-6"><oops-icon name="cash" size="lg"></oops-icon></div>
      <h2 class="h1">Cài đặt Oops</h2>
      <p class="lead">Mỗi điện thoại làm một lần. Sau đó mở app là vào thẳng.</p>
      ${CONFIG.demo ? `<oops-banner tone="info" icon="alert" action="demo" action-label="Dùng dữ liệu mẫu">Đang chạy thử, dữ liệu chỉ lưu trong trình duyệt này.</oops-banner>` : ''}
      ${s.error ? `<oops-banner tone="warn" icon="alert">${esc(s.error)}</oops-banner>` : ''}
      <oops-field label="Máy này của"><div class="row-flex">${roleChips(s.role)}</div></oops-field>
      <oops-field label="Token" hint="Hai máy dán cùng một token. Token chỉ nằm trong máy này."><textarea class="input tk" placeholder="github_pat_…" autocomplete="off" autocapitalize="off" spellcheck="false">${esc(s.token)}</textarea></oops-field>
      <oops-field label="Hạn của token"><input type="date" class="input tk-exp" value="${s.exp}"></oops-field>
      <oops-field label="Đặt mã PIN ${CONFIG.pinLength} số"><input class="input num pin-in" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="${CONFIG.pinLength}" autocomplete="off"></oops-field>
      <p class="t-caption mt-6">Chưa có token? Chỉ cần tạo trên một máy:</p>
      <ol class="setup-steps">
        <li>Tạo repo <b class="t-strong">${esc(CONFIG.dataRepo)}</b> trên GitHub, để riêng tư (Private).</li>
        <li><a class="btn-link-a" href="${TOKEN_URL}" target="_blank" rel="noopener">Tạo token</a> loại Fine-grained, chỉ chọn repo <b class="t-strong">${esc(CONFIG.dataRepo)}</b>, quyền <b class="t-strong">Contents: Read and write</b>, hạn 1 năm.</li>
      </ol>`;
    const footer = `<oops-button size="lg" block icon="check" data-action="save"${s.busy ? ' disabled' : ''}>${s.busy ? 'Đang cài đặt…' : 'Bắt đầu dùng Oops'}</oops-button>`;
    return pageLayout({ content, footer });
  }
  async onAction(a, t) {
    if (a === 'demo') { this.setState({ busy: true }); await seedDemo(); this.app.toast('Mã PIN mẫu: chồng 111111, vợ 222222', { ms: 8000 }); this.app.enter(); }
    if (a === 'role') { this.state.role = t.dataset.role; pickRole(this.el, t); }
    if (a === 'save') {
      const v = cls => this.$(cls).value.trim();
      const token = v('.tk'), exp = v('.tk-exp'), pin = v('.pin-in'), role = this.state.role;
      if (!token) return this.$('.tk').focus();
      if (!role) return this.setState({ token, exp, error: 'Chọn máy này của chồng hay của vợ' });
      if (!exp) return this.setState({ token, exp, error: 'Chọn ngày hết hạn của token' });
      this.setState({ token, exp, busy: true, error: '' });
      try {
        await setup({ token, pins: { [role]: pin }, expires: new Date(`${exp}T23:59:00`).toISOString() });
        this.app.toast(`Đã cài đặt xong. Máy này là máy của ${ROLE_NAME[role].toLowerCase()}.`);
        this.app.enter();
      } catch (e) { this.setState({ busy: false, error: e.message }); }
    }
  }
}
