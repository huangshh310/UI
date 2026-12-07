/**
 * matt-select：SSR-first 跨框架单选选择器。
 * trigger、listbox 与原始 matt-option 都由 light DOM 承载；升级后接管表单提交、键盘导航与 Top Layer 定位。
 */
import { emitChange, SafeHTMLElement, upgradeProperties } from "../utils/dom.js";
import { bindFormReset, syncHiddenFormInput } from "../utils/form-control.js";
import { ListNavigator } from "../utils/list-navigation.js";
import { OverlayController } from "../utils/overlay-controller.js";
import {
  closePopupLayer,
  openPopupLayer,
  PopupPositioner,
  positionFixedPopup,
} from "../utils/popup-positioner.js";
import { readSelectOptions, type SelectOptionData } from "./select-options.js";

let nextSelectId = 0;

export class MattSelect extends SafeHTMLElement {
  static observedAttributes = ["disabled", "label", "name", "open", "placeholder", "value"];
  private trigger?: HTMLButtonElement;
  private popup?: HTMLElement;
  private options: SelectOptionData[] = [];
  private observer?: MutationObserver;
  private syncQueued = false;
  private wasOpen = false;
  private initialValue: string | null = null;
  private unbindReset?: () => void;
  private readonly overlay = new OverlayController(this, (reason) =>
    this.close(reason === "escape"),
  );
  private readonly positioner = new PopupPositioner(() => this.positionPopup());
  private readonly navigator = new ListNavigator(
    () => this.options,
    (index) => {
      this.syncActiveOption(index);
      if (this.hasAttribute("open")) this.focusActiveOption(index);
    },
  );

  connectedCallback(): void {
    upgradeProperties(this, ["value"]);
    this.migrateLegacyMarkup();
    this.adoptParts();
    if (this.initialValue === null) this.initialValue = this.getAttribute("value") ?? "";
    this.unbindReset?.();
    this.unbindReset = bindFormReset(this, () => {
      if (this.initialValue) this.setAttribute("value", this.initialValue);
      else this.removeAttribute("value");
      this.sync();
    });
    this.observer ??= new MutationObserver(() => this.scheduleSync());
    this.observer.observe(this, {
      attributes: true,
      attributeFilter: ["value", "disabled"],
      childList: true,
      subtree: true,
      characterData: true,
    });
    this.scheduleSync();
  }

  disconnectedCallback(): void {
    this.observer?.disconnect();
    this.unbindReset?.();
    this.unbindReset = undefined;
    if (this.popup) closePopupLayer(this.popup);
    this.overlay.stop();
    this.positioner.stop();
  }

  attributeChangedCallback(): void {
    if (this.trigger && this.popup) this.sync();
    else this.scheduleSync();
  }

  get value(): string {
    return this.getAttribute("value") ?? "";
  }

  set value(value: string) {
    this.setAttribute("value", String(value ?? ""));
  }

  /** 兼容 Shadow DOM 时代的裸 option 数据节点；新公开契约使用 data-trigger/data-popup。 */
  private migrateLegacyMarkup(): void {
    if (this.querySelector(":scope > [data-popup]")) return;
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.dataset.trigger = "";
    const valueText = document.createElement("span");
    valueText.dataset.value = "";
    const icon = document.createElement("span");
    icon.dataset.icon = "";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "⌄";
    trigger.append(valueText, icon);

    const popup = document.createElement("div");
    popup.dataset.popup = "";
    for (const option of Array.from(this.querySelectorAll(":scope > matt-option"))) {
      popup.append(option);
    }
    this.replaceChildren(trigger, popup);
  }

