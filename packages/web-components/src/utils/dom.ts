/**
 * 自定义元素注册工具。
 * 重复导入入口时保持幂等，避免浏览器因重复 define 抛错。
 */
export function defineElement(name: string, element: CustomElementConstructor): void {
  if (!customElements.get(name)) {
    customElements.define(name, element);
  }
}
