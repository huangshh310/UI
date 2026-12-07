/**
 * matt-button：SSR-first 的跨框架按钮自定义元素。
 *
 * 公开 SSR 结构是在 host 内直接放置原生 button；元素升级时接管这个 button，
 * 不重建 DOM。只有客户端直接写入文本内容时才补全原生 button，保证旧用法仍可运行。
 * 视觉由 @matt-ui/web-components/styles.css 在文档层提供，因此无客户端 JS 的 SSR HTML
 * 已经具备完整样式与语义。
 */

import { SafeHTMLElement } from "../utils/dom.js";

export class MattButton extends SafeHTMLElement {
  static observedAttributes = ["disabled", "loading", "variant", "size", "radius"];

  private button?: HTMLButtonElement;
  private readonly handleClick = (event: MouseEvent): void => {
    if (this.hasAttribute("loading")) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  };

  connectedCallback(): void {
    // capture 阶段拦截：即使升级前已有监听器挂在内部 button 上，也不能绕过 loading 防护
    this.addEventListener("click", this.handleClick, true);
    this.adoptOrCreateButton();
    this.sync();
  }

  disconnectedCallback(): void {
    this.removeEventListener("click", this.handleClick, true);
  }

  attributeChangedCallback(): void {
    this.sync();
  }

  /** 优先接管 SSR 渲染的原生 button；不存在时才为客户端直写内容补结构 */
  private adoptOrCreateButton(): void {
    const existing = this.querySelector("button");
    if (existing instanceof HTMLButtonElement) {
      this.attach(existing);
      return;
    }

    const button = document.createElement("button");
    button.type = "button";
    while (this.firstChild) {
      button.append(this.firstChild);
    }
    this.append(button);
    this.attach(button);
  }

  private attach(button: HTMLButtonElement): void {
    if (this.button === button) return;
    this.button = button;
    if (!button.hasAttribute("type")) button.type = "button";
  }

  private sync(): void {
    if (!this.button) return;
    const loading = this.hasAttribute("loading");
    this.button.disabled = this.hasAttribute("disabled");
    this.button.setAttribute("aria-busy", loading ? "true" : "false");
    if (loading) {
      this.button.setAttribute("aria-disabled", "true");
      this.button.setAttribute("data-loading", "");
    } else {
      this.button.removeAttribute("aria-disabled");
      this.button.removeAttribute("data-loading");
    }
  }
}
