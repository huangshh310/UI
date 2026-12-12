/**
 * TypingGuard 的纯状态机：用户正在输入时扣住新到达的请求，停笔/失焦/发送后释放。
 *
 * 设计灵感来自 t3code（MIT）的 composerTypingGuard，按 matt-ui 风格重写并保持纯函数：
 * 所有事件显式携带 now，不读时钟、不碰 DOM，可独立单测。
 *
 * 规则：
 * - 扣留条件：请求此前未见过，且用户聚焦，且最后一次敲键在 idleMs 内；
 * - 放行规则：已见过的请求一旦放行不再追回（避免面板反复消失抖动）；
 * - 释放时机：idle / blur / send 清空扣留集合；请求消失时同步移出扣留集合。
 */
import type { TypingGuardEvent, TypingGuardState } from "./typing-guard.types.js";
import { TYPING_GUARD_IDLE_MS } from "./typing-guard.variants.js";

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
