# Nguyên tắc thiết kế — App Chi tiêu

Tài liệu này là **luật**. Mọi màn hình, mọi component phải tuân theo.
Giá trị cụ thể nằm trong [`tokens.css`](tokens.css) — code chỉ được dùng biến từ file đó.

---

## 0. Ba luật vàng

1. **Không có số "tự chế".** Không viết `padding: 13px`, `font-size: 17px`, `color: #333`. Chỉ dùng `var(--...)`. Nếu thiếu giá trị → thêm vào `tokens.css` trước, không lách.
2. **Tiết chế.** Một màn chỉ có **1 điểm nhấn màu** và **1 nút chính**. Hiệu ứng kính chỉ cho thứ *nổi trên* nội dung.
3. **Giống nhau thì phải trông giống nhau.** Hai thứ cùng chức năng (vd. dòng khoản chi ở Màn chính và ở Chi tiết tháng) dùng chung một component, không làm lại.

---

## 1. Màu sắc

| Biến | Dùng cho | Không dùng cho |
|---|---|---|
| `--color-ink` | Chữ chính, nút chính, chip đang chọn | Nền lớn |
| `--color-ink-2` | Nhãn, chữ phụ, icon menu chưa chọn | Số tiền |
| `--color-ink-3` | Chú thích, ngày, dòng phụ (tương phản ≥ 4.5:1) | — |
| `--color-ink-4` | Khoản đã đưa, placeholder, tháng chưa tới | Bất kỳ chữ nào cần đọc |
| `--color-aqua` | Quầng sáng đầu màn, nút +, cột tháng hiện tại, icon trong nút đen | Chữ (không đủ tương phản trên nền sáng) |
| `--color-aqua-strong` | "Đã đưa đủ", link, nút "Thêm" dạng chữ | Nền lớn |
| `--color-coral` | "Còn nợ", nút Xóa, lỗi | Bất cứ thứ gì không phải cảnh báo — kể cả "chi tăng" |

**Quy tắc:**
- Aqua là gia vị, không phải món chính: tổng diện tích Aqua trên màn **dưới ~10%**.
- Không thêm màu mới. Biểu đồ dùng `--chart-1 … --chart-4`, nhóm thứ 5 trở đi gộp vào `--chart-rest` ("Khác").
- Xu hướng (chi tăng/giảm so với tháng trước) dùng **mũi tên ↑ ↓ + màu chữ thường**, không tô màu.
- Không dùng màu xanh lá / đỏ mặc định cho tiền. Trạng thái tiền chỉ có 2: `aqua-strong` (xong) và `coral` (còn nợ).

---

## 2. Khoảng cách — lưới 4px

Chỉ dùng: **4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48**.

| Tình huống | Giá trị |
|---|---|
| Lề trái/phải mọi màn | `--screen-x` = 24 |
| Giữa các khối lớn (hero → danh sách) | `--section-gap` = 32 |
| Padding trên/dưới một dòng list | `--row-y` = 12 |
| Icon ↔ chữ trong dòng | `--row-gap` = 12 |
| Icon ↔ chữ trong nút / chip | `--space-2` = 8 |
| Nhãn khu vực ↔ nội dung bên dưới | `--space-1` = 4 |
| Giữa các chip | `--space-2` = 8 |

**Quy tắc:**
- Khoảng cách **bên trong** nhóm luôn nhỏ hơn khoảng cách **giữa** các nhóm.
- Không dùng `margin` để căn chỉnh một phần tử lẻ — dùng `gap` của flex/grid cha.

---

## 3. Chữ

Font: **Be Vietnam Pro**. Chỉ **6 cỡ**, chỉ **3 độ đậm**.

