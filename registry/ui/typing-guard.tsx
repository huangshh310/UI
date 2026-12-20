// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * TypingGuard：打字守卫——用户正在输入时扣住新到达的请求（审批/提问等），
 * 停笔、失焦或发送后统一释放，避免输入中途被弹层打断。
 *
 * 设计灵感来自 t3code（MIT）的 composerTypingGuard，按 matt-ui 风格重写：
 * - 核心是纯状态机 updateTypingGuard（见 typing-guard-machine.ts），可注入 now 独立测试；
 * - useTypingGuard 负责把输入框事件与请求列表接入状态机，并维护闲置释放计时；
 * - TypingGuardOutlet 是最薄出口：有扣留时收起内容、展示克制的一行提示。
 *
 * 接入方式（审批面板等请求弹层）：
 *   const guard = useTypingGuard({ requestIds });
 *   <textarea {...guard.bind} onKeyDown={submit 时先 guard.notifySend()} />
 *   <TypingGuardOutlet heldIds={guard.heldIds}>…审批面板…</TypingGuardOutlet>
 */

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  type ComponentProps,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from "react";

/** 默认输入态判定窗口（毫秒）：停笔超过此时长即视为输入结束 */
export const TYPING_GUARD_IDLE_MS = 1500;

/** 默认文案 */
export const DEFAULT_TYPING_GUARD_LABELS: TypingGuardOutletLabels = {
  heldHint: (count) => `正在输入，${count} 条请求将在停笔后显示`,
};

/** 扣留提示行：与单行状态条一致的克制呈现 */
export const typingGuardOutletVariants = cva(
  "flex h-6 items-center font-sans text-[13px] text-muted-foreground",
);
/** 打字守卫状态机的状态 */
export interface TypingGuardState {
  /** 已经见过的请求 id：见过的请求一旦放行不再追回扣留 */
  seen: ReadonlySet<string>;
  /** 当前被扣住的请求 id 集合 */
  held: ReadonlySet<string>;
  /** 输入框是否聚焦 */
  focused: boolean;
  /** 最后一次敲键时刻（毫秒时间戳），从未敲键为 -Infinity */
  lastTypedAt: number;
}

/** 状态机事件：requests 由使用方在请求列表同步时派发，其余由输入交互驱动 */
export type TypingGuardEvent =
  | {
      type: "requests";
      requestIds: readonly string[];
      now: number;
      /** 覆盖默认的输入态判定窗口（毫秒），省略时用内建 1500ms */
      idleMs?: number;
    }
  | { type: "type"; now: number }
  | { type: "focus" }
  | { type: "blur" }
  | { type: "send" }
  | { type: "idle" };

export interface UseTypingGuardOptions {
  /** 当前待响应的请求 id 列表（审批、提问等），每次同步进来时参与扣留判断 */
  requestIds: readonly string[];
  /** 停笔多少毫秒后视为输入结束并释放扣留，默认 1500 */
  idleMs?: number;
  /** 被扣住的请求列表变化时触发 */
  onHeldChange?: (heldIds: string[]) => void;
}

/** 展开到输入元素上的事件绑定（兼容 input 与 textarea） */
export interface TypingGuardBind {
  onFocus: () => void;
  onBlur: () => void;
  onInput: () => void;
}

export interface UseTypingGuardResult {
  /** 当前被扣住的请求 id 列表（保持传入顺序的稳定快照） */
  heldIds: string[];
  /** 用户是否处于输入态：聚焦且最近一次敲键在 idleMs 内 */
  isTypingActive: boolean;
  /** 展开到输入元素上的事件绑定 */
  bind: TypingGuardBind;
  /** 发送动作（如提交消息）时调用，立即释放全部被扣请求 */
  notifySend: () => void;
}

/** TypingGuardOutlet 内部生成的文案 */
export interface TypingGuardOutletLabels {
  /** 扣留提示文案；参数为当前被扣请求条数 */
  heldHint: (count: number) => ReactNode;
}

export interface TypingGuardOutletProps extends Omit<ComponentProps<"div">, "children"> {
  /** 当前被扣住的请求 id 列表（通常来自 useTypingGuard） */
  heldIds: readonly string[];
  /** 正常内容（如审批面板）；有扣留时被收起不渲染 */
  children: ReactNode;
  /** 扣留提示文案，默认读取 labels.heldHint */
  heldHint?: (count: number) => ReactNode;
  /** 覆盖组件内部文案 */
  labels?: Partial<TypingGuardOutletLabels>;
}
/** 初始状态：未聚焦、未敲键、无扣留 */
export function createTypingGuardState(): TypingGuardState {
  return {
    seen: new Set<string>(),
    held: new Set<string>(),
    focused: false,
    lastTypedAt: -Infinity,
  };
}

/** 释放扣留的统一归并：清空 held、重置敲键时刻；blur 同时解除聚焦 */
const releaseHeld = (state: TypingGuardState, focused: boolean): TypingGuardState => {
  // 幂等：本就无扣留、无敲键记录且聚焦态未变时直接复用原状态，避免无谓渲染
  if (state.held.size === 0 && state.lastTypedAt === -Infinity && state.focused === focused) {
    return state;
  }
  return {
    ...state,
    held: new Set<string>(),
    lastTypedAt: -Infinity,
    focused,
  };
};

