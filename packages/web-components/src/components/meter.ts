/**
 * matt-meter：跨框架计量元素。
 * 只表达已知范围内的静态用量，不用于表示进行中任务进度。
 */
const styles = `
  :host {
    display: block;
    min-inline-size: 160px;
  }
  .meter {
    background: var(--matt-secondary, #e7e5e4);
    border-radius: 999px;
    block-size: 8px;
    overflow: hidden;
  }
  .fill {
    background: var(--matt-primary, #171717);
    block-size: 100%;
    transition: inline-size 160ms ease-out;
  }
`;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export class MattMeter extends HTMLElement {
  static observedAttributes = ["label", "max", "min", "value"];

  private meter?: HTMLDivElement;
  private fill?: HTMLDivElement;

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

  private render(): void {
    if (!this.shadowRoot || this.meter) return;
    this.shadowRoot.innerHTML = `
      <style>${styles}</style>
      <div class="meter" part="meter" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <div class="fill" part="fill"></div>
      </div>
    `;
    this.meter = this.shadowRoot.querySelector('[part="meter"]') ?? undefined;
    this.fill = this.shadowRoot.querySelector('[part="fill"]') ?? undefined;
    this.sync();
  }

  private sync(): void {
    if (!this.meter || !this.fill) return;
    const min = Number(this.getAttribute("min") ?? 0);
    const max = Number(this.getAttribute("max") ?? 100);
    const value = clamp(Number(this.getAttribute("value") ?? 0), min, max);
    const percent = max === min ? 0 : ((value - min) / (max - min)) * 100;
    this.meter.setAttribute("aria-valuemin", String(min));
    this.meter.setAttribute("aria-valuemax", String(max));
    this.meter.setAttribute("aria-valuenow", String(value));
    this.meter.setAttribute("aria-label", this.getAttribute("label") ?? "计量");
    this.fill.style.inlineSize = `${percent}%`;
  }
}
