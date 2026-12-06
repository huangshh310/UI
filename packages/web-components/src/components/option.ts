/** matt-option：matt-select 的 light DOM 数据节点。 */
export class MattOption extends HTMLElement {
  get value(): string {
    return this.getAttribute("value") ?? "";
  }
}
