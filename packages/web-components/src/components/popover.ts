/**
 * matt-popover：SSR-first 跨框架非模态浮层。
 * trigger/popup 可由服务端直接渲染；升级后只接管定位、开关、外部点击与 Escape。
 */
import { OverlayController } from "../utils/overlay-controller.js";
import { PopupPositioner } from "../utils/popup-positioner.js";

let nextId = 0;

export class MattPopover extends HTMLElement {
  static observedAttributes = ["label", "open"];
  private trigger?: HTMLButtonElement;
  private popup?: HTMLElement;
  private readonly overlay = new OverlayController(this, () => this.setOpen(false, true));
  private readonly positioner = new PopupPositioner(() => this.positionPopup());

  connectedCallback(): void {
    this.migrateLegacyMarkup();
    this.adoptParts();
    this.sync();
  }

  disconnectedCallback(): void {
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
    if (emit) {
      this.dispatchEvent(new CustomEvent("change", { bubbles: true, detail: { open } }));
    }
  }

  private sync(): void {
    if (!this.popup || !this.trigger) return;
    const open = this.hasAttribute("open");
    this.trigger.setAttribute("aria-expanded", open ? "true" : "false");
    this.popup.hidden = !open;
    this.popup.setAttribute("aria-label", this.getAttribute("label") ?? "浮层");
    if (open) {
      this.overlay.start();
      this.positioner.start();
      this.positionPopup();
    } else {
      this.overlay.stop();
      this.positioner.stop();
    }
  }

  private positionPopup = (): void => {
    if (!this.trigger || !this.popup || this.popup.hidden) return;
    const rect = this.trigger.getBoundingClientRect();
    const width = this.popup.offsetWidth;
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
    this.popup.style.insetInlineStart = `${left}px`;
    this.popup.style.insetBlockStart = `${rect.bottom + 6}px`;
  };
}