| Vai trò | Class | Cỡ | Đậm | Ví dụ |
|---|---|---|---|---|
| Nhãn | `.t-label` | 11 | 500, VIẾT HOA, giãn 0.14em | VỢ CẦN ĐƯA |
| Chú thích | `.t-caption` | 13 | 400 | Hôm nay · Ăn uống |
| Nội dung | `.t-body` | 15 | 400 / 500 | Ăn trưa |
| Tiêu đề màn | `.t-title` | 30 | 300 | Các tháng |
| Số tiền lớn | `.t-amount` | 52 | 300 | 1.250.000₫ |
| Số đang nhập | `--text-input` | 64 | 300 | 60.000₫ |

**Quy tắc:**
- **Không dùng 600 / 700.** Nhấn mạnh bằng 500 hoặc bằng cỡ chữ, không bằng độ đậm.
- Chữ to thì **mảnh** (300), chữ nhỏ thì **thường** (400/500). Đây là thứ tạo cảm giác sang.
- Mọi con số thêm class `.num` (số cùng độ rộng, không nhảy khi thay đổi).
- Viết hoa toàn bộ **chỉ** cho `.t-label`.

---

## 4. Định dạng nội dung

| Loại | Đúng | Sai |
|---|---|---|
| Tiền | `1.250.000₫` | `1,250,000 đ` · `1.250.000 VNĐ` |
| Tiền rút gọn (biểu đồ) | `3,2tr` · `850k` | `3.2M` |
| Ngày gần | `Hôm nay` · `Hôm qua` | `05/12/2026` |
| Ngày xa | `03/12` (cùng năm) | `Thứ Năm, 03/12/2026` |
| Tháng | `Tháng 12` · `T12` (chỗ hẹp) | `12/2026` |
| Dòng phụ của khoản | `Hôm nay · Ăn uống` | `Ăn uống - Hôm nay` |

- Ký hiệu `₫` sau số tiền lớn được thu nhỏ và nâng lên (superscript), màu `--color-ink-2`.
- Nút: động từ trước, 1–3 chữ: **Lưu khoản chi**, **Đã nhận**. Không "OK", không "Xác nhận".

---

## 5. Kích thước

| Thứ | Biến | Giá trị |
|---|---|---|
| Icon thường | `--size-icon` | 20 |
| Icon trong nút/chip/chú thích | `--size-icon-sm` | 16 |
| Icon nhóm / avatar trong list | `--size-avatar` | 36 |
| Nút tròn góc, chip | `--size-control-sm` | 40 |
| Nút chính thường | `--size-control` | 44 |
| Nút toàn chiều ngang (Lưu) | `--size-control-lg` | 56 |
| Nút + | `--size-fab` | 60 |
| Thanh menu | `--size-nav` | 60 |

- **Vùng chạm tối thiểu 44×44.** Icon nhỏ hơn thì vùng bấm vẫn phải đủ 44.
- Icon: nét `1.6`, đầu tròn, khung 24×24, **chỉ dạng nét (outline)**. Không trộn icon tô đặc.

---

## 6. Bo góc

| Biến | Dùng cho |
|---|---|
| `--radius-full` | Nút, chip, avatar, thanh menu, nút + |
| `--radius-lg` (24) | Sheet, thẻ lớn |
| `--radius-md` (16) | Thẻ nhỏ, ô nhập |
| `--radius-sm` (10) | Cột biểu đồ |

Phần tử lồng nhau: bo góc **bên trong = bên ngoài − khoảng cách giữa chúng**.

---

## 7. Liquid Glass — khi nào dùng

**Dùng (`.glass`):**
- Thanh menu đáy
- Nút + (biến thể Aqua)
- Nút tròn ở góc trên (đóng, quay lại, gửi)
- Sheet bật lên

**Không dùng:**
- Danh sách, thẻ nội dung, từng phím số, chip
- Bất cứ thứ gì nằm *trong* dòng chảy nội dung

> Kính là lớp **điều khiển** nổi trên nội dung. Nội dung luôn phẳng.

Dưới thanh menu luôn có lớp mờ dần (fade) để chữ cuộn qua không đè lên kính.

---

## 8. Component

Chỉ có các component sau. Cần cái mới → thêm vào đây trước khi code.

