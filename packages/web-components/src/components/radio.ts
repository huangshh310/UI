/**
 * matt-radio：SSR-first 单选选项。
 * 原生 button[role=radio] 可由服务端直接渲染；选中状态仍由 matt-radio-group 统一拥有。
 */
import { SafeHTMLElement, upgradeProperties } from "../utils/dom.js";

const navigationKeys = new Set(["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft", "Home", "End"]);

export class MattRadio extends SafeHTMLElement {
  static observedAttributes = ["checked", "disabled", "value"];

  private control?: HTMLInputElement;
  private groupDisabled = false;

  connectedCallback(): void {
    upgradeProperties(this, ["value"]);
    this.adoptControl();
    this.sync();
  }

  attributeChangedCallback(): void {
    this.sync();
  }

  get value(): string {
    return this.getAttribute("value") ?? "";
  }

  set value(next: string) {
    this.setAttribute("value", String(next ?? ""));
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

  /** 优先接管 SSR input；旧裸文本写法在客户端补 label/input/text 结构 */
  private adoptControl(): void {
    const existing = this.querySelector(":scope > label input[type='radio']");
    const input =
      existing instanceof HTMLInputElement
        ? existing
        : (() => {
            const label = document.createElement("label");
            label.dataset.option = "";
            const created = document.createElement("input");
            created.type = "radio";
            const text = document.createElement("span");
            text.dataset.text = "";
            while (this.firstChild) text.append(this.firstChild);
            label.append(created, text);
            this.append(label);
            return created;
          })();

    if (this.control !== input) {
      this.control = input;
      input.type = "radio";
      input.addEventListener("click", () => this.requestSelect());
      input.addEventListener("change", (event) => event.stopPropagation());
      input.addEventListener("keydown", (event) => this.requestNavigation(event));
    }
  }

  private requestSelect(): void {
    if (this.isDisabled()) return;
    this.dispatchEvent(
      new CustomEvent("matt-radio-select", {
        bubbles: true,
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
        detail: { key: event.key, value: this.value },
      }),
    );
  }

  setGroupName(name: string): void {
    if (this.control) this.control.name = name;
  }

  private sync(): void {
    if (!this.control) return;
    this.control.checked = this.hasAttribute("checked");
    this.control.value = this.value;
    this.control.disabled = this.isDisabled();
    this.control.setAttribute("aria-disabled", this.isDisabled() ? "true" : "false");
  }
}
