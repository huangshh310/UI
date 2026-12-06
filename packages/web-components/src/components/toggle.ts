/**
 * matt-toggle：SSR-first 的跨框架双状态按钮。
 * pressed attribute 是共享状态事实源，原生 button 保留 Enter / Space 激活能力。
 */
import { adoptOrCreate } from "../utils/light-dom.js";

export class MattToggle extends HTMLElement {
  static observedAttributes = ["disabled", "pressed"];

  private button?: HTMLButtonElement;

  private readonly handleClick = (): void => {
    if (!this.hasAttribute("disabled")) this.toggle();
  };

  connectedCallback(): void {
    const button = adoptOrCreate(
      this,
      ":scope > button",
      () => {
        const created = document.createElement("button");
        created.type = "button";
        return created;
      },
      true,
    );
    if (this.button !== button) {
      this.button = button;
      if (!button.hasAttribute("type")) button.type = "button";
      button.addEventListener("click", this.handleClick);
    }
    this.sync();
  }

  attributeChangedCallback(): void {
    this.sync();
  }

  private sync(): void {
    if (!this.button) return;
    this.button.disabled = this.hasAttribute("disabled");
    this.button.setAttribute("aria-pressed", this.hasAttribute("pressed") ? "true" : "false");
  }

  private toggle(): void {
    const pressed = !this.hasAttribute("pressed");
    if (pressed) this.setAttribute("pressed", "");
    else this.removeAttribute("pressed");
    this.dispatchEvent(
      new CustomEvent("change", { bubbles: true, composed: true, detail: { pressed } }),
    );
  }
}
