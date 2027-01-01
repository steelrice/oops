// Nhập mã PIN lần đầu trên máy (màn 18–20). Mã của ai thì máy nhận là người đó.
import { Page } from '../page.js';
import { pageLayout } from '../../layouts/page-layout.js';
import { unlock, lockState } from '../../core/session.js';
import { ROLE_NAME, ROLE_INITIAL } from '../../core/roles.js';
import { CONFIG } from '../../config/app.config.js';

export class PinPage extends Page {
  constructor(app, params) { super(app, params); this.state = { buf: '', error: '', busy: false, role: null }; }

  render() {
    const s = this.state;
    if (s.role) {
      return pageLayout({
        cls: 'pin-page',
        content: `<div class="welcome">
          <div class="avatar">${ROLE_INITIAL[s.role]}</div>
          <h2 class="h1">Chào ${ROLE_NAME[s.role]}</h2>
          <p class="lead center">Từ giờ mở app là vào thẳng, không cần nhập lại.</p>
          <p class="tick"><oops-icon name="check" size="sm"></oops-icon>Máy này đã nhớ bạn</p></div>`,
        footer: '<oops-button size="lg" block data-action="start">Bắt đầu</oops-button>',
      });
    }
    const lock = lockState();
    const locked = lock.until > Date.now();
    const msg = locked ? `Nhập sai ${CONFIG.maxPinTries} lần. Thử lại sau ${Math.ceil((lock.until - Date.now()) / 60000)} phút.` : s.error;
    return pageLayout({
      cls: 'pin-page',
      content: `<div class="pin-top">
        <div class="logo glass"><oops-icon name="cash" size="lg"></oops-icon></div>
        <h2 class="pin-title">Nhập mã PIN</h2>
        <p class="lead center">Mỗi người một mã. Chỉ nhập một lần trên máy này.</p>
        <oops-pin-dots class="mt-8" length="${CONFIG.pinLength}" filled="${s.buf.length}"${s.error ? ' error' : ''}></oops-pin-dots>
        <p class="pin-msg" role="alert">${s.busy ? 'Đang kiểm tra…' : msg || ''}</p></div>`,
      footer: `<oops-keypad mode="pin"${locked ? ' hidden' : ''}></oops-keypad><div class="center mt-2"><a class="btn-link-a" href="#/reset-pin">Quên mã? Dán lại token</a></div>`,
    });
  }

  bind() {
    this.on('key', async ev => {
      const s = this.state;
      if (s.busy) return;
      const k = ev.detail.key;
      if (k === 'back') { s.buf = s.buf.slice(0, -1); s.error = ''; }
      else if (s.buf.length < CONFIG.pinLength) { s.buf += k; s.error = ''; }
      this.rerender();
      if (s.buf.length < CONFIG.pinLength) return;
      this.setState({ busy: true });
      const role = await unlock(s.buf);
      if (role) { navigator.vibrate?.(15); this.setState({ busy: false, role }); return; }
      const left = CONFIG.maxPinTries - lockState().n;
      navigator.vibrate?.([30, 40, 30]);
      this.setState({ busy: false, buf: '', error: left > 0 ? `Sai mã, thử lại · còn ${left} lần` : '' });
    });
  }

  onAction(a) { if (a === 'start') this.app.enter(); }
}
