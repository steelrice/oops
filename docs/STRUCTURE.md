# Cấu trúc dự án Oops

Mọi thứ chia thành **4 tầng**. Tầng dưới không biết tầng trên. Sửa một chỗ ở tầng dưới thì cả app đổi theo.

```
styles (màu, cỡ chữ, khoảng cách)
   ↓
components (button, chip, row, sheet, keypad, nav…)
   ↓
layouts (khung trang: header · content · footer)
   ↓
pages (Màn chính, Thêm, Các tháng, Cài đặt, PIN…)
```

Không dùng framework, không cần build. Dùng **Web Components** có sẵn trong trình duyệt (`<oops-button size="lg">`), JS module (`import`) và CSS thuần. Chạy thẳng trên GitHub Pages.

## Cây thư mục

```
oops/
├── index.html              # chỉ có <oops-shell>, nạp app.js
├── manifest.json           # cài lên màn hình chính iPhone
├── sw.js                   # chạy offline
│
├── styles/                 # TẦNG 1: thiết kế gốc
│   ├── tokens.css          # màu, chữ, khoảng cách, bo góc, bóng. Nguồn duy nhất
│   ├── base.css            # reset, font, body, safe-area
│   ├── utilities.css       # vài class tiện: .num, .sr-only, .stack-*
│   └── index.css           # @import 3 file trên
│
├── components/             # TẦNG 2: viên gạch, dùng ở mọi nơi
│   ├── base/
│   │   └── base-element.js # lớp cha: nạp CSS, render, phát sự kiện
│   ├── button/
│   │   ├── button.js       # <oops-button variant="primary|ghost|danger" size="sm|md|lg" icon="check">
│   │   └── button.css
│   ├── icon/               # <oops-icon name="food">, đọc từ sprite.svg
│   │   ├── icon.js
│   │   └── sprite.svg
│   ├── chip/               # <oops-chip selected>
│   ├── amount/             # <oops-amount value="790000" size="hero|row">, tự định dạng 790.000₫
│   ├── expense-row/        # một dòng khoản chi, có vuốt trái/phải
│   ├── section/            # tiêu đề nhóm "Chưa đưa · 4" có thu gọn
│   ├── segmented/          # Theo nhóm · Danh sách · Lịch
│   ├── keypad/             # bàn phím số, dùng cho cả nhập tiền và PIN
│   ├── pin-dots/           # 6 chấm PIN
│   ├── sheet/              # bảng trượt từ dưới lên
│   ├── toast/              # thông báo + Hoàn tác
│   ├── nav-bar/            # thanh 4 tab nổi, icon trên chữ dưới. Cài đặt: nút bánh răng ở header
│   ├── fridge/             # hình tủ lạnh: hover/chạm/kéo; ngăn và món ở config/fridge.js
│   ├── fab/                # nút + tròn
│   ├── charts/             # bar-chart, donut, calendar
│   └── index.js            # đăng ký tất cả component một lần
│
├── layouts/                # TẦNG 3: khung trang
│   ├── page-layout.js      # <page-layout> có 3 slot: header · content · footer
│   ├── sheet-layout.js     # khung cho màn dạng sheet (Thêm, Sửa): nút Lưu ghim đáy
│   ├── oops-header.js       # header dùng chung: trái (ngày / nút back), giữa (tiêu đề), phải (action)
│   └── oops-shell.js        # chứa page hiện tại + nav-bar + fab + toast
│
├── pages/                  # TẦNG 4: từng màn, chỉ ghép component
│   ├── home/               # Màn chính
│   ├── add-expense/        # Thêm / Sửa (cùng 1 page, khác chế độ)
│   ├── months/             # Các tháng
│   ├── month-detail/       # Chi tiết tháng (nhóm · danh sách · lịch)
│   ├── settings/
│   ├── receive/            # sheet "Số khác"
│   └── pin/                # Nhập mã PIN lần đầu
│
├── core/                   # logic, KHÔNG đụng giao diện
│   ├── router.js           # #/home, #/months/2026-11…
│   ├── store.js            # trạng thái app, báo cho component khi dữ liệu đổi
│   ├── github-api.js       # đọc/ghi file JSON, xử lý SHA xung đột
│   ├── cache.js            # localStorage, chạy offline
│   ├── auth.js             # PIN → biết ai là ai, giải mã token
│   ├── ledger.js           # tính số dư, trừ khoản cũ trước, tiền dư
│   └── format.js           # tiền, ngày, "Hôm nay", "3,2tr"
│
├── config/
│   ├── categories.js       # 6 nhóm mặc định + icon + màu
│   └── app.config.js       # tên repo dữ liệu, số lần sai PIN…
│
└── docs/
    ├── DESIGN.md
    └── STRUCTURE.md
```

## Kế thừa hoạt động thế nào

**Màu, chữ, khoảng cách**: component chỉ được dùng biến trong `tokens.css`, không viết số cứng.

```css
/* components/button/button.css */
:host([size="lg"]) { height: var(--btn-h-lg); padding: 0 var(--space-6); }
:host([variant="primary"]) { background: var(--ink); color: var(--on-ink); }
```
Đổi `--ink` trong `tokens.css` thì mọi nút, chữ, icon cùng đổi.

**Component**: mọi component kế thừa `BaseElement`, nên chỉ viết phần riêng.

```js
// components/button/button.js
class AppButton extends BaseElement {
  static styles = 'button.css';
  render() { return `<button><oops-icon name="${this.attr('icon')}"></app-icon><slot></slot></button>`; }
}
```

Muốn sửa nút cả dự án thì chỉ sửa `button.js` / `button.css`.

**Page**: chỉ ghép, không tự vẽ style riêng.

```html
<page-layout>
  <oops-header slot="header" left="date"></oops-header>
  <div slot="content">
    <oops-amount size="hero" value="790000"></app-amount>
    <oops-button size="md" icon="check">Đã nhận đủ</oops-button>
    <oops-button size="md" variant="ghost">Số khác</oops-button>
    <oops-section title="Chưa đưa">…<expense-row></expense-row>…</app-section>
  </div>
</page-layout>
```

Màn PIN và màn Thêm dùng chung `<oops-keypad>`. Sửa bàn phím một lần thì cả 2 màn đổi.

## Luật để không vỡ cấu trúc

1. Page không viết CSS màu/cỡ/khoảng cách. Thiếu thì thêm vào component hoặc token.
2. Component không gọi GitHub, không đọc store trực tiếp. Nhận dữ liệu qua thuộc tính, báo ra ngoài bằng sự kiện.
3. Logic tiền nằm hết trong `core/ledger.js`, có test riêng.
4. Thêm màn mới = tạo thư mục trong `pages/` + 1 dòng trong `router.js`.
5. Thêm nhóm chi = 1 dòng trong `config/categories.js`.
