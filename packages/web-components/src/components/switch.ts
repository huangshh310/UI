/**
 * matt-switch：SSR-first 的跨框架开关。
 * 公开结构是 host 内放置原生 button[role=switch]；升级后接管同一节点并维护 checked/aria 状态。
 */
import { adoptOrCreate } from "../utils/light-dom.js";

export class MattSwitch extends HTMLElement {
  static observedAttributes = ["checked", "disabled", "label"];

  private button?: HTMLButtonElement;

  private readonly handleButtonClick = (): void => {
    if (!this.hasAttribute("disabled")) this.toggle();
  };

  private readonly handleHostClick = (event: MouseEvent): void => {
    // label 文本由 host pseudo-element 渲染；点击空白 host 区域时转发到真实 button
    if (event.target === this && this.hasAttribute("label")) this.button?.click();
  };

  connectedCallback(): void {
    this.addEventListener("click", this.handleHostClick);
    const button = adoptOrCreate(
      this,
      ":scope > button",
      () => {
        const created = document.createElement("button");
        created.type = "button";
        created.setAttribute("role", "switch");
        return created;
      },
      true,
    );
    if (this.button !== button) {
      this.button = button;
      button.setAttribute("role", "switch");
      if (!button.hasAttribute("type")) button.type = "button";
      button.addEventListener("click", this.handleButtonClick);
    }
    this.sync();
  }

  disconnectedCallback(): void {
    this.removeEventListener("click", this.handleHostClick);
  }

  attributeChangedCallback(): void {
    this.sync();
  }

  get checked(): boolean {
    return this.hasAttribute("checked");
  }

  set checked(checked: boolean) {
    if (checked) this.setAttribute("checked", "");
    else this.removeAttribute("checked");
  }

  private sync(): void {
    if (!this.button) return;
    this.button.disabled = this.hasAttribute("disabled");
    this.button.setAttribute("aria-checked", this.checked ? "true" : "false");
    if (!this.button.hasAttribute("aria-label")) {
      this.button.setAttribute("aria-label", this.getAttribute("label") ?? "开关");
    }
  }

  private toggle(): void {
    this.checked = !this.checked;
    this.dispatchEvent(
      new CustomEvent("change", {
        bubbles: true,
        composed: true,
        detail: { checked: this.checked },
      }),
    );
  }
}
