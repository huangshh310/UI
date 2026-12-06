/** matt-tab-panel：SSR-first 标签面板，显隐由 matt-tabs 统一管理。 */
export class MattTabPanel extends HTMLElement {
  connectedCallback(): void {
    this.setAttribute("role", "tabpanel");
  }

  get value(): string {
    return this.getAttribute("value") ?? "";
  }
}
