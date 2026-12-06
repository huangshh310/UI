/**
 * matt-combobox：跨框架可过滤单选组合框。
 * 焦点稳定留在输入框，列表高亮通过 aria-activedescendant 表达。
 */
import { ListNavigator } from "../utils/list-navigation.js";
import { OverlayController } from "../utils/overlay-controller.js";
import { readSelectOptions, type SelectOptionData } from "./select-options.js";

let nextComboboxId = 0;

const styles = `
  :host { color: var(--matt-foreground,#171717); display: inline-block; font-family: var(--matt-font-sans,system-ui,sans-serif); min-inline-size: 220px; }
  input { background: var(--matt-background,#fff); border: 1px solid var(--matt-border,#d4d4d4); border-radius: 8px; box-sizing: border-box; color: inherit; font: inherit; inline-size: 100%; min-height: 38px; outline: none; padding: 0 11px; }
  input:focus-visible { border-color: var(--matt-ring,#4f46e5); box-shadow: 0 0 0 3px color-mix(in srgb,var(--matt-ring,#4f46e5) 24%,transparent); }
  [part='popup'] { background: var(--matt-background,#fff); border: 1px solid var(--matt-border,#d4d4d4); border-radius: 10px; box-shadow: 0 14px 40px rgb(0 0 0 / .16); box-sizing: border-box; max-height: 240px; min-inline-size: 220px; overflow: auto; padding: 5px; position: fixed; z-index: 1000; }
  [part='popup'][hidden] { display: none; }
  [part='option'] { border-radius: 7px; cursor: default; padding: 8px 9px; }
  [part='option'][data-active='true'] { background: var(--matt-accent,#f5f5f5); }
  [part='empty'] { color: var(--matt-muted-foreground,#737373); padding: 12px; text-align: center; }
`;

export class MattCombobox extends HTMLElement {
  static observedAttributes = ["disabled", "label", "open", "placeholder", "value"];
  private input?: HTMLInputElement;
  private popup?: HTMLElement;
  private options: SelectOptionData[] = [];
  private visibleOptions: SelectOptionData[] = [];
  private query = "";
  private syncQueued = false;
  private observer?: MutationObserver;
  private readonly instanceId = `matt-combobox-${nextComboboxId++}`;
  private readonly navigator = new ListNavigator(
    () => this.visibleOptions,
    (index) => this.syncActiveOption(index),
  );
  private readonly overlay = new OverlayController(this, () => this.close(false));

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback(): void {
    this.render();
    this.observer ??= new MutationObserver(() => this.scheduleSync());
    this.observer.observe(this, { attributes: true, childList: true, subtree: true });
    this.scheduleSync();
  }

  disconnectedCallback(): void {
    this.observer?.disconnect();
    this.overlay.stop();
  }

  attributeChangedCallback(): void {
    this.scheduleSync();
  }

  get value(): string {
    return this.getAttribute("value") ?? "";
  }

  set value(value: string) {
    this.setAttribute("value", value);
  }

  private render(): void {
    if (!this.shadowRoot || this.input) return;
    this.shadowRoot.innerHTML = `
      <style>${styles}</style>
      <input part="input" role="combobox" aria-autocomplete="list" aria-expanded="false" />
      <div part="popup" role="listbox" hidden></div>
    `;
    const input = this.shadowRoot.querySelector("input");
    const popup = this.shadowRoot.querySelector('[part="popup"]') as HTMLElement | null;
    if (!input || !popup) return;
    this.input = input;
    this.popup = popup;
    input.addEventListener("input", () => this.handleInput());
    input.addEventListener("focus", () => this.setOpen(true));
    input.addEventListener("keydown", (event) => this.handleInputKeydown(event));
    popup.addEventListener("mousedown", (event) => event.preventDefault());
    popup.addEventListener("click", (event) => this.handleOptionClick(event));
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
    this.options = readSelectOptions(this);
    this.syncInputValue();
    this.input.placeholder = this.getAttribute("placeholder") ?? "搜索…";
    this.input.disabled = this.hasAttribute("disabled");
    this.input.setAttribute("aria-label", this.getAttribute("label") ?? "组合框");
    this.visibleOptions = this.filterOptions();
    this.renderOptions();
    this.syncOpenState();
  }

  private syncInputValue(): void {
    if (!this.input) return;
    const selected = this.options.find((option) => option.value === this.value);
    if (selected && this.input.value !== selected.label && !this.query) {
      this.input.value = selected.label;
    }
  }

  private syncOpenState(): void {
    if (!this.input || !this.popup) return;
    const open = this.hasAttribute("open");
    this.input.setAttribute("aria-expanded", open ? "true" : "false");
    this.popup.hidden = !open;
    if (open) {
      if (!this.visibleOptions[this.navigator.activeIndex]) this.navigator.clear();
      this.overlay.start();
      this.positionPopup();
    } else {
      this.input.removeAttribute("aria-activedescendant");
      this.overlay.stop();
    }
  }

  private filterOptions(): SelectOptionData[] {
    const query = this.query.trim().toLocaleLowerCase();
    if (!query) return this.options;
    return this.options.filter((option) => option.label.toLocaleLowerCase().includes(query));
  }

  private renderOptions(): void {
    if (!this.popup) return;
    this.popup.textContent = "";
    if (!this.visibleOptions.length) {
      const empty = document.createElement("div");
      empty.setAttribute("part", "empty");
      empty.textContent = "没有匹配项";
      this.popup.append(empty);
      return;
    }
    this.visibleOptions.forEach((option, index) => {
      const item = document.createElement("div");
      item.id = `${this.instanceId}-option-${index}`;
      item.dataset.value = option.value;
      item.dataset.index = String(index);
      item.dataset.active = index === this.navigator.activeIndex ? "true" : "false";
      item.setAttribute("part", "option");
      item.setAttribute("role", "option");
      item.setAttribute("aria-selected", option.value === this.value ? "true" : "false");
      item.textContent = option.label;
      this.popup?.append(item);
    });
  }

  private handleInput(): void {
    if (!this.input) return;
    this.query = this.input.value;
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
    const item = (event.target as HTMLElement).closest("[data-index]") as HTMLElement | null;
    if (item) this.selectIndex(Number(item.dataset.index));
  }

  private selectIndex(index: number): void {
    const option = this.visibleOptions[index];
    if (!option || !this.input) return;
    this.query = option.label;
    this.input.value = option.label;
    if (this.value !== option.value) {
      this.value = option.value;
      this.dispatchEvent(
        new CustomEvent("change", {
          bubbles: true,
          composed: true,
          detail: { value: option.value },
        }),
      );
    }
    this.close(false);
  }

  private syncActiveOption(index: number): void {
    let activeId = "";
    this.popup?.querySelectorAll("[data-index]").forEach((item) => {
      const element = item as HTMLElement;
      const active = element.dataset.index === String(index);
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
