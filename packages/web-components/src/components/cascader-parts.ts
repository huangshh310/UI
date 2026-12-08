/** matt-cascader 的 DOM 派生件：客户端骨架补齐与面包屑渲染。 */
import type { CascaderRow } from "./cascader-rows.js";

export interface CascaderPartRefs {
  trigger?: HTMLButtonElement;
  input?: HTMLInputElement;
  popup?: HTMLElement;
  listbox?: HTMLElement;
  breadcrumb?: HTMLElement;
}

export interface CascaderPartHandlers {
  onTriggerClick: () => void;
  onInput: () => void;
  onInputKeydown: (event: KeyboardEvent) => void;
  onRowClick: (event: MouseEvent) => void;
  onBreadcrumbClick: (event: MouseEvent) => void;
}

/** 纯客户端渲染缺少 SSR 部件时补齐骨架，并把裸行数据收进 listbox */
export const ensureCascaderSkeleton = (host: HTMLElement): void => {
  if (!host.querySelector(":scope > [data-trigger]")) {
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.dataset.trigger = "";
    host.prepend(trigger);
  }
  if (host.querySelector(":scope > [data-popup]")) return;
  const popup = document.createElement("div");
  popup.dataset.popup = "";
  popup.hidden = true;
  const input = document.createElement("input");
  input.dataset.input = "";
  const breadcrumb = document.createElement("nav");
  breadcrumb.dataset.breadcrumb = "";
  const listbox = document.createElement("div");
  listbox.dataset.listbox = "";
  for (const row of Array.from(host.querySelectorAll(":scope > matt-cascader-option"))) {
    listbox.append(row);
  }
  popup.append(input, breadcrumb, listbox);
  host.append(popup);
};

/** 面包屑客户端渲染：根层隐藏；下钻后顶层与中间段可点，末段 aria-current */
export const renderCascaderBreadcrumb = (
  nav: HTMLElement,
  rows: CascaderRow[],
  path: string[],
): void => {
  const chain = path
    .map((value) => rows.find((row) => row.value === value))
    .filter((row): row is CascaderRow => row != null);
  nav.hidden = chain.length === 0;
  const parts: HTMLElement[] = [];
  const rootButton = document.createElement("button");
  rootButton.type = "button";
  rootButton.dataset.depth = "0";
  rootButton.textContent = "顶层";
  parts.push(rootButton);
  chain.forEach((row, index) => {
    const separator = document.createElement("span");
    separator.setAttribute("aria-hidden", "true");
    separator.textContent = "›";
    parts.push(separator);
    if (index === chain.length - 1) {
      const current = document.createElement("span");
      current.setAttribute("aria-current", "page");
      current.textContent = row.label;
      parts.push(current);
    } else {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.depth = String(index + 1);
      button.textContent = row.label;
      parts.push(button);
    }
  });
  nav.replaceChildren(...parts);
};

/** 触发器回显完整路径（" / " 连接），空值回退占位文案 */
export const syncCascaderTrigger = (
  trigger: HTMLButtonElement,
  options: { disabled: boolean; label: string; placeholder: string; text: string; empty: boolean },
): void => {
  trigger.disabled = options.disabled;
  trigger.setAttribute("aria-label", options.label);
  if (trigger.textContent !== options.text) trigger.textContent = options.text;
  trigger.dataset.empty = options.empty ? "true" : "false";
};

/** 行可见性与选中态同步：仅可见行移除 hidden，行的 id/role/aria 在此补齐 */
export const syncCascaderRows = (
  rows: CascaderRow[],
  visible: CascaderRow[],
  selectedValue: string,
  instanceId: string,
): void => {
  const visibleSet = new Set(visible.map((row) => row.element));
  rows.forEach((row, index) => {
    if (!row.element.id) row.element.id = `${instanceId}-row-${index}`;
    if (row.element.getAttribute("role") !== "option") row.element.setAttribute("role", "option");
    row.element.hidden = !visibleSet.has(row.element);
    row.element.setAttribute("aria-selected", row.value === selectedValue ? "true" : "false");
    row.element.setAttribute("aria-disabled", row.disabled ? "true" : "false");
    row.element.dataset.branch = row.branch ? "true" : "false";
  });
};

