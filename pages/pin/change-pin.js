// Đổi mã PIN: mã cũ → mã mới → nhập lại (màn 25).
import { Page } from '../page.js';
import { pageLayout } from '../../layouts/page-layout.js';
import { session, changePin } from '../../core/session.js';
import { unwrapKey } from '../../core/crypto.js';
import { CONFIG } from '../../config/app.config.js';
import { back, go } from '../../core/router.js';

const STEPS = ['Nhập mã PIN hiện tại', 'Nhập mã PIN mới', 'Nhập lại mã PIN mới'];

export class ChangePinPage extends Page {
  constructor(app, params) { super(app, params); this.state = { step: 0, buf: '', old: '', next: '', error: '', busy: false }; }
  render() {
    const s = this.state;
    const header = '<oops-header left="close" title="Đổi mã PIN"></oops-header>';
    const content = `<div class="pin-top">
      <div class="steps">${STEPS.map((_, i) => `<span class="${i <= s.step ? 'on' : ''}"></span>`).join('')}</div>
      <h2 class="pin-title">${STEPS[s.step]}</h2>
      <p class="lead center">Bước ${s.step + 1}/3${s.step > 0 ? ' · Mã cũ đã đúng' : ''}</p>
      <oops-pin-dots class="mt-6" length="${CONFIG.pinLength}" filled="${s.buf.length}"${s.error ? ' error' : ''}></oops-pin-dots>
      <p class="pin-msg" role="alert">${s.busy ? 'Đang lưu…' : s.error}</p>
      ${s.step === 0 ? '<div class="center"><a class="btn-link-a" href="#/reset-pin">Quên mã cũ? Dán lại token</a></div>' : ''}</div>`;
    return pageLayout({ cls: 'pin-page', header, content, footer: '<oops-keypad mode="pin"></oops-keypad>' });
  }
  bind() {
    this.on('key', async ev => {
      const s = this.state;
      if (s.busy) return;
      if (ev.detail.key === 'back') { s.buf = s.buf.slice(0, -1); return this.rerender(); }
      s.buf += ev.detail.key; s.error = '';
      this.rerender();
      if (s.buf.length < CONFIG.pinLength) return;
      const pin = s.buf; s.buf = '';
      if (s.step === 0) {
        this.setState({ busy: true });
        const ok = await unwrapKey(session.keys.users[session.role], pin);
        this.setState(ok ? { busy: false, step: 1, old: pin } : { busy: false, error: 'Mã hiện tại không đúng' });
      } else if (s.step === 1) {
        this.setState(pin === s.old ? { error: 'Mã mới phải khác mã cũ' } : { step: 2, next: pin });
      } else if (pin !== s.next) {
        this.setState({ step: 1, next: '', error: 'Hai lần nhập không khớp, nhập lại mã mới' });
      } else {
        this.setState({ busy: true });
        try { await changePin(s.old, pin); this.app.toast('Đã đổi mã PIN'); go('/settings'); }
        catch (e) { this.setState({ busy: false, step: 1, error: e.message }); }
      }
    });
  }
  onAction(a) { if (a === 'close') back('/settings'); }
}
