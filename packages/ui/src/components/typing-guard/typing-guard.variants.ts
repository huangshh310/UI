/**
 * TypingGuard 的样式与常量定义：扣留提示的极简呈现与闲置判定窗口。
 */
import { cva } from "class-variance-authority";

/** 默认输入态判定窗口（毫秒）：停笔超过此时长即视为输入结束 */
export const TYPING_GUARD_IDLE_MS = 1500;

/** 扣留提示行：与单行状态条一致的克制呈现 */
export const typingGuardOutletVariants = cva(
  "flex h-6 items-center font-sans text-[13px] text-muted-foreground",
);
