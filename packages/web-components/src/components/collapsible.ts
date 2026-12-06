/**
 * matt-collapsible：跨框架渐进披露容器。
 * 使用 trigger 命名插槽与默认内容插槽，open 属性是共享状态事实源。
 */
import { controlStyles } from "../utils/control-styles.js";

let nextId = 0;

const styles = `
  ${controlStyles}
  :host {
    display: block;
  }
  button {
    background: transparent;
    color: inherit;
    cursor: pointer;
    font-weight: 500;
    justify-content: space-between;
    padding: 8px 12px;
    width: 100%;
  }
  button::after {
    content: '⌄';
    transition: transform 160ms ease;
  }
  button[aria-expanded='true']::after {
    transform: rotate(180deg);
  }
  [part='panel'] {
    padding: 0 12px 12px;
  }
`;

export class MattCollapsible extends HTMLElement {
  static observedAttributes = ["disabled", "open"];

  private button?: HTMLButtonElement;
  private panel?: HTMLDivElement;
  private readonly panelId = `matt-collapsible-panel-${++nextId}`;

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
      <button class="control" type="button" aria-controls="${this.panelId}">
        <slot name="trigger"></slot>
      </button>
      <div part="panel" id="${this.panelId}"><slot></slot></div>
    `;
    this.button = this.shadowRoot.querySelector("button") ?? undefined;
    this.panel = this.shadowRoot.querySelector('[part="panel"]') ?? undefined;
    this.button?.addEventListener("click", () => {
      if (!this.hasAttribute("disabled")) this.toggle();
    });
    this.sync();
  }

  private sync(): void {
    const open = this.hasAttribute("open");
    if (this.button) {
      this.button.disabled = this.hasAttribute("disabled");
      this.button.setAttribute("aria-expanded", open ? "true" : "false");
    }
    if (this.panel) {
      if (open) this.panel.removeAttribute("hidden");
      else this.panel.setAttribute("hidden", "");
    }
  }

  private toggle(): void {
    const open = !this.hasAttribute("open");
    if (open) this.setAttribute("open", "");
    else this.removeAttribute("open");
    this.dispatchEvent(
      new CustomEvent("change", { bubbles: true, composed: true, detail: { open } }),
    );
  }
}
