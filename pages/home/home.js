// Màn chính: số tiền cần đưa + danh sách Chưa đưa / Đã đưa.
import { Page } from '../page.js';
import { pageLayout } from '../../layouts/page-layout.js';
import { store } from '../../core/store.js';
import { session, tokenDaysLeft } from '../../core/session.js';
import { words, claimWords } from '../../core/roles.js';
import { money, monthOf, currentMonth, monthShortName, addMonths } from '../../core/format.js';
import { json, esc } from '../../components/base/base-element.js';
import { monthStats, compareMonth } from '../../core/ledger.js';
import { listView, calendarView, CHART_COLORS } from '../month-views.js';
import { LS } from '../../core/storage.js';
import { todayISO } from '../../core/format.js';
import { CONFIG } from '../../config/app.config.js';
import { go } from '../../core/router.js';
import { expenseRow, bindRows, shareSummary, summaryAction, sumOf, chooseHolder } from '../shared.js';
import { setFund } from '../../core/actions.js';
import { featuredNote, openItems } from '../../core/notes.js';
import { toggleItem } from '../../core/note-actions.js';

export class HomePage extends Page {
  constructor(app, params) { super(app, params); this.state.paidCollapsed = true; this.state.tab = LS.get('ui')?.homeTab ?? 0; this.state.day = todayISO(); }

