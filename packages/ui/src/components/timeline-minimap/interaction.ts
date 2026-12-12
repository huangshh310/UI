/**
 * TimelineMinimap 的原生事件交互层。
 *
 * 设计灵感来自 t3code（MIT License）TimelineMinimap 的「轨道级指针解析」模式：
 * 键盘导航、焦点跟踪、鱼眼缩放与点击选择在轨道根上以原生监听器统一承接，
 * 事件全部冒泡到根节点处理——热路径（指针移动/焦点切换）零 React 参与，
 * React 渲染出的静态结构只做显示面。绑定函数返回解绑函数，供 hook 在卸载时清理。
 */
import { applyFisheye, applyPreview } from "./fisheye.js";
import type { TimelineMinimapItem } from "./timeline-minimap.types.js";

/** 触发索引移动的按键集合 */
const NAV_KEYS = new Set(["ArrowDown", "ArrowUp", "Home", "End"]);

/** 按方向键语义计算目标索引，边界处夹取不循环 */
export const clampMinimapIndex = (key: string, current: number, count: number): number => {
  if (key === "ArrowDown") return Math.min(count - 1, current + 1);
  if (key === "ArrowUp") return Math.max(0, current - 1);
  if (key === "Home") return 0;
  return count - 1;
};

/** 摘要空串时回退为序号化的默认文案 */
export const minimapPreviewText = (preview: string, index: number): string =>
  preview.trim() || `第 ${index + 1} 条指令`;

/** 交互会话：一次绑定期间共享的 DOM 查询与激活操作 */
export interface MinimapSession {
  root: HTMLElement;
  readTicks: () => HTMLElement[];
  indexFromTarget: (target: EventTarget | null) => number | null;
  activateIndex: (index: number | null) => void;
}

/** 创建交互会话：封装轨道内的 DOM 查询与鱼眼/预览的直写激活 */
export const createMinimapSession = (
  root: HTMLElement,
  getPreview: () => HTMLElement | null,
  getItems: () => readonly TimelineMinimapItem[],
): MinimapSession => {
  const readTicks = () =>
    Array.from(root.querySelectorAll<HTMLElement>('[data-slot="timeline-minimap-tick"]'));

  const indexFromTarget = (target: EventTarget | null): number | null => {
    const bar = target instanceof Element ? target.closest<HTMLElement>("[data-index]") : null;
    if (!bar || !root.contains(bar)) return null;
    const index = Number.parseInt(bar.dataset.index ?? "", 10);
    return Number.isNaN(index) ? null : index;
  };

  const activateIndex = (index: number | null) => {
    applyFisheye(readTicks(), index);
    if (index === null) {
      applyPreview(getPreview(), null);
      return;
    }
    const item = getItems()[index];
    const bar = root.querySelector<HTMLElement>(`[data-index="${index}"]`);
    if (!item || !bar) return;
    applyPreview(getPreview(), {
      index,
      text: minimapPreviewText(item.preview, index),
      barCenterY: bar.offsetTop + bar.offsetHeight / 2,
    });
  };

  return { root, readTicks, indexFromTarget, activateIndex };
};

/** 方向键/Home/End：移动焦点到目标 bar，focusin 接管后续的鱼眼与 tabindex 更新 */
const handleKeyDown = (session: MinimapSession, count: number, event: KeyboardEvent): void => {
  if (!NAV_KEYS.has(event.key) || count === 0) return;
  event.preventDefault();
  const current = session.indexFromTarget(event.target) ?? 0;
  const next = clampMinimapIndex(event.key, current, count);
  session.root.querySelector<HTMLElement>(`[data-index="${next}"]`)?.focus();
};

/** 焦点落入某根 bar：roving tabindex 直写，随后激活鱼眼与预览 */
const handleFocusIn = (session: MinimapSession, event: FocusEvent): void => {
  const index = session.indexFromTarget(event.target);
  if (index === null) return;
  const bars = Array.from(
    session.root.querySelectorAll<HTMLElement>('[data-slot="timeline-minimap-bar"]'),
  );
  bars.forEach((bar, i) => {
    const next = i === index ? 0 : -1;
    if (bar.tabIndex !== next) bar.tabIndex = next;
  });
  session.activateIndex(index);
};

/** 焦点完全离开导航才复位；在 bar 之间移动时保持鱼眼状态 */
const handleFocusOut = (session: MinimapSession, event: FocusEvent): void => {
  if (!session.root.contains(event.relatedTarget as Node | null)) session.activateIndex(null);
};

/** 指针掠过 bar：激活鱼眼与预览（事件冒泡到根统一处理） */
const handlePointerOver = (session: MinimapSession, event: PointerEvent): void => {
  const index = session.indexFromTarget(event.target);
  if (index !== null) session.activateIndex(index);
};

/**
 * 为轨道根安装全部交互监听器，返回解绑函数。
 * items 与 onSelect 经取值函数读取最新值，监听器本身只在挂载时安装一次。
 */
export const bindMinimapInteraction = (
  root: HTMLElement,
  getPreview: () => HTMLElement | null,
  getItems: () => readonly TimelineMinimapItem[],
  getOnSelect: () => ((id: string) => void) | undefined,
): (() => void) => {
  const session = createMinimapSession(root, getPreview, getItems);
  const onKeyDown = (event: KeyboardEvent) => handleKeyDown(session, getItems().length, event);
  const onFocusIn = (event: FocusEvent) => handleFocusIn(session, event);
  const onFocusOut = (event: FocusEvent) => handleFocusOut(session, event);
  const onPointerOver = (event: PointerEvent) => handlePointerOver(session, event);
  const onPointerLeave = () => session.activateIndex(null);
  const onClick = (event: MouseEvent) => {
    const index = session.indexFromTarget(event.target);
    const item = index === null ? undefined : getItems()[index];
    if (item) getOnSelect()?.(item.id);
  };

  root.addEventListener("keydown", onKeyDown);
  root.addEventListener("focusin", onFocusIn);
  root.addEventListener("focusout", onFocusOut);
  root.addEventListener("pointerover", onPointerOver);
  root.addEventListener("pointerleave", onPointerLeave);
  root.addEventListener("click", onClick);

  return () => {
    root.removeEventListener("keydown", onKeyDown);
    root.removeEventListener("focusin", onFocusIn);
    root.removeEventListener("focusout", onFocusOut);
    root.removeEventListener("pointerover", onPointerOver);
    root.removeEventListener("pointerleave", onPointerLeave);
    root.removeEventListener("click", onClick);
  };
};
