/**
 * matt-frame：SSR-first 的跨框架节段容器。
 *
 * 与 canonical React Frame 契约一致：外壳持有 --frame-panel-bg /
 * --frame-panel-border-color / --frame-panel-radius 等 CSS 变量，
 * 面板以 data-slot="frame-panel" 等普通元素承载并自动同心嵌套。
 * 客户端元素只同步 data-* 镜像，SSR HTML 注册前已具备完整视觉。
 */
import { SafeHTMLElement } from "../utils/dom.js";

export class MattFrame extends SafeHTMLElement {
  static observedAttributes = ["variant", "spacing", "stacked", "dense"];

  connectedCallback(): void {
    this.sync();
  }

  attributeChangedCallback(): void {
    this.sync();
  }

  /** attribute → data-* 镜像：CSS 选择器与测试可读性共用 */
  private sync(): void {
    this.dataset.variant = this.getAttribute("variant") ?? "default";
    this.dataset.spacing = this.getAttribute("spacing") ?? "default";
    if (this.hasAttribute("stacked")) this.dataset.stacked = "";
    else delete this.dataset.stacked;
    if (this.hasAttribute("dense")) this.dataset.dense = "";
    else delete this.dataset.dense;
  }
}
