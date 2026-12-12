/**
 * TypingGuard 的类型定义：打字守卫状态机、hook 与扣留出口组件。
 */
import type { ReactNode } from "react";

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

export interface TypingGuardOutletProps {
  /** 当前被扣住的请求 id 列表（通常来自 useTypingGuard） */
  heldIds: readonly string[];
  /** 正常内容（如审批面板）；有扣留时被收起不渲染 */
  children: ReactNode;
  /** 扣留提示文案，默认「正在输入，N 条请求将在停笔后显示」 */
  heldHint?: (count: number) => ReactNode;
  className?: string;
}
