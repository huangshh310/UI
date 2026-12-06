/** matt-menu-item：matt-menu 的 light DOM 动作数据节点。 */
export class MattMenuItem extends HTMLElement {
  get value(): string {
    return this.getAttribute("value") ?? "";
  }
}
