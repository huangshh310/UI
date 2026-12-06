/**
 * matt-checkbox：SSR-first 的跨框架复选框。
 * checked attribute 是跨框架状态事实源，内部原生 input 保留浏览器键盘与表单语义。
 */
import { adoptOrCreate } from "../utils/light-dom.js";

export class MattCheckbox extends HTMLElement {
  static observedAttributes = ["checked", "disabled", "label"];

  private input?: HTMLInputElement;

  private readonly handleInputChange = (): void => {
    this.checked = this.input?.checked ?? false;
  };

  private readonly handleHostClick = (event: MouseEvent): void => {
    if (event.target === this && this.hasAttribute("label") && !this.input?.disabled) {
      this.input?.click();
    }
  };

  connectedCallback(): void {
    this.addEventListener("click", this.handleHostClick);
    const input = adoptOrCreate(this, ":scope > input", () => {
      const created = document.createElement("input");
      created.type = "checkbox";
      return created;
    });
    if (this.input !== input) {
      this.input = input;
      input.type = "checkbox";
      input.addEventListener("change", this.handleInputChange);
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
    if (!this.input) return;
    this.input.checked = this.checked;
    this.input.disabled = this.hasAttribute("disabled");
    if (!this.input.hasAttribute("aria-label") && this.hasAttribute("label")) {
      this.input.setAttribute("aria-label", this.getAttribute("label") ?? "");
    }
  }
}
