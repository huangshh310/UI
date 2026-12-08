/**
 * matt-input-group：SSR-first 的跨框架输入组合壳。
 *
 * 边框、焦点环与错误态完全由静态 CSS 的 :has() 契约表达，
 * 客户端元素只做两件事：
 *   1. 点击附加区空白（非按钮）时把焦点交还给内部输入控件；
 *   2. 为组内 svg 图标补齐 aria-hidden。
 * 因此服务端输出的 HTML 在 JS 运行前已具备完整视觉与表单行为。
 */
import { SafeHTMLElement } from "../utils/dom.js";

export class MattInputGroup extends SafeHTMLElement {
  connectedCallback(): void {
    if (!this.hasAttribute("role")) this.setAttribute("role", "group");
    for (const svg of this.querySelectorAll("svg")) {
      if (!svg.hasAttribute("aria-hidden")) svg.setAttribute("aria-hidden", "true");
    }
    this.addEventListener("click", this.handleClick);
  }

  disconnectedCallback(): void {
    this.removeEventListener("click", this.handleClick);
  }

  /** 点击附加区空白（非按钮/非控件本身）时焦点交还输入控件，扩大命中区域 */
  private handleClick = (event: MouseEvent): void => {
    const addon = (event.target as HTMLElement).closest('[data-slot="input-group-addon"]');
    if (!addon || (event.target as HTMLElement).closest("button")) return;
    if ((event.target as HTMLElement).closest("input, textarea")) return;
    (
      this.querySelector(
        '[data-slot="input-group-control"], input, textarea',
      ) as HTMLInputElement | null
    )?.focus();
  };
}
