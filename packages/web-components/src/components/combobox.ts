/**
 * matt-combobox：SSR-first 跨框架可过滤单选组合框。
 * 焦点稳定留在输入框，列表高亮通过 aria-activedescendant 表达。
 */
import { ListNavigator } from "../utils/list-navigation.js";
import { OverlayController } from "../utils/overlay-controller.js";
import { PopupPositioner } from "../utils/popup-positioner.js";
import { readSelectOptions, type SelectOptionData } from "./select-options.js";

let nextComboboxId = 0;

interface OptionRecord {
  element: HTMLElement;
  option: SelectOptionData;
}

export class MattCombobox extends HTMLElement {
  static observedAttributes = ["disabled", "label", "open", "placeholder", "value"];
  private input?: HTMLInputElement;
  private popup?: HTMLElement;
  private options: SelectOptionData[] = [];
  private query = "";
  private inputEdited = false;
  private syncQueued = false;
  private observer?: MutationObserver;
  private readonly instanceId = `matt-combobox-${nextComboboxId++}`;
  private readonly navigator = new ListNavigator(
    () => this.visibleRecords().map((record) => record.option),
    (index) => this.syncActiveOption(index),
  );
  private readonly overlay = new OverlayController(this, () => this.close(false));
  private readonly positioner = new PopupPositioner(() => this.positionPopup());

  connectedCallback(): void {
    this.migrateLegacyMarkup();
    this.adoptParts();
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
    this.overlay.stop();
    this.positioner.stop();
  }

  attributeChangedCallback(): void {
    if (this.input && this.popup) this.sync();
    else this.scheduleSync();
  }

  get value(): string {
    return this.getAttribute("value") ?? "";
  }

  set value(value: string) {
    this.setAttribute("value", value);
  }

  /** 兼容 Shadow DOM 时代的裸 option 数据节点；新公开契约使用 data-input/data-popup。 */
  private migrateLegacyMarkup(): void {
    if (this.querySelector(":scope > [data-popup]")) return;
    const input = document.createElement("input");
    input.dataset.input = "";
    const popup = document.createElement("div");
    popup.dataset.popup = "";
    for (const option of Array.from(this.querySelectorAll(":scope > matt-option"))) {
      popup.append(option);
    }
    const empty = document.createElement("div");
    empty.dataset.empty = "";
    empty.hidden = true;
    empty.textContent = "没有匹配项";
    popup.append(empty);
    this.replaceChildren(input, popup);
  }

  private adoptParts(): void {
    const input = this.querySelector(":scope > [data-input]");
    const popup = this.querySelector(":scope > [data-popup]");
    if (!(input instanceof HTMLInputElement) || !(popup instanceof HTMLElement)) return;
    if (this.input !== input) {
      this.input = input;
      input.addEventListener("input", () => this.handleInput());
      input.addEventListener("focus", () => this.setOpen(true));
      input.addEventListener("keydown", (event) => this.handleInputKeydown(event));
    }
    if (this.popup !== popup) {
      this.popup = popup;
      popup.addEventListener("mousedown", (event) => event.preventDefault());
      popup.addEventListener("click", (event) => this.handleOptionClick(event));
    }
    this.ensureSemantics();
  }

  private ensureSemantics(): void {
    if (!this.input || !this.popup) return;
    if (!this.popup.id) this.popup.id = `${this.instanceId}-listbox`;
    this.input.setAttribute("role", "combobox");
    this.input.setAttribute("aria-autocomplete", "list");
    this.input.setAttribute("aria-controls", this.popup.id);
    this.popup.setAttribute("role", "listbox");
    this.optionElements().forEach((option, index) => {
      if (!option.id) option.id = `${this.instanceId}-option-${index}`;
      option.setAttribute("role", "option");
    });
    this.emptyElement()?.setAttribute("aria-live", "polite");
  }

  private optionElements(): HTMLElement[] {
    return [...(this.popup?.querySelectorAll("matt-option") ?? [])].filter(
      (option): option is HTMLElement => option instanceof HTMLElement,
    );
  }

  private emptyElement(): HTMLElement | null {
    return this.popup?.querySelector("[data-empty]") ?? null;
  }

  private records(): OptionRecord[] {
    return this.optionElements().map((element, index) => ({
      element,
      option: this.options[index] ?? { value: "", label: "", disabled: false },
    }));
  }

  private normalizedQuery(): string {
    return this.query.trim().toLocaleLowerCase();
  }

