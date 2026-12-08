/**
 * matt-item / matt-item-group：SSR-first 的跨框架列表行基元。
 *
 * 视觉契约完全由静态 CSS 与 host attribute 表达（variant/size），
 * 行内分区（媒体/内容/操作/头尾）由消费方以 data-slot 标记的普通元素承载，
 * 客户端元素只同步 data-* 镜像，因此 SSR HTML 注册前已具备完整视觉。
 */
import { SafeHTMLElement } from "../utils/dom.js";

export class MattItem extends SafeHTMLElement {
  static observedAttributes = ["variant", "size"];

  connectedCallback(): void {
    this.sync();
  }

  attributeChangedCallback(): void {
    this.sync();
  }

  /** data-* 镜像既服务 CSS 选择器，也让测试与框架调试可读 */
  private sync(): void {
    this.dataset.variant = this.getAttribute("variant") ?? "default";
    this.dataset.size = this.getAttribute("size") ?? "default";
  }
}

export class MattItemGroup extends SafeHTMLElement {}
