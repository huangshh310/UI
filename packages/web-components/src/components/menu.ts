/**
 * matt-menu：SSR-first 跨框架动作菜单。
 * trigger/popup/menuitem 可由服务端直接渲染；激活动作后派发 select 与 matt-select、关闭并还回焦点。
 */
import { emitSelect, SafeHTMLElement } from "../utils/dom.js";
import { ListNavigator } from "../utils/list-navigation.js";
import { OverlayController } from "../utils/overlay-controller.js";
import {
  closePopupLayer,
  openPopupLayer,
  PopupPositioner,
  positionFixedPopup,
} from "../utils/popup-positioner.js";
import { readOptionData, type SelectOptionData } from "./select-options.js";

let nextMenuId = 0;

export class MattMenu extends SafeHTMLElement {
  static observedAttributes = ["label", "open"];
  private trigger?: HTMLButtonElement;
  private popup?: HTMLElement;
  private items: SelectOptionData[] = [];
  private readonly navigator = new ListNavigator(
    () => this.items,
    (index) => {
      this.syncActiveItem(index);
      this.focusActiveItem(index);
    },
  );
  private readonly overlay = new OverlayController(this, (reason) =>
    this.close(reason === "escape"),
  );
  private readonly positioner = new PopupPositioner(() => this.positionPopup());

  connectedCallback(): void {
    this.migrateLegacyMarkup();
    this.adoptParts();
    this.sync();
  }

  disconnectedCallback(): void {
    if (this.popup) closePopupLayer(this.popup);
    this.overlay.stop();
    this.positioner.stop();
  }

  attributeChangedCallback(): void {
    this.sync();
  }

  /** 兼容 Shadow DOM 时代的 trigger slot；新公开契约使用 data-trigger/data-popup。 */
  private migrateLegacyMarkup(): void {
    if (this.querySelector(":scope > [data-popup]")) return;
    const legacyTrigger = this.querySelector(":scope > [slot='trigger']");
    const trigger = this.createTrigger(legacyTrigger);
    const popup = document.createElement("div");
    popup.dataset.popup = "";
    for (const child of Array.from(this.children)) {
      if (child instanceof HTMLElement && child.tagName.toLowerCase() === "matt-menu-item") {
        popup.append(child);
      }
    }
    this.replaceChildren(trigger, popup);
  }

  private createTrigger(legacyTrigger: Element | null): HTMLButtonElement {
    if (legacyTrigger instanceof HTMLButtonElement) {
      legacyTrigger.dataset.trigger = "";
      legacyTrigger.removeAttribute("slot");
      return legacyTrigger;
    }
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.dataset.trigger = "";
    if (legacyTrigger) trigger.append(...legacyTrigger.childNodes);
    return trigger;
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
      popup.addEventListener("click", (event) => this.handleItemClick(event));
      popup.addEventListener("keydown", (event) => this.handlePopupKeydown(event));
    }
    this.ensureSemantics();
  }

  private ensureSemantics(): void {
    if (!this.trigger || !this.popup) return;
    if (!this.popup.id) this.popup.id = `matt-menu-popup-${++nextMenuId}`;
    this.trigger.setAttribute("aria-haspopup", "menu");
    this.trigger.setAttribute("aria-controls", this.popup.id);
    this.popup.setAttribute("role", "menu");
    this.itemElements().forEach((item) => {
      item.setAttribute("role", "menuitem");
      item.tabIndex = -1;
    });
  }

  private itemElements(): HTMLElement[] {
    return [...(this.popup?.querySelectorAll("matt-menu-item") ?? [])].filter(
      (item): item is HTMLElement => item instanceof HTMLElement,
    );
  }

  private sync(): void {
    if (!this.popup || !this.trigger) return;
    this.items = readOptionData(this.popup, "matt-menu-item");
    const open = this.hasAttribute("open");
    this.trigger.setAttribute("aria-expanded", open ? "true" : "false");
    this.popup.setAttribute("aria-label", this.getAttribute("label") ?? "菜单");
    this.itemElements().forEach((item) => {
      item.setAttribute("aria-disabled", item.hasAttribute("disabled") ? "true" : "false");
    });
    if (open) {
      openPopupLayer(this.popup);
      this.navigator.reset();
      this.overlay.start();
      this.positioner.start();
      this.positionPopup();
    } else {
      closePopupLayer(this.popup);
      this.overlay.stop();
      this.positioner.stop();
    }
  }

  private setOpen(open: boolean): void {
    if (open === this.hasAttribute("open")) return;
    if (open) this.setAttribute("open", "");
    else this.removeAttribute("open");
  }

  private close(focusTrigger = false): void {
    if (!this.hasAttribute("open")) return;
    this.removeAttribute("open");
    if (focusTrigger) this.trigger?.focus();
  }

  private syncActiveItem(index = this.navigator.activeIndex): void {
    this.itemElements().forEach((item, itemIndex) => {
      item.dataset.active = itemIndex === index ? "true" : "false";
    });
  }

  private focusActiveItem(index = this.navigator.activeIndex): void {
    this.itemElements()[index]?.focus();
  }

  private handleItemClick(event: MouseEvent): void {
    const item = (event.target as HTMLElement).closest("matt-menu-item") as HTMLElement | null;
    const index = item ? this.itemElements().indexOf(item) : -1;
    if (index >= 0) this.activateIndex(index);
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
    emitSelect(this, { value: item.value });
    this.close(true);
  }

  private positionPopup(): void {
    if (!this.trigger || !this.popup) return;
    positionFixedPopup(this.trigger, this.popup);
  }
}
