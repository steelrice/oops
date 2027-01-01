// Sao lưu: gộp toàn bộ dữ liệu thành 1 file JSON để cất vào Tệp / iCloud, và nạp lại từ file đó.
import { store } from './store.js';
import { LS } from './storage.js';
import { todayISO, nowISO } from './format.js';
import { CONFIG } from '../config/app.config.js';

const KIND = 'oops-backup';

export function buildBackup() {
  const months = {};
  for (const k of store.monthKeys()) months[k] = store.month(k);
  return { kind: KIND, version: 1, app: CONFIG.version, exportedAt: nowISO(), meta: store.meta, notes: store.view('notes.json'), fridge: store.view('fridge.json'), months };
}

// Trên iPhone mở bảng Chia sẻ (chọn "Lưu vào Tệp"). Máy khác thì tải file về.
export async function exportBackup() {
  const name = `oops-backup-${todayISO()}.json`;
  const blob = new Blob([JSON.stringify(buildBackup(), null, 1)], { type: 'application/json' });
  const file = new File([blob], name, { type: 'application/json' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: name }); }
    catch (e) { if (e.name === 'AbortError') return false; throw e; }
  } else {
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  LS.set('lastBackup', nowISO());
  return true;
}

export function parseBackup(text) {
  let data;
  try { data = JSON.parse(text); } catch { throw new Error('File không đọc được, không phải file sao lưu của Oops'); }
  if (data?.kind !== KIND || typeof data.months !== 'object') throw new Error('Đây không phải file sao lưu của Oops');
  const keys = Object.keys(data.months).filter(k => /^\d{4}-\d{2}$/.test(k)).sort();
  const count = keys.reduce((n, k) => n + (data.months[k].expenses?.length || 0), 0);
  return { data, keys, count };
}

// Ghi đè các tháng có trong file + nhóm chi, khoản lặp lại. Tháng không có trong file giữ nguyên.
export function restoreBackup({ data, keys }) {
  const entries = keys.map(k => ({ path: `data/${k}.json`, op: { type: 'replace', doc: data.months[k] }, label: `khôi phục ${k}` }));
  if (data.meta) entries.push({ path: 'meta.json', op: { type: 'replace', doc: data.meta }, label: 'khôi phục cài đặt' });
  if (data.notes) entries.push({ path: 'notes.json', op: { type: 'replace', doc: data.notes }, label: 'khôi phục ghi chú' });
  if (data.fridge) entries.push({ path: 'fridge.json', op: { type: 'replace', doc: data.fridge }, label: 'khôi phục tủ lạnh' });
  store.commit(entries);
}
