import { BaseElement, define, esc } from '../base/base-element.js';
// <oops-donut data='[{"value":40,"color":"var(--chart-1)"}]' size="170"> chữ giữa </oops-donut>
class OopsDonut extends BaseElement {
  template() {
    const d = this.data('data', []);
    const total = d.reduce((s, x) => s + x.value, 0) || 1;
    let acc = 0;
    const stops = d.map(x => { const a = acc; acc += (x.value / total) * 100; return `${x.color} ${a}% ${acc}%`; }).join(',') || 'var(--chart-rest) 0 100%';
    const size = +this.attr('size', 170);
    return `<div class="donut" style="width:${size}px;height:${size}px;--ring:conic-gradient(${esc(stops)})"><div class="donut-hole"><span data-slot="default"></span></div></div>`;
  }
  // Chữ giữa tự thu nhỏ để không chạm vòng màu (số tiền lớn như 134.364.500₫)
  afterRender() {
    requestAnimationFrame(() => {
      const hole = this.querySelector('.donut-hole'), amt = hole?.querySelector('.amount');
      if (!amt) return;
      amt.style.fontSize = '';
      const room = hole.clientWidth * 0.8, w = amt.scrollWidth;
      if (w > room) amt.style.fontSize = `${Math.max(13, parseFloat(getComputedStyle(amt).fontSize) * room / w)}px`;
    });
  }
}
define('oops-donut', OopsDonut);
