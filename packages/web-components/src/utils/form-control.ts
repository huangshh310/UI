/**
 * 跨框架自定义元素的表单参与工具：
 * 1. 为原生输入包装件同步 name / required / readonly；
 * 2. 为非原生控件在 Light DOM 维护同步的 hidden input 以支持原生 FormData 提交；
 * 3. 绑定所属 <form> 的 reset 事件以还原初始值。
 */

export const syncNativeFormAttrs = (
  host: HTMLElement,
  control: HTMLInputElement | HTMLTextAreaElement,
  changedAttr?: string,
): void => {
  const name = host.getAttribute("name");
  if (name !== null) control.name = name;
  else if (changedAttr === "name") control.removeAttribute("name");

  if (host.hasAttribute("required")) control.required = true;
  else if (changedAttr === "required") control.required = false;

  if (host.hasAttribute("readonly")) control.readOnly = true;
  else if (changedAttr === "readonly") control.readOnly = false;
};

export const syncHiddenFormInput = (host: HTMLElement, value: string | null): void => {
  const name = host.getAttribute("name");
  const disabled = host.hasAttribute("disabled");
  const existing = host.querySelector<HTMLInputElement>(":scope > input[data-form-value]");

  if (!name || disabled || value === null) {
    existing?.remove();
    return;
  }

  const hidden = existing ?? document.createElement("input");
  hidden.type = "hidden";
  hidden.dataset.formValue = "";
  hidden.name = name;
  hidden.value = value;
  if (!hidden.isConnected) host.append(hidden);
};

export const bindFormReset = (host: HTMLElement, onReset: () => void): (() => void) => {
  const form = host.closest("form");
  if (!form) return () => {};
  const handler = (event: Event): void => {
    if (!event.defaultPrevented) onReset();
  };
  form.addEventListener("reset", handler);
  return () => form.removeEventListener("reset", handler);
};
