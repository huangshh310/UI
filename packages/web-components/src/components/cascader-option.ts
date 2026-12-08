/** matt-cascader-option：matt-cascader 的 light DOM 行数据节点；parent 指针声明层级。 */
import { SafeHTMLElement, upgradeProperties } from "../utils/dom.js";

export class MattCascaderOption extends SafeHTMLElement {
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