### Nút
| Loại | Class | Khi nào |
|---|---|---|
| Chính | `.btn .btn-primary` | Hành động chính của màn. **Tối đa 1 / màn.** |
| Chính, toàn ngang | `.btn .btn-primary .btn-lg` | Cuối form (Lưu khoản chi) |
| Phụ | `.btn .btn-ghost` | Hành động phụ |
| Icon tròn | `.btn-icon .glass` | Đóng, quay lại, gửi |

### Chip nhóm — `.chip`, chọn: `.is-selected`
Cao 40, icon 16, chữ 13. Chọn = nền mực + icon Aqua.

### Dòng danh sách — `.row`
```
[icon 36] ── 12 ── [Tên 15 / dòng phụ 13]  ········  [Số tiền 15/500]
```
- Kẻ dưới 0.5px `--color-line`, dòng cuối không kẻ.
- Đã đưa: thêm `.is-paid` → tất cả chuyển `--color-ink-3`. Không gạch ngang, không dấu ✓.
- Có điều hướng: thêm mũi tên `›` 16px màu `--color-ink-3` cuối dòng.

### Tiêu đề khu vực — `.section-head`
Trái: `.t-label` (kèm số lượng: `CHƯA ĐƯA · 3`). Phải: tổng tiền `.t-body` 500.

### Menu — `.nav`
3 tab icon + nút + tách riêng. Tab đang chọn hiện cả chữ, tab khác chỉ icon.
- Chữ trên tab **luôn 1 dòng** (`white-space: nowrap`), tối đa ~10 ký tự. Không bao giờ để chữ trong nút / tab / chip xuống dòng — nếu không vừa thì rút gọn chữ, không thu nhỏ cỡ chữ.

### Bộ chuyển chế độ xem (segmented) — `.seg`
- Luôn đặt **ngay dưới thanh trên**, phía trên phần nội dung mà nó điều khiển. Không bao giờ đặt cuối màn.
- Tối đa 3 lựa chọn, chữ ngắn. Chi tiết tháng dùng: **Theo nhóm · Danh sách · Lịch**.

### Dải số liệu — `.stats`
3 ô ngang, mỗi ô: `.t-label` + giá trị `.t-body` 500. Kẻ trên/dưới 0.5px, giữa các ô có vạch dọc. Dùng ngay dưới biểu đồ để tóm tắt.

### Thanh tỉ lệ — `.mbar`
Cao 3px dưới dòng phụ, màu trùng màu nhóm trên biểu đồ. Nối dòng danh sách với biểu đồ, thay cho chú thích màu riêng.

### Lịch chi tiêu — `.cal`
- Nằm trong Chi tiết tháng, lựa chọn thứ 3 của bộ chuyển: **Theo nhóm · Danh sách · Lịch**.
- Lưới 7 cột, tuần bắt đầu **Thứ Hai** (T2 … CN). Ô cao 48, bo 14, cách nhau 4.
- Mỗi ô: số ngày 14 + số tiền rút gọn 10 (`60k`, `1,2tr`). Ngày không chi: chỉ có số.
- **Độ đậm nền theo số tiền**, 3 mức Aqua (18% / 38% / 65%), chia theo khoảng của chính tháng đó. Có chú thích "Ít → Nhiều".
- Chấm san hô góc phải trên: ngày còn khoản chưa đưa.
- Hôm nay: viền mực 1.5px. Ngày đang chọn: nền mực, số tiền Aqua.
- Ngày tương lai / ngoài tháng: `--color-ink-4`, không chạm được.
- Chạm 1 ngày → danh sách khoản của ngày đó hiện ngay bên dưới lịch (không mở màn mới). Mặc định chọn hôm nay (tháng hiện tại) hoặc ngày chi nhiều nhất (tháng cũ).
- Vuốt ngang trên lịch → sang tháng trước/sau.

### Chấm trạng thái — `.dot-ok` / `.dot-due`
Chấm 6px trước chữ phụ. Không dùng badge có nền.

---

