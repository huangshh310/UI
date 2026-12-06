/**
 * matt-toggle：跨框架双状态按钮。
 * pressed 属性是共享状态事实源，按钮保留原生键盘激活能力。
 */
import { controlStyles } from "../utils/control-styles.js";

const styles = `
  ${controlStyles}
  button {
    background: transparent;
    border: 1px solid var(--matt-border, #d4d4d4);
    color: inherit;
    cursor: pointer;
    font-weight: 500;
    padding: 0 12px;
  }
  button[aria-pressed='true'] {
    background: var(--matt-secondary, #e7e5e4);
    color: var(--matt-secondary-foreground, #1c1917);
  }
`;

export class MattToggle extends HTMLElement {
  static observedAttributes = ["disabled", "pressed"];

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
    this.button?.addEventListener("click", () => {
      if (!this.hasAttribute("disabled")) this.toggle();
    });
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
