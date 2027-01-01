// Khóa token trong máy bằng PIN. Token được khóa bằng khóa K; K được khóa bằng PIN.
import { CONFIG } from '../config/app.config.js';

const enc = new TextEncoder(), dec = new TextDecoder();
export const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
export const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

async function pinKey(pin, salt) {
  const base = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: CONFIG.pbkdf2Iterations, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
const aesKey = raw => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
async function seal(key, bytes) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return { iv: b64(iv), ct: b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes)) };
}
async function open(key, box) {
  return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, key, unb64(box.ct)));
}

// Khóa lấy từ một chuỗi dài ngẫu nhiên (token cũ), không dùng cho PIN.
export const keyFromText = async text => new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(`oops-renew:${text}`)));
export const newKey = () => crypto.getRandomValues(new Uint8Array(32));
export async function wrapKey(K, pin) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return { salt: b64(salt), ...(await seal(await pinKey(pin, salt), K)) };
}
export async function unwrapKey(box, pin) {
  try { return await open(await pinKey(pin, unb64(box.salt)), box); } catch { return null; }
}
export const sealToken = async (K, token) => seal(await aesKey(K), enc.encode(token));
export const openToken = async (K, box) => dec.decode(await open(await aesKey(K), box));

// Thử PIN với từng người. Đúng PIN của ai thì là người đó.
export async function findRole(keys, pin) {
  for (const role of ['chong', 'vo']) {
    const box = keys?.users?.[role];
    if (!box) continue;
    const K = await unwrapKey(box, pin);
    if (K) return { role, K };
  }
  return null;
}
