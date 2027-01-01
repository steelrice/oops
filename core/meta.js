// File meta.json: nhóm chi, khoản lặp lại, ai giữ tiền từng tháng (holders: { '2026-12': 'vo' }), tiền nộp vào từng tháng (funds: { '2026-12': 15000000 }, 0 = không nộp). Hàm thuần.
import { DEFAULT_CATEGORIES } from '../config/categories.js';

export const defaultMeta = () => ({ categories: structuredClone(DEFAULT_CATEGORIES), recurring: [], holders: {}, funds: {} });

export function applyMeta(doc, op) {
  if (op.type === 'replace') return structuredClone(op.doc);
  const d = structuredClone(doc);
  d.categories ||= structuredClone(DEFAULT_CATEGORIES); d.recurring ||= []; d.holders ||= {}; d.funds ||= {};
  switch (op.type) {
    case 'addCategory': if (!d.categories.some(c => c.id === op.category.id)) d.categories.push(op.category); break;
    case 'deleteCategory': d.categories = d.categories.filter(c => c.id !== op.id); break;
    case 'saveRecurring': {
      const i = d.recurring.findIndex(r => r.id === op.item.id);
      if (i >= 0) d.recurring[i] = op.item; else d.recurring.push(op.item);
      break;
    }
    case 'setHolder': if (op.who) d.holders[op.month] = op.who; else delete d.holders[op.month]; break; // who rỗng = chưa trả lời
    case 'setFund': if (op.amount == null) delete d.funds[op.month]; else d.funds[op.month] = op.amount; break; // null = chưa nhập
    case 'deleteRecurring': d.recurring = d.recurring.filter(r => r.id !== op.id); break;
  }
  return d;
}
