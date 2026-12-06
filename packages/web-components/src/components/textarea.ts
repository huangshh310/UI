/**
 * matt-textarea：跨框架多行输入自定义元素。
 * 内部保留原生 textarea，向外同步 value 属性并转发 input 事件。
 */
import { controlStyles } from "../utils/control-styles.js";

const styles = `
  ${controlStyles}
  textarea {
    background: var(--matt-background, #fff);
    color: inherit;
    min-height: 84px;
    min-width: 220px;
    padding: 10px 12px;
    resize: vertical;
  }
  textarea::placeholder {
    color: var(--matt-muted-foreground, #737373);
  }
`;

export class MattTextarea extends HTMLElement {
  static observedAttributes = ["disabled", "placeholder", "rows", "value"];

  private textarea?: HTMLTextAreaElement;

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
    if (!this.shadowRoot || this.textarea) return;
    this.shadowRoot.innerHTML = `<style>${styles}</style><textarea class="control"></textarea>`;
    this.textarea = this.shadowRoot.querySelector("textarea") ?? undefined;
    this.textarea?.addEventListener("input", (event) => {
      const value = this.textarea?.value ?? "";
      if (this.getAttribute("value") !== value) this.setAttribute("value", value);
      if (!event.composed) {
        this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
      }
    });
    this.sync();
  }

  private sync(): void {
    if (!this.textarea) return;
    const value = this.getAttribute("value") ?? "";
    if (this.textarea.value !== value) this.textarea.value = value;
    this.textarea.placeholder = this.getAttribute("placeholder") ?? "";
    this.textarea.rows = Number(this.getAttribute("rows") ?? 4);
    this.textarea.disabled = this.hasAttribute("disabled");
  }
}
