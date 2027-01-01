// Đọc/ghi file JSON qua GitHub Contents API.
import { CONFIG } from '../config/app.config.js';

const API = 'https://api.github.com';
const toB64 = str => { const bytes = new TextEncoder().encode(str); let bin = ''; for (const b of bytes) bin += String.fromCharCode(b); return btoa(bin); };
const fromB64 = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), c => c.charCodeAt(0)));

export class HttpError extends Error {
  constructor(status, msg) { super(msg || `GitHub trả lỗi ${status}`); this.status = status; this.conflict = status === 409 || status === 422; this.auth = status === 401 || status === 403; }
}

export class GitHubApi {
  constructor(token) { this.token = token; }

  async req(method, path, { body, etag } = {}) {
    const headers = { Authorization: `Bearer ${this.token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
    if (etag) headers['If-None-Match'] = etag;
    if (body) headers['Content-Type'] = 'application/json';
    return fetch(API + path, { method, headers, body: body && JSON.stringify(body), cache: 'no-store' });
  }
  url(path, repo = CONFIG.dataRepo) { return `/repos/${CONFIG.owner}/${repo}/contents/${path}`; }

  async verify() {
    const r = await this.req('GET', `/repos/${CONFIG.owner}/${CONFIG.dataRepo}`);
    if (!r.ok) throw new HttpError(r.status, r.status === 404 ? `Token không thấy repo ${CONFIG.owner}/${CONFIG.dataRepo}` : 'Token không hợp lệ hoặc đã hết hạn');
    return true;
  }

  // Liệt kê file trong thư mục. Trả { notModified } nếu không có gì mới (không tính vào giới hạn của GitHub).
  async list(dir, etag) {
    const r = await this.req('GET', this.url(dir), { etag });
    if (r.status === 304) return { notModified: true };
    if (r.status === 404) return { items: [], etag: null };
    if (!r.ok) throw new HttpError(r.status);
    const items = (await r.json()).filter(f => f.type === 'file').map(f => ({ path: f.path, sha: f.sha }));
    return { items, etag: r.headers.get('ETag') };
  }

  async get(path, repo) {
    const r = await this.req('GET', this.url(path, repo));
    if (r.status === 404) return null;
    if (!r.ok) throw new HttpError(r.status);
    const j = await r.json();
    return { data: JSON.parse(fromB64(j.content)), sha: j.sha };
  }

  async put(path, data, sha, message, repo) {
    const body = { message, content: toB64(JSON.stringify(data, null, 1)) };
    if (sha) body.sha = sha;
    const r = await this.req('PUT', this.url(path, repo), { body });
    if (!r.ok) throw new HttpError(r.status);
    return { sha: (await r.json()).content.sha };
  }
}
