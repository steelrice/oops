// Báo cáo: Tháng (6 tháng gần nhất + danh sách tháng) · Năm (tổng năm, 12 tháng, theo nhóm, tiền đã nhận).
import { Page } from '../page.js';
import { pageLayout } from '../../layouts/page-layout.js';
import { json } from '../../components/base/base-element.js';
import { store } from '../../core/store.js';
import { session } from '../../core/session.js';
import { words } from '../../core/roles.js';
import { LS } from '../../core/storage.js';
import { monthStats, emptyMonth, compare, compareMonth } from '../../core/ledger.js';
import { todayISO, currentMonth, addMonths, monthTiny, monthShortName, short, money } from '../../core/format.js';
import { go } from '../../core/router.js';
import { groupView } from '../month-views.js';

const sum = list => list.reduce((s, x) => s + (x.amount || 0), 0);

// Gộp các tháng của 1 năm thành 1 "tháng lớn" để dùng lại groupView, monthStats.
export function yearDoc(year) {
  const keys = Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, '0')}`);
  const months = keys.map(k => store.month(k));
  return { keys, months, doc: { ...emptyMonth(`${year}`), expenses: months.flatMap(m => m.expenses), receipts: months.flatMap(m => m.receipts) } };
}

export class MonthsPage extends Page {
  constructor(app, params) {
    super(app, params);
    this.state = { mode: LS.get('ui')?.reportMode ?? 0, year: +currentMonth().slice(0, 4) };
  }

  years() {
    const ys = store.monthKeys().map(k => +k.slice(0, 4));
    const now = +currentMonth().slice(0, 4);
    return { min: Math.min(now, ...ys), max: now };
  }

  render() {
    const header = '<oops-header large gear title="Báo cáo"></oops-header>';
    const seg = `<oops-segmented class="mt-4 report-seg" options="Tháng|Năm" value="${this.state.mode}"></oops-segmented>`;
    const content = seg + (this.state.mode === 1 ? this.yearView() : this.monthView());
    return pageLayout({ cls: 'with-nav', header, content });
  }

  monthView() {
    const cur = currentMonth();
    const last6 = Array.from({ length: 6 }, (_, i) => addMonths(cur, i - 5));
    const stat = k => monthStats(store.month(k), store.holders);
    const bars = last6.map(k => ({ key: k, label: monthTiny(k), value: stat(k).total, active: k === cur }));
    const withData = bars.filter(b => b.value);
    const avg = withData.length ? withData.reduce((s, b) => s + b.value, 0) / withData.length : 0;
    const now = stat(cur).total;
    const chg = compareMonth(store.month(cur), store.month(addMonths(cur, -1)), todayISO(), cur);
    const keys = [...new Set([...store.monthKeys(), cur])].sort().reverse();
    return `
      <oops-stats class="mt-4" data="${json([
        { label: 'Tháng này', value: short(now) },
        { label: 'TB/tháng', value: short(Math.round(avg)) },
        { label: 'Cùng kỳ', value: chg.text, tone: { up: 'coral', down: 'aqua' }[chg.dir] || '' },
      ])}"></oops-stats>
      <oops-bar-chart class="mt-6" data="${json(bars)}"></oops-bar-chart>
      <oops-card title="Tất cả các tháng">${keys.map(k => {
        const s = stat(k);
        const status = s.unpaid || s.toWife ? '<span class="status"><span class="dot dot-due"></span>Còn nợ</span>' : store.holder(k) === 'chong' && s.count ? '<span class="status"><span class="dot dot-ok"></span>Chồng giữ</span>' : s.count ? '<span class="status"><span class="dot dot-ok"></span>Đã đưa đủ</span>' : '';
        return `<oops-list-item href="#/month/${k}" title="${monthShortName(k)}${k.slice(0, 4) !== cur.slice(0, 4) ? `, ${k.slice(0, 4)}` : ''}" sub="${s.count} khoản · ${money(s.total)}">${status ? `<span slot="value">${status}</span>` : ''}</oops-list-item>`;
      }).join('')}</oops-card>`;
  }

  yearView() {
    const y = this.state.year, cur = currentMonth();
    const { min, max } = this.years();
    const { keys, months, doc } = yearDoc(y);
    const prev = yearDoc(y - 1).doc;
    const st = monthStats(doc, store.holders);
    const totals = months.map(m => sum(m.expenses));
    const active = totals.filter((t, i) => t && keys[i] <= cur);
    const avg = active.length ? Math.round(active.reduce((a, b) => a + b, 0) / active.length) : 0;
    // Năm đang chạy: so với cùng kỳ năm trước (từ đầu năm tới cùng ngày), không so với cả năm.
    const isCurYear = y === +cur.slice(0, 4);
    const cutoff = todayISO().slice(5);
    const prevTotal = sum(isCurYear ? prev.expenses.filter(e => e.date.slice(5) <= cutoff) : prev.expenses);
    const bars = keys.map((k, i) => ({ key: k, label: String(i + 1), value: totals[i], active: k === cur }));

    const nav = `<div class="year-nav">
      <oops-button variant="glass" size="sm" icon="left" label="Năm trước" data-action="year-prev"${y <= min ? ' disabled' : ''}></oops-button>
      <span class="year-label">${y}</span>
      <oops-button variant="glass" size="sm" icon="right" label="Năm sau" data-action="year-next"${y >= max ? ' disabled' : ''}></oops-button></div>`;

    if (!st.count) return nav + `<oops-empty icon="chart" title="Năm ${y} chưa có khoản nào"></oops-empty>`;

    // 1. Số tổng
    const top = `<section class="year-total">
      <div class="t-label">Năm ${y} đã chi</div>
      <oops-amount size="hero" value="${st.total}"></oops-amount>
      ${prevTotal ? (c => `<oops-change dir="${c.dir}" text="${c.text}" note="so với ${isCurYear ? 'cùng kỳ ' : 'năm '}${y - 1}"></oops-change>`)(compare(st.total, prevTotal)) : ''}
      <p class="hero-sub">Trung bình ${short(avg)}/tháng · ${st.count} khoản</p>
    </section>`;

    // 2. 12 tháng
    const chart = `<oops-card title="Từng tháng"><div class="chart-pad"><oops-bar-chart compact data="${json(bars)}" avg="${avg}"></oops-bar-chart>
      <p class="t-caption mt-2">Cột đậm hơn là tháng chi vượt trung bình. Chạm cột để xem tháng đó.</p></div></oops-card>`;

    // 3. Theo nhóm
    const groups = `<oops-card title="Theo nhóm"><div class="chart-pad">${groupView(doc, st)}</div></oops-card>`;

    // 4. Tiền đã nhận
    const w = words(session.role), s = store.summary();
    const received = sum(doc.receipts);
    const diff = st.total - st.self - st.byWife - received; // chỉ phần vợ phải đưa
    const money4 = `<oops-card title="Tiền đã nhận">
      <oops-list-item title="Đã chi trong năm" value="${money(st.total)}"></oops-list-item>
      ${st.self ? `<oops-list-item title="Chồng tự chi" sub="Các tháng chồng giữ tiền" value="${money(st.self)}"></oops-list-item>` : ''}
      ${st.byWife ? `<oops-list-item title="Vợ chi, chồng đưa lại" sub="${st.toWife ? `Còn cần đưa ${money(st.toWife)}` : 'Đã đưa đủ'}" value="${money(st.byWife)}"></oops-list-item>` : ''}
      <oops-list-item title="${session.role === 'vo' ? 'Bạn đã đưa' : 'Vợ đã đưa'} trong năm" value="${money(received)}"></oops-list-item>
      <oops-list-item title="Chênh lệch trong năm" sub="${diff > 0 ? 'Chi nhiều hơn số đã nhận' : diff < 0 ? 'Nhận nhiều hơn số đã chi' : 'Vừa khớp'}" value="${diff ? (diff > 0 ? '' : '+') + money(Math.abs(diff)) : '0₫'}" tone="${diff > 0 ? 'coral' : 'aqua'}"></oops-list-item>
      <oops-list-item title="Hiện tại" sub="Tính trên mọi năm" value="${s.credit ? `${w.credit} ${money(s.credit)}` : s.owed ? `Còn nợ ${money(s.owed)}` : 'Đã đưa đủ'}"></oops-list-item>
    </oops-card>`;

    return nav + top + chart + groups + money4;
  }

  bind() {
    this.on('bar', e => go(`/month/${e.detail.key}`));
    this.on('change', e => {
      if (!e.target.closest('.report-seg')) return;
      LS.set('ui', { ...(LS.get('ui') || {}), reportMode: e.detail.value });
      this.setState({ mode: e.detail.value });
    });
  }

  onAction(a) {
    if (a === 'year-prev') this.setState({ year: this.state.year - 1 });
    if (a === 'year-next') this.setState({ year: this.state.year + 1 });
  }
}
