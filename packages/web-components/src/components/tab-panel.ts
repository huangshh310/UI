/** matt-tab-panel：SSR-first 标签面板，显隐由 matt-tabs 统一管理。 */
import { SafeHTMLElement, upgradeProperties } from "../utils/dom.js";

export class MattTabPanel extends SafeHTMLElement {
  connectedCallback(): void {
    upgradeProperties(this, ["value"]);
    this.setAttribute("role", "tabpanel");
  }

  get value(): string {
    return this.getAttribute("value") ?? "";
  }

  set value(next: string) {
    this.setAttribute("value", String(next ?? ""));
  }
}
