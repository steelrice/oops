// Cài đặt.
import { Page } from '../page.js';
import { pageLayout } from '../../layouts/page-layout.js';
import { go } from '../../core/router.js';
import { store } from '../../core/store.js';
import { session, logout } from '../../core/session.js';
import { ROLE_NAME } from '../../core/roles.js';
import { money, fullDate, timeLabel, currentMonth } from '../../core/format.js';
import { CONFIG } from '../../config/app.config.js';
import { shareSummary, summaryAction, chooseHolder } from '../shared.js';
import { LS } from '../../core/storage.js';
import { exportBackup, parseBackup, restoreBackup } from '../../core/backup.js';
import { monthShortName } from '../../core/format.js';

export class SettingsPage extends Page {
  render() {
    const exp = session.keys?.expires, cur = currentMonth(), wife = store.holder(cur) === 'vo';
    const header = '<oops-header left="back" title="Cài đặt"></oops-header>';
    const content = `
      <oops-card title="Máy này">
        <oops-list-item icon="user" title="Bạn là ${ROLE_NAME[session.role]}" sub="Máy này đã nhớ bạn"></oops-list-item>
        <oops-list-item icon="edit" title="Đổi mã PIN" href="#/settings/pin"></oops-list-item>
      </oops-card>
      <oops-card title="Tiền tháng này">
        <div class="holder"><div class="holder-row"><span>Ai giữ tiền</span><oops-segmented class="holder-seg" options="Vợ|Chồng" value="${wife ? 0 : 1}"></oops-segmented></div>
        <p class="t-caption">${wife ? 'Khoản chi tháng này cộng vào số vợ cần đưa.' : 'Khoản vợ ghi thì chồng cần đưa lại. Khoản chồng ghi và khoản định kỳ không tính nợ.'}</p></div>
        <oops-list-item title="Nộp vào ${monthShortName(cur).toLowerCase()}" value="${store.funds[cur] ? money(store.funds[cur]) : 'Chưa nhập'}" data-action="fund" chevron></oops-list-item>
      </oops-card>
      <oops-card title="Chi tiêu">
        <oops-list-item icon="donut" title="Nhóm chi" value="${store.categories.length}" href="#/settings/categories"></oops-list-item>
        <oops-list-item icon="cal" title="Khoản định kỳ" value="${(store.meta.recurring || []).length}" href="#/settings/recurring"></oops-list-item>
        <oops-list-item icon="${summaryAction().icon}" title="${summaryAction().label}" sub="${summaryAction().sub}" data-action="share" chevron></oops-list-item>
      </oops-card>
      <oops-card title="Dữ liệu">
        <oops-list-item icon="cloud" title="Kết nối GitHub" sub="${exp ? `Hết hạn ${fullDate(exp.slice(0, 10))}` : 'Chưa rõ hạn'}" href="#/settings/token"></oops-list-item>
        <oops-list-item icon="sync" title="Đồng bộ ngay" sub="${store.lastSync ? `Lần cuối ${timeLabel(store.lastSync)}` : 'Chưa đồng bộ'}${store.queue.length ? ` · ${store.queue.length} thay đổi chờ lưu` : ''}" data-action="sync" chevron></oops-list-item>
      </oops-card>
      <oops-card title="Sao lưu">
        <oops-list-item icon="up2" title="Tải bản sao lưu" sub="${LS.get('lastBackup') ? `Lần cuối ${fullDate(LS.get('lastBackup').slice(0, 10))}` : 'Chưa sao lưu lần nào'} · lưu vào Tệp hoặc iCloud" data-action="backup" chevron></oops-list-item>
        <oops-list-item icon="undo" title="Khôi phục từ file" sub="Chọn file oops-backup-….json" data-action="restore" chevron></oops-list-item>
      </oops-card>
      <input type="file" class="restore-input" accept="application/json,.json" hidden>
      <oops-card>
        <oops-list-item icon="logout" title="Thoát khỏi máy này" tone="coral" data-action="logout"></oops-list-item>
      </oops-card>
      <p class="t-caption center mt-6">${CONFIG.appName} ${CONFIG.version}${CONFIG.demo ? ' · chế độ dùng thử' : ` · ${CONFIG.owner}/${CONFIG.dataRepo}`}</p>`;
    return pageLayout({ header, content });
  }

  onStatus() { this.rerender(); }

  bind() {
    this.on('change', async e => {
      if (e.target.closest('.holder-seg')) return chooseHolder(this.app, currentMonth(), e.detail.value ? 'chong' : 'vo');
      if (!e.target.matches('.restore-input') || !e.target.files[0]) return;
      const file = e.target.files[0];
      e.target.value = '';
      try {
        const b = parseBackup(await file.text());
        const range = b.keys.length ? `${monthShortName(b.keys[0])}/${b.keys[0].slice(0, 4)} đến ${monthShortName(b.keys.at(-1))}/${b.keys.at(-1).slice(0, 4)}` : 'không có tháng nào';
        if (!confirm(`Khôi phục ${b.count} khoản chi (${range}), sao lưu ngày ${fullDate(b.data.exportedAt.slice(0, 10))}?\n\nDữ liệu các tháng này sẽ bị thay bằng bản trong file. Các tháng khác giữ nguyên.`)) return;
        restoreBackup(b);
        this.app.toast(`Đã khôi phục ${b.count} khoản chi`);
      } catch (err) { this.app.toast(err.message, { icon: 'alert' }); }
    });
  }

  async onAction(a) {
    if (a === 'back') go(this.app.lastTab || '/home'); // về đúng tab vừa đứng
    if (a === 'fund') this.app.openFund(currentMonth());
    if (a === 'backup') {
      try { if (await exportBackup()) { this.app.toast('Đã tạo bản sao lưu'); this.rerender(); } }
      catch (e) { this.app.toast(`Không tạo được file: ${e.message}`, { icon: 'alert' }); }
    }
    if (a === 'restore') this.$('.restore-input').click();
    if (a === 'share') shareSummary(this.app);
    if (a === 'sync') { await store.flush(); await store.refresh(); this.app.toast(store.status === 'ok' ? 'Đã đồng bộ' : 'Chưa đồng bộ được, thử lại sau', { icon: store.status === 'ok' ? 'check' : 'alert' }); }
    if (a === 'logout') {
      if (store.queue.length && !confirm('Còn thay đổi chưa lưu lên GitHub. Thoát sẽ mất các thay đổi này. Vẫn thoát?')) return;
      if (!confirm(CONFIG.demo ? 'Thoát khỏi máy này? Lần sau phải nhập lại mã PIN.' : 'Thoát khỏi máy này? Token sẽ bị xóa khỏi máy, lần sau phải dán lại.')) return;
      logout(); store.reset();
      location.hash = '/pin'; location.reload();
    }
  }
}
