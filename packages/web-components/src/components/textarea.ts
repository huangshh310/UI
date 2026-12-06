/**
 * matt-textarea：SSR-first 的跨框架多行输入。
 * 原生 textarea 保留多行编辑、输入法与 resize 行为，host 只同步跨框架状态。
 */
import { adoptOrCreate } from "../utils/light-dom.js";

export class MattTextarea extends HTMLElement {
  static observedAttributes = ["disabled", "placeholder", "rows", "value"];

  private textarea?: HTMLTextAreaElement;

  private readonly handleInput = (): void => {
    const value = this.textarea?.value ?? "";
    if (this.getAttribute("value") !== value) this.setAttribute("value", value);
  };

  connectedCallback(): void {
    const textarea = adoptOrCreate(this, ":scope > textarea", () =>
      document.createElement("textarea"),
    );
    if (this.textarea !== textarea) {
      this.textarea = textarea;
      textarea.addEventListener("input", this.handleInput);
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
    if (!this.textarea) return;
    const value = this.getAttribute("value") ?? this.textarea.value;
    if (this.textarea.value !== value) this.textarea.value = value;
    this.textarea.placeholder = this.getAttribute("placeholder") ?? this.textarea.placeholder;
    this.textarea.rows = Number(this.getAttribute("rows") ?? (this.textarea.rows || 4));
    this.textarea.disabled = this.hasAttribute("disabled");
  }
}
