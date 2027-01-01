// Định dạng tiền, ngày. Không đụng giao diện.
const nf = new Intl.NumberFormat('vi-VN');
const pad = n => String(n).padStart(2, '0');
const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

export const num = n => nf.format(Math.round(n || 0));
export const money = n => `${num(n)}₫`;
export function short(n) {
  if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace(/\.0$/, '').replace('.', ',')}tr`;
  if (n >= 1e3) return `${Math.round(n / 1e3)}k`;
  return String(n);
}
export const localISO = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayISO = () => localISO(new Date());
export const yesterdayISO = () => { const d = new Date(); d.setDate(d.getDate() - 1); return localISO(d); };
export const nowISO = () => new Date().toISOString();
export const monthOf = iso => iso.slice(0, 7);
export const currentMonth = () => monthOf(todayISO());
export const parseISO = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d || 1); };

export function dayLabel(iso) {
  if (iso === todayISO()) return 'Hôm nay';
  if (iso === yesterdayISO()) return 'Hôm qua';
  const d = parseISO(iso);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
}
export const weekdayLong = (d = new Date()) => `${WEEKDAYS[d.getDay()]}, ${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
export const weekday = iso => WEEKDAYS[parseISO(iso).getDay()];
export const monthName = key => `Tháng ${Number(key.slice(5, 7))}, ${key.slice(0, 4)}`;
export const monthShortName = key => `Tháng ${Number(key.slice(5, 7))}`;
export const monthTiny = key => `T${Number(key.slice(5, 7))}`;
export function addMonths(key, n) { const d = parseISO(`${key}-01`); d.setMonth(d.getMonth() + n); return localISO(d).slice(0, 7); }
export function timeLabel(isoDT) {
  const d = new Date(isoDT);
  const t = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  return localISO(d) === todayISO() ? t : `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${t}`;
}
export const fullDate = iso => { const d = parseISO(iso); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`; };
export const daysUntil = iso => Math.ceil((new Date(iso) - new Date()) / 86400000);
export const uid = p => `${p}_${crypto.randomUUID().replace(/-/g, '').slice(0, 10)}`;
