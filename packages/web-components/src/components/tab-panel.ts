/** matt-tab-panel：标签面板，显隐由 matt-tabs 统一管理。 */
const styles = `:host { display: block; padding-block-start: 12px; } :host([hidden]) { display: none; }`;
export class MattTabPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }
  connectedCallback(): void {
    if (!this.shadowRoot?.innerHTML)
      this.shadowRoot!.innerHTML = `<style>${styles}</style><slot></slot>`;
    this.setAttribute("role", "tabpanel");
  }
  get value(): string {
    return this.getAttribute("value") ?? "";
  }
}
