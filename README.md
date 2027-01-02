# Oops

Ghi chi tiêu nhanh, biết vợ cần đưa bao nhiêu. Web app cho iPhone, chạy trên GitHub Pages, dữ liệu là file JSON trong một repo riêng tư.

## Chạy thử trên máy

```bash
python3 -m http.server 8765
```

Mở http://localhost:8765, bấm **Dùng dữ liệu mẫu**. Mã PIN mẫu: chồng `111111`, vợ `222222`.
Chạy ở máy thì dữ liệu chỉ lưu trong trình duyệt, không gọi GitHub.

Test phần tính tiền:

```bash
node --test tests/*.js
```

## Đưa lên GitHub (làm 1 lần)

1. **Tạo repo `oops`** (Public), đẩy toàn bộ thư mục này lên nhánh `main`.
2. Vào repo `oops` → **Settings → Pages** → Source: *Deploy from a branch*, nhánh `main`, thư mục `/ (root)`.
   Vài phút sau app có ở `https://<tên-github>.github.io/oops/`.
3. **Tạo repo `oops-data`** (Private), để trống (tick "Add a README" cho repo có nhánh `main`).
4. **Tạo token**: https://github.com/settings/personal-access-tokens/new
   - Loại: Fine-grained
   - Repository access: *Only select repositories* → chỉ chọn `oops-data`
   - Permissions → Repository → **Contents: Read and write**
   - Expiration: 1 năm
5. Trên **từng máy**: mở link app bằng Safari → Chia sẻ → **Thêm vào màn hình chính** → mở Oops từ icon → chọn Chồng hoặc Vợ, dán token, đặt mã PIN. Hai máy dán **cùng một token**.

**Gia hạn:** dán token mới trên một máy (Cài đặt → Kết nối GitHub). Máy kia tự nhận nếu mở app trước khi token cũ hết hạn.
**Mất máy:** xóa token trên GitHub, tạo token mới rồi dán lại.

App chạy ở `https://oops.sonthao.io.vn` (bản ghi DNS: CNAME `oops` → `steelrice.github.io`). Đổi tên miền thì sửa file `CNAME` và `APP_DOMAINS` trong `config/app.config.js`; địa chỉ không có trong đó sẽ chạy ở chế độ thử. Muốn đổi tên repo dữ liệu thì sửa `dataRepo` trong `config/app.config.js`.

## Dữ liệu nằm ở đâu

| Chỗ | Nội dung |
|---|---|
| Trong từng điện thoại | Token và mã PIN. Không đưa lên repo `oops` công khai |
| `oops-data/data/2026-12.json` | Khoản chi và lần nhận tiền của từng tháng |
| `oops-data/meta.json` | Nhóm chi, khoản lặp lại |
| `oops-data/notes.json` | Ghi chú dùng chung |
| `oops-data/fridge.json` | Đồ trong tủ lạnh (theo đợt bỏ vào) |
| `oops-data/devices.json` | Ngày kết nối của từng máy |
| `oops-data/renew.json` | Token mới khi gia hạn, khóa bằng token cũ, để máy kia tự lấy |

Mỗi lần lưu là một commit trong `oops-data`, nên xóa nhầm vẫn khôi phục được từ lịch sử repo.

## Cấu trúc code

Xem [docs/STRUCTURE.md](docs/STRUCTURE.md) và [docs/DESIGN.md](docs/DESIGN.md).

```
styles/      tầng 1: token màu, chữ, khoảng cách
components/  tầng 2: <oops-button>, <oops-keypad>, <oops-expense-row>…
layouts/     tầng 3: khung trang header · content · footer, sheet, shell
pages/       tầng 4: từng màn, chỉ ghép component
core/        logic: tính tiền, đồng bộ GitHub, PIN, định dạng
config/      cấu hình, nhóm chi mặc định
```

Khi sửa file và đẩy lên, đổi `CACHE` trong `sw.js` nếu muốn máy bỏ bản cũ ngay (app vốn luôn lấy bản mới khi có mạng).
