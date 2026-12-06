/**
 * matt-switch：跨框架开关自定义元素。
 * 以 button + role="switch" 获得原生键盘激活能力，状态通过 checked 属性表达。
 */
import { controlStyles } from "../utils/control-styles.js";

const styles = `
  ${controlStyles}
  button {
    background: var(--matt-muted, #d4d4d4);
    border: 0;
    border-radius: 999px;
    cursor: pointer;
    height: 24px;
    min-height: 24px;
    padding: 2px;
    width: 44px;
  }
  button::before {
    background: var(--matt-background, #fff);
    border-radius: 50%;
    content: '';
    display: block;
    height: 20px;
    transform: translateX(0);
    transition: transform 160ms ease;
    width: 20px;
  }
  button[aria-checked='true'] {
    background: var(--matt-primary, #4f46e5);
  }
  button[aria-checked='true']::before {
    transform: translateX(20px);
  }
`;

export class MattSwitch extends HTMLElement {
  static observedAttributes = ["checked", "disabled"];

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
      <button class="control" type="button" role="switch"></button>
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
    this.button.setAttribute("aria-checked", this.hasAttribute("checked") ? "true" : "false");
  }

  private toggle(): void {
    const checked = !this.hasAttribute("checked");
    if (checked) this.setAttribute("checked", "");
    else this.removeAttribute("checked");
    this.dispatchEvent(
      new CustomEvent("change", {
        bubbles: true,
        composed: true,
        detail: { checked },
      }),
    );
  }
}
