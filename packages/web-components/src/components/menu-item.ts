/** matt-menu-item：matt-menu 的 SSR-first 动作节点。 */
import { SafeHTMLElement, upgradeProperties } from "../utils/dom.js";

export class MattMenuItem extends SafeHTMLElement {
  connectedCallback(): void {
    upgradeProperties(this, ["value"]);
  }

  get value(): string {
    return this.getAttribute("value") ?? "";
  }

  set value(next: string) {
    this.setAttribute("value", String(next ?? ""));
  }
}
