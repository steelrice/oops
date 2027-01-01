// Nhóm chi mặc định. Thêm nhóm = thêm 1 dòng. Đổi tên/icon ở đây thì dữ liệu cũ đổi theo (id giữ nguyên).
export const DEFAULT_CATEGORIES = [
  { id: 'food',   name: 'Ăn uống',     icon: 'food' },   // ăn ngoài, cà phê, gọi đồ ăn
  { id: 'market', name: 'Đi chợ',      icon: 'cart' },   // chợ, siêu thị
  { id: 'gas',    name: 'Đi lại',      icon: 'gas' },    // xăng, gửi xe, Grab, sửa xe
  { id: 'bill',   name: 'Tiền nhà',    icon: 'home' },   // thuê nhà, điện, nước, mạng
  { id: 'shop',   name: 'Mua sắm',     icon: 'bag' },    // quần áo, mỹ phẩm, đồ dùng
  { id: 'health', name: 'Sức khỏe',    icon: 'health' }, // thuốc, khám, bảo hiểm
  { id: 'gift',   name: 'Quà/hiếu hỉ', icon: 'gift' },   // quà, đám cưới, đám hiếu
  { id: 'other',  name: 'Khác',        icon: 'dots' },
];
// Icon cho nhóm tự tạo
export const CATEGORY_ICONS = ['food', 'cart', 'gas', 'home', 'bag', 'bulb', 'health', 'gift', 'cash', 'user', 'note', 'cal', 'dots'];
