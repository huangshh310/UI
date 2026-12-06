/**
 * matt-menu：跨框架动作菜单。
 * 菜单不维护表单值；激活动作后派发 select、关闭并还回触发器焦点。
 */
import { OverlayController } from "../utils/overlay-controller.js";
import { ListNavigator } from "../utils/list-navigation.js";
import { readOptionData, type SelectOptionData } from "./select-options.js";

const styles = `
  :host { color: var(--matt-foreground,#171717); display: inline-block; font-family: var(--matt-font-sans,system-ui,sans-serif); }
  [part='trigger'] { display: inline-block; }
  [part='popup'] { background: var(--matt-background,#fff); border: 1px solid var(--matt-border,#d4d4d4); border-radius: 10px; box-shadow: 0 14px 40px rgb(0 0 0 / .16); max-height: 260px; min-inline-size: 180px; overflow: auto; padding: 5px; position: fixed; z-index: 1000; }
  [part='popup'][hidden] { display: none; }
  [part='item'] { border-radius: 7px; cursor: default; padding: 8px 9px; }
  [part='item'][data-active='true'] { background: var(--matt-accent,#f5f5f5); }
  [part='item'][aria-disabled='true'] { opacity: .45; }
`;

export class MattMenu extends HTMLElement {
  static observedAttributes = ["label", "open"];
  private triggerRegion?: HTMLElement;
  private popup?: HTMLElement;
  private items: SelectOptionData[] = [];
  private readonly navigator = new ListNavigator(
    () => this.items,
    (index) => {
      this.syncActiveItem(index);
      this.focusActiveItem(index);
    },
  );
  private syncQueued = false;
  private observer?: MutationObserver;
  private readonly overlay = new OverlayController(this, (reason) =>
    this.close(reason === "escape"),
  );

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

  private render(): void {
    if (!this.shadowRoot || this.popup) return;
    this.shadowRoot.innerHTML = `
      <style>${styles}</style>
      <span part="trigger"><slot name="trigger"></slot></span>
      <div part="popup" role="menu" hidden></div>
    `;
    const triggerRegion = this.shadowRoot.querySelector('[part="trigger"]') as HTMLElement | null;
    const popup = this.shadowRoot.querySelector('[part="popup"]') as HTMLElement | null;
    if (!triggerRegion || !popup) return;
    this.triggerRegion = triggerRegion;
    this.popup = popup;
    triggerRegion.addEventListener("click", () => this.setOpen(!this.hasAttribute("open")));
    popup.addEventListener("click", (event) => this.handleItemClick(event));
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
    if (!this.popup) return;
    this.items = readOptionData(this, "matt-menu-item");
    const open = this.hasAttribute("open");
    this.popup.hidden = !open;
    this.popup.setAttribute("aria-label", this.getAttribute("label") ?? "菜单");
    this.renderItems();
    if (open) {
      this.ensureActiveItem();
      this.overlay.start();
      this.positionPopup();
    } else {
      this.overlay.stop();
    }
  }

  private renderItems(): void {
    if (!this.popup) return;
    this.popup.textContent = "";
    this.items.forEach((item, index) => {
      const element = document.createElement("div");
      element.dataset.value = item.value;
      element.dataset.index = String(index);
      element.dataset.active = index === this.navigator.activeIndex ? "true" : "false";
      element.setAttribute("part", "item");
      element.setAttribute("role", "menuitem");
      element.setAttribute("aria-disabled", item.disabled ? "true" : "false");
      element.tabIndex = -1;
      element.textContent = item.label;
      this.popup?.append(element);
    });
  }

  private setOpen(open: boolean): void {
    if (open === this.hasAttribute("open")) return;
    if (open) this.setAttribute("open", "");
    else this.removeAttribute("open");
    if (open) this.prepareActiveItem();
  }

  private close(focusTrigger = false): void {
    if (!this.hasAttribute("open")) return;
    this.removeAttribute("open");
    if (focusTrigger) this.triggerElement()?.focus();
  }

  private triggerElement(): HTMLElement | null {
    return this.querySelector('[slot="trigger"]');
  }

  private prepareActiveItem(): void {
    this.navigator.reset();
  }

  private ensureActiveItem(): void {
    this.navigator.ensure();
  }

  private syncActiveItem(index = this.navigator.activeIndex): void {
    this.popup?.querySelectorAll("[data-index]").forEach((item) => {
      const element = item as HTMLElement;
      element.dataset.active = element.dataset.index === String(index) ? "true" : "false";
    });
  }

  private focusActiveItem(index = this.navigator.activeIndex): void {
    (this.popup?.querySelector(`[data-index="${index}"]`) as HTMLElement | null)?.focus();
  }

  private handleItemClick(event: MouseEvent): void {
    const item = (event.target as HTMLElement).closest("[data-value]") as HTMLElement | null;
    if (item) this.activateIndex(Number(item.dataset.index));
  }

  private handlePopupKeydown(event: KeyboardEvent): void {
    if (this.navigator.handleMovementKey(event)) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      this.activateIndex(this.navigator.activeIndex);
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      this.close(true);
      return;
    }
    this.navigator.handleTypeaheadKey(event);
  }

  private activateIndex(index: number): void {
    const item = this.items[index];
    if (!item || item.disabled) return;
    this.dispatchEvent(
      new CustomEvent("select", { bubbles: true, composed: true, detail: { value: item.value } }),
    );
    this.close(true);
  }

  private positionPopup(): void {
    if (!this.triggerRegion || !this.popup || this.popup.hidden) return;
    const rect = this.triggerRegion.getBoundingClientRect();
    this.popup.style.insetInlineStart = `${rect.left}px`;
    this.popup.style.insetBlockStart = `${rect.bottom + 6}px`;
  }
}
