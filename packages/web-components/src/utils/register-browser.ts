/**
 * 浏览器端动态注册工具。
 * 本模块不引用 DOM 类型值，因此可安全进入 SSR/Node 模块图；
 * 默认仅注册核心元素，480 个扩展画廊元素按需通过 @matt-ui/web-components/ux 加载。
 */
export const registerBrowserElements = async (): Promise<void> => {
  if (
    typeof window === "undefined" ||
    typeof HTMLElement === "undefined" ||
    typeof customElements === "undefined"
  ) {
    return;
  }
  const { registerMattElements } = await import("../index.js");
  registerMattElements();
};
