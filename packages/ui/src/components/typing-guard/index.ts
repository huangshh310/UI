/**
 * TypingGuard 组件目录的出口。
 */
export { createTypingGuardState, updateTypingGuard } from "./typing-guard-machine.js";
export { TypingGuardOutlet, useTypingGuard } from "./typing-guard.js";
export type {
  TypingGuardBind,
  TypingGuardEvent,
  TypingGuardOutletProps,
  TypingGuardState,
  UseTypingGuardOptions,
  UseTypingGuardResult,
} from "./typing-guard.types.js";
export { TYPING_GUARD_IDLE_MS } from "./typing-guard.variants.js";
