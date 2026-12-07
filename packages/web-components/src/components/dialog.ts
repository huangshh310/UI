/**
 * matt-dialog：SSR-first 跨框架模态对话框。
 * trigger 与原生 dialog 可由服务端直接渲染；升级后接管 showModal/close 与事件委托关闭。
 */
import { emitChange, SafeHTMLElement } from "../utils/dom.js";

let nextDialogId = 0;

export class MattDialog extends SafeHTMLElement {
  static observedAttributes = ["label", "open"];
  private dialog?: HTMLDialogElement;
  private logicalOpen = false;
  private trigger?: HTMLButtonElement;

  connectedCallback(): void {
    this.migrateLegacyMarkup();
    this.adoptParts();
    this.sync();
  }

  disconnectedCallback(): void {
    this.logicalOpen = false;
  }

  attributeChangedCallback(): void {
    this.sync();
  }

  /** 兼容 Shadow DOM 时代的 trigger/title slot；新公开契约使用 data-* 结构。 */
  private migrateLegacyMarkup(): void {
    if (this.querySelector(":scope > [data-dialog]")) return;
    const legacyTrigger = this.querySelector(":scope > [slot='trigger']");
    const legacyTitle = this.querySelector(":scope > [slot='title']");
    if (!legacyTrigger && this.childElementCount === 0) return;

    const trigger = this.createTrigger(legacyTrigger);
    const dialog = document.createElement("dialog");
    dialog.dataset.dialog = "";
    const header = document.createElement("div");
    header.dataset.dialogHeader = "";
    const title = document.createElement("h2");
    title.dataset.dialogTitle = "";
    if (legacyTitle) title.append(...legacyTitle.childNodes);
    const close = document.createElement("button");
    close.type = "button";
    close.dataset.close = "";
    close.setAttribute("aria-label", "关闭对话框");
    close.textContent = "×";
    header.append(title, close);
    const body = document.createElement("div");
    body.dataset.dialogBody = "";
    for (const child of Array.from(this.childNodes)) {
      if (child !== trigger && child !== legacyTrigger && child !== legacyTitle) body.append(child);
    }
    dialog.append(header, body);
    this.replaceChildren(trigger, dialog);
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
    const dialog = this.querySelector(":scope > dialog[data-dialog]");
    if (!(trigger instanceof HTMLButtonElement) || !(dialog instanceof HTMLDialogElement)) return;
    if (this.trigger !== trigger) {
      this.trigger = trigger;
      trigger.type = "button";
      trigger.addEventListener("click", () => this.openDialog());
    }
    if (this.dialog !== dialog) {
      this.dialog = dialog;
      dialog.addEventListener("close", () => this.finishClose());
      dialog.addEventListener("click", (event) => {
        const target = event.target instanceof Element ? event.target : null;
        if (target?.closest("[data-close]")) this.requestClose();
      });
    }
    this.ensureRelationships();
  }

  private ensureRelationships(): void {
    if (!this.trigger || !this.dialog) return;
    if (!this.dialog.id) this.dialog.id = `matt-dialog-${++nextDialogId}`;
    this.trigger.setAttribute("aria-haspopup", "dialog");
    this.trigger.setAttribute("aria-controls", this.dialog.id);
  }

  private sync(): void {
    if (!this.dialog) return;
    this.dialog.setAttribute("aria-label", this.getAttribute("label") ?? "对话框");
    this.trigger?.setAttribute("aria-expanded", this.hasAttribute("open") ? "true" : "false");
    if (this.hasAttribute("open") && !this.logicalOpen) {
      this.logicalOpen = true;
      this.showNative();
    } else if (!this.hasAttribute("open") && this.logicalOpen) {
      this.logicalOpen = false;
      this.closeNative();
    }
  }

  private openDialog(): void {
    if (this.logicalOpen) return;
    this.setAttribute("open", "");
    emitChange(this, { open: true });
  }

  private requestClose(): void {
    this.closeNative();
    this.finishClose();
  }

  private finishClose(): void {
    if (!this.logicalOpen) return;
    this.logicalOpen = false;
    if (this.hasAttribute("open")) this.removeAttribute("open");
    this.dialog?.removeAttribute("open");
    emitChange(this, { open: false });
  }

  private showNative(): void {
    if (!this.dialog) return;
    try {
      const isModal = typeof this.dialog.matches === "function" && this.dialog.matches(":modal");
      if (this.dialog.open && !isModal) {
        this.dialog.removeAttribute("open");
      }
      if (!this.dialog.open) this.dialog.showModal();
    } catch {
      this.dialog.setAttribute("open", "");
    }
  }

  private closeNative(): void {
    if (!this.dialog) return;
    try {
      if (this.dialog.open) this.dialog.close();
    } catch {
      this.dialog.removeAttribute("open");
    }
  }
}
