/**
 * matt-radio-group：跨框架单选组。
 * 统一拥有 value、方向键漫游顺序与 change 事件，子 radio 不自行决定选中状态。
 */
import { emitChange, SafeHTMLElement, upgradeProperties } from "../utils/dom.js";
import { bindFormReset } from "../utils/form-control.js";
import { MattRadio } from "./radio.js";

const forwardKeys = new Set(["ArrowDown", "ArrowRight"]);
const backwardKeys = new Set(["ArrowUp", "ArrowLeft"]);

let nextRadioGroupId = 0;

export class MattRadioGroup extends SafeHTMLElement {
  static observedAttributes = ["disabled", "label", "name", "value"];

  private initialized = false;
  private readonly generatedName = `matt-radio-group-${++nextRadioGroupId}`;
  private observer?: MutationObserver;
  private syncQueued = false;
  private initialValue: string | null = null;
  private unbindReset?: () => void;

  connectedCallback(): void {
    upgradeProperties(this, ["value"]);
    this.setAttribute("role", "radiogroup");
    this.syncLabel();
    if (this.initialValue === null) this.initialValue = this.getAttribute("value") ?? "";
    if (!this.initialized) {
      this.addEventListener("matt-radio-select", (event) => {
        const target = event.target as HTMLElement | null;
        if (target?.closest("matt-radio-group") !== this) return;
        const value = (event as CustomEvent<{ value: string }>).detail.value;
        this.selectValue(value);
      });
      this.addEventListener("matt-radio-navigate", (event) => {
        const target = event.target as HTMLElement | null;
        if (target?.closest("matt-radio-group") !== this) return;
        const detail = (event as CustomEvent<{ key: string; value: string }>).detail;
        this.navigate(detail.value, detail.key);
      });
      this.initialized = true;
    }
    this.unbindReset?.();
    this.unbindReset = bindFormReset(this, () => {
      if (this.initialValue) this.setAttribute("value", this.initialValue);
      else this.removeAttribute("value");
      this.syncRadios();
    });
    this.observer ??= new MutationObserver(() => this.scheduleSync());
    this.observer.observe(this, { childList: true });
    this.scheduleSync();
  }

  disconnectedCallback(): void {
    this.observer?.disconnect();
    this.observer = undefined;
    this.unbindReset?.();
    this.unbindReset = undefined;
  }

  attributeChangedCallback(): void {
    this.syncLabel();
    this.scheduleSync();
  }

  get value(): string {
    return this.getAttribute("value") ?? "";
  }

  set value(value: string) {
    this.setAttribute("value", value);
  }

  private radios(): MattRadio[] {
    return [...this.querySelectorAll("matt-radio")].filter(
      (radio): radio is MattRadio =>
        radio instanceof MattRadio && radio.closest("matt-radio-group") === this,
    );
  }

  private scheduleSync(): void {
    if (this.syncQueued) return;
    this.syncQueued = true;
    queueMicrotask(() => {
      this.syncQueued = false;
      if (this.isConnected) this.syncRadios();
    });
  }

  private syncLabel(): void {
    this.setAttribute("aria-label", this.getAttribute("label") ?? "单选组");
  }

  private selectValue(value: string): void {
    if (this.hasAttribute("disabled")) return;
    const radio = this.radios().find((item) => item.value === value);
    if (!radio || radio.hasAttribute("disabled") || this.value === value) return;
    this.value = value;
    this.syncRadios();
    emitChange(this, { value }, true);
  }

  private navigate(currentValue: string, key: string): void {
    const enabled = this.radios().filter((radio) => !radio.hasAttribute("disabled"));
    if (!enabled.length || this.hasAttribute("disabled")) return;
    const currentIndex = Math.max(
      0,
      enabled.findIndex((radio) => radio.value === currentValue),
    );
    let nextIndex = currentIndex;
    if (forwardKeys.has(key)) nextIndex = (currentIndex + 1) % enabled.length;
    if (backwardKeys.has(key)) nextIndex = (currentIndex - 1 + enabled.length) % enabled.length;
    if (key === "Home") nextIndex = 0;
    if (key === "End") nextIndex = enabled.length - 1;
    const next = enabled[nextIndex];
    if (!next) return;
    next.focusControl();
    this.selectValue(next.value);
  }

  private groupName(): string {
    const explicit = this.getAttribute("name");
    if (explicit) return explicit;
    const ssrName = this.querySelector("input[type='radio']")?.getAttribute("name");
    return ssrName || this.generatedName;
  }

  private syncRadios(): void {
    const radios = this.radios();
    if (!radios.length) return;
    const groupDisabled = this.hasAttribute("disabled");
    const selected = radios.find(
      (radio) => radio.value === this.value && !radio.hasAttribute("disabled"),
    );
    const firstEnabled = radios.find((radio) => !radio.hasAttribute("disabled"));
    for (const radio of radios) {
      const checked = radio.value === this.value;
      if (checked) radio.setAttribute("checked", "");
      else radio.removeAttribute("checked");
      radio.setGroupDisabled(groupDisabled);
      radio.setGroupName(this.groupName());
      const tabStop = selected ? radio === selected : radio === firstEnabled;
      radio.setControlTabIndex(tabStop && !groupDisabled ? 0 : -1);
    }
  }
}
