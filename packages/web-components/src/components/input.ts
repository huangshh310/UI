/**
 * matt-input：SSR-first 的跨框架单行输入。
 * host attributes 是跨框架配置事实源，内部原生 input 保留输入法、表单与浏览器自动填充行为。
 */
import { adoptOrCreate } from "../utils/light-dom.js";

export class MattInput extends HTMLElement {
  static observedAttributes = ["disabled", "placeholder", "type", "value"];

  private input?: HTMLInputElement;

  private readonly handleInput = (): void => {
    const value = this.input?.value ?? "";
    if (this.getAttribute("value") !== value) this.setAttribute("value", value);
  };

  connectedCallback(): void {
    const input = adoptOrCreate(this, ":scope > input", () => document.createElement("input"));
    if (this.input !== input) {
      this.input = input;
      input.addEventListener("input", this.handleInput);
    }
    this.sync();
  }

  attributeChangedCallback(): void {
    this.sync();
  }

  get value(): string {
    return this.getAttribute("value") ?? "";
  }

  set value(value: string) {
    this.setAttribute("value", value);
  }

  private sync(): void {
    if (!this.input) return;
    const value = this.getAttribute("value") ?? this.input.value;
    if (this.input.value !== value) this.input.value = value;
    this.input.placeholder = this.getAttribute("placeholder") ?? this.input.placeholder;
    this.input.type = this.getAttribute("type") ?? this.input.getAttribute("type") ?? "text";
    this.input.disabled = this.hasAttribute("disabled");
  }
}
