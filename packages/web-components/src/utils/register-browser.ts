/**
 * 浏览器端动态注册工具。
 * 本模块不引用 DOM 类型值，因此可安全进入 SSR/Node 模块图。
 */
export const registerBrowserElements = async (): Promise<void> => {
  if (typeof window === "undefined") return;
  const { registerMattElements, registerMattUxElements } = await import("../index.js");
  registerMattElements();
  await registerMattUxElements();
};
