/**
 * matt-kbd / matt-kbd-group：SSR-first 的跨框架键帽芯片。
 *
 * 视觉契约完全由静态 CSS 表达，服务端输出的 HTML 在 JS 运行前
 * 已具备完整视觉；客户端元素只为未命名的 svg 图标补 aria-hidden。
 * kbd-group 无运行期行为，注册它仅为框架类型适配与元素身份一致。
 */
import { SafeHTMLElement } from "../utils/dom.js";

export class MattKbd extends SafeHTMLElement {
  connectedCallback(): void {
    // 键帽内 svg 修饰键图标对辅助技术没有意义;
    // 但消费方显式提供名称(aria-label/labelledby/role=img/title)的 svg 必须保留命名
    for (const svg of this.querySelectorAll("svg")) {
      const named =
        svg.hasAttribute("aria-label") ||
        svg.hasAttribute("aria-labelledby") ||
        svg.getAttribute("role") === "img" ||
        svg.querySelector("title") !== null;
      if (!named && !svg.hasAttribute("aria-hidden")) svg.setAttribute("aria-hidden", "true");
    }
  }
}

export class MattKbdGroup extends SafeHTMLElement {}
