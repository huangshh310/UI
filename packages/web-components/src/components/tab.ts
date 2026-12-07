/** matt-tab：SSR-first 单个页签，仅转发选择与导航意图。 */
import { SafeHTMLElement, upgradeProperties } from "../utils/dom.js";

const keys = new Set(["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"]);

export class MattTab extends SafeHTMLElement {
  static observedAttributes = ["disabled", "selected", "value"];
  private button?: HTMLButtonElement;

  connectedCallback(): void {
    upgradeProperties(this, ["value"]);
    this.adoptButton();
    this.sync();
  }

  attributeChangedCallback(): void {
    this.sync();
  }

  get value(): string {
    return this.getAttribute("value") ?? "";
  }

  set value(next: string) {
    this.setAttribute("value", String(next ?? ""));
  }

  get control(): HTMLButtonElement | undefined {
    return this.button;
  }

  setControlTabIndex(value: number): void {
    this.button?.setAttribute("tabindex", String(value));
  }

  focusControl(): void {
    this.button?.focus();
  }

  /** 优先接管 SSR button；旧裸文本写法在客户端补最小结构 */
  private adoptButton(): void {
    const existing = this.querySelector(":scope > button[role='tab']");
    const button =
      existing instanceof HTMLButtonElement
        ? existing
        : (() => {
            const created = document.createElement("button");
            created.type = "button";
            created.setAttribute("role", "tab");
            while (this.firstChild) created.append(this.firstChild);
            this.append(created);
            return created;
          })();
    if (this.button !== button) {
      this.button = button;
      button.type = "button";
      button.addEventListener("click", () => this.emit("matt-tab-select", {}));
      button.addEventListener("keydown", (event) => {
        if (!keys.has(event.key)) return;
        event.preventDefault();
        this.emit("matt-tab-navigate", { key: event.key });
      });
    }
  }

  private emit(type: string, detail: object): void {
    if (this.hasAttribute("disabled")) return;
    this.dispatchEvent(
      new CustomEvent(type, {
        bubbles: true,
        detail: { ...detail, value: this.value },
      }),
    );
  }

  private sync(): void {
    if (!this.button) return;
    this.button.setAttribute("aria-selected", this.hasAttribute("selected") ? "true" : "false");
    this.button.disabled = this.hasAttribute("disabled");
  }
}
