// Ai đang dùng máy, token, khóa. File keys.json nằm trong repo code (công khai nhưng đã mã hóa).
import { CONFIG } from '../config/app.config.js';
import { LS } from './storage.js';
import * as C from './crypto.js';
import { GitHubApi } from './github-api.js';
import { LocalApi } from './local-api.js';

export const session = { role: null, api: null, keys: null, K: null };
const makeApi = token => (CONFIG.demo ? new LocalApi() : new GitHubApi(token));

async function fetchKeys() {
  if (CONFIG.demo) return LS.get('demo:keys');
  try {
    const r = await fetch(`config/keys.json?t=${Date.now()}`, { cache: 'no-store' });
    return r.ok ? await r.json() : null;
  } catch { return null; }
}

// Lấy keys mới nhất giữa bản trong máy và bản trên web.
export async function loadKeys() {
  const cached = LS.get('keys');
  const remote = await fetchKeys();
  let keys = cached;
  if (remote && (!cached || (remote.updated || '') > (cached.updated || ''))) keys = remote;
  if (keys) LS.set('keys', keys);
  session.keys = keys;
  return keys;
}

async function saveKeys(api, keys) {
  keys.updated = new Date().toISOString();
  if (CONFIG.demo) LS.set('demo:keys', keys);
  else {
    const cur = await api.get('config/keys.json', CONFIG.codeRepo);
    await api.put('config/keys.json', keys, cur?.sha, 'Oops: cập nhật khóa', CONFIG.codeRepo);
  }
  LS.set('keys', keys);
  session.keys = keys;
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

function checkPins(a, b) {
  const re = new RegExp(`^\\d{${CONFIG.pinLength}}$`);
  if (!re.test(a) || !re.test(b)) throw new Error(`Mã PIN phải gồm ${CONFIG.pinLength} số`);
  if (a === b) throw new Error('Hai người phải dùng hai mã PIN khác nhau');
}

// Lần đầu: dán token, đặt PIN cho cả hai.
export async function setup({ token, pinChong, pinVo, expires }) {
  checkPins(pinChong, pinVo);
  const api = makeApi(token);
  await api.verify();
  const K = C.newKey();
  const keys = {
    v: 1, expires,
    users: { chong: await C.wrapKey(K, pinChong), vo: await C.wrapKey(K, pinVo) },
    token: await C.sealToken(K, token),
  };
  const cur = await api.get('secret.json');
  await api.put('secret.json', { k: C.b64(K) }, cur?.sha, 'Oops: khởi tạo');
  await saveKeys(api, keys);
  await unlock(pinChong);
}

// Gia hạn: dán token mới trên 1 máy, máy kia tự nhận vì cùng khóa K.
export async function renewToken(token, expires) {
  const api = makeApi(token);
  await api.verify();
  const keys = structuredClone(session.keys);
  keys.token = await C.sealToken(session.K, token);
  keys.expires = expires;
  await saveKeys(api, keys);
  session.api = api;
}

export async function changePin(oldPin, newPin) {
  const role = session.role;
  const other = role === 'chong' ? 'vo' : 'chong';
  if (!(await C.unwrapKey(session.keys.users[role], oldPin))) throw new Error('Mã PIN cũ không đúng');
  if (await C.unwrapKey(session.keys.users[other], newPin)) throw new Error('Mã này trùng với người kia, chọn mã khác');
  const keys = structuredClone(session.keys);
  keys.users[role] = await C.wrapKey(session.K, newPin);
  await saveKeys(session.api, keys);
  LS.set('device', { role, pin: newPin });
}

// Quên PIN: dán lại token. Khóa K được đọc từ repo dữ liệu riêng tư.
export async function resetPin({ token, role, newPin }) {
  const api = makeApi(token);
  await api.verify();
  const secret = await api.get('secret.json');
  if (!secret) throw new Error('Chưa khởi tạo Oops. Làm bước cài đặt đầu tiên.');
  const K = C.unb64(secret.data.k);
  const other = role === 'chong' ? 'vo' : 'chong';
  if (session.keys.users[other] && (await C.unwrapKey(session.keys.users[other], newPin))) throw new Error('Mã này trùng với người kia, chọn mã khác');
  const keys = structuredClone(session.keys);
  keys.users[role] = await C.wrapKey(K, newPin);
  keys.token = await C.sealToken(K, token);
  await saveKeys(api, keys);
  await unlock(newPin);
}

export function logout() {
  for (const k of ['device', 'cache', 'pinfail', 'lastCat', 'ui']) LS.del(k);
  Object.assign(session, { role: null, api: null, K: null });
}
