/**
 * matt-textarea：SSR-first 的跨框架多行输入。
 * 原生 textarea 保留多行编辑、输入法、表单提交与 reset 行为，host 只同步跨框架状态。
 */
import { SafeHTMLElement, upgradeProperties } from "../utils/dom.js";
import { bindFormReset, syncNativeFormAttrs } from "../utils/form-control.js";
import { adoptOrCreate } from "../utils/light-dom.js";

export class MattTextarea extends SafeHTMLElement {
  static observedAttributes = [
    "disabled",
    "name",
    "placeholder",
    "readonly",
    "required",
    "rows",
    "value",
  ];

  private textarea?: HTMLTextAreaElement;
  private initialValue: string | null = null;
  private unbindReset?: () => void;

  private readonly handleInput = (): void => {
    const value = this.textarea?.value ?? "";
    if (this.getAttribute("value") !== value) this.setAttribute("value", value);
  };

  connectedCallback(): void {
    upgradeProperties(this, ["value"]);
    const textarea = adoptOrCreate(this, ":scope > textarea", () =>
      document.createElement("textarea"),
    );
    if (this.textarea !== textarea) {
      this.textarea = textarea;
      textarea.addEventListener("input", this.handleInput);
    }
    if (this.initialValue === null) {
      this.initialValue = this.getAttribute("value") ?? textarea.defaultValue ?? "";
      if (!textarea.defaultValue && this.initialValue) {
        textarea.defaultValue = this.initialValue;
      }
    }
    this.unbindReset?.();
    this.unbindReset = bindFormReset(this, () => {
      const next = this.initialValue ?? "";
      this.setAttribute("value", next);
      if (this.textarea) this.textarea.value = next;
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
    if (!this.textarea) return;
    const rawValue = this.getAttribute("value");
    const value = rawValue !== null ? rawValue : changedAttr === "value" ? "" : this.textarea.value;
    if (this.textarea.value !== value) this.textarea.value = value;
    this.textarea.placeholder = this.getAttribute("placeholder") ?? this.textarea.placeholder;
    this.textarea.rows = Number(this.getAttribute("rows") ?? (this.textarea.rows || 4));
    this.textarea.disabled = this.hasAttribute("disabled");
    syncNativeFormAttrs(this, this.textarea, changedAttr);
  }
}
