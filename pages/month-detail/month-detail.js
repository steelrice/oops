// Chi tiết 1 tháng: Theo nhóm · Danh sách · Lịch.
import { Page } from '../page.js';
import { pageLayout } from '../../layouts/page-layout.js';
import { json } from '../../components/base/base-element.js';
import { store } from '../../core/store.js';
import { LS } from '../../core/storage.js';
import { monthStats } from '../../core/ledger.js';
import { monthName, addMonths, short, todayISO, currentMonth } from '../../core/format.js';
import { back } from '../../core/router.js';
import { bindRows } from '../shared.js';
import { compareMonth } from '../../core/ledger.js';
import { groupView, listView, calendarView } from '../month-views.js';


export class MonthDetailPage extends Page {
  constructor(app, params) {
    super(app, params);
    const key = params.key;
    this.state = { view: LS.get('ui')?.monthView ?? 0, day: key === currentMonth() ? todayISO() : null };
  }

  render() {
    const key = this.params.key;
    const doc = store.month(key);
    const st = monthStats(doc, store.holders);
    const chg = compareMonth(doc, store.month(addMonths(key, -1)), todayISO(), key);
    const header = `<oops-header left="back" title="${monthName(key)}"></oops-header>`;
    let body;
    if (!st.count) body = '<oops-empty icon="note" title="Tháng này chưa có khoản nào"></oops-empty>';
    else body = [() => groupView(doc, st), () => listView(doc), () => calendarView(doc, st, key, this.state.day)][this.state.view]();
    const content = `
      <oops-segmented class="mt-4" options="Theo nhóm|Danh sách|Lịch" value="${this.state.view}"></oops-segmented>
      <oops-stats class="mt-4" data="${json([
        { label: 'Tổng', value: short(st.total) },
        { label: 'Khoản', value: String(st.count) },
        store.holder(key) === 'chong' && !st.unpaid ? { label: 'Nợ vợ', value: short(st.toWife), tone: st.toWife ? 'coral' : '' } : { label: 'Chưa đưa', value: short(st.unpaid), tone: st.unpaid ? 'coral' : '' },
        { label: chg.samePeriod ? 'Cùng kỳ' : 'Thay đổi', value: chg.text, tone: { up: 'coral', down: 'aqua' }[chg.dir] || '' },
      ])}"></oops-stats>
      ${body}`;
    return pageLayout({ cls: 'with-nav', header, content });
  }

  bind() {
    bindRows(this);
    this.on('change', e => {
      if (!e.target.closest('oops-segmented')) return;
      LS.set('ui', { ...(LS.get('ui') || {}), monthView: e.detail.value });
      this.setState({ view: e.detail.value });
    });
    this.on('day', e => this.setState({ day: e.detail.date }));
  }

  onAction(a) { if (a === 'back') back('/months'); }
}
