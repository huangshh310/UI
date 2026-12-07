/**
 * matt-checkbox：SSR-first 的跨框架复选框。
 * checked attribute 是跨框架状态事实源，内部原生 input 保留浏览器键盘与原生表单语义。
 */
import { SafeHTMLElement, upgradeProperties } from "../utils/dom.js";
import { bindFormReset, syncNativeFormAttrs } from "../utils/form-control.js";
import { adoptOrCreate } from "../utils/light-dom.js";

export class MattCheckbox extends SafeHTMLElement {
  static observedAttributes = ["checked", "disabled", "label", "name", "required", "value"];

  private input?: HTMLInputElement;
  private initialChecked: boolean | null = null;
  private unbindReset?: () => void;

  private readonly handleInputChange = (): void => {
    this.checked = this.input?.checked ?? false;
  };

  private readonly handleHostClick = (event: MouseEvent): void => {
    if (event.target === this && this.hasAttribute("label") && !this.input?.disabled) {
      this.input?.click();
    }
  };

  connectedCallback(): void {
    upgradeProperties(this, ["checked"]);
    this.addEventListener("click", this.handleHostClick);
    const input = adoptOrCreate(this, ":scope > input", () => {
      const created = document.createElement("input");
      created.type = "checkbox";
      return created;
    });
    if (this.input !== input) {
      this.input = input;
      input.type = "checkbox";
      input.addEventListener("change", this.handleInputChange);
    }
    if (this.initialChecked === null) {
      this.initialChecked = this.hasAttribute("checked") || input.defaultChecked;
      input.defaultChecked = this.initialChecked;
    }
    this.unbindReset?.();
    this.unbindReset = bindFormReset(this, () => {
      this.checked = Boolean(this.initialChecked);
    });
    this.sync();
  }

  disconnectedCallback(): void {
    this.removeEventListener("click", this.handleHostClick);
    this.unbindReset?.();
    this.unbindReset = undefined;
  }

  attributeChangedCallback(name: string): void {
    this.sync(name);
  }

  get checked(): boolean {
    return this.hasAttribute("checked");
  }

  set checked(checked: boolean) {
    if (checked) this.setAttribute("checked", "");
    else this.removeAttribute("checked");
  }

  private sync(changedAttr?: string): void {
    if (!this.input) return;
    this.input.checked = this.checked;
    this.input.disabled = this.hasAttribute("disabled");
    const hostVal = this.getAttribute("value");
    if (hostVal !== null) this.input.value = hostVal;
    syncNativeFormAttrs(this, this.input, changedAttr);
    const label = this.getAttribute("label");
    if (label !== null) {
      this.input.setAttribute("aria-label", label);
    } else if (changedAttr === "label") {
      this.input.removeAttribute("aria-label");
    }
  }
}
