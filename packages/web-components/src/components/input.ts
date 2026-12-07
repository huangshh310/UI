/**
 * matt-input：SSR-first 的跨框架单行输入。
 * host attributes 是跨框架配置事实源，内部原生 input 保留输入法、表单提交与 reset 行为。
 */
import { SafeHTMLElement, upgradeProperties } from "../utils/dom.js";
import { bindFormReset, syncNativeFormAttrs } from "../utils/form-control.js";
import { adoptOrCreate } from "../utils/light-dom.js";

export class MattInput extends SafeHTMLElement {
  static observedAttributes = [
    "disabled",
    "name",
    "placeholder",
    "readonly",
    "required",
    "type",
    "value",
  ];

  private input?: HTMLInputElement;
  private initialValue: string | null = null;
  private unbindReset?: () => void;

  private readonly handleInput = (): void => {
    const value = this.input?.value ?? "";
    if (this.getAttribute("value") !== value) this.setAttribute("value", value);
  };

  connectedCallback(): void {
    upgradeProperties(this, ["value"]);
    const input = adoptOrCreate(this, ":scope > input", () => document.createElement("input"));
    if (this.input !== input) {
      this.input = input;
      input.addEventListener("input", this.handleInput);
    }
    if (this.initialValue === null) {
      this.initialValue = this.getAttribute("value") ?? input.defaultValue ?? "";
      if (!input.hasAttribute("value") && this.initialValue) {
        input.defaultValue = this.initialValue;
      }
    }
    this.unbindReset?.();
    this.unbindReset = bindFormReset(this, () => {
      const next = this.initialValue ?? "";
      this.setAttribute("value", next);
      if (this.input) this.input.value = next;
    });
    this.sync();
  }

  disconnectedCallback(): void {
    this.unbindReset?.();
    this.unbindReset = undefined;
  }

  attributeChangedCallback(name: string): void {
    this.sync(name);
  }

  get value(): string {
    return this.getAttribute("value") ?? "";
  }

  set value(value: string) {
    this.setAttribute("value", String(value ?? ""));
  }

  private sync(changedAttr?: string): void {
    if (!this.input) return;
    const rawValue = this.getAttribute("value");
    const value = rawValue !== null ? rawValue : changedAttr === "value" ? "" : this.input.value;
    if (this.input.value !== value) this.input.value = value;
    this.input.placeholder = this.getAttribute("placeholder") ?? this.input.placeholder;
    this.input.type = this.getAttribute("type") ?? this.input.getAttribute("type") ?? "text";
    this.input.disabled = this.hasAttribute("disabled");
    syncNativeFormAttrs(this, this.input, changedAttr);
  }
}
