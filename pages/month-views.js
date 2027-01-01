// Các cách xem 1 tháng, dùng chung cho màn Hiện tại và màn Chi tiết tháng.
import { esc, json } from '../components/base/base-element.js';
import { store } from '../core/store.js';
import { money, dayLabel, weekday } from '../core/format.js';
import { expenseRow } from './shared.js';

export const CHART_COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)'];
const total = list => list.reduce((s, e) => s + e.amount, 0);

export function groupView(doc, st) {
  const cats = Object.entries(st.byCat).sort((a, b) => b[1] - a[1]);
  const count = id => doc.expenses.filter(e => e.cat === id).length;
  const color = i => CHART_COLORS[i] || 'var(--chart-rest)';
  return `<oops-donut class="mt-6" size="170" data="${json(cats.map(([, v], i) => ({ value: v, color: color(i) })))}"><span class="t-label">Tổng</span><oops-amount size="lg" value="${st.total}"></oops-amount></oops-donut>
    <div class="mt-4">${cats.map(([id, v], i) => {
      const c = store.category(id);
      return `<oops-cat-bar icon="${esc(c.icon)}" name="${esc(c.name)}" amount="${v}" count="${count(id)}" pct="${Math.round((v / st.total) * 100)}" color="${color(i)}"></oops-cat-bar>`;
    }).join('')}</div>`;
}

export function listView(doc) {
  const days = {};
  for (const e of doc.expenses) (days[e.date] ||= []).push(e);
  return Object.keys(days).sort().reverse().map(d => {
    const list = days[d].sort((a, b) => (b.at || '').localeCompare(a.at || ''));
    return `<oops-section title="${dayLabel(d)} · ${weekday(d)}" meta="${money(total(list))}">${list.map(e => expenseRow(e)).join('')}</oops-section>`;
  }).join('');
}

export function calendarView(doc, st, key, sel) {
  const list = sel ? doc.expenses.filter(e => e.date === sel) : [];
  return `<oops-calendar class="mt-4" month="${key}" data="${json(st.byDay)}" selected="${sel || ''}"></oops-calendar>
    ${sel ? `<oops-section title="${dayLabel(sel)} · ${weekday(sel)}" count="${list.length}" meta="${money(total(list))}">${list.length ? list.map(e => expenseRow(e)).join('') : '<p class="t-caption">Không chi gì.</p>'}</oops-section>` : ''}`;
}