### Sheet bật lên — xác nhận, chọn tháng, gửi tóm tắt
Kính trắng 82%, bo 40, cách mép 8, có thanh kéo 36×5. Phía sau phủ mực 28%. Nội dung: tiêu đề 20/400 → mô tả 13 → **1 nút chính** → nút phụ dạng chữ ("Hủy"). Vuốt xuống để đóng.

### Toast
Nền mực, chữ trắng 13, icon trạng thái bên trái, hành động chữ Aqua bên phải ("Thử lại", "Hoàn tác"). Nằm ngay trên menu, tự ẩn sau 4 giây (lỗi thì giữ đến khi xử lý).

### Trạng thái đồng bộ
- Đang đồng bộ: pill kính nhỏ góc trên phải thay cho nút gửi.
- Khoản chưa gửi lên được: thêm tag `☁︎̸ Chưa gửi` (ink-3, 11px) vào dòng phụ.
- Mất mạng / lỗi: toast. **Không bao giờ chặn người dùng nhập** — luôn lưu trên máy trước.

### Màn trống
Vòng tròn viền đứt Aqua 72px + icon → tiêu đề 17/500 → 1–2 dòng hướng dẫn 13. Không thêm nút (nút + đã có sẵn).

### Hành động nguy hiểm
- Xóa 1 khoản: vuốt trái hoặc menu giữ lâu → xóa ngay + toast "Hoàn tác". Không hỏi lại.
- "Đã nhận": chọn khoản trong sheet rồi lưu + toast "Hoàn tác".

---

## 8b. Luật nghiệp vụ và UX

### Tiền nhận và số dư (quan trọng nhất)
- App lưu **một số dư chung** = tổng đã chi − tổng đã nhận. Thẻ chính luôn hiện số này, **tính trên tất cả các tháng**, không theo tháng.
- Nếu có khoản cũ từ tháng trước: thêm dòng phụ dưới số tiền: "Gồm 200.000₫ còn từ tháng 10".
- Màn chính **không có nút chọn tháng** — góc trái chỉ hiện ngày hôm nay. Xem từng tháng ở tab "Các tháng".
- Hai nút ở thẻ chính:
  - **Đã nhận** (nút chính): mở sheet danh sách khoản chưa đưa, **mặc định tích hết**. Bỏ tích khoản vợ chưa đưa; nút đổi theo tổng đã chọn "Đã nhận 670.000₫"; dòng "Còn lại chưa đưa" màu san hô. Có "Bỏ chọn hết". Lưu xong hiện toast "Hoàn tác".
  - **Số khác** (nút phụ viền): mở sheet nhập số tiền thực nhận. Có chip nhanh: "Đủ X", 1tr, 2tr, "Gõ số".
- Sheet "Số khác" luôn hiện trước **sẽ trừ vào khoản nào** (cũ nhất trước) và **kết quả**:
  - Thiếu → "Sau lần này còn cần đưa 290.000₫" (san hô). Khoản chưa đủ tiền giữ nguyên trạng thái chưa đưa.
  - Dư → "Dư — trừ vào khoản chi sau +210.000₫" (aqua đậm).
- Khi đang dư: thẻ chính hiện 0₫ + dòng "Vợ đang dư 210.000₫". Khoản chi mới tự trừ vào tiền dư, tự thành "đã đưa" khi đủ.
- Không chia nhỏ một khoản thành "đã trả một phần". Một khoản chỉ có 2 trạng thái: chưa đưa / đã đưa.

### Góc nhìn từng người
- Máy chồng: "Vợ cần đưa", nút "Đã nhận đủ". Máy vợ: "Cần đưa chồng", nút "Đã đưa" (cùng sheet chọn khoản), danh sách ghi "Chồng đã chi".
- Mọi thao tác ghi lại **ai làm và lúc nào**, hiện ở dòng phụ: "Vợ đánh dấu · 05/12 09:12", "Chồng ghi 12:05".
- Hai người sửa cùng khoản: bản sau thắng, người kia nhận toast "Vợ vừa cập nhật khoản này".