  private visibleRecords(): OptionRecord[] {
    const query = this.normalizedQuery();
    if (!query) return this.records();
    return this.records().filter(({ option }) => option.label.toLocaleLowerCase().includes(query));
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
    if (!this.input || !this.popup) return;
    this.options = readSelectOptions(this.popup);
    this.syncInputState();
    this.syncOptions();
    this.syncOpenState();
  }

  private syncInputState(): void {
    if (!this.input) return;
    this.input.placeholder = this.getAttribute("placeholder") ?? "搜索…";
    this.input.disabled = this.hasAttribute("disabled");
    this.input.setAttribute("aria-label", this.getAttribute("label") ?? "组合框");
    const selected = this.options.find((option) => option.value === this.value);
    if (selected && !this.inputEdited && this.input.value !== selected.label) {
      this.input.value = selected.label;
    }
  }

  private syncOptions(): void {
    const query = this.normalizedQuery();
    const visible = this.visibleRecords();
    for (const { element, option } of this.records()) {
      const matches = !query || option.label.toLocaleLowerCase().includes(query);
      element.hidden = !matches;
      element.setAttribute("aria-selected", option.value === this.value ? "true" : "false");
      element.setAttribute("aria-disabled", option.disabled ? "true" : "false");
    }
    const empty = this.emptyElement();
    if (empty) empty.hidden = visible.length > 0;
    if (!visible[this.navigator.activeIndex]) this.navigator.clear();
  }

  private syncOpenState(): void {
    if (!this.input || !this.popup) return;
    const open = this.hasAttribute("open");
    this.input.setAttribute("aria-expanded", open ? "true" : "false");
    this.popup.hidden = !open;
    if (open) {
      this.overlay.start();
      this.positioner.start();
      this.positionPopup();
    } else {
      this.input.removeAttribute("aria-activedescendant");
      this.overlay.stop();
      this.positioner.stop();
    }
  }

  private handleInput(): void {
    if (!this.input) return;
    this.query = this.input.value;
    this.inputEdited = true;
    this.navigator.clear();
    this.setOpen(true);
    this.sync();
  }

  private setOpen(open: boolean): void {
    if (this.hasAttribute("disabled") || open === this.hasAttribute("open")) return;
    if (open) this.setAttribute("open", "");
    else this.removeAttribute("open");
  }

  private close(focusInput: boolean): void {
    if (!this.hasAttribute("open")) return;
    this.removeAttribute("open");
    if (focusInput) this.input?.focus();
  }

  private handleInputKeydown(event: KeyboardEvent): void {
    if (!this.hasAttribute("open") && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      this.setOpen(true);
      event.preventDefault();
      return;
    }
    if (this.navigator.handleMovementKey(event)) return;
    if (event.key === "Enter") {
      event.preventDefault();
      this.selectIndex(this.navigator.activeIndex);
    } else if (event.key === "Escape") {
      event.preventDefault();
      this.close(true);
    }
  }

  private handleOptionClick(event: MouseEvent): void {
    const item = (event.target as HTMLElement).closest("matt-option") as HTMLElement | null;
    const index = this.visibleRecords().findIndex((record) => record.element === item);
    if (index >= 0) this.selectIndex(index);
  }

  private selectIndex(index: number): void {
    const record = this.visibleRecords()[index];
    if (!record || record.option.disabled || !this.input) return;
    this.query = record.option.label;
    this.input.value = record.option.label;
    this.inputEdited = false;
    if (this.value !== record.option.value) {
      this.value = record.option.value;
      this.dispatchEvent(
        new CustomEvent("change", { bubbles: true, detail: { value: record.option.value } }),
      );
    }
    this.close(false);
  }

  private syncActiveOption(index: number): void {
    let activeId = "";
    this.visibleRecords().forEach(({ element }, optionIndex) => {
      const active = optionIndex === index;
      element.dataset.active = active ? "true" : "false";
      if (active) activeId = element.id;
    });
    if (activeId) this.input?.setAttribute("aria-activedescendant", activeId);
    else this.input?.removeAttribute("aria-activedescendant");
  }

  private positionPopup(): void {
    if (!this.input || !this.popup || this.popup.hidden) return;
    const rect = this.input.getBoundingClientRect();
    this.popup.style.inlineSize = `${rect.width}px`;
    this.popup.style.insetInlineStart = `${rect.left}px`;
    this.popup.style.insetBlockStart = `${rect.bottom + 6}px`;
  }
}
