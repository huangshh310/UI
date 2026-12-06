/** matt-tab：单个页签，仅转发选择与导航意图。 */
const styles = `
  :host { display: inline-block; }
  button { background: transparent; border: 0; border-radius: 7px; color: var(--matt-muted-foreground,#737373); cursor: pointer; font: inherit; padding: 7px 11px; }
  button[aria-selected='true'] { background: var(--matt-background,#fff); color: var(--matt-foreground,#171717); box-shadow: 0 1px 3px rgb(0 0 0 / 0.1); }
  button:focus-visible { outline: 2px solid var(--matt-ring,#4f46e5); outline-offset: 2px; }
`;
const keys = new Set(["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"]);

export class MattTab extends HTMLElement {
  static observedAttributes = ["disabled", "selected", "value"];
  private button?: HTMLButtonElement;
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }
  connectedCallback(): void {
    if (this.button) return;
    this.shadowRoot!.innerHTML = `<style>${styles}</style><button role="tab" tabindex="-1"><slot></slot></button>`;
    this.button = this.shadowRoot?.querySelector("button") ?? undefined;
    this.button?.addEventListener("click", () => this.emit("matt-tab-select", {}));
    this.button?.addEventListener("keydown", (event) => {
      if (!keys.has(event.key)) return;
      event.preventDefault();
      this.emit("matt-tab-navigate", { key: event.key });
    });
    this.sync();
  }
  attributeChangedCallback(): void {
    this.sync();
  }
  get value(): string {
    return this.getAttribute("value") ?? "";
  }
  setControlTabIndex(value: number): void {
    this.button?.setAttribute("tabindex", String(value));
  }
  focusControl(): void {
    this.button?.focus();
  }
  private emit(type: string, detail: object): void {
    if (this.hasAttribute("disabled")) return;
    this.dispatchEvent(
      new CustomEvent(type, {
        bubbles: true,
        composed: true,
        detail: { ...detail, value: this.value },
      }),
    );
  }
  private sync(): void {
    this.button?.setAttribute("aria-selected", this.hasAttribute("selected") ? "true" : "false");
  }
}
