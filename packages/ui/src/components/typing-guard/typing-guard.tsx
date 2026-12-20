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
import { cn } from "@matt-ui/utils";
import { useCallback, useEffect, useMemo, useReducer, useRef } from "react";
import { createTypingGuardState, updateTypingGuard } from "./typing-guard-machine.js";
import type {
  TypingGuardOutletProps,
  UseTypingGuardOptions,
  UseTypingGuardResult,
} from "./typing-guard.types.js";
import {
  DEFAULT_TYPING_GUARD_LABELS,
  TYPING_GUARD_IDLE_MS,
  typingGuardOutletVariants,
} from "./typing-guard.variants.js";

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
