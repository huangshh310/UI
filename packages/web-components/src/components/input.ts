/**
 * matt-input：跨框架单行输入自定义元素。
 * 内部保留原生 input，向外同步 value 属性并转发 input 事件。
 */
import { controlStyles } from "../utils/control-styles.js";

const styles = `
  ${controlStyles}
  input {
    background: var(--matt-background, #fff);
    color: inherit;
    min-width: 180px;
    padding: 0 12px;
  }
  input::placeholder {
    color: var(--matt-muted-foreground, #737373);
  }
`;

export class MattInput extends HTMLElement {
  static observedAttributes = ["disabled", "placeholder", "type", "value"];

  private input?: HTMLInputElement;

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback(): void {
    this.render();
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

  private render(): void {
    if (!this.shadowRoot || this.input) return;
    this.shadowRoot.innerHTML = `<style>${styles}</style><input class="control" />`;
    this.input = this.shadowRoot.querySelector("input") ?? undefined;
    this.input?.addEventListener("input", (event) => {
      const value = this.input?.value ?? "";
      if (this.getAttribute("value") !== value) this.setAttribute("value", value);
      if (!event.composed) {
        this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
      }
    });
    this.sync();
  }

  private sync(): void {
    if (!this.input) return;
    const value = this.getAttribute("value") ?? "";
    if (this.input.value !== value) this.input.value = value;
    this.input.placeholder = this.getAttribute("placeholder") ?? "";
    this.input.type = this.getAttribute("type") ?? "text";
    this.input.disabled = this.hasAttribute("disabled");
  }
}
