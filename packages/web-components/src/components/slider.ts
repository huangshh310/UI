/**
 * matt-slider：跨框架滑块自定义元素。
 * 内部保留原生 input[type=range]，键盘步进与指针行为由浏览器提供。
 */
const styles = `
  :host {
    display: block;
    min-inline-size: 180px;
  }
  input {
    accent-color: var(--matt-primary, #171717);
    inline-size: 100%;
  }
  input:focus-visible {
    outline: 2px solid var(--matt-ring, #4f46e5);
    outline-offset: 3px;
  }
  input:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

export class MattSlider extends HTMLElement {
  static observedAttributes = ["disabled", "label", "max", "min", "step", "value"];

  private input?: HTMLInputElement;

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback(): void {
    this.render();
  }

  attributeChangedCallback(): void {
    this.sync();
  }

  get value(): string {
    return this.getAttribute("value") ?? "0";
  }

  set value(value: string) {
    this.setAttribute("value", value);
  }

  private render(): void {
    if (!this.shadowRoot || this.input) return;
    this.shadowRoot.innerHTML = `<style>${styles}</style><input type="range" />`;
    this.input = this.shadowRoot.querySelector("input") ?? undefined;
    this.input?.addEventListener("input", (event) => {
      const value = this.input?.value ?? "0";
      if (this.getAttribute("value") !== value) this.setAttribute("value", value);
      if (!event.composed) {
        this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
      }
    });
    this.sync();
  }

  private sync(): void {
    if (!this.input) return;
    this.input.min = this.getAttribute("min") ?? "0";
    this.input.max = this.getAttribute("max") ?? "100";
    this.input.step = this.getAttribute("step") ?? "1";
    const value = this.getAttribute("value") ?? "0";
    if (this.input.value !== value) this.input.value = value;
    this.input.disabled = this.hasAttribute("disabled");
    this.input.setAttribute("aria-label", this.getAttribute("label") ?? "滑块");
  }
}
