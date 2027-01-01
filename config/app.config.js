// Cấu hình chung. Trên GitHub Pages, owner và repo code tự đọc từ địa chỉ web.
const params = new URLSearchParams(location.search);
const onPages = location.hostname.endsWith('.github.io');
const owner = onPages ? location.hostname.split('.')[0] : 'YOUR_GITHUB_USERNAME';

export const CONFIG = {
  appName: 'Oops',
  version: '1.0.0',
  owner,
  codeRepo: onPages ? (location.pathname.split('/')[1] || `${owner}.github.io`) : 'oops',
  dataRepo: 'oops-data',
  // Chạy ở máy (localhost) hoặc có ?demo thì dùng dữ liệu lưu trong trình duyệt, không gọi GitHub
  demo: !onPages || params.has('demo'),
  pollMs: 20000,          // khi app đang mở: kiểm tra dữ liệu mới mỗi 20 giây
  pinLength: 6,
  maxPinTries: 5,
  lockMinutes: 5,
  tokenWarnDays: 14,
  pbkdf2Iterations: 250000,
};
