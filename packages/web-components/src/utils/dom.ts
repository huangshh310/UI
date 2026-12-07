/**
 * 自定义元素注册、SSR 基类与升级前属性还原工具。
 * 重复导入入口时保持幂等；在 Node/SSR 环境下安全退化，不因缺少 DOM 全局对象崩溃。
 */
class SsrBaseElement {
  protected readonly __mattSsr = true;
}

export const SafeHTMLElement: typeof HTMLElement =
  typeof HTMLElement !== "undefined"
    ? HTMLElement
    : (SsrBaseElement as unknown as typeof HTMLElement);

export function defineElement(name: string, element: CustomElementConstructor): void {
  if (typeof customElements === "undefined") return;
  if (!customElements.get(name)) {
    customElements.define(name, element);
  }
}

/** 将自定义元素升级前挂载在实例上的自有属性转交给原型 setter，防止属性遮蔽。 */
export function upgradeProperties(element: HTMLElement, properties: readonly string[]): void {
  const target = element as unknown as Record<string, unknown>;
  for (const prop of properties) {
    if (Object.hasOwn(target, prop)) {
      const value = target[prop];
      delete target[prop];
      target[prop] = value;
    }
  }
}

/** 派发标准 change 与无 React 冲突的 matt-change 自定义事件。 */
export function emitChange<T extends Record<string, unknown>>(
  host: HTMLElement,
  detail: T,
  composed = false,
): void {
  host.dispatchEvent(new CustomEvent("change", { bubbles: true, composed, detail }));
  host.dispatchEvent(new CustomEvent("matt-change", { bubbles: true, composed, detail }));
}

/** 派发标准 select 与无 React 冲突的 matt-select 自定义事件。 */
export function emitSelect<T extends Record<string, unknown>>(
  host: HTMLElement,
  detail: T,
  composed = false,
): void {
  host.dispatchEvent(new CustomEvent("select", { bubbles: true, composed, detail }));
  host.dispatchEvent(new CustomEvent("matt-select", { bubbles: true, composed, detail }));
}