/** 接管 SSR 输出的 light DOM 部件并接线事件；重复连接时不重复绑定 */
export const adoptCascaderParts = (
  host: HTMLElement,
  current: CascaderPartRefs,
  handlers: CascaderPartHandlers,
): CascaderPartRefs => {
  ensureCascaderSkeleton(host);
  const refs: CascaderPartRefs = { ...current };
  const trigger = host.querySelector(":scope > [data-trigger]");
  const popup = host.querySelector(":scope > [data-popup]");
  if (!(trigger instanceof HTMLButtonElement) || !(popup instanceof HTMLElement)) return refs;
  if (refs.trigger !== trigger) {
    refs.trigger = trigger;
    trigger.addEventListener("click", handlers.onTriggerClick);
  }
  if (refs.popup !== popup) {
    refs.popup = popup;
    popup.addEventListener("mousedown", (event) => event.preventDefault());
    popup.addEventListener("click", handlers.onRowClick);
  }
  const input = popup.querySelector("[data-input]");
  if (input instanceof HTMLInputElement && refs.input !== input) {
    refs.input = input;
    input.addEventListener("input", handlers.onInput);
    input.addEventListener("keydown", handlers.onInputKeydown);
  }
  const listbox = popup.querySelector("[data-listbox]");
  if (listbox instanceof HTMLElement) refs.listbox = listbox;
  const breadcrumb = popup.querySelector("[data-breadcrumb]");
  if (breadcrumb instanceof HTMLElement) {
    if (refs.breadcrumb !== breadcrumb) {
      breadcrumb.addEventListener("click", handlers.onBreadcrumbClick);
    }
    refs.breadcrumb = breadcrumb;
  }
  return refs;
};

/** 语义接线：combobox/listbox 角色与 id 关联；id 携带实例前缀避免多实例冲突 */
export const ensureCascaderSemantics = (refs: CascaderPartRefs, instanceId: string): void => {
  if (!refs.trigger || !refs.popup || !refs.input || !refs.listbox) return;
  if (!refs.popup.id) refs.popup.id = `${instanceId}-popup`;
  refs.trigger.setAttribute("role", "combobox");
  refs.trigger.setAttribute("aria-haspopup", "listbox");
  refs.trigger.setAttribute("aria-controls", refs.popup.id);
  refs.input.setAttribute("role", "searchbox");
  refs.input.setAttribute("aria-controls", `${instanceId}-listbox`);
  if (!refs.listbox.id) refs.listbox.id = `${instanceId}-listbox`;
  refs.listbox.setAttribute("role", "listbox");
  refs.breadcrumb?.setAttribute("aria-label", "面包屑");
};

/** 弹层开闭的 DOM 同步：Top Layer 切换、aria-expanded 与关闭态焦点描述清理 */
export const syncCascaderPopupDom = (
  refs: CascaderPartRefs,
  open: boolean,
  popupLayer: { open: (popup: HTMLElement) => void; close: (popup: HTMLElement) => void },
): void => {
  if (!refs.trigger || !refs.popup) return;
  refs.trigger.setAttribute("aria-expanded", open ? "true" : "false");
  if (open) {
    refs.popup.hidden = false;
    popupLayer.open(refs.popup);
  } else {
    popupLayer.close(refs.popup);
    refs.popup.hidden = true;
    refs.input?.removeAttribute("aria-activedescendant");
  }
};

/** 高亮行同步：data-active 逐行写入，输入框以 aria-activedescendant 指示 */
export const syncCascaderActiveRow = (
  input: HTMLInputElement | undefined,
  visible: CascaderRow[],
  index: number,
): void => {
  let activeId = "";
  visible.forEach(({ element }, rowIndex) => {
    const active = rowIndex === index;
    element.dataset.active = active ? "true" : "false";
    if (active) activeId = element.id;
  });
  if (activeId) input?.setAttribute("aria-activedescendant", activeId);
  else input?.removeAttribute("aria-activedescendant");
};
