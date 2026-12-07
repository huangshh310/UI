/**
 * matt-number-input：SSR-first 的跨框架数值步进输入框。
 * 支持 default / filled / stepper 变体、三档尺寸、边界钳制、键盘步进与增减按钮自动禁用。
 */
import { emitChange, SafeHTMLElement, upgradeProperties } from "../utils/dom.js";
import { bindFormReset, syncNativeFormAttrs } from "../utils/form-control.js";
import { numberAttribute } from "../utils/light-dom.js";

const decimalPlaces = (value: number): number => {
  const text = String(value);
  const dot = text.indexOf(".");
  return dot === -1 ? 0 : text.length - dot - 1;
};

const roundByStep = (value: number, step: number): number => {
  const digits = Math.max(decimalPlaces(step), 0);
  if (digits === 0) return Math.round(value * 1e10) / 1e10;
  return Number(value.toFixed(digits));
};

const optionalBound = (host: HTMLElement, name: string): number | undefined => {
  const raw = host.getAttribute(name);
  if (raw === null || raw.trim() === "") return undefined;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : undefined;
};

const clampNumber = (value: number, min?: number, max?: number): number => {
  let next = value;
  if (min !== undefined && next < min) next = min;
  if (max !== undefined && next > max) next = max;
  return next;
};

const createStepButton = (
  attr: "data-decrement" | "data-increment",
  label: string,
  text: string,
) => {
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute(attr, "");
  button.setAttribute("aria-label", label);
  button.textContent = text;
  return button;
};

const createNumberField = (): HTMLInputElement => {
  const input = document.createElement("input");
  input.type = "text";
  input.inputMode = "decimal";
  return input;
};

export class MattNumberInput extends SafeHTMLElement {
  static observedAttributes = [
    "disabled",
    "invalid",
    "label",
    "max",
    "min",
    "name",
    "readonly",
    "required",
    "size",
    "step",
    "value",
    "variant",
  ];

  private decButton?: HTMLButtonElement;
  private incButton?: HTMLButtonElement;
  private input?: HTMLInputElement;
  private initialValue: string | null = null;
  private unbindReset?: () => void;

  private readonly handleDecrement = (): void => {
    this.stepBy(-1);
  };

  private readonly handleIncrement = (): void => {
    this.stepBy(1);
  };

  private readonly handleInputChange = (event: Event): void => {
    event.stopPropagation();
    const raw = this.input?.value.trim() ?? "";
    const parsed = Number(raw);
    if (!raw || !Number.isFinite(parsed)) {
      this.sync();
      return;
    }
    this.commitValue(parsed, true);
  };

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      this.stepBy(1);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      this.stepBy(-1);
    } else if (event.key === "Home") {
      const min = optionalBound(this, "min");
      if (min !== undefined) {
        event.preventDefault();
        this.commitValue(min, true);
      }
    } else if (event.key === "End") {
      const max = optionalBound(this, "max");
      if (max !== undefined) {
        event.preventDefault();
        this.commitValue(max, true);
      }
    }
  };

  connectedCallback(): void {
    upgradeProperties(this, ["value"]);
    this.ensureStructure();
    if (this.initialValue === null) {
      this.initialValue = this.getAttribute("value") ?? this.input?.defaultValue ?? "0";
      if (this.input && !this.input.hasAttribute("value")) {
        this.input.defaultValue = this.initialValue;
      }
    }
    this.unbindReset?.();
    this.unbindReset = bindFormReset(this, () => {
      this.setAttribute("value", this.initialValue ?? "0");
      this.sync();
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

  set value(next: string) {
    this.setAttribute("value", next);
  }

  private adoptParts(): {
    dec: HTMLButtonElement;
    input: HTMLInputElement;
    inc: HTMLButtonElement;
  } {
    const dec =
      this.querySelector<HTMLButtonElement>("[data-decrement]") ??
      createStepButton("data-decrement", "减少", "−");
    const input = this.querySelector<HTMLInputElement>("input") ?? createNumberField();
    const inc =
      this.querySelector<HTMLButtonElement>("[data-increment]") ??
      createStepButton("data-increment", "增加", "+");

    if (!dec.isConnected) this.prepend(dec);
    if (!input.isConnected) dec.after(input);
    if (!inc.isConnected) this.append(inc);
    return { dec, input, inc };
  }

  private ensureStructure(): void {
    const { dec, input, inc } = this.adoptParts();
    if (this.decButton !== dec) {
      this.decButton = dec;
      dec.addEventListener("click", this.handleDecrement);
    }
    if (this.input !== input) {
      this.input = input;
      input.addEventListener("change", this.handleInputChange);
      input.addEventListener("keydown", this.handleKeyDown);
    }
    if (this.incButton !== inc) {
      this.incButton = inc;
      inc.addEventListener("click", this.handleIncrement);
    }
  }

  private stepBy(direction: 1 | -1): void {
    if (this.hasAttribute("disabled") || this.hasAttribute("readonly")) return;
    const step = numberAttribute(this, "step", 1) || 1;
    const current = this.currentNumericValue();
    const next = roundByStep(current + direction * step, step);
    this.commitValue(next, true);
  }

  private currentNumericValue(): number {
    const raw = this.getAttribute("value") ?? this.input?.value ?? "0";
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  private commitValue(raw: number, emit: boolean): void {
    const min = optionalBound(this, "min");
    const max = optionalBound(this, "max");
    const clamped = clampNumber(raw, min, max);
    const nextText = String(clamped);
    const changed = this.getAttribute("value") !== nextText;

    if (changed) {
      this.setAttribute("value", nextText);
    } else {
      this.sync();
    }
    if (emit && changed) {
      emitChange(this, { value: clamped }, true);
    }
  }

  private syncInputState(
    input: HTMLInputElement,
    text: string,
    disabled: boolean,
    changedAttr?: string,
  ): void {
    if (input.value !== text) input.value = text;
    input.disabled = disabled;
    input.setAttribute("aria-label", this.getAttribute("label") ?? "数值");
    input.toggleAttribute("aria-invalid", this.hasAttribute("invalid"));
    if (this.hasAttribute("invalid")) {
      input.setAttribute("aria-invalid", "true");
    }
    syncNativeFormAttrs(this, input, changedAttr);
  }

  private sync(changedAttr?: string): void {
    if (!this.input || !this.decButton || !this.incButton) return;
    const min = optionalBound(this, "min");
    const max = optionalBound(this, "max");
    const current = clampNumber(this.currentNumericValue(), min, max);
    const disabled = this.hasAttribute("disabled");
    const locked = disabled || this.hasAttribute("readonly");

    this.syncInputState(this.input, String(current), disabled, changedAttr);
    this.decButton.disabled = locked || (min !== undefined && current <= min);
    this.incButton.disabled = locked || (max !== undefined && current >= max);
  }
}
