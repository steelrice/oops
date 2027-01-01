import { BaseElement, define, esc } from '../base/base-element.js';
// Dải số liệu ngang. <oops-stats data='[{"label":"Tổng","value":"3,2tr","tone":"coral"}]'>
class OopsStats extends BaseElement {
  template() {
    return `<div class="stats">${this.data('data', []).map(s => `<div class="stat"><span class="t-label">${esc(s.label)}</span><span class="stat-v num${s.tone ? ` tone-${esc(s.tone)}` : ''}">${esc(s.value)}</span></div>`).join('')}</div>`;
  }
}
define('oops-stats', OopsStats);
