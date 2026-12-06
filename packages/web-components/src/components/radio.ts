/**
 * matt-radio：跨框架单选选项。
 * 它只表达选项语义并转发选择/导航意图，选中状态由 matt-radio-group 统一拥有。
 */
const styles = `
  :host {
    display: block;
  }
  .radio {
    align-items: center;
    border-radius: 8px;
    color: var(--matt-foreground, #171717);
    cursor: pointer;
    display: flex;
    font-family: var(--matt-font-sans, system-ui, sans-serif);
    font-size: 14px;
    gap: 9px;
    min-height: 30px;
    outline: none;
  }
  .radio:focus-visible {
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--matt-ring, #4f46e5) 28%, transparent);
  }
  .indicator {
    border: 1px solid var(--matt-border, #a3a3a3);
    border-radius: 50%;
    box-sizing: border-box;
    display: inline-block;
    height: 16px;
    position: relative;
    width: 16px;
  }
  .radio[aria-checked='true'] .indicator {
    border-color: var(--matt-primary, #171717);
  }
  .radio[aria-checked='true'] .indicator::after {
    background: var(--matt-primary, #171717);
    border-radius: 50%;
    content: '';
    height: 8px;
    left: 3px;
    position: absolute;
    top: 3px;
    width: 8px;
  }
  .radio[aria-disabled='true'] {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

const navigationKeys = new Set(["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft", "Home", "End"]);

export class MattRadio extends HTMLElement {
  static observedAttributes = ["checked", "disabled", "value"];

  private control?: HTMLDivElement;
  private groupDisabled = false;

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

  setControlTabIndex(value: number): void {
    this.control?.setAttribute("tabindex", String(value));
  }

  focusControl(): void {
    this.control?.focus();
  }

  setGroupDisabled(disabled: boolean): void {
    this.groupDisabled = disabled;
    this.sync();
  }

  private isDisabled(): boolean {
    return this.hasAttribute("disabled") || this.groupDisabled;
  }

  private render(): void {
    if (!this.shadowRoot || this.control) return;
    this.shadowRoot.innerHTML = `
      <style>${styles}</style>
      <div class="radio" role="radio" tabindex="-1">
        <span class="indicator" aria-hidden="true"></span>
        <slot></slot>
      </div>
    `;
    this.control = this.shadowRoot.querySelector('[role="radio"]') ?? undefined;
    this.control?.addEventListener("click", () => this.requestSelect());
    this.control?.addEventListener("keydown", (event) => this.requestNavigation(event));
    this.sync();
  }

  private requestSelect(): void {
    if (this.isDisabled()) return;
    this.dispatchEvent(
      new CustomEvent("matt-radio-select", {
        bubbles: true,
        composed: true,
        detail: { value: this.value },
      }),
    );
  }

  private requestNavigation(event: KeyboardEvent): void {
    if (!navigationKeys.has(event.key) || this.isDisabled()) return;
    event.preventDefault();
    this.dispatchEvent(
      new CustomEvent("matt-radio-navigate", {
        bubbles: true,
        composed: true,
        detail: { key: event.key, value: this.value },
      }),
    );
  }

  private sync(): void {
    if (!this.control) return;
    this.control.setAttribute("aria-checked", this.hasAttribute("checked") ? "true" : "false");
    this.control.setAttribute("aria-disabled", this.isDisabled() ? "true" : "false");
  }
}
