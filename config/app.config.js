// Cấu hình chung. Địa chỉ nào được coi là bản thật thì nằm ở đây, mọi địa chỉ khác là chạy thử.
const GITHUB_OWNER = 'steelrice';          // tài khoản chứa repo dữ liệu, dùng khi mở bằng tên miền riêng
const APP_DOMAINS = ['oops.sonthao.io.vn'];   // đổi tên miền: sửa ở đây và trong file CNAME
const params = new URLSearchParams(location.search);
const onGithubIo = location.hostname.endsWith('.github.io');
const live = onGithubIo || APP_DOMAINS.includes(location.hostname);
const owner = onGithubIo ? location.hostname.split('.')[0] : GITHUB_OWNER;

export const CONFIG = {
  appName: 'Oops',
  version: '1.0.0',
  owner,
  dataRepo: 'oops-data',
  // Chạy ở máy (localhost) hoặc có ?demo thì dùng dữ liệu lưu trong trình duyệt, không gọi GitHub
  demo: !live || params.has('demo'),
  pollMs: 20000,          // khi app đang mở: kiểm tra dữ liệu mới mỗi 20 giây
  pinLength: 6,
  maxPinTries: 5,
  lockMinutes: 5,
  tokenWarnDays: 14,
  pbkdf2Iterations: 250000,
};
