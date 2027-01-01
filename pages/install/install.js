// Mở bằng Safari: hướng dẫn thêm vào màn hình chính trước (màn 22).
import { Page } from '../page.js';
import { pageLayout } from '../../layouts/page-layout.js';

export class InstallPage extends Page {
  render() {
    const content = `
      <div class="logo glass mt-8"><oops-icon name="cash" size="lg"></oops-icon></div>
      <h2 class="h1">Thêm Oops vào<br>màn hình chính</h2>
      <p class="lead">Oops chạy như app thật, toàn màn hình. Chỉ mất 3 bước.</p>
      <div class="install-steps">
        <div class="stp"><span class="stp-k">1</span><span>Bấm <span class="ios-ico"><oops-icon name="share" size="sm"></oops-icon></span> Chia sẻ<small>ở thanh dưới của Safari</small></span></div>
        <div class="stp"><span class="stp-k">2</span><span>Chọn <b class="t-strong">Thêm vào MH chính</b><small>kéo xuống nếu chưa thấy</small></span></div>
        <div class="stp"><span class="stp-k">3</span><span>Mở Oops từ icon mới<small>rồi dán token và đặt mã PIN</small></span></div>
      </div>
      <p class="install-arrow">Nút Chia sẻ ở dưới cùng<oops-icon name="down"></oops-icon></p>`;
    return pageLayout({ cls: 'install-page', content });
  }
}
