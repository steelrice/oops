// Ai đang dùng máy, token, mã PIN. Tất cả chỉ nằm trong máy này, không bao giờ đưa lên repo code công khai.
// Gia hạn: token mới được khóa bằng token cũ rồi cất ở oops-data/renew.json (repo riêng tư), máy kia tự lấy về.
import { CONFIG } from '../config/app.config.js';
import { LS } from './storage.js';
import * as C from './crypto.js';
import { GitHubApi } from './github-api.js';
import { LocalApi } from './local-api.js';

export const session = { role: null, api: null, keys: null, K: null };
const makeApi = token => (CONFIG.demo ? new LocalApi() : new GitHubApi(token));
const RENEW = 'renew.json', DEVICES = 'devices.json';

export function loadKeys() { return (session.keys = LS.get('keys')); }
function saveKeys(keys) { LS.set('keys', keys); session.keys = keys; }

// Ghi thử 1 file: vừa chắc token có quyền ghi, vừa lưu lại để máy kia dùng.
async function write(api, path, change) {
  const cur = await api.get(path);
  try { await api.put(path, change(cur?.data || {}), cur?.sha, 'Oops: kết nối máy'); }
  catch (e) { throw e.auth || e.status === 404 ? new Error(`Token chưa có quyền ghi vào ${CONFIG.dataRepo}. Chọn Contents: Read and write.`) : e; }
}

export const tokenDaysLeft = () => (session.keys?.expires ? Math.ceil((new Date(session.keys.expires) - new Date()) / 86400000) : null);

// ---- Khóa PIN khi nhập sai nhiều ----
export function lockState() {
  const s = LS.get('pinfail') || { n: 0, until: 0 };
  if (s.until && Date.now() > s.until) return { n: 0, until: 0 };
  return s;
}
function recordFail() {
  const s = lockState(); s.n += 1;
  if (s.n >= CONFIG.maxPinTries) s.until = Date.now() + CONFIG.lockMinutes * 60000;
  LS.set('pinfail', s); return s;
}

export async function unlock(pin, { remember = true } = {}) {
  const hit = await C.findRole(session.keys, pin);
  if (!hit) { if (remember) recordFail(); return null; }
  LS.del('pinfail');
  const token = await C.openToken(hit.K, session.keys.token);
  Object.assign(session, { role: hit.role, K: hit.K, api: makeApi(token) });
  if (remember) LS.set('device', { role: hit.role, pin });
  return hit.role;
}

// Máy đã nhập PIN trước đó: vào thẳng.
export async function resume() {
  const d = LS.get('device');
  if (!d || !session.keys) return false;
  const role = await unlock(d.pin, { remember: false });
  if (role !== d.role) { LS.del('device'); return false; }
  return true;
}

// Cài đặt trên từng máy, cũng dùng khi quên PIN. pins: { chong: '…' } hoặc { vo: '…' } (dữ liệu mẫu có cả hai).
export async function setup({ token, pins, expires }) {
  const roles = Object.keys(pins);
  for (const r of roles) if (!new RegExp(`^\\d{${CONFIG.pinLength}}$`).test(pins[r])) throw new Error(`Mã PIN phải gồm ${CONFIG.pinLength} số`);
  const api = makeApi(token);
  await api.verify();
  await write(api, DEVICES, d => ({ ...d, [roles[0]]: new Date().toISOString() }));
  const K = C.newKey(), users = {};
  for (const r of roles) users[r] = await C.wrapKey(K, pins[r]);
  saveKeys({ v: 2, expires, users, token: await C.sealToken(K, token) });
  await unlock(pins[roles[0]]);
}

// Dán token mới trên 1 máy. Bản khóa bằng token cũ được cất cho máy kia.
export async function renewToken(token, expires) {
  const old = await C.openToken(session.K, session.keys.token);
  const api = makeApi(token);
  await api.verify();
  if (token !== old) {
    const box = await C.sealToken(await C.keyFromText(old), token);
    await write(api, RENEW, () => ({ expires, box }));
  }
  saveKeys({ ...session.keys, expires, token: await C.sealToken(session.K, token) });
  session.api = api;
}

// Máy kia đã gia hạn? Mở được bằng token đang dùng thì chuyển sang token mới. Trả true nếu vừa đổi.
let checked = 0;
export async function adoptRenewed({ force = false } = {}) {
  if (!session.K || (!force && Date.now() - checked < 3600000)) return false;
  checked = Date.now();
  try {
    const got = await session.api.get(RENEW);
    if (!got) return false;
    const old = await C.openToken(session.K, session.keys.token);
    const token = await C.openToken(await C.keyFromText(old), got.data.box); // không phải nối tiếp token này thì lỗi
    const api = makeApi(token);
    await api.verify();
    saveKeys({ ...session.keys, expires: got.data.expires, token: await C.sealToken(session.K, token) });
    session.api = api;
    return true;
  } catch { return false; }
}

export async function changePin(oldPin, newPin) {
  const role = session.role, users = session.keys.users, other = users[role === 'chong' ? 'vo' : 'chong'];
  if (!(await C.unwrapKey(users[role], oldPin))) throw new Error('Mã PIN cũ không đúng');
  if (other && (await C.unwrapKey(other, newPin))) throw new Error('Mã này trùng với người kia, chọn mã khác');
  saveKeys({ ...session.keys, users: { ...users, [role]: await C.wrapKey(session.K, newPin) } });
  LS.set('device', { role, pin: newPin });
}

// Thoát: xóa cả token khỏi máy. Dùng thử thì giữ lại để đổi vai bằng mã PIN mẫu.
export function logout() {
  for (const k of ['device', 'cache', 'pinfail', 'lastCat', 'ui', ...(CONFIG.demo ? [] : ['keys'])]) LS.del(k);
  Object.assign(session, { role: null, api: null, K: null });
}
