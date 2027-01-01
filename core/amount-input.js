// Nhập số tiền bằng bàn phím số: gõ đủ số đồng, có phím 000. Ví dụ 3 0 1 2 0 = 30.120₫, 3 0 + 000 = 30.000₫.
import { num } from './format.js';

export const MAX_DIGITS = 10; // tới 9.999.999.999₫

export function pressKey(digits, key) {
  if (key === 'back') return digits.slice(0, -1);
  if (!digits && (key === '0' || key === '000')) return digits;
  return (digits + key).slice(0, MAX_DIGITS);
}
// Số dài thì chữ nhỏ lại để không tràn màn hình.
export function amountHTML(digits) {
  if (!digits) return '<span class="amt-k">0</span><sup>₫</sup>';
  const scale = digits.length > 9 ? 0.68 : digits.length > 7 ? 0.82 : 1;
  return `<span style="font-size:${scale}em">${num(+digits)}<sup>₫</sup></span>`;
}

// Gợi ý số tiền để bấm nhanh.
// - Chưa gõ gì: các số hay dùng nhất (ưu tiên nhóm đang chọn).
// - Đã gõ vài số: nhân lên nghìn / chục nghìn / trăm nghìn. Gõ 30 → 30.000 · 300.000 · 3.000.000
export function suggestAmounts(digits, history = [], max = 4) {
  if (!digits) {
    const count = new Map();
    for (const a of history) count.set(a, (count.get(a) || 0) + 1);
    return [...count.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0]).map(([a]) => a).slice(0, max);
  }
  const n = +digits;
  // Gợi ý tới hàng triệu thôi (dưới 10 triệu), số lớn hơn thì tự gõ
  const MAX = 9999000;
  return [1e3, 1e4, 1e5].map(m => n * m).filter(v => v <= MAX && v >= 1000).slice(0, 3);
}
