/**
 * matt-checkbox：跨框架复选框自定义元素。
 * 内部保留原生 checkbox，checked 属性是跨框架共享的状态事实源。
 */
import { controlStyles } from "../utils/control-styles.js";

const styles = `
  ${controlStyles}
  input {
    accent-color: var(--matt-primary, #4f46e5);
    border-radius: 4px;
    cursor: pointer;
    height: 18px;
    margin: 0;
    min-height: 18px;
    width: 18px;
  }
`;

export class MattCheckbox extends HTMLElement {
  static observedAttributes = ["checked", "disabled"];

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

  get checked(): boolean {
    return this.hasAttribute("checked");
  }

  set checked(checked: boolean) {
    if (checked) this.setAttribute("checked", "");
    else this.removeAttribute("checked");
  }

  private render(): void {
    if (!this.shadowRoot || this.input) return;
    this.shadowRoot.innerHTML = `<style>${styles}</style><input class="control" type="checkbox" />`;
    this.input = this.shadowRoot.querySelector("input") ?? undefined;
    this.input?.addEventListener("change", (event) => {
      this.checked = this.input?.checked ?? false;
      if (!event.composed) {
        this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
      }
    });
    this.sync();
  }

  private sync(): void {
    if (!this.input) return;
    this.input.checked = this.hasAttribute("checked");
    this.input.disabled = this.hasAttribute("disabled");
  }
}
