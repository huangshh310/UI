/**
 * matt-select：跨框架单选选择器。
 * light DOM option 只作为数据层；触发器、listbox、键盘导航与选中状态由 Shadow DOM 统一实现。
 */
import { OverlayController } from "../utils/overlay-controller.js";
import { ListNavigator } from "../utils/list-navigation.js";
import { readSelectOptions, type SelectOptionData } from "./select-options.js";

const styles = `
  :host { color: var(--matt-foreground,#171717); display: inline-block; font-family: var(--matt-font-sans,system-ui,sans-serif); min-inline-size: 180px; }
  [part='trigger'] { align-items: center; background: var(--matt-background,#fff); border: 1px solid var(--matt-border,#d4d4d4); border-radius: 8px; box-sizing: border-box; color: inherit; cursor: pointer; display: flex; font: inherit; inline-size: 100%; justify-content: space-between; min-height: 38px; padding: 0 11px; }
  [part='trigger']:focus-visible { border-color: var(--matt-ring,#4f46e5); box-shadow: 0 0 0 3px color-mix(in srgb,var(--matt-ring,#4f46e5) 24%,transparent); outline: none; }
  [part='trigger']:disabled { cursor: not-allowed; opacity: .5; }
  [part='popup'] { background: var(--matt-background,#fff); border: 1px solid var(--matt-border,#d4d4d4); border-radius: 10px; box-shadow: 0 14px 40px rgb(0 0 0 / .16); box-sizing: border-box; max-height: 240px; min-inline-size: 180px; overflow: auto; padding: 5px; position: fixed; z-index: 1000; }
  [part='popup'][hidden] { display: none; }
  [part='option'] { border-radius: 7px; cursor: default; padding: 8px 9px; }
  [part='option'][data-active='true'] { background: var(--matt-accent,#f5f5f5); }
  [part='option'][aria-selected='true'] { font-weight: 620; }
  [part='option'][aria-disabled='true'] { opacity: .45; }
  .placeholder { color: var(--matt-muted-foreground,#737373); }
`;

export class MattSelect extends HTMLElement {
  static observedAttributes = ["disabled", "label", "open", "placeholder", "value"];
  private trigger?: HTMLButtonElement;
  private valueText?: HTMLSpanElement;
  private popup?: HTMLElement;
  private options: SelectOptionData[] = [];
  private readonly navigator = new ListNavigator(
    () => this.options,
    (index) => {
      this.syncActiveOption(index);
      this.focusActiveOption(index);
    },
  );
  private observer?: MutationObserver;
  private syncQueued = false;
  private readonly overlay = new OverlayController(this, () => this.close(true));

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback(): void {
    this.render();
    this.observer ??= new MutationObserver(() => this.scheduleSync());
    this.observer.observe(this, {
      attributes: true,
      childList: true,
      subtree: true,
      characterData: true,
    });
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
    if (!this.shadowRoot || this.trigger) return;
    this.shadowRoot.innerHTML = `
      <style>${styles}</style>
      <button part="trigger" type="button" aria-haspopup="listbox" aria-expanded="false">
        <span data-part="value"></span><span aria-hidden="true">⌄</span>
      </button>
      <div part="popup" role="listbox" hidden></div>
    `;
    const trigger = this.shadowRoot.querySelector('[part="trigger"]') as HTMLButtonElement | null;
    const popup = this.shadowRoot.querySelector('[part="popup"]') as HTMLElement | null;
    if (!trigger || !popup) return;
    this.trigger = trigger;
    this.valueText = this.shadowRoot.querySelector('[data-part="value"]') ?? undefined;
    this.popup = popup;
    trigger.addEventListener("click", () => this.setOpen(!this.hasAttribute("open")));
    trigger.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        this.setOpen(true);
      }
    });
    popup.addEventListener("click", (event) => this.handleOptionClick(event));
    popup.addEventListener("keydown", (event) => this.handlePopupKeydown(event));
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
    this.options = readSelectOptions(this);
    const open = this.hasAttribute("open");
    this.trigger.disabled = this.hasAttribute("disabled");
    this.trigger.setAttribute("aria-expanded", open ? "true" : "false");
    this.trigger.setAttribute("aria-label", this.getAttribute("label") ?? "选择");
    this.popup.setAttribute("aria-label", this.getAttribute("label") ?? "选项");
    this.popup.hidden = !open;
    this.renderValue();
    this.renderOptions();
    if (open) {
      this.ensureActiveOption();
      this.overlay.start();
      this.positionPopup();
    } else {
      this.overlay.stop();
    }
  }

  private renderValue(): void {
    if (!this.valueText) return;
    const selected = this.options.find((option) => option.value === this.value);
    this.valueText.textContent = selected?.label ?? this.getAttribute("placeholder") ?? "选择…";
    this.valueText.classList.toggle("placeholder", !selected);
  }

  private renderOptions(): void {
    if (!this.popup) return;
    this.popup.textContent = "";
    this.options.forEach((option, index) => {
      const item = document.createElement("div");
      item.dataset.value = option.value;
      item.dataset.index = String(index);
      item.dataset.active = index === this.navigator.activeIndex ? "true" : "false";
      item.setAttribute("part", "option");
      item.setAttribute("role", "option");
      item.setAttribute("aria-selected", option.value === this.value ? "true" : "false");
      item.setAttribute("aria-disabled", option.disabled ? "true" : "false");
      item.tabIndex = -1;
      item.textContent = option.label;
      this.popup?.append(item);
    });
  }

  private setOpen(open: boolean): void {
    if (this.hasAttribute("disabled") || open === this.hasAttribute("open")) return;
    if (open) this.setAttribute("open", "");
    else this.removeAttribute("open");
    if (open) this.prepareActiveOption();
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

  private ensureActiveOption(): void {
    this.navigator.ensure();
  }

  private syncActiveOption(index = this.navigator.activeIndex): void {
    this.popup?.querySelectorAll("[data-index]").forEach((item) => {
      const element = item as HTMLElement;
      element.dataset.active = element.dataset.index === String(index) ? "true" : "false";
    });
  }

  private focusActiveOption(index = this.navigator.activeIndex): void {
    (this.popup?.querySelector(`[data-index="${index}"]`) as HTMLElement | null)?.focus();
  }

  private handleOptionClick(event: MouseEvent): void {
    const item = (event.target as HTMLElement).closest("[data-value]") as HTMLElement | null;
    if (!item) return;
    this.selectIndex(Number(item.dataset.index));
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
      this.renderValue();
      this.renderOptions();
      this.dispatchEvent(
        new CustomEvent("change", {
          bubbles: true,
          composed: true,
          detail: { value: option.value },
        }),
      );
    }
    this.close(true);
  }

  private positionPopup(): void {
    if (!this.trigger || !this.popup || this.popup.hidden) return;
    const rect = this.trigger.getBoundingClientRect();
    const width = Math.max(rect.width, this.popup.offsetWidth);
    this.popup.style.inlineSize = `${width}px`;
    this.popup.style.insetInlineStart = `${rect.left}px`;
    this.popup.style.insetBlockStart = `${rect.bottom + 6}px`;
  }
}
