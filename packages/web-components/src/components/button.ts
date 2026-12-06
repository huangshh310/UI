/**
 * matt-button：跨框架按钮自定义元素。
 * 负责禁用、加载防护和视觉状态，业务点击行为由宿主框架监听原生 click。
 */
import { controlStyles } from "../utils/control-styles.js";

const styles = `
  ${controlStyles}
  button {
    background: var(--matt-primary, #4f46e5);
    border: 0;
    color: var(--matt-primary-foreground, #fff);
    cursor: pointer;
    font-weight: 500;
    justify-content: center;
    padding: 0 14px;
  }
  button[data-variant='secondary'] {
    background: var(--matt-secondary, #e7e5e4);
    color: var(--matt-secondary-foreground, #1c1917);
  }
`;

export class MattButton extends HTMLElement {
  static observedAttributes = ["disabled", "loading", "variant"];

  private button?: HTMLButtonElement;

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

  private render(): void {
    if (!this.shadowRoot || this.button) return;
    this.shadowRoot.innerHTML = `
      <style>${styles}</style>
      <button class="control" type="button"><slot></slot></button>
    `;
    this.button = this.shadowRoot.querySelector("button") ?? undefined;
    this.button?.addEventListener("click", (event) => {
      if (this.hasAttribute("loading") || this.hasAttribute("disabled")) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    });
    this.sync();
  }

  private sync(): void {
    if (!this.button) return;
    this.button.disabled = this.hasAttribute("disabled");
    this.button.dataset.variant = this.getAttribute("variant") ?? "primary";
    this.button.setAttribute("aria-busy", this.hasAttribute("loading") ? "true" : "false");
  }
}