### Nhập khoản chi
- **Gõ đủ số đồng, có phím `000`** ở góc trái dưới bàn phím: gõ `30` + `000` = 30.000₫, gõ `30120` = 30.120₫. Số dài tự thu nhỏ chữ để không tràn.
- Nhóm **chọn sẵn nhóm dùng gần nhất** và xếp nhóm theo tần suất. Nhanh nhất: gõ số → Lưu (2 chạm).
- Ngày: chip **Hôm nay** (mặc định) · **Hôm qua** · **Chọn ngày**.
- Chọn "Khác" mà chưa có ghi chú → nhắc ghi chú (không chặn lưu).
- Sau khi lưu: về màn chính, khoản mới sáng lên 1 nhịp, rung nhẹ (haptic), toast "Đã thêm 60.000₫ · Hoàn tác".
- Màn Sửa: chạm số tiền → mở bàn phím số giống màn Thêm.

### Cử chỉ trên một khoản
| Cử chỉ | Kết quả | Hiện |
|---|---|---|
| Vuốt **phải** | Đánh dấu đã đưa / bỏ đánh dấu | Nền Aqua, ✓ "Đã đưa" |
| Vuốt **trái** | Xóa | Nền san hô, "Xóa" |
| Chạm | Mở Sửa | — |
| Giữ lâu | Menu: Đã đưa · Sửa · Xóa | Khoản nổi lên, nền mờ |

Lần đầu có khoản trong danh sách → hiện gợi ý 1 lần "Vuốt phải để đánh dấu đã đưa".

### Danh sách
- Màn chính: "Chưa đưa" gồm khoản của **mọi tháng**; "Đã đưa" chỉ hiện khoản của **tháng này**.
- Lịch: chạm ngày không chi → "Không chi gì" + nút "Thêm khoản cho ngày này" (điền sẵn ngày).

### Gửi và bảo mật
- Icon gửi cho vợ dùng **icon chia sẻ chuẩn iOS** (hộp + mũi tên lên), không dùng ↗.
- Face ID / PIN chỉ hỏi khi app ở nền **quá 5 phút** hoặc vừa mở lại sau khi tắt hẳn.

## 9. Bố cục màn hình

Mọi màn theo cùng khung:

```
┌────────────────────────────┐
│ safe-area / status bar     │
│ [Thanh trên]   40px cao    │  ← trái: tiêu đề/đóng · phải: 1 nút tròn
│        ↕ 32–40             │
│ [Hero]                     │  ← 1 con số hoặc 1 biểu đồ, không cả hai
│        ↕ 32                │
│ [Section-head]             │
│ [Danh sách .row]           │
│                            │
│ ░░░ fade ░░░               │
│ [ Menu kính ]  ( + )       │  ← cách đáy 24 + safe-area
└────────────────────────────┘
       lề 24 hai bên
```

- Mỗi màn **1 hero**: Màn chính = số tiền cần đưa; Các tháng = biểu đồ cột; Chi tiết tháng = biểu đồ tròn.
- Màn "Thêm khoản chi" là sheet bật lên, **không có menu**.
- Nội dung cuối cùng phải cách đáy đủ để không bị menu che (≥ 120px padding-bottom).
- **Nút hành động ở đáy (Lưu)** luôn ghim đáy màn, cách mép dưới `--space-6` + `env(safe-area-inset-bottom)`. Màn dùng flex dọc, phần co giãn (bàn phím) đẩy bằng `margin-top: auto`. Không bao giờ để nút trôi theo nội dung rồi bị cắt.
- Thiết kế phải vừa màn nhỏ nhất (iPhone SE, cao 667px) mà không cuộn ở màn Thêm.

---

## 10. Chuyển động

| Biến | Thời gian | Dùng cho |
|---|---|---|
| `--dur-fast` | 120ms | Nhấn nút (scale 0.97) |
| `--dur-base` | 220ms | Đổi tab, mở/thu gọn "Đã đưa" |
| `--dur-sheet` | 360ms | Mở/đóng màn Thêm |

