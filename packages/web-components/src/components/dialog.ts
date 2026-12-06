/**
 * matt-dialog：跨框架模态对话框。
 * 优先使用原生 dialog 的顶层渲染与 Escape 关闭能力，公开状态由 open attribute 表达。
 */
const styles = `
  :host { color: var(--matt-foreground,#171717); font-family: var(--matt-font-sans,system-ui,sans-serif); }
  dialog { background: var(--matt-background,#fff); border: 1px solid var(--matt-border,#d4d4d4); border-radius: 14px; box-shadow: 0 24px 70px rgb(0 0 0 / 0.22); color: inherit; max-width: min(430px,calc(100vw - 32px)); padding: 0; }
  dialog::backdrop { background: rgb(0 0 0 / 0.42); }
  .header { align-items: center; border-bottom: 1px solid var(--matt-border,#e5e5e5); display: flex; justify-content: space-between; padding: 15px 18px; }
  .title { font-size: 15px; font-weight: 650; }
  .close { background: transparent; border: 0; border-radius: 7px; color: var(--matt-muted-foreground,#737373); cursor: pointer; font: inherit; inline-size: 28px; block-size: 28px; }
  .close:hover { background: var(--matt-accent,#f5f5f5); color: var(--matt-foreground,#171717); }
  .body { padding: 18px; }
`;

export class MattDialog extends HTMLElement {
  static observedAttributes = ["label", "open"];
  private dialog?: HTMLDialogElement;
  private logicalOpen = false;

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback(): void {
    this.render();
    this.sync();
  }

  attributeChangedCallback(): void {
    this.sync();
  }

  private render(): void {
    if (!this.shadowRoot || this.dialog) return;
    this.shadowRoot.innerHTML = `
      <style>${styles}</style>
      <span data-part="trigger"><slot name="trigger"></slot></span>
      <dialog part="dialog">
        <div class="header">
          <div class="title"><slot name="title"></slot></div>
          <button class="close" data-part="close" type="button" aria-label="关闭对话框">×</button>
        </div>
        <div class="body"><slot></slot></div>
      </dialog>
    `;
    this.dialog = this.shadowRoot.querySelector("dialog") ?? undefined;
    this.shadowRoot
      .querySelector('[data-part="trigger"]')
      ?.addEventListener("click", () => this.openDialog());
    this.shadowRoot
      .querySelector('[data-part="close"]')
      ?.addEventListener("click", () => this.requestClose());
    this.dialog?.addEventListener("close", () => this.finishClose());
  }

  private sync(): void {
    if (!this.dialog) return;
    this.dialog.setAttribute("aria-label", this.getAttribute("label") ?? "对话框");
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
    this.dispatchEvent(
      new CustomEvent("change", { bubbles: true, composed: true, detail: { open: true } }),
    );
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
    this.dispatchEvent(
      new CustomEvent("change", { bubbles: true, composed: true, detail: { open: false } }),
    );
  }

  private showNative(): void {
    if (!this.dialog) return;
    try {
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
