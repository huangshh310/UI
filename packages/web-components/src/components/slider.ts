/**
 * matt-slider：SSR-first 的跨框架滑块。
 * 原生 input[type=range] 保留方向键、指针行为、原生表单提交与 reset；CSS 变量只表达视觉填充比例。
 */
import { SafeHTMLElement, upgradeProperties } from "../utils/dom.js";
import { bindFormReset, syncNativeFormAttrs } from "../utils/form-control.js";
import { adoptOrCreate, numberAttribute, percentInRange } from "../utils/light-dom.js";

export class MattSlider extends SafeHTMLElement {
  static observedAttributes = [
    "disabled",
    "label",
    "max",
    "min",
    "name",
    "required",
    "step",
    "value",
  ];

  private input?: HTMLInputElement;
  private initialValue: string | null = null;
  private unbindReset?: () => void;

  private readonly handleInput = (): void => {
    const value = this.input?.value ?? "0";
    if (this.getAttribute("value") !== value) this.setAttribute("value", value);
    this.syncPercent();
  };

  connectedCallback(): void {
    upgradeProperties(this, ["value"]);
    const input = adoptOrCreate(this, ":scope > input", () => {
      const created = document.createElement("input");
      created.type = "range";
      return created;
    });
    if (this.input !== input) {
      this.input = input;
      input.type = "range";
      input.addEventListener("input", this.handleInput);
    }
    if (this.initialValue === null) {
      this.initialValue = this.getAttribute("value") ?? input.defaultValue ?? "0";
      if (!input.hasAttribute("value")) {
        input.defaultValue = this.initialValue;
      }
    }
    this.unbindReset?.();
    this.unbindReset = bindFormReset(this, () => {
      const next = this.initialValue ?? "0";
      this.setAttribute("value", next);
      if (this.input) this.input.value = next;
      this.syncPercent();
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
    return this.getAttribute("value") ?? "0";
  }

  set value(value: string) {
    this.setAttribute("value", String(value ?? "0"));
  }

  private syncRangeAttributes(input: HTMLInputElement): void {
    input.min = this.getAttribute("min") ?? (input.min || "0");
    input.max = this.getAttribute("max") ?? (input.max || "100");
    input.step = this.getAttribute("step") ?? (input.step || "1");
  }

  private sync(changedAttr?: string): void {
    if (!this.input) return;
    this.syncRangeAttributes(this.input);
    const value = this.getAttribute("value") ?? this.input.value;
    if (this.input.value !== value) this.input.value = value;
    this.input.disabled = this.hasAttribute("disabled");
    this.input.setAttribute("aria-label", this.getAttribute("label") ?? "滑块");
    syncNativeFormAttrs(this, this.input, changedAttr);
    this.syncPercent();
  }

  private syncPercent(): void {
    const min = numberAttribute(this, "min", Number(this.input?.min ?? 0));
    const max = numberAttribute(this, "max", Number(this.input?.max ?? 100));
    const value = Number(this.input?.value ?? this.getAttribute("value") ?? 0);
    this.style.setProperty("--matt-slider-percent", `${percentInRange(value, min, max)}%`);
  }
}