  render() {
    const w = words(session.role);
    const s = store.summary(), c = claimWords(session.role), cl = store.claims();
    const cur = currentMonth();
    const older = s.unpaid.filter(e => monthOf(e.date) < cur);
    const paidThisMonth = [...s.paid, ...cl.paid].filter(e => monthOf(e.date) === cur);
    const mine = store.holder(cur) === 'chong'; // chồng giữ tiền tháng này
    const self = store.month(cur).expenses.filter(e => store.book(e) === 'self').sort((a, b) => (b.date + b.at).localeCompare(a.date + a.at));
    const days = tokenDaysLeft();

    const header = `<oops-header left="date" gear>
      <oops-sync-pill slot="right" status="${store.status}"></oops-sync-pill>
      <oops-button slot="right" variant="glass" size="sm" icon="${summaryAction().icon}" label="${summaryAction().label}" data-action="share"></oops-button>
    </oops-header>`;

    let banner = '';
    if (store.status === 'auth' || (days !== null && days <= 0)) banner = '<oops-banner tone="warn" icon="alert" action="renew" action-label="Gia hạn">Kết nối GitHub đã hết hạn, chưa lưu được</oops-banner>';
    else if (days !== null && days <= CONFIG.tokenWarnDays) banner = `<oops-banner tone="warn" icon="alert" action="renew" action-label="Gia hạn">Kết nối GitHub hết hạn sau ${days} ngày</oops-banner>`;

    // Số lớn là người cần đưa trong tháng này. Chiều còn lại (nợ cũ) nằm ở dòng nhỏ bên dưới.
    const from = older.length ? `còn từ ${monthShortName(monthOf(older[0].date)).toLowerCase()}` : '';
    const debt = (label, value, sub, action, btn) => `<section class="debt card"><div class="debt-main"><div class="t-label">${label}</div><oops-amount size="lg" value="${value}"></oops-amount>${sub ? `<p class="t-caption">${sub}</p>` : ''}</div><oops-button variant="secondary" icon="check" data-action="${action}">${btn}</oops-button></section>`;
    const credit = s.credit ? `<p class="hero-sub tone-aqua">${w.credit} ${money(s.credit)}</p>` : '';
    const hero = mine ? `<section class="hero">
      <div class="t-label">${c.owe}</div>
      <oops-amount size="hero" value="${cl.owed}"${cl.owed ? '' : ' tone="muted"'}></oops-amount>
      ${store.holders[cur] ? `<p class="hero-sub">${monthShortName(cur)} chồng giữ tiền, chỉ tính khoản vợ chi</p>` : ''}
      ${credit}
      ${cl.owed ? `<div class="ctas"><oops-button icon="check" data-action="claims">${c.received}</oops-button></div>` : ''}
    </section>${s.owed ? debt(w.owe, s.owed, from, 'receive', w.received) : ''}` : `<section class="hero">
      <div class="t-label">${w.owe}</div>
      <oops-amount size="hero" value="${s.owed}"${s.owed ? '' : ' tone="muted"'}></oops-amount>
      ${older.length ? `<p class="hero-sub">Gồm ${money(sumOf(older))} ${from}</p>` : ''}
      ${credit}
      ${s.unpaid.length ? `<div class="ctas">
        <oops-button icon="check" data-action="receive">${w.received}</oops-button>
        <oops-button variant="secondary" data-action="other">Số khác</oops-button>
      </div>` : `<div class="ctas"><oops-button variant="secondary" icon="cash" data-action="advance">${w.advance}</oops-button></div>`}
    </section>${cl.owed ? debt(c.owe, cl.owed, 'Vợ đã chi trong tháng chồng giữ tiền', 'claims', c.received) : ''}`;

    const st = monthStats(store.month(cur));
    const chg = compareMonth(store.month(cur), store.month(addMonths(cur, -1)), todayISO(), cur);
    const cats = Object.entries(st.byCat).sort((a, b) => b[1] - a[1]).map(([id, v], i) => ({ name: store.category(id).name, value: v, color: CHART_COLORS[i] || 'var(--chart-rest)' }));
    const fund = store.fund(cur), before = monthShortName(addMonths(cur, -1)).toLowerCase();
    const overview = st.count || fund.tracked ? `<oops-month-summary href="#/month/${cur}" label="${monthShortName(cur)}" total="${st.total}" ${fund.tracked ? `fund="${fund.fund}" carry="${fund.carry}" carry-label="${fund.carry < 0 ? 'Thiếu' : 'Dư'} ${before}"` : ''} dir="${chg.dir || ''}" change="${chg.text}" note="chi so với cùng kỳ tháng trước" data="${json(cats)}"></oops-month-summary>` : '';

    const tabs = this.notesCard() + `<oops-segmented class="home-tabs" options="${mine ? 'Tóm tắt' : 'Chưa đưa'}|Danh sách|Lịch" value="${this.state.tab}"></oops-segmented>`;
    let lists;
    if (this.state.tab === 1) lists = st.count ? listView(store.month(cur)) : '<oops-empty icon="note" title="Tháng này chưa có khoản nào"></oops-empty>';
    else if (this.state.tab === 2) lists = calendarView(store.month(cur), st, cur, this.state.day);
    else if (!s.unpaid.length && !paidThisMonth.length && !self.length && !cl.unpaid.length) {
      lists = `<oops-empty icon="cash" title="${s.credit ? w.allClear : 'Chưa có khoản nào'}">Bấm nút + để ghi khoản chi đầu tiên.</oops-empty>`;
    } else {
      lists = (s.unpaid.length ? `<oops-section title="${mine ? w.owe : w.unpaid}" count="${s.unpaid.length}">${s.unpaid.map(e => expenseRow(e)).join('')}</oops-section>` : '')
        + (cl.unpaid.length ? `<oops-section title="${c.owe}" count="${cl.unpaid.length}" meta="${money(cl.owed)}">${cl.unpaid.map(e => expenseRow(e)).join('')}</oops-section>` : '')
        + (self.length ? `<oops-section title="Chồng tự chi" count="${self.length}" meta="${money(sumOf(self))}">${self.map(e => expenseRow(e)).join('')}</oops-section>` : '')
        + (paidThisMonth.length ? `<oops-section id="paid" title="${w.paid}" count="${paidThisMonth.length}" meta="${money(sumOf(paidThisMonth))}" collapsible${this.state.paidCollapsed ? ' collapsed' : ''}>${paidThisMonth.map(e => expenseRow(e)).join('')}</oops-section>` : '');
      if (s.unpaid.length || cl.unpaid.length) lists += '<p class="t-caption center mt-6 hide-on-short">Vuốt phải: đã đưa · Vuốt trái: xóa · Chạm: sửa</p>';
    }

    return pageLayout({ cls: 'with-nav', header, content: banner + this.askHolder(cur) + hero + overview + tabs + lists });
  }

