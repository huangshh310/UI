/**
 * SSR-first light DOM adoption 工具。
 * 自定义元素优先接管服务端已经渲染的原生控件；只有客户端直接创建空 host 时才补结构。
 */

export const adoptOrCreate = <T extends HTMLElement>(
  host: HTMLElement,
  selector: string,
  create: () => T,
  moveLightChildren = false,
): T => {
  const existing = host.querySelector(selector);
  if (existing instanceof HTMLElement) return existing as T;

  const created = create();
  if (moveLightChildren) {
    while (host.firstChild) created.append(host.firstChild);
  }
  host.append(created);
  return created;
};

export const numberAttribute = (host: HTMLElement, name: string, fallback: number): number => {
  const raw = host.getAttribute(name);
  if (raw === null) return fallback;
  const value = Number(raw);
  return Number.isFinite(value) ? value : fallback;
};

export const percentInRange = (value: number, min: number, max: number): number => {
  if (max === min) return 0;
  const clamped = Math.min(max, Math.max(min, value));
  return Math.round(((clamped - min) / (max - min)) * 100);
};