/** 处理请求列表同步：新请求按输入态决定扣留或放行，消失的请求移出扣留集合 */
const reduceRequests = (
  state: TypingGuardState,
  requestIds: readonly string[],
  now: number,
  idleMs: number,
): TypingGuardState => {
  const typingActive = state.focused && now - state.lastTypedAt < idleMs;
  const seen = new Set(state.seen);
  const held = new Set([...state.held].filter((id) => requestIds.includes(id)));
  // 幂等检测：seen 只增不减，held 过滤后是子集——尺寸相同即元素相同
  let changed = held.size !== state.held.size;
  for (const id of requestIds) {
    if (seen.has(id)) continue;
    seen.add(id);
    changed = true;
    if (typingActive) held.add(id);
  }
  if (!changed) return state;
  return { ...state, seen, held };
};

/**
 * 状态机唯一入口：接收当前状态与事件，返回新状态。
 * 不修改入参；held/seen 的集合身份在无变化时尽量复用以减少无谓渲染。
 */
export function updateTypingGuard(
  state: TypingGuardState,
  event: TypingGuardEvent,
): TypingGuardState {
  switch (event.type) {
    case "requests":
      return reduceRequests(
        state,
        event.requestIds,
        event.now,
        event.idleMs ?? TYPING_GUARD_IDLE_MS,
      );
    case "type":
      return { ...state, lastTypedAt: event.now };
    case "focus":
      return { ...state, focused: true };
    case "blur":
      return releaseHeld(state, false);
    case "send":
    case "idle":
      return releaseHeld(state, state.focused);
  }
}
/** 闲置释放计时器：敲键重置，超时后回调；失焦/发送/卸载时可手动取消 */
function useIdleTimer(idleMs: number, onIdle: () => void) {
  const timer = useRef<number | null>(null);

  const cancel = useCallback(() => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);

  const restart = useCallback(() => {
    cancel();
    timer.current = window.setTimeout(() => {
      timer.current = null;
      onIdle();
    }, idleMs);
  }, [cancel, idleMs, onIdle]);

  // 卸载时清理悬挂的闲置计时
  useEffect(() => cancel, [cancel]);

  return { restart, cancel };
}

/** 比较两份 id 快照是否逐项一致 */
const sameIdList = (a: readonly string[], b: readonly string[]): boolean =>
  a.length === b.length && a.every((id, index) => id === b[index]);

/** heldIds 发生变化时回调外部监听器 */
function useHeldChangeEffect(
  heldIds: string[],
  onHeldChange: ((heldIds: string[]) => void) | undefined,
) {
  const onHeldChangeRef = useRef(onHeldChange);
  const prevHeldRef = useRef<string[]>([]);

  useEffect(() => {
    onHeldChangeRef.current = onHeldChange;
  });

  useEffect(() => {
    if (sameIdList(prevHeldRef.current, heldIds)) return;
    prevHeldRef.current = heldIds;
    onHeldChangeRef.current?.(heldIds);
  }, [heldIds]);
}

export function useTypingGuard({
  requestIds,
  idleMs = TYPING_GUARD_IDLE_MS,
  onHeldChange,
}: UseTypingGuardOptions): UseTypingGuardResult {
  const [state, dispatch] = useReducer(updateTypingGuard, undefined, createTypingGuardState);
  const idle = useIdleTimer(idleMs, () => dispatch({ type: "idle" }));

  // 请求列表每次同步进来都参与扣留判断；reducer 幂等，列表身份不稳定也不会死循环。
  // state 在依赖中是有意的：敲键/聚焦后需要以最新输入态重估尚未处理的请求。
  useEffect(() => {
    dispatch({ type: "requests", requestIds, now: Date.now(), idleMs });
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- 见上方注释：状态变化后需重估扣留
  }, [requestIds, idleMs, state]);

  const heldIds = useMemo(() => [...state.held], [state.held]);
  useHeldChangeEffect(heldIds, onHeldChange);

  const bind = useMemo(
    () => ({
      onFocus: () => dispatch({ type: "focus" }),
      onBlur: () => {
        idle.cancel();
        dispatch({ type: "blur" });
      },
      onInput: () => {
        dispatch({ type: "type", now: Date.now() });
        idle.restart();
      },
    }),
    [idle],
  );

  const notifySend = useCallback(() => {
    idle.cancel();
    dispatch({ type: "send" });
  }, [idle]);

  return useMemo(
    () => ({
      // lastTypedAt 为有限值即处于输入态：闲置超时后 idle 事件会将其重置为 -Infinity
      isTypingActive: state.focused && state.lastTypedAt !== -Infinity,
      heldIds,
      bind,
      notifySend,
    }),
    [state.focused, state.lastTypedAt, heldIds, bind, notifySend],
  );
}

export const TypingGuardOutlet = ({
  heldIds,
  children,
  heldHint,
  labels,
  className,
  ...props
}: TypingGuardOutletProps) => {
  if (heldIds.length === 0) return <>{children}</>;
  const renderHint = heldHint ?? labels?.heldHint ?? DEFAULT_TYPING_GUARD_LABELS.heldHint;
  return (
    <div
      data-slot="typing-guard-outlet"
      data-held-count={heldIds.length}
      data-testid="typing-guard-hint"
      className={cn(typingGuardOutletVariants(), className)}
      {...props}
    >
      {renderHint(heldIds.length)}
    </div>
  );
};
