// Giống GitHubApi nhưng lưu trong trình duyệt. Dùng khi chạy thử (?demo hoặc localhost).
import { LS } from './storage.js';

const fs = () => LS.get('demo:fs') || {};
const sha = () => Math.random().toString(36).slice(2);

export class LocalApi {
  async verify() { return true; }
  async list(dir, etag) {
    const files = fs();
    const items = Object.entries(files)
      .filter(([p]) => (dir ? p.startsWith(`${dir}/`) && !p.slice(dir.length + 1).includes('/') : !p.includes('/')))
      .map(([path, f]) => ({ path, sha: f.sha }));
    const tag = items.map(i => i.sha).join(',');
    return tag === etag ? { notModified: true } : { items, etag: tag };
  }
  async get(path) { const f = fs()[path]; return f ? { data: structuredClone(f.data), sha: f.sha } : null; }
  async put(path, data, prevSha) {
    const files = fs();
    if ((files[path]?.sha || undefined) !== (prevSha || undefined)) { const e = new Error('conflict'); e.conflict = true; throw e; }
    files[path] = { data, sha: sha() };
    LS.set('demo:fs', files);
    return { sha: files[path].sha };
  }
}
