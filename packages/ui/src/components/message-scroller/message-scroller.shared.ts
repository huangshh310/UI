/**
 * MessageScroller 的共享原语：滚动状态类型、几何判定与行为解析。
 * 可变滚动状态收敛在 ScrollState 中，仅在事件回调、观察者回调或纯函数内修改，
 * 渲染期只读，避免与 React 并发渲染冲突。
 */

/** 平滑滚动在减弱动效偏好下降级为 instant */
export const resolveBehavior = (smooth: boolean): ScrollBehavior => {
  if (!smooth) {
    return "auto";
  }
  const reduced =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return reduced ? "instant" : "smooth";
};

export const isNearBottom = (el: HTMLElement, threshold: number) =>
  el.scrollHeight - el.clientHeight - el.scrollTop <= threshold;

export interface ScrollState {
  /** 当前是否处于贴底（跟随）状态 */
  atBottom: boolean;
  /** 是否正在加载更早（锁定期内不再重复触发） */
  loading: boolean;
  /** 是否正在做加载后的位置补偿 */
  compensating: boolean;
}

/** 直接定位到底部（用于跟随与初始化，以及回底跳跃） */
export const pinToBottom = (el: HTMLElement, behavior: ScrollBehavior = "auto") => {
  if (typeof el.scrollTo === "function") {
    el.scrollTo({ top: el.scrollHeight, behavior });
  }
};

/** 顶部加载更早：触发回调并在完成后按 scrollHeight 差值补偿滚动位置 */
export const runLoadEarlier = (
  viewport: HTMLElement,
  state: ScrollState,
  onLoadEarlier: () => Promise<void> | void,
  releaseLoading: () => void,
) => {
  const beforeHeight = viewport.scrollHeight;
  const beforeTop = viewport.scrollTop;
  state.loading = true;
  const done = (compensate: boolean) => {
    if (compensate) {
      // 顶部插入内容后保持视觉位置：补偿新增高度差
      const delta = viewport.scrollHeight - beforeHeight;
      if (delta > 0) {
        state.compensating = true;
        viewport.scrollTop = beforeTop + delta;
        state.compensating = false;
      }
    }
    state.loading = false;
    releaseLoading();
  };
  try {
    const result = onLoadEarlier();
    if (result && typeof result.then === "function") {
      result.then(
        () => done(true),
        () => done(false),
      );
    } else {
      done(true);
    }
  } catch {
    done(false);
  }
};

/** 在给定方向寻找目标回合元素的滚动偏移；无目标返回 null */
export const findTurnOffset = (
  viewport: HTMLElement,
  selector: string,
  direction: "prev" | "next",
) => {
  const turns = viewport.querySelectorAll<HTMLElement>(selector);
  if (turns.length === 0) {
    return null;
  }
  const base = viewport.getBoundingClientRect().top;
  const offsets = Array.from(turns, (turn) => turn.getBoundingClientRect().top - base);
  const tolerance = 4;
  if (direction === "next") {
    const hit = offsets.find((offset) => offset > tolerance);
    return hit === undefined ? null : viewport.scrollTop + hit;
  }
  const hit = offsets.filter((offset) => offset < -tolerance).pop();
  return hit === undefined ? null : viewport.scrollTop + hit;
};

/** 滚动事件处理：同步贴底状态、可回滚标记，并按需触发加载更早 */
export const handleScrollEvent = (
  viewport: HTMLElement,
  state: ScrollState,
  bottomThreshold: number,
  topThreshold: number,
  hasMore: boolean,
  onLoadEarlier: (() => Promise<void> | void) | undefined,
  commitAtBottom: (value: boolean) => void,
  setCanScrollUp: (value: boolean) => void,
  releaseLoading: () => void,
  beginLoading: () => void,
) => {
  if (!state.compensating) {
    commitAtBottom(isNearBottom(viewport, bottomThreshold));
  }
  setCanScrollUp(viewport.scrollTop > 0);
  if (
    state.compensating ||
    !onLoadEarlier ||
    !hasMore ||
    state.loading ||
    viewport.scrollTop > topThreshold
  ) {
    return false;
  }
  beginLoading();
  runLoadEarlier(viewport, state, onLoadEarlier, releaseLoading);
  return true;
};
