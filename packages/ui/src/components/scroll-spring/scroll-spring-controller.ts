/**
 * ScrollSpring 的滚动控制器：跟随状态机、弹簧 rAF 循环与内容增长观察。
 *
 * 全部操作都是 DOM 直写（scrollTop），不经过任何 React 状态——
 * 热路径（流式增长期间的逐帧滚动）零重渲染。React 只感知
 * following 布尔值的翻转，用于渲染回底按钮等 UI。
 *
 * 输入事件的语义翻译在 scroll-spring-input.ts，运行时账本与接管识别
 * 在 scroll-spring-runtime.ts，本模块只装配状态机与帧循环。
 */
import {
  createFollowSpring,
  followSpringIdle,
  SCROLL_SPRING_SETTLED_PX,
  stepFollowSpring,
} from "./scroll-spring-math.js";
import {
  createRuntime,
  userTookOver,
  writeTop,
  type ScrollSpringRuntime,
} from "./scroll-spring-runtime.js";
import { attachListeners, createHandlers, type InputActions } from "./scroll-spring-input.js";

/** 一帧的毫秒数（60fps 基准） */
const FRAME_MS = 1000 / 60;
/** 单帧片最长补偿时长：后台标签页恢复时不爆冲 */
const MAX_FRAME_ELAPSED_MS = 64;

export interface ScrollSpringController {
  /** 立即钉到底部并重置弹簧（挂载、重新激活、回底命令） */
  pinInstant: () => void;
  /** 重新绑定并立即钉底的回底命令 */
  scrollToBottom: () => void;
  /** 拆除全部监听器与动画帧 */
  dispose: () => void;
}

interface ControllerCallbacks {
  /** 跟随状态翻转时通知 React 层（唯一的重渲染来源） */
  onFollowingChange: (following: boolean) => void;
  /** 读取当前 React 层跟随状态（事件时刻的最新值） */
  isFollowing: () => boolean;
}

/** 弹簧帧循环：直写 scrollTop 追赶末端，收敛后贴底停帧；用户接管立即让位 */
const createTick = (el: HTMLElement, runtime: ScrollSpringRuntime, release: () => void) => {
  const tick = (now: number) => {
    runtime.raf = 0;
    if (!el.isConnected) return;
    if (userTookOver(el, runtime)) {
      release();
      return;
    }
    const elapsed = Math.min(MAX_FRAME_ELAPSED_MS, Math.max(0, now - runtime.lastTime));
    runtime.lastTime = now;
    const target = Math.max(0, el.scrollHeight - el.clientHeight);
    const dist = target - el.scrollTop;
    if (dist <= SCROLL_SPRING_SETTLED_PX && followSpringIdle(runtime.spring)) {
      writeTop(el, runtime, target);
      return;
    }
    const step = stepFollowSpring(runtime.spring, dist, elapsed / FRAME_MS, runtime.pendingGrowth);
    runtime.pendingGrowth = 0;
    writeTop(el, runtime, Math.min(target, el.scrollTop + step.delta));
    if (step.dist <= SCROLL_SPRING_SETTLED_PX && followSpringIdle(runtime.spring)) {
      writeTop(el, runtime, target);
      return;
    }
    runtime.raf = requestAnimationFrame(tick);
  };
  return tick;
};

/**
 * 内容增长测量：跟随中按 reduced-motion 选择贴底或弹簧追赶；
 * 未跟随只更新高度基线，避免重新绑定时把积压增长误当突发速率。
 */
const createMeasure = (
  el: HTMLElement,
  runtime: ScrollSpringRuntime,
  callbacks: ControllerCallbacks,
  reduced: () => boolean,
  pinInstant: () => void,
  kick: () => void,
) => {
  return () => {
    const height = el.scrollHeight;
    const grew = height - runtime.lastScrollHeight;
    runtime.lastScrollHeight = height;
    if (!callbacks.isFollowing()) return;
    if (reduced()) {
      pinInstant();
      return;
    }
    runtime.pendingGrowth += grew;
    const dist = el.scrollHeight - el.clientHeight - el.scrollTop;
    if (dist > SCROLL_SPRING_SETTLED_PX) {
      kick();
    } else if (dist > 0) {
      writeTop(el, runtime, el.scrollHeight - el.clientHeight);
    }
  };
};

