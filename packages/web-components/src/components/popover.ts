/**
 * matt-popover：SSR-first 跨框架非模态浮层。
 * trigger/popup 可由服务端直接渲染；升级后接管 Top Layer 物理定位、开关、外部点击与 Escape。
 */
import { emitChange, SafeHTMLElement } from "../utils/dom.js";
import { OverlayController } from "../utils/overlay-controller.js";
import {
  closePopupLayer,
  openPopupLayer,
  PopupPositioner,
  positionFixedPopup,
} from "../utils/popup-positioner.js";

let nextId = 0;

export class MattPopover extends SafeHTMLElement {
  static observedAttributes = ["label", "open"];
  private trigger?: HTMLButtonElement;
  private popup?: HTMLElement;
  private readonly overlay = new OverlayController(this, (reason) => {
    this.setOpen(false, true);
    if (reason === "escape") this.trigger?.focus();
  });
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

  /** 兼容 Shadow DOM 时代的 trigger slot；新公开契约使用 data-trigger/data-popup */
  private migrateLegacyMarkup(): void {
    if (this.querySelector(":scope > [data-trigger]")) return;
    const legacyTrigger = this.querySelector(":scope > [slot='trigger']");
    if (!legacyTrigger && this.childElementCount === 0) return;

    const trigger =
      legacyTrigger instanceof HTMLButtonElement
        ? legacyTrigger
        : (() => {
            const created = document.createElement("button");
            created.type = "button";
            if (legacyTrigger) created.append(...legacyTrigger.childNodes);
            return created;
          })();
    trigger.type = "button";
    trigger.dataset.trigger = "";
    trigger.removeAttribute("slot");

    const popup = document.createElement("div");
    popup.dataset.popup = "";
    for (const child of Array.from(this.childNodes)) {
      if (child !== trigger) popup.append(child);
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
      trigger.addEventListener("click", () => this.setOpen(!this.hasAttribute("open"), true));
    }
    this.popup = popup;
    this.ensureRelationships();
  }

  private ensureRelationships(): void {
    if (!this.trigger || !this.popup) return;
    if (!this.popup.id) this.popup.id = `matt-popover-popup-${++nextId}`;
    this.trigger.setAttribute("aria-haspopup", "dialog");
    this.trigger.setAttribute("aria-controls", this.popup.id);
    this.popup.setAttribute("role", "dialog");
  }

  private setOpen(open: boolean, emit: boolean): void {
    if (open === this.hasAttribute("open")) return;
    if (open) this.setAttribute("open", "");
    else this.removeAttribute("open");
    if (emit) emitChange(this, { open });
  }

  private sync(): void {
    if (!this.popup || !this.trigger) return;
    const open = this.hasAttribute("open");
    this.trigger.setAttribute("aria-expanded", open ? "true" : "false");
    this.popup.setAttribute("aria-label", this.getAttribute("label") ?? "浮层");
    if (open) {
      openPopupLayer(this.popup);
      this.overlay.start();
      this.positioner.start();
      this.positionPopup();
    } else {
      closePopupLayer(this.popup);
      this.overlay.stop();
      this.positioner.stop();
    }
  }

  private positionPopup = (): void => {
    if (!this.trigger || !this.popup) return;
    positionFixedPopup(this.trigger, this.popup);
  };
}
