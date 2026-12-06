/**
 * matt-popover：跨框架非模态浮层。
 * 负责触发开关、简单锚定、外部点击关闭与 Escape 关闭；复杂碰撞翻转仍由后续定位层扩展。
 */
import { OverlayController } from "../utils/overlay-controller.js";

const styles = `
  :host { color: var(--matt-foreground,#171717); display: inline-block; font-family: var(--matt-font-sans,system-ui,sans-serif); }
  [part='trigger'] { display: inline-block; }
  [part='popup'] { background: var(--matt-background,#fff); border: 1px solid var(--matt-border,#d4d4d4); border-radius: 10px; box-shadow: 0 14px 40px rgb(0 0 0 / 0.16); min-inline-size: 160px; padding: 6px; position: fixed; z-index: 1000; }
  [part='popup'][hidden] { display: none; }
`;

export class MattPopover extends HTMLElement {
  static observedAttributes = ["label", "open"];
  private triggerRegion?: HTMLElement;
  private popup?: HTMLElement;
  private readonly overlay = new OverlayController(this, () => this.setOpen(false, true));
  private positioningActive = false;

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback(): void {
    this.render();
    this.sync();
  }

  disconnectedCallback(): void {
    this.overlay.stop();
    this.stopPositioningListeners();
  }

  attributeChangedCallback(): void {
    this.sync();
  }

  private render(): void {
    if (!this.shadowRoot || this.popup) return;
    this.shadowRoot.innerHTML = `
      <style>${styles}</style>
      <span part="trigger"><slot name="trigger"></slot></span>
      <div part="popup" role="dialog" hidden><slot></slot></div>
    `;
    this.triggerRegion = this.shadowRoot.querySelector('[part="trigger"]') ?? undefined;
    this.popup = this.shadowRoot.querySelector('[part="popup"]') ?? undefined;
    this.triggerRegion?.addEventListener("click", () =>
      this.setOpen(!this.hasAttribute("open"), true),
    );
  }

  private setOpen(open: boolean, emit: boolean): void {
    if (open === this.hasAttribute("open")) return;
    if (open) this.setAttribute("open", "");
    else this.removeAttribute("open");
    if (emit) {
      this.dispatchEvent(
        new CustomEvent("change", { bubbles: true, composed: true, detail: { open } }),
      );
    }
  }

  private sync(): void {
    if (!this.popup) return;
    const open = this.hasAttribute("open");
    this.popup.hidden = !open;
    this.popup.setAttribute("aria-label", this.getAttribute("label") ?? "浮层");
    if (open) {
      this.overlay.start();
      this.startPositioningListeners();
      this.positionPopup();
    } else {
      this.overlay.stop();
      this.stopPositioningListeners();
    }
  }

  private startPositioningListeners(): void {
    if (this.positioningActive) return;
    window.addEventListener("resize", this.positionPopup);
    window.addEventListener("scroll", this.positionPopup, true);
    this.positioningActive = true;
  }

  private stopPositioningListeners(): void {
    if (!this.positioningActive) return;
    window.removeEventListener("resize", this.positionPopup);
    window.removeEventListener("scroll", this.positionPopup, true);
    this.positioningActive = false;
  }

  private positionPopup = (): void => {
    if (!this.triggerRegion || !this.popup || this.popup.hidden) return;
    const rect = this.triggerRegion.getBoundingClientRect();
    const width = this.popup.offsetWidth;
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
    this.popup.style.insetInlineStart = `${left}px`;
    this.popup.style.insetBlockStart = `${rect.bottom + 6}px`;
  };
}
