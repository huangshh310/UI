/** matt-menu-item：matt-menu 的 SSR-first 动作节点。 */
export class MattMenuItem extends HTMLElement {
  get value(): string {
    return this.getAttribute("value") ?? "";
  }
}
