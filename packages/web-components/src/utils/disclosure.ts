/**
 * SSR-first disclosure 结构的共享 adopt/migrate/sync 工具。
 * 新公开契约是 light DOM 中的 data-trigger/data-panel；slot markup 仅作为客户端兼容输入迁移。
 */
import { adoptOrCreate } from "./light-dom.js";

export interface DisclosureParts {
  button?: HTMLButtonElement;
  panel?: HTMLElement;
}

let nextId = 0;

/** 兼容 Shadow DOM 时代的 slot 写法；已经有 SSR trigger 时绝不再迁移 */
export const migrateLegacyDisclosure = (host: HTMLElement): void => {
  if (host.querySelector(":scope > [data-trigger]")) return;
  const legacyTrigger = host.querySelector(":scope > [slot='trigger']");
  if (!legacyTrigger && host.childElementCount === 0) return;

  const button = document.createElement("button");
  button.type = "button";
  button.dataset.trigger = "";
  const panel = document.createElement("div");
  panel.dataset.panel = "";

  for (const child of Array.from(host.childNodes)) {
    if (child === legacyTrigger) button.append(child);
    else panel.append(child);
  }
  host.replaceChildren(button, panel);
};

/** 优先接管 SSR 结构；缺失时只补最小 trigger/panel 结构 */
export const adoptDisclosureParts = (host: HTMLElement): DisclosureParts => {
  const button = adoptOrCreate(host, ":scope > [data-trigger]", () => {
    const created = document.createElement("button");
    created.type = "button";
    created.dataset.trigger = "";
    return created;
  });
  const panel = adoptOrCreate(host, ":scope > [data-panel]", () => {
    const created = document.createElement("div");
    created.dataset.panel = "";
    return created;
  });
  if (!(button instanceof HTMLButtonElement) || !(panel instanceof HTMLElement)) return {};
  return { button, panel };
};

/** SSR 已提供 id 时保持不变；缺失时才在客户端补稳定 aria 关联 */
export const ensureDisclosureRelationships = (parts: DisclosureParts, prefix: string): void => {
  if (!parts.button || !parts.panel) return;
  if (!parts.panel.id) parts.panel.id = `${prefix}-panel-${++nextId}`;
  if (!parts.button.id) parts.button.id = `${parts.panel.id}-trigger`;
  parts.button.setAttribute("aria-controls", parts.panel.id);
  parts.panel.setAttribute("aria-labelledby", parts.button.id);
  parts.panel.setAttribute("role", "region");
};

/** 把 host 的 open/disabled attribute 同步到原生 trigger 与 panel */
export const syncDisclosure = (host: HTMLElement, parts: DisclosureParts): void => {
  const open = host.hasAttribute("open");
  if (parts.button) {
    parts.button.disabled = host.hasAttribute("disabled");
    parts.button.setAttribute("aria-expanded", open ? "true" : "false");
  }
  if (parts.panel) {
    if (open) parts.panel.removeAttribute("hidden");
    else parts.panel.setAttribute("hidden", "");
  }
};

/** open attribute 是公开状态事实源，统一通过这里写入 */
export const setDisclosureOpen = (host: HTMLElement, open: boolean): void => {
  if (open) host.setAttribute("open", "");
  else host.removeAttribute("open");
};
