import { BaseElement, define, esc } from '../base/base-element.js';
// <oops-banner tone="warn|info" icon="alert" action="renew" action-label="Gia hạn">Nội dung</oops-banner>
class OopsBanner extends BaseElement {
  template() {
    const act = this.attr('action');
    return `<div class="banner banner-${esc(this.attr('tone', 'info'))}"><oops-icon name="${esc(this.attr('icon', 'alert'))}"></oops-icon><span class="banner-text"><span data-slot="default"></span></span>`
      + (act ? `<button type="button" class="banner-act" data-action="${esc(act)}">${esc(this.attr('action-label'))}</button>` : '') + '</div>';
  }
}
define('oops-banner', OopsBanner);