Tất cả dùng `--ease`. Không nảy (bounce), không xoay, không nhấp nháy.

---

## 11. Responsive — iPhone

### Các máy phải chạy đúng

| Nhóm | Máy | Rộng × Cao (pt) | Đặc điểm |
|---|---|---|---|
| **Thấp** | iPhone SE 2/3, 8 | 375 × 667 | Có nút Home, không tai thỏ, safe-area đáy = 0 |
| Thường nhỏ | 12/13 mini | 375 × 812 | Tai thỏ |
| **Thường** | 12–16, 15/16 Pro | 390–393 × 844–852 | Dynamic Island |
| Thường lớn | 16 Pro, 17 | 402 × 874 | |
| **To** | Plus / Pro Max | 428–440 × 926–956 | |

Bề ngang chỉ chênh 375 → 440 (≈ 17%). **Chiều cao chênh 667 → 956 (≈ 43%)**, nên vỡ giao diện trên iPhone gần như luôn là do *chiều cao*, không phải chiều ngang.

### Luật

1. **Thiết kế cho 375 × 667 trước.** Vừa SE thì máy nào cũng vừa. Máy to hơn chỉ được thêm khoảng trống, không thêm nội dung.
2. **Bề ngang co giãn, không cố định.** Không đặt `width` px cho khối nội dung. Dùng `width: 100%` + `max-width: var(--screen-max)` (480) và căn giữa → mở trên iPad / máy tính vẫn gọn.
3. **Lề cố định 24**, chỉ giảm còn 16 khi màn < 360 (hiếm).
4. **Chiều cao dùng `100dvh`, không bao giờ `100vh`.** Trên Safari, `100vh` tính cả phần thanh địa chỉ bị ẩn → nút ghim đáy bị đẩy ra ngoài màn.
5. **Luôn tính vùng an toàn (safe-area):**
   - Trên: `--screen-top` đã cộng `env(safe-area-inset-top)` (tai thỏ / Dynamic Island).
   - Dưới: menu, nút Lưu cộng `env(safe-area-inset-bottom)` (thanh Home).
   - Bắt buộc có `viewport-fit=cover` trong thẻ meta (xem dưới), nếu không `env()` luôn = 0.
6. **Chỉ 3 cỡ chữ lớn được co giãn** (title, amount, input) bằng `clamp()` trong `tokens.css`. Chữ nội dung 11 / 13 / 15 **giữ nguyên** trên mọi máy.
7. **Theo chiều cao có 3 mức**, chỉnh trong `tokens.css`, không chỉnh trong component:

   | Mức | Điều kiện | Thay đổi |
   |---|---|---|
   | Thấp | `max-height: 700px` | Phím số 44, `section-gap` 24, số đang nhập nhỏ lại, ẩn phần có `.hide-on-short` |
   | Thường | 701–899px | Mặc định: phím số 52 |
   | Cao | `min-height: 900px` | Phím số 60 |

8. **Màn Thêm khoản chi không được cuộn** ở bất kỳ máy nào: dùng `.screen-sheet` (flex dọc, cao `100dvh`), bàn phím `margin-top: auto`, nút Lưu ghim đáy.
9. **Màn có danh sách được cuộn**, padding đáy = `120px + safe-area` để dòng cuối không bị menu che.
10. **Chữ dài không được làm vỡ dòng:**
    - Tên khoản, ghi chú: cắt bằng `…` (một dòng).
    - Số tiền: không xuống dòng (`white-space: nowrap`), không bị co. Tên khoản co lại nhường chỗ cho số tiền.
    - Số tiền hero tối đa 9 chữ số (`999.999.999₫`) vẫn phải vừa 375 — đã kiểm bằng `clamp()`.
