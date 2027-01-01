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
node --test tests/
```

## Đưa lên GitHub (làm 1 lần)

1. **Tạo repo `oops`** (Public), đẩy toàn bộ thư mục này lên nhánh `main`.
2. Vào repo `oops` → **Settings → Pages** → Source: *Deploy from a branch*, nhánh `main`, thư mục `/ (root)`.
   Vài phút sau app có ở `https://<tên-github>.github.io/oops/`.
3. **Tạo repo `oops-data`** (Private), để trống (tick "Add a README" cho repo có nhánh `main`).
4. **Tạo token**: https://github.com/settings/personal-access-tokens/new
   - Loại: Fine-grained
   - Repository access: *Only select repositories* → chọn `oops` và `oops-data`
   - Permissions → Repository → **Contents: Read and write**
   - Expiration: 1 năm
5. Trên **máy chồng**: mở link app bằng Safari → Chia sẻ → **Thêm vào màn hình chính** → mở Oops từ icon → dán token, đặt PIN chồng và PIN vợ.
6. Trên **máy vợ**: mở link, thêm vào màn hình chính, mở từ icon, nhập PIN của vợ.

App tự đọc tên GitHub và tên repo từ địa chỉ web, không cần sửa code. Muốn đổi tên repo dữ liệu thì sửa `dataRepo` trong `config/app.config.js`.

## Dữ liệu nằm ở đâu

| Chỗ | Nội dung |
|---|---|
| `oops/config/keys.json` | Token đã mã hóa bằng PIN. Công khai nhưng không đọc được nếu không có PIN |
| `oops-data/data/2026-12.json` | Khoản chi và lần nhận tiền của từng tháng |
| `oops-data/meta.json` | Nhóm chi, khoản lặp lại |
| `oops-data/notes.json` | Ghi chú dùng chung |
| `oops-data/fridge.json` | Đồ trong tủ lạnh (theo đợt bỏ vào) |
| `oops-data/secret.json` | Khóa dùng khi quên PIN (chỉ đọc được bằng token) |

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
