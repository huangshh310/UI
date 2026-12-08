/**
 * matt-icon-tile：SSR-first 的跨框架图标贴片。
 *
 * 视觉契约完全由静态 CSS 与 host attribute 表达（variant/size/radius），
 * 客户端元素只负责同步 data-* 镜像与抑制内部 SVG 的指针事件，
 * 因此服务端输出的 HTML 在 JS 运行前已具备完整视觉。
 */
import { SafeHTMLElement } from "../utils/dom.js";

export class MattIconTile extends SafeHTMLElement {
  static observedAttributes = ["variant", "size", "radius"];

  connectedCallback(): void {
    this.sync();
  }

  attributeChangedCallback(): void {
    this.sync();
  }

  /** data-* 镜像既服务 CSS 选择器，也让测试与框架调试可读 */
  private sync(): void {
    this.dataset.variant = this.getAttribute("variant") ?? "outline";
    this.dataset.size = this.getAttribute("size") ?? "default";
    this.dataset.radius = this.getAttribute("radius") ?? "default";
    for (const svg of this.querySelectorAll("svg")) {
      if (!svg.hasAttribute("aria-hidden")) svg.setAttribute("aria-hidden", "true");
    }
  }
}