11. **Ô nhập thật (ghi chú) cỡ chữ ≥ 16px.** Dưới 16, Safari tự phóng to cả trang khi chạm vào ô. Số tiền dùng bàn phím tự vẽ nên không bị.
12. **Bàn phím hệ thống:** khi gõ ghi chú, bàn phím iOS che nửa dưới → ô ghi chú phải tự cuộn lên trên bàn phím (dùng `visualViewport` / `scrollIntoView`), bàn phím số tự vẽ tạm ẩn.
13. **Chỉ dọc.** Xoay ngang trên điện thoại → hiện "Xoay dọc điện thoại để dùng" (`.rotate-hint`). Manifest đặt `"orientation": "portrait"`.
14. **Vùng chạm ≥ 44pt ở mọi máy** — không co nút theo màn hình.
15. **Tôn trọng cài đặt máy:** `prefers-reduced-motion` tắt chuyển động.

### Thẻ meta bắt buộc

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="theme-color" content="#F3F5F4">
<link rel="apple-touch-icon" href="icon-180.png">
<link rel="manifest" href="manifest.json">
```

Khi "Thêm vào màn hình chính", app chạy toàn màn hình không có thanh Safari → safe-area trên/dưới càng quan trọng.

### Cách kiểm tra

- Chrome DevTools → chế độ thiết bị, thử lần lượt: **iPhone SE (375×667)**, **iPhone 12 mini (375×812)**, **iPhone 14 Pro (393×852)**, **iPhone 14 Pro Max (430×932)**.
- Ở mỗi máy kiểm: không có thanh cuộn ngang, nút Lưu không bị cắt, menu không đè chữ, số tiền 9 chữ số vẫn vừa.
- Kiểm lần cuối trên iPhone thật bằng Safari **và** bản "Thêm vào màn hình chính".

---

## 12. Checklist trước khi merge

- [ ] Không còn số px / mã màu / cỡ chữ viết trực tiếp ngoài `tokens.css`
- [ ] Mọi khoảng cách thuộc lưới 4px
- [ ] Chữ chỉ thuộc 6 cỡ, không có 600/700
- [ ] Mỗi màn tối đa 1 nút chính, 1 hero
- [ ] Kính chỉ ở menu / nút + / nút tròn / sheet
- [ ] Tiền đúng dạng `1.250.000₫`, số có `.num`
- [ ] Vùng chạm ≥ 44px
- [ ] Dùng lại component có sẵn, không tạo bản sao
- [ ] Chạy đúng ở 375×667 (SE) và 430×932 (Pro Max), không cuộn ngang
- [ ] Dùng `100dvh` và `safe-area`, không có `100vh`
- [ ] Ô nhập thật có cỡ chữ ≥ 16px


## Đặt tên component
- Thẻ tự tạo **bắt buộc có dấu gạch ngang** (luật của trình duyệt), để không trùng thẻ có sẵn như `<button>`.
- App tên **Oops**, tiền tố chung **`oops-`**: `<oops-button>`, `<oops-keypad>`. Biến CSS riêng của component cũng dùng `--oops-*`, khóa localStorage dùng `oops:*`.

## Phạm vi bản 1 (đã chốt 05/12/2026)
1. **Token hết hạn:** báo trước 14 ngày ở màn chính + Cài đặt; dán token mới trên 1 máy, máy kia tự nhận nếu mở app trước khi token cũ hết hạn.
2. **Cài vào màn hình chính trước:** màn đầu tiên trong Safari chỉ hướng dẫn "Chia sẻ → Thêm vào màn hình chính". Chỉ cho nhập PIN khi chạy từ màn hình chính (`display-mode: standalone`).
3. **Mất / đổi máy:** đổi token trên GitHub là máy cũ hết quyền; máy mới dán token mới và đặt PIN.
4. **Đổi PIN** trong Cài đặt (cần PIN cũ). Quên PIN → dán lại token để đặt PIN mới.
5. **Khoản lặp lại hằng tháng:** đặt tên, nhóm, số tiền, ngày. Đầu tháng tự thêm vào "Chưa đưa", có nhãn "Tự thêm", sửa số tiền như khoản thường.

Để sau: tìm kiếm, xuất CSV, chế độ tối. Bỏ: ảnh hóa đơn.
