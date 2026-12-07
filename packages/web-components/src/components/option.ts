/** matt-option：matt-select 的 light DOM 数据节点。 */
import { SafeHTMLElement, upgradeProperties } from "../utils/dom.js";

export class MattOption extends SafeHTMLElement {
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
