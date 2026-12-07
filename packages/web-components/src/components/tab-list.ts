/** matt-tab-list：页签列表语义容器。 */
import { SafeHTMLElement } from "../utils/dom.js";

export class MattTabList extends SafeHTMLElement {
  connectedCallback(): void {
    this.setAttribute("role", "tablist");
  }
}
