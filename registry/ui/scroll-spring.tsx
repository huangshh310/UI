// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * ScrollSpring：流式跟随弹簧的滚动容器。
 *
 * 流式内容增长时以速度弹簧滑行跟随末端（学习增长速率同速滑行，
 * 最多尾随 32px），而不是二元贴底的瞬间吸底；用户上滑离开即解绑，
 * 滚回底部附近自动重新绑定。热路径直写 DOM scrollTop，不触发 React 重渲染。
 * 复杂滚动语义（加载更早、回合导航、未读徽标）请使用 MessageScroller，
 * 本组件专注流式增长期的运动质量。
 */

import { cn } from "@/lib/utils";
import {
  type ComponentProps,
  type Ref,
  type RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

/** 纯滚动容器的焦点环：与 MessageScroller 同款 inset ring */
export const SCROLL_SPRING_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

/**
 * 滚动容器：纵向滚动、链条裁断在自身、高度由父级约束。
 * overflow-anchor 必须关闭——浏览器自带的滚动锚定会在上方内容尺寸变化时
 * 静默改写 scrollTop，与组件自己的弹簧跟随互相打架，并被接管检测误读。
 */
export const SCROLL_SPRING_ROOT_CLASS = `box-border min-h-0 w-full overflow-x-hidden overflow-y-auto overscroll-contain [overflow-anchor:none] ${SCROLL_SPRING_FOCUS_RING}`;
export interface ScrollSpringProps extends ComponentProps<"div"> {
  /**
   * 是否启用流式跟随，默认 true。
   * false 时是普通滚动容器；从 false 切回 true 会重新绑定并钉到底部。
   */
  active?: boolean;
  /** 跟随状态翻转回调：用户上滑解绑时为 false，回到底部重新绑定时为 true */
  onFollowingChange?: (following: boolean) => void;
}

export interface UseScrollSpringOptions {
  /**
   * 外部滚动元素 ref。传入时 hook 直接接管该元素；
   * 不传时使用内部 ref，由调用方自行绑定到滚动元素上。
   */
  ref?: RefObject<HTMLElement | null>;
  /** 是否启用流式跟随，默认 true */
  active?: boolean;
  /** 跟随状态翻转回调：用户上滑解绑时为 false，回到底部重新绑定时为 true */
  onFollowingChange?: (following: boolean) => void;
}

export interface ScrollSpringHandle {
  /** 绑定到滚动元素的 ref（外部传入时即该 ref） */
  ref: RefObject<HTMLElement | null>;
  /** 当前是否处于跟随状态（用户上滑解绑后为 false） */
  following: boolean;
  /** 重新绑定并立即钉到底部（reduced-motion 之外也不做弹簧，导航跳跃不滑翔） */
  scrollToBottom: () => void;
}
/** 一帧的毫秒数（60fps 基准） */
const FRAME_MS = 1000 / 60;
/** 单帧片最长补偿时长：后台标签页恢复时不爆冲 */
const MAX_FRAME_ELAPSED_MS = 64;

interface ScrollSpringController {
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
const createScrollSpringController = (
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
/** 重新绑定的距底阈值（px）：用户滚回底部附近即恢复跟随 */
const REJOIN_THRESHOLD_PX = 48;

/** 解绑跟随的上滚按键 */
const RELEASE_KEYS = new Set(["ArrowUp", "PageUp", "Home"]);

/**
 * 滚轮事件是否被内部嵌套滚动容器消费：
 * 从事件目标向上走到容器本身，途中存在还能向上滚的滚动盒，
 * 说明这次上滚发生在嵌套区域（如代码块），不算离开底部。
 */
const innerScrollerTakes = (container: HTMLElement, event: WheelEvent): boolean => {
  let node = event.target as HTMLElement | null;
  while (node && node !== container) {
    if (node instanceof HTMLElement) {
      const overflowY = getComputedStyle(node).overflowY;
      const scrollable = overflowY === "auto" || overflowY === "scroll";
      if (scrollable && node.scrollHeight > node.clientHeight && node.scrollTop > 0) {
        return true;
      }
    }
    node = node.parentElement;
  }
  return false;
};

/** 键盘事件是否来自表单控件（输入框里的方向键不应解绑跟随） */
const fromFormControl = (event: KeyboardEvent): boolean => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || target.closest("input, textarea, select") !== null;
};

interface ScrollHandlers {
  onScroll: () => void;
  onWheel: (event: WheelEvent) => void;
  onKeyDown: (event: KeyboardEvent) => void;
  onTouchMove: () => void;
}

/** 事件通道需要调用的弹簧动作子集 */
interface InputActions {
  release: () => void;
  rejoin: () => void;
}

/** 滚动与输入事件的处理集合 */
const createHandlers = (
  el: HTMLElement,
  runtime: ScrollSpringRuntime,
  isFollowing: () => boolean,
  measure: () => void,
  actions: InputActions,
): ScrollHandlers => ({
  // 弹簧自身的 scrollTop 写入也触发 scroll：跟随中对照写入账本识别手动接管，
  // 未跟随时只在停帧时补测并检查回底重绑，避免每帧重复测量
  onScroll: () => {
    if (isFollowing()) {
      // 拖拽滚动条没有专属事件：scrollTop 落在控制器没写过的位置（向上），
      // 就是用户手动接管了滚动，与滚轮上滚/上滑手势同等语义地解绑。
      // 与 tick 共用同一份方向感知判定，弹簧自己的写入总是先记账，不会误判。
      if (userTookOver(el, runtime)) {
        actions.release();
        return;
      }
      if (!runtime.raf) measure();
      return;
    }
    if (el.scrollHeight - el.clientHeight - el.scrollTop <= REJOIN_THRESHOLD_PX) {
      actions.rejoin();
    }
  },
  onWheel: (event) => {
    if (event.deltaY < 0 && !innerScrollerTakes(el, event)) actions.release();
  },
  onKeyDown: (event) => {
    if (!fromFormControl(event) && RELEASE_KEYS.has(event.key)) actions.release();
  },
  onTouchMove: actions.release,
});

/** 装配滚动与输入监听，返回拆除函数 */
const attachListeners = (el: HTMLElement, handlers: ScrollHandlers): (() => void) => {
  el.addEventListener("scroll", handlers.onScroll, { passive: true });
  el.addEventListener("wheel", handlers.onWheel, { passive: true });
  el.addEventListener("touchmove", handlers.onTouchMove, { passive: true });
  el.addEventListener("keydown", handlers.onKeyDown);
  return () => {
    el.removeEventListener("scroll", handlers.onScroll);
    el.removeEventListener("wheel", handlers.onWheel);
    el.removeEventListener("touchmove", handlers.onTouchMove);
    el.removeEventListener("keydown", handlers.onKeyDown);
  };
};
/** 帧间速度保留率（越高滑翔越久） */
const SPRING_DAMPING = 0.7;
/** 趋向末端的拉力（越高越紧） */
const SPRING_STIFFNESS = 0.05;
/** 惯性质量（越高起步与停步越慢） */
const SPRING_MASS = 1.25;
/** 增长速率 EMA 的跟踪率 */
const SPRING_GROWTH_EMA = 0.12;
/**
 * 增长中的最大尾随窗口（px）：宁可尾随移动的末端最多这么多，
 * 也不贴着跳变的边缘；流停后弹簧闭合剩余缺口。
 */
const SPRING_MAX_LEAD_PX = 32;
/** 单帧最大速度（px/帧，约 1080px/s）：爆发式增长不会瞬移 */
const SPRING_MAX_SPEED = 18;
/** 积分步长（帧）：固定小步长保证不同帧率下轨迹一致 */
const INTEGRATION_STEP = 0.5;
/** 视为贴底的收敛阈值（px） */
export const SCROLL_SPRING_SETTLED_PX = 0.25;

/** 弹簧状态：当前追赶速度与学到的增长速率 */
interface FollowSpring {
  /** 弹簧速度（px/帧） */
  velocity: number;
  /** 增长速率估计（px/帧，EMA） */
  growth: number;
}

/** 创建归零的弹簧状态 */
export const createFollowSpring = (): FollowSpring => ({ velocity: 0, growth: 0 });

/** 弹簧是否静止：速度与增长速率都低到不影响画面 */
export const followSpringIdle = (spring: FollowSpring): boolean =>
  spring.velocity < 0.05 && spring.growth < 0.05;

/**
 * 推进弹簧一个帧片，返回本帧应滚动的距离与剩余缺口。
 *
 * @param spring 弹簧状态（原地更新 velocity/growth）
 * @param dist 当前缺口：目标 scrollTop − 当前 scrollTop
 * @param frames 距上一帧经过的 60fps 帧数
 * @param growthPx 自上次采样以来内容末端新长出的像素（负增长表示内容收缩）
 */
export const stepFollowSpring = (
  spring: FollowSpring,
  dist: number,
  frames: number,
  growthPx: number,
): { delta: number; dist: number } => {
  // 增长速率 EMA：内容明显收缩时清零重学，避免用旧速率冲进收缩区
  if (growthPx < -1) {
    spring.growth = 0;
  } else {
    const observed = Math.min(SPRING_MAX_SPEED, Math.max(0, growthPx) / Math.max(1, frames));
    spring.growth += SPRING_GROWTH_EMA * (observed - spring.growth);
  }

  const lead = Math.min(spring.growth * 9, SPRING_MAX_LEAD_PX);
  let traveled = 0;
  let remaining = Math.max(0, dist);
  let budget = frames;

  // 固定小步长积分：弹簧项追随「缺口 − 尾随窗口」，前馈项同速滑行
  while (budget > 0 && remaining > 0) {
    const h = Math.min(INTEGRATION_STEP, budget);
    budget -= h;
    const pull = Math.max(0, remaining - lead);
    spring.velocity +=
      h *
      ((SPRING_DAMPING * spring.velocity + SPRING_STIFFNESS * pull) / SPRING_MASS -
        spring.velocity);
    spring.velocity = Math.min(spring.velocity, SPRING_MAX_SPEED - spring.growth);
    spring.velocity = Math.max(0, spring.velocity);
    const move = Math.min(remaining, (spring.velocity + spring.growth) * h);
    remaining -= move;
    traveled += move;
  }

  // 每个子步的移动都被夹在剩余缺口内，traveled 不会超过初始 dist，永不越过目标
  return { delta: traveled, dist: remaining };
};
/**
 * 拖拽滚动条（或其他非滚轮输入）偏离弹簧写入位置的容忍阈值（px）。
 * 浮点与亚像素四舍五入的噪声远小于 2px，而任何真实的手动回拉一步就超过它。
 */
const USER_SCROLL_DEVIATION_PX = 2;

interface ScrollSpringRuntime {
  spring: FollowSpring;
  raf: number;
  lastTime: number;
  /** 自上个帧片以来内容末端新长出的像素（可负） */
  pendingGrowth: number;
  /** 上次测量到的 scrollHeight，用于推算增长量 */
  lastScrollHeight: number;
  /**
   * 控制器上一次写入的 scrollTop。
   * 与事件通道互补：拖拽滚动条只表现为「位置落在了没写过的地方」。
   */
  lastWrittenTop: number;
}

const createRuntime = (el: HTMLElement): ScrollSpringRuntime => ({
  spring: createFollowSpring(),
  raf: 0,
  lastTime: 0,
  pendingGrowth: 0,
  lastScrollHeight: el.scrollHeight,
  lastWrittenTop: el.scrollTop,
});

/** 控制器的全部 scrollTop 写入都经过账本：手动接管的识别依赖写入位置与实际位置的对照 */
const writeTop = (el: HTMLElement, runtime: ScrollSpringRuntime, value: number) => {
  el.scrollTop = value;
  runtime.lastWrittenTop = value;
};

/**
 * 识别用户的手动接管：scrollTop 落在了控制器没写过的位置。
 * 必须在弹簧每次写入「之前」检测——浏览器先跑 rAF 再派发 scroll 事件，
 * 只在事件里检测时弹簧已经回拉并把账本回写，偏差被自己的下一步抹掉。
 *
 * 偏差按方向区分语义：
 * - 向上（负偏差）且已离开底部：用户主动远离末端，接管成立；
 * - 向下（正偏差）不是接管——End 键回底、向底部方向的拖拽与弹簧同向，
 *   弹簧继续追赶即收敛，无需解绑；
 * - 贴着底部（无论方向）不是接管——内容收缩时浏览器把 scrollTop 钳到
 *   新最大值的回退也表现为负偏差，但位置停在底部说明用户没有离开。
 */
const userTookOver = (el: HTMLElement, runtime: ScrollSpringRuntime): boolean => {
  const deviation = el.scrollTop - runtime.lastWrittenTop;
  if (deviation >= 0) return false;
  if (Math.abs(deviation) <= USER_SCROLL_DEVIATION_PX) return false;
  const maxTop = Math.max(0, el.scrollHeight - el.clientHeight);
  return el.scrollTop < maxTop - 1;
};
export const useScrollSpring = (options: UseScrollSpringOptions = {}): ScrollSpringHandle => {
  const { active = true, onFollowingChange } = options;
  const internalRef = useRef<HTMLElement | null>(null);
  const ref = options.ref ?? internalRef;
  const [following, setFollowing] = useState(active);
  // 事件回调在 DOM 事件时刻读取最新状态，ref 容器绕过闭包过期；
  // 所有翻转都经过 commitFollowing 同步写入，无需渲染期镜像
  const followingRef = useRef(following);
  const controllerRef = useRef<ScrollSpringController | null>(null);
  // 最新回调存入 ref：翻转发生在 DOM 事件中，不随回调身份变化重建控制器
  const onChangeRef = useRef(onFollowingChange);
  useEffect(() => {
    onChangeRef.current = onFollowingChange;
  }, [onFollowingChange]);

  const commitFollowing = useCallback((value: boolean) => {
    if (followingRef.current === value) return;
    followingRef.current = value;
    setFollowing(value);
    onChangeRef.current?.(value);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !active) return;
    const controller = createScrollSpringController(el, {
      onFollowingChange: commitFollowing,
      isFollowing: () => followingRef.current,
    });
    controllerRef.current = controller;
    // 激活即重新绑定：挂载与 active 从 false 切回都钉到底部
    commitFollowing(true);
    controller.pinInstant();
    return () => {
      controllerRef.current = null;
      controller.dispose();
    };
  }, [ref, active, commitFollowing]);

  const scrollToBottom = useCallback(() => {
    controllerRef.current?.scrollToBottom();
  }, []);

  return useMemo(() => ({ ref, following, scrollToBottom }), [ref, following, scrollToBottom]);
};
/** 透传用户 ref：函数 ref 直接调用，对象 ref 写入 current */
const assignRef = (ref: Ref<HTMLDivElement> | undefined, node: HTMLDivElement | null) => {
  if (typeof ref === "function") {
    ref(node);
  } else if (ref) {
    ref.current = node;
  }
};

export const ScrollSpring = ({
  active = true,
  onFollowingChange,
  className,
  children,
  ref: userRef,
  ...props
}: ScrollSpringProps) => {
  // 视口 ref 在组件层创建并注入 hook：React 写入、弹簧读取，职责互不越界
  const viewportRef = useRef<HTMLElement | null>(null);
  const spring = useScrollSpring({ ref: viewportRef, active, onFollowingChange });
  const mergedRef = useCallback(
    (node: HTMLDivElement | null) => {
      viewportRef.current = node;
      assignRef(userRef, node);
    },
    [userRef],
  );

  return (
    <div
      ref={mergedRef}
      data-slot="scroll-spring"
      data-following={spring.following}
      className={cn(SCROLL_SPRING_ROOT_CLASS, className)}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 纯滚动容器必须可键盘聚焦
      tabIndex={0}
      {...props}
    >
      {children}
    </div>
  );
};