  private adoptParts(): void {
    const trigger = this.querySelector(":scope > [data-trigger]");
    const popup = this.querySelector(":scope > [data-popup]");
    if (!(trigger instanceof HTMLButtonElement) || !(popup instanceof HTMLElement)) return;
    if (this.trigger !== trigger) {
      this.trigger = trigger;
      trigger.type = "button";
      trigger.addEventListener("click", () => this.setOpen(!this.hasAttribute("open")));
      trigger.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        event.preventDefault();
        this.setOpen(true);
      });
    }
    if (this.popup !== popup) {
      this.popup = popup;
      popup.addEventListener("click", (event) => this.handleOptionClick(event));
      popup.addEventListener("keydown", (event) => this.handlePopupKeydown(event));
    }
    this.ensureSemantics();
  }

  private ensureSemantics(): void {
    if (!this.trigger || !this.popup) return;
    if (!this.popup.id) this.popup.id = `matt-select-listbox-${++nextSelectId}`;
    this.trigger.setAttribute("aria-haspopup", "listbox");
    this.trigger.setAttribute("aria-controls", this.popup.id);
    this.popup.setAttribute("role", "listbox");
  }

  private optionElements(): HTMLElement[] {
    return [...(this.popup?.querySelectorAll("matt-option") ?? [])].filter(
      (option): option is HTMLElement => option instanceof HTMLElement,
    );
  }

  private scheduleSync(): void {
    if (this.syncQueued) return;
    this.syncQueued = true;
    queueMicrotask(() => {
      this.syncQueued = false;
      if (this.isConnected) this.sync();
    });
  }

  private sync(): void {
    if (!this.trigger || !this.popup) return;
    this.options = readSelectOptions(this.popup);
    const open = this.hasAttribute("open");
    this.trigger.disabled = this.hasAttribute("disabled");
    this.trigger.setAttribute("aria-expanded", open ? "true" : "false");
    this.trigger.setAttribute("aria-label", this.getAttribute("label") ?? "选择");
    this.popup.setAttribute("aria-label", this.getAttribute("label") ?? "选项");
    this.syncValue();
    this.syncOptions();
    this.syncOpenState(open);
    syncHiddenFormInput(this, this.value);
    this.observer?.takeRecords();
  }

  private syncOpenState(open: boolean): void {
    if (open) {
      if (this.popup) openPopupLayer(this.popup);
      if (!this.wasOpen) this.prepareActiveOption();
      else this.navigator.ensure();
      this.overlay.start();
      this.positioner.start();
      this.positionPopup();
    } else {
      if (this.popup) closePopupLayer(this.popup);
      this.overlay.stop();
      this.positioner.stop();
    }
    this.wasOpen = open;
  }

  private syncValue(): void {
    if (!this.trigger) return;
    let valueText = this.trigger.querySelector("[data-value]") as HTMLElement | null;
    if (!valueText) {
      valueText = document.createElement("span");
      valueText.dataset.value = "";
      this.trigger.prepend(valueText);
    }
    const selected = this.options.find((option) => option.value === this.value);
    const text = selected?.label ?? this.getAttribute("placeholder") ?? "选择…";
    if (valueText.textContent !== text) valueText.textContent = text;
    const placeholder = selected ? "false" : "true";
    if (valueText.dataset.placeholder !== placeholder) valueText.dataset.placeholder = placeholder;
  }

  private syncOptions(): void {
    this.optionElements().forEach((element, index) => {
      const option = this.options[index];
      if (element.getAttribute("role") !== "option") element.setAttribute("role", "option");
      if (element.tabIndex !== -1) element.tabIndex = -1;
      element.setAttribute("aria-selected", option?.value === this.value ? "true" : "false");
      element.setAttribute("aria-disabled", option?.disabled ? "true" : "false");
      element.dataset.index = String(index);
    });
  }

  private setOpen(open: boolean): void {
    if (this.hasAttribute("disabled") || open === this.hasAttribute("open")) return;
    if (open) this.setAttribute("open", "");
    else this.removeAttribute("open");
  }

  private close(focusTrigger = false): void {
    if (!this.hasAttribute("open")) return;
    this.removeAttribute("open");
    if (focusTrigger) this.trigger?.focus();
  }

  private prepareActiveOption(): void {
    const selected = this.options.findIndex(
      (option) => option.value === this.value && !option.disabled,
    );
    this.navigator.reset(selected);
  }

  private syncActiveOption(index = this.navigator.activeIndex): void {
    this.optionElements().forEach((element, optionIndex) => {
      element.dataset.active = optionIndex === index ? "true" : "false";
    });
  }

  private focusActiveOption(index = this.navigator.activeIndex): void {
    this.optionElements()[index]?.focus();
  }

  private handleOptionClick(event: MouseEvent): void {
    const item = (event.target as HTMLElement).closest("matt-option") as HTMLElement | null;
    const index = item ? this.optionElements().indexOf(item) : -1;
    if (index >= 0) this.selectIndex(index);
  }

  private handlePopupKeydown(event: KeyboardEvent): void {
    if (this.navigator.handleMovementKey(event)) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      this.selectIndex(this.navigator.activeIndex);
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      this.close(true);
      return;
    }
    this.navigator.handleTypeaheadKey(event);
  }

  private selectIndex(index: number): void {
    const option = this.options[index];
    if (!option || option.disabled) return;
    if (this.value !== option.value) {
      this.value = option.value;
      emitChange(this, { value: option.value });
    }
    this.close(true);
  }

  private positionPopup(): void {
    if (!this.trigger || !this.popup) return;
    positionFixedPopup(this.trigger, this.popup, { matchAnchorWidth: true });
  }
}
