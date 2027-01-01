// Kiểm tra giao diện chạy trong trình duyệt: dán vào console hoặc import, gọi audit().
// Tìm: tràn ngang, chữ bị cắt, khối anh em chồng/dính nhau, chữ quá nhỏ, vùng bấm quá nhỏ.
export function audit(root = document) {
  const vw = innerWidth, out = [];
  const name = el => (el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : '')).slice(0, 60);
  const txt = el => (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);
  const visible = el => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity !== 0; };
  const inScroller = el => { for (let p = el.parentElement; p; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll') return true; } return false; };
  const all = [...root.querySelectorAll('body *')].filter(visible);
  for (const el of all) {
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    if ((r.right > vw + 1 || r.left < -1) && !inScroller(el) && !el.closest('.erow-bg, .sr-only, oops-toast')) out.push(['tràn ngang', name(el), txt(el), Math.round(r.left) + '→' + Math.round(r.right)]);
    const leaf = el.children.length === 0 && txt(el);
    if (leaf && cs.display !== 'inline' && el.scrollWidth > el.clientWidth + 1 && cs.textOverflow !== 'ellipsis') out.push(['chữ bị cắt', name(el), txt(el)]);
    if (leaf && parseFloat(cs.fontSize) < 10) out.push(['chữ quá nhỏ', name(el), txt(el), cs.fontSize]);
    if (el.matches('button, a[href]') && !el.closest('.scroll-x') && (r.height < 28 || r.width < 28) && txt(el) !== '') out.push(['vùng bấm nhỏ', name(el), txt(el), Math.round(r.width) + 'x' + Math.round(r.height)]);
  }
  // Anh em theo chiều dọc trong cùng cột: chồng lên nhau hoặc dính sát (0px) khi cả hai là khối lớn
  for (const p of all) {
    const kids = [...p.children].filter(visible).filter(k => getComputedStyle(k).position === 'static' || getComputedStyle(k).position === 'relative');
    if (getComputedStyle(p).display.includes('flex') && getComputedStyle(p).flexDirection.startsWith('row')) continue;
    for (let i = 1; i < kids.length; i++) {
      const a = kids[i - 1].getBoundingClientRect(), b = kids[i].getBoundingClientRect();
      if (b.top >= a.bottom - 0.5 || b.left >= a.right || a.left >= b.right) {
        const gap = b.top - a.bottom;
        const big = a.height > 28 && b.height > 28;
        const boxed = el => /chip|btn|card|seg|scroll-x|field|input|toggle|ctas|month-summary|banner/.test(name(el) + ' ' + el.querySelector?.('*')?.className);
        if (big && gap >= 0 && gap < 4 && (boxed(kids[i - 1]) || boxed(kids[i]))) out.push(['dính sát', name(kids[i - 1]) + ' / ' + name(kids[i]), Math.round(gap) + 'px']);
      } else if (b.top < a.bottom - 2 && getComputedStyle(p).display !== 'grid') out.push(['chồng nhau', name(kids[i - 1]) + ' / ' + name(kids[i]), Math.round(a.bottom - b.top) + 'px']);
    }
  }
  const seen = new Set();
  return out.filter(x => { const k = x.join('|'); if (seen.has(k)) return false; seen.add(k); return true; });
}
