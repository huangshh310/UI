/**
 * matt-button-group：SSR-first 的跨框架按钮拼接组。
 *
 * 视觉契约完全由静态 CSS 与 host attribute 表达（orientation），
 * 客户端元素只补齐 role=group 与 data-* 镜像，
 * 因此服务端输出的 HTML 在 JS 运行前已具备完整拼接视觉。
 */
import { SafeHTMLElement } from "../utils/dom.js";

export class MattButtonGroup extends SafeHTMLElement {
  static observedAttributes = ["orientation"];

  connectedCallback(): void {
    if (!this.hasAttribute("role")) this.setAttribute("role", "group");
    this.sync();
  }

  attributeChangedCallback(): void {
    this.sync();
  }

  private sync(): void {
    this.dataset.orientation = this.getAttribute("orientation") ?? "horizontal";
  }
}
