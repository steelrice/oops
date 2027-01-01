// Cài đặt lần đầu: làm 1 lần trên máy chồng.
import { Page } from '../page.js';
import { pageLayout } from '../../layouts/page-layout.js';
import { esc } from '../../components/base/base-element.js';
import { setup } from '../../core/session.js';
import { seedDemo } from '../../core/demo.js';
import { CONFIG } from '../../config/app.config.js';
import { nextYear, TOKEN_URL } from '../settings/token.js';

export class SetupPage extends Page {
  constructor(app, params) { super(app, params); this.state = { error: '', busy: false }; }
  render() {
    const s = this.state;
    const pinInput = cls => `<input class="input num ${cls}" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="${CONFIG.pinLength}" autocomplete="off">`;
    const content = `
      <div class="logo glass mt-6"><oops-icon name="cash" size="lg"></oops-icon></div>
      <h2 class="h1">Cài đặt Oops</h2>
      <p class="lead">Làm một lần trên máy chồng. Máy vợ chỉ cần mở app và nhập mã PIN của vợ.</p>
      ${CONFIG.demo ? `<oops-banner tone="info" icon="alert" action="demo" action-label="Dùng dữ liệu mẫu">Đang chạy thử, dữ liệu chỉ lưu trong trình duyệt này.</oops-banner>` : ''}
      <ol class="setup-steps">
        <li>Tạo 2 repo trên GitHub: <b class="t-strong">${esc(CONFIG.codeRepo)}</b> (công khai, chứa app) và <b class="t-strong">${esc(CONFIG.dataRepo)}</b> (riêng tư, chứa dữ liệu).</li>
        <li><a class="btn-link-a" href="${TOKEN_URL}" target="_blank" rel="noopener">Tạo token</a> loại Fine-grained, chọn 2 repo trên, quyền <b class="t-strong">Contents: Read and write</b>, hạn 1 năm.</li>
        <li>Dán token và đặt mã PIN ${CONFIG.pinLength} số cho mỗi người.</li>
      </ol>
      ${s.error ? `<oops-banner tone="warn" icon="alert">${esc(s.error)}</oops-banner>` : ''}
      <oops-field label="Token"><textarea class="input tk" placeholder="github_pat_…" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea></oops-field>
      <oops-field label="Hạn của token"><input type="date" class="input tk-exp" value="${nextYear()}"></oops-field>
      <oops-field label="Mã PIN của chồng">${pinInput('pin-c')}</oops-field>
      <oops-field label="Mã PIN của vợ" hint="Hai mã phải khác nhau. Nhập mã nào thì máy hiểu là người đó.">${pinInput('pin-v')}</oops-field>`;
    const footer = `<oops-button size="lg" block icon="check" data-action="save"${s.busy ? ' disabled' : ''}>${s.busy ? 'Đang cài đặt…' : 'Bắt đầu dùng Oops'}</oops-button>`;
    return pageLayout({ content, footer });
  }
  async onAction(a) {
    if (a === 'demo') { this.setState({ busy: true }); await seedDemo(); this.app.toast('Mã PIN mẫu: chồng 111111, vợ 222222', { ms: 8000 }); this.app.enter(); }
    if (a === 'save') {
      const token = this.$('.tk').value.trim();
      if (!token) return this.$('.tk').focus();
      this.setState({ busy: true, error: '' });
      const v = cls => this.$(cls)?.value.trim();
      try {
        await setup({ token, pinChong: v('.pin-c'), pinVo: v('.pin-v'), expires: new Date(`${v('.tk-exp')}T23:59:00`).toISOString() });
        this.app.toast('Đã cài đặt xong. Máy này là máy của chồng.');
        this.app.enter();
      } catch (e) { this.setState({ busy: false, error: e.message }); }
    }
  }
}
