import { DEFAULT_CATEGORIES } from '../config/categories.js';
// Trạng thái app + đồng bộ với GitHub.
// Mỗi file giữ bản server (base, sha). Thao tác chưa gửi nằm trong queue và được áp lên base khi hiển thị.
import { LS } from './storage.js';
import { session } from './session.js';
import { applyOp, emptyMonth, summarize, holderOf, bookOf, claims, fundOf, monthStats } from './ledger.js';
import { applyMeta, defaultMeta } from './meta.js';
import { applyNotes, emptyNotes } from './notes.js';
import { applyFridge, emptyFridge } from './fridge.js';
import { ROLE_NAME } from './roles.js';
import { uid } from './format.js';

const MONTH_RE = /^data\/(\d{4}-\d{2})\.json$/;
const FILES = {
  'meta.json': { apply: applyMeta, empty: defaultMeta },
  'notes.json': { apply: applyNotes, empty: emptyNotes },
  'fridge.json': { apply: applyFridge, empty: emptyFridge },
};

class Store extends EventTarget {
  constructor() {
    super();
    const s = LS.get('cache') || {};
    this.files = s.files || {};
    this.queue = s.queue || [];
    this.etags = s.etags || {};
    this.lastSync = s.lastSync || null;
    this.status = 'idle';
    this.error = null;
  }

  save() { LS.set('cache', { files: this.files, queue: this.queue, etags: this.etags, lastSync: this.lastSync }); this._sum = null; }
  reset() { this.files = {}; this.queue = []; this.etags = {}; this.lastSync = null; this.save(); }
  changed() { this.dispatchEvent(new Event('change')); }
  setStatus(s) { if (this.status !== s) { this.status = s; this.dispatchEvent(new Event('status')); } }

  // Mỗi loại file: hàm áp thao tác + bản rỗng. Thêm loại file = thêm 1 dòng ở FILES.
  apply(path, doc, op) { return (FILES[path]?.apply || applyOp)(doc, op); }
  empty(path) { return FILES[path] ? FILES[path].empty() : emptyMonth(path.match(MONTH_RE)[1]); }
  view(path) {
    let doc = this.files[path]?.base ?? this.empty(path);
    for (const q of this.queue) if (q.path === path) doc = this.apply(path, doc, q.op);
    return doc;
  }

  // ---- Đọc ----
  get meta() { return this.view('meta.json'); }
  get notes() { return this.view('notes.json').notes || []; }
  get fridge() { return this.view('fridge.json').items || []; }
  get holders() { return this.meta.holders || {}; }
  get funds() { return this.meta.funds || {}; }
  fund(key) { return fundOf(key, this.funds, k => monthStats(this.month(k)).total); } // nộp vào, dư chuyển sang, còn lại
  holder(key) { return holderOf(this.holders, key); }
  book(e) { return bookOf(e, this.holders); }
  claims() { return claims(this.allMonths(), this.holders); } // chồng cần đưa vợ
  note(id) { return this.notes.find(n => n.id === id) || null; }
  // Nhóm mặc định luôn lấy tên/icon từ config/categories.js, sửa 1 chỗ là đổi cả dữ liệu cũ.
  get categories() {
    const saved = this.meta.categories || [];
    const defaults = DEFAULT_CATEGORIES.map(d => ({ ...(saved.find(c => c.id === d.id) || {}), ...d })); // nhóm mặc định mới tự xuất hiện
    return [...defaults.filter(d => d.id !== 'other'), ...saved.filter(c => c.custom), defaults.find(d => d.id === 'other')];
  }
  category(id) { return this.categories.find(c => c.id === id) || { id, name: 'Khác', icon: 'dots' }; }
  monthKeys() {
    const set = new Set();
    for (const p of [...Object.keys(this.files), ...this.queue.map(q => q.path)]) { const m = p.match(MONTH_RE); if (m) set.add(m[1]); }
    return [...set].sort();
  }
  month(key) { return this.view(`data/${key}.json`); }
  allMonths() { return this.monthKeys().map(k => this.month(k)); }
  summary() { return (this._sum ||= summarize(this.allMonths(), this.holders)); }
  findExpense(id) {
    for (const m of this.allMonths()) { const e = m.expenses.find(x => x.id === id); if (e) return e; }
    return null;
  }

  // ---- Ghi ----
  commit(entries) {
    const at = Date.now();
    for (const e of entries) this.queue.push({ ...e, qid: uid('q'), at });
    this.save(); this.changed(); this.flush();
  }

  async refresh() {
    const api = session.api;
    if (!api || this._refreshing) return;
    this._refreshing = true;
    try {
      if (this.status !== 'syncing') this.setStatus('checking');
      let changed = false;
      for (const dir of ['', 'data']) {
        const r = await api.list(dir, this.etags[dir]);
        if (r.notModified) continue;
        this.etags[dir] = r.etag;
        for (const f of r.items) {
          if (!FILES[f.path] && !MONTH_RE.test(f.path)) continue;
          if (this.files[f.path]?.sha === f.sha) continue;
          const got = await api.get(f.path);
          if (got) { this.files[f.path] = { base: got.data, sha: got.sha }; changed = true; }
        }
      }
      this.lastSync = new Date().toISOString();
      this.save();
      if (changed) this.changed();
      this.setStatus(this.queue.length ? 'pending' : 'ok');
      if (this.queue.length) this.flush();
    } catch (e) {
      this.fail(e);
    } finally { this._refreshing = false; }
  }

  async flush() {
    const api = session.api;
    if (!api || this._flushing || !this.queue.length) return;
    this._flushing = true;
    this.setStatus('syncing');
    try {
      while (this.queue.length) {
        const path = this.queue[0].path;
        const batch = this.queue.filter(q => q.path === path);
        const msg = `${ROLE_NAME[session.role] || ''}: ${batch.map(b => b.label).filter(Boolean).join(', ') || 'cập nhật'}`;
        let done = false;
        for (let i = 0; i < 4 && !done; i++) {
          const remote = await api.get(path);
          let doc = remote?.data ?? this.empty(path);
          for (const q of batch) doc = this.apply(path, doc, q.op);
          try {
            const { sha } = await api.put(path, doc, remote?.sha, msg);
            this.files[path] = { base: doc, sha };
            done = true;
          } catch (e) { if (!e.conflict) throw e; }
        }
        if (!done) throw new Error('Không lưu được vì dữ liệu đổi liên tục, thử lại sau');
        const ids = new Set(batch.map(b => b.qid));
        this.queue = this.queue.filter(q => !ids.has(q.qid));
        this.save(); this.changed();
      }
      this.lastSync = new Date().toISOString();
      this.save();
      this.setStatus('ok');
    } catch (e) {
      this.fail(e);
    } finally { this._flushing = false; }
  }

  fail(e) {
    this.error = e;
    console.warn('[oops] sync', e);
    this.setStatus(!navigator.onLine || e instanceof TypeError ? 'offline' : e.auth ? 'auth' : 'error');
  }
}

export const store = new Store();
