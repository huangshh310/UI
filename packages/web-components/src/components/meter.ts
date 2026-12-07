/**
 * matt-meter：SSR-first 的跨框架计量元素。
 * meter role 与 aria 值在 light DOM 中可直接被服务端渲染；填充比例通过 CSS 变量同步。
 */
import { SafeHTMLElement } from "../utils/dom.js";
import { numberAttribute, percentInRange } from "../utils/light-dom.js";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export class MattMeter extends SafeHTMLElement {
  static observedAttributes = ["label", "max", "min", "value"];

  private meter?: HTMLDivElement;

  connectedCallback(): void {
    this.ensureStructure();
    this.sync();
  }

  attributeChangedCallback(): void {
    this.sync();
  }

  private ensureStructure(): void {
    const existing = this.querySelector('[role="meter"]');
    if (existing instanceof HTMLDivElement) {
      this.meter = existing;
    } else {
      this.meter = document.createElement("div");
      this.meter.setAttribute("role", "meter");
      this.append(this.meter);
    }
    if (!this.meter.querySelector("[data-fill]")) {
      const fill = document.createElement("div");
      fill.setAttribute("data-fill", "");
      this.meter.append(fill);
    }
  }

  private sync(): void {
    if (!this.meter) return;
    const min = numberAttribute(this, "min", 0);
    const max = numberAttribute(this, "max", 100);
    const value = clamp(numberAttribute(this, "value", 0), min, max);
    this.meter.setAttribute("aria-valuemin", String(min));
    this.meter.setAttribute("aria-valuemax", String(max));
    this.meter.setAttribute("aria-valuenow", String(value));
    this.meter.setAttribute("aria-label", this.getAttribute("label") ?? "计量");
    this.style.setProperty("--matt-meter-percent", `${percentInRange(value, min, max)}%`);
  }
}