  // Đầu tháng hỏi lần lượt: ai giữ tiền, rồi nộp vào bao nhiêu. Một trong hai máy trả lời là thẻ ẩn ở cả hai.
  askHolder(cur) {
    if (store.holders[cur]) {
      if (store.funds[cur] !== undefined) return '';
      const last = store.funds[addMonths(cur, -1)];
      const { carry } = store.fund(cur);
      return `<section class="ask card"><h2 class="ask-title">${monthShortName(cur)} nộp vào bao nhiêu?</h2>
        <p class="t-caption">${carry ? (carry > 0 ? `Tháng trước còn dư ${money(carry)}, đã cộng sẵn. ` : `Tháng trước chi vượt ${money(-carry)}, sẽ trừ vào tháng này. `) : last ? `Tháng trước nộp ${money(last)}. ` : ''}Nhập tổng của hai người${carry ? '' : ' để biết còn lại bao nhiêu'}.</p>
        <div class="ask-btns"><oops-button variant="secondary" block data-action="no-fund">Không nộp</oops-button><oops-button block data-action="fund">Nhập số tiền</oops-button></div></section>`;
    }
    const before = store.holders[addMonths(cur, -1)];
    return `<section class="ask card"><h2 class="ask-title">${monthShortName(cur)} ai giữ tiền?</h2>
      <p class="t-caption">${before ? `Tháng trước ${before === 'vo' ? 'vợ' : 'chồng'} giữ. ` : ''}Đổi được trong Cài đặt.</p>
      <div class="ask-btns"><oops-button variant="secondary" block data-action="holder" data-who="vo">Vợ giữ</oops-button><oops-button variant="secondary" block data-action="holder" data-who="chong">Chồng giữ</oops-button></div></section>`;
  }

  // Thẻ ghi chú: tối đa 3 việc chưa xong. Không còn việc → ẩn (trừ 2,5s "Xong hết" để kịp hoàn tác).
  notesCard() {
    const f = this.state.finished;
    if (f) return `<oops-notes-card class="home-notes" finished title="${esc(f.title)}"></oops-notes-card>`;
    const n = featuredNote({ notes: store.notes });
    if (!n) return '';
    const open = openItems(n);
    return `<oops-notes-card class="home-notes" nid="${n.id}" title="${esc(n.title || 'Ghi chú')}" done="${n.items.length - open.length}" total="${n.items.length}" more="${Math.max(0, open.length - 3)}" data="${json(open.slice(0, 3))}"></oops-notes-card>`;
  }

  bind() {
    bindRows(this);
    this.on('todo-toggle', e => {
      const n = featuredNote({ notes: store.notes }), it = n?.items.find(i => i.id === e.detail.id);
      if (!it) return;
      setTimeout(() => {
        const last = openItems(n).length === 1;
        const undo = toggleItem(n, it, true);
        if (!last) return;
        clearTimeout(this._fin);
        this.setState({ finished: { title: n.title || 'ghi chú', undo } });
        this._fin = setTimeout(() => this.setState({ finished: null }), 2500);
      }, 700);
    });
    this.on('change', e => {
      if (!e.target.closest('oops-segmented')) return;
      LS.set('ui', { ...(LS.get('ui') || {}), homeTab: e.detail.value });
      this.setState({ tab: e.detail.value });
    });
    this.on('day', e => this.setState({ day: e.detail.date }));
    this.on('section-toggle', e => { if (e.detail.id === 'paid') this.state.paidCollapsed = e.detail.collapsed; });
  }

  onStatus() { const p = this.$('oops-sync-pill'); if (p) p.setAttribute('status', store.status); if (store.status === 'auth') this.rerender(); }

  onAction(a, t, e) {
    if (a === 'holder') chooseHolder(this.app, currentMonth(), t.dataset.who);
    if (a === 'fund') e?.preventDefault(); // nút nằm trong thẻ có link
    if (a === 'fund') this.app.openFund(currentMonth());
    if (a === 'no-fund') this.app.toast(store.fund(currentMonth()).carry > 0 ? 'Tháng này chỉ dùng tiền dư' : 'Tháng này không theo dõi số còn lại', { undo: setFund(currentMonth(), 0) });
    if (a === 'claims') this.app.openReceive({ claims: true });
    if (a === 'receive') this.app.openReceive();
    if (a === 'other') this.app.openOther();
    if (a === 'advance') this.app.openOther({ advance: true });
    if (a === 'share') shareSummary(this.app);
    if (a === 'note-undo' && this.state.finished) { clearTimeout(this._fin); const { undo } = this.state.finished; this.state.finished = null; undo(); }
    if (a === 'renew') go('/settings/token');
    if (a === 'sync') { store.refresh(); store.flush(); }
  }
}