/** 内容增长观察：DOM 变化靠 MutationObserver，图片加载等无声尺寸变化靠 ResizeObserver */
const attachObservers = (el: HTMLElement, measure: () => void): (() => void) => {
  const mutationObserver = new MutationObserver(measure);
  mutationObserver.observe(el, { childList: true, subtree: true, characterData: true });
  const resizeObserver = typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
  if (resizeObserver) {
    resizeObserver.observe(el);
    for (const child of Array.from(el.children)) {
      resizeObserver.observe(child);
    }
  }
  return () => {
    mutationObserver.disconnect();
    resizeObserver?.disconnect();
  };
};

/**
 * 弹簧动作集合：钉底、启动循环、解绑、重绑。
 * 拆成独立工厂让主装配函数保持在行数红线内。
 */
interface SpringActions extends InputActions {
  pinInstant: () => void;
  kick: () => void;
  cancelLoop: () => void;
}

const createSpringActions = (
  el: HTMLElement,
  runtime: ScrollSpringRuntime,
  callbacks: ControllerCallbacks,
  measureRef: { current: (() => void) | null },
  tick: (now: number) => void,
): SpringActions => {
  const cancelLoop = () => {
    if (runtime.raf) cancelAnimationFrame(runtime.raf);
    runtime.raf = 0;
  };
  const pinInstant = () => {
    cancelLoop();
    runtime.spring = createFollowSpring();
    runtime.pendingGrowth = 0;
    writeTop(el, runtime, Math.max(0, el.scrollHeight - el.clientHeight));
  };
  // 启动弹簧循环（幂等：循环在跑时不重复启动）
  const kick = () => {
    if (runtime.raf) return;
    runtime.lastTime = performance.now();
    runtime.raf = requestAnimationFrame(tick);
  };
  const release = () => {
    if (!callbacks.isFollowing()) return;
    callbacks.onFollowingChange(false);
    cancelLoop();
    runtime.spring = createFollowSpring();
    runtime.pendingGrowth = 0;
  };
  const rejoin = () => {
    callbacks.onFollowingChange(true);
    measureRef.current?.();
  };
  return { pinInstant, kick, release, rejoin, cancelLoop };
};

/**
 * 装配一个滚动元素的弹簧跟随控制器。
 * 调用方负责在元素卸载或停用时 dispose。
 */
export const createScrollSpringController = (
  el: HTMLElement,
  callbacks: ControllerCallbacks,
): ScrollSpringController => {
  const runtime = createRuntime(el);
  const motionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  const reduced = () => motionQuery?.matches ?? false;
  // measure 依赖 actions、rejoin 又引用 measure、tick 的接管检测要调到 release：
  // 三处都是装配环，用透传盒打破
  const measureRef: { current: (() => void) | null } = { current: null };
  const releaseRef: { current: (() => void) | null } = { current: null };
  const tick = createTick(el, runtime, () => releaseRef.current?.());
  const actions = createSpringActions(el, runtime, callbacks, measureRef, tick);
  releaseRef.current = actions.release;
  const measure = createMeasure(el, runtime, callbacks, reduced, actions.pinInstant, actions.kick);
  measureRef.current = measure;
  const handlers = createHandlers(el, runtime, callbacks.isFollowing, measure, actions);
  const disconnectObservers = attachObservers(el, measure);
  const detachListeners = attachListeners(el, handlers);

  return {
    pinInstant: actions.pinInstant,
    scrollToBottom: () => {
      callbacks.onFollowingChange(true);
      actions.pinInstant();
    },
    dispose: () => {
      actions.cancelLoop();
      disconnectObservers();
      detachListeners();
    },
  };
};
