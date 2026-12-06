/** matt-tab-list：页签列表语义容器。 */
export class MattTabList extends HTMLElement {
  connectedCallback(): void {
    this.setAttribute("role", "tablist");
  }
}
