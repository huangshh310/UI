"use client";

/**
 * ToolCallApproval：AI 执行终端指令前的审批卡片，允许后收拢为单行运行胶囊并汇报测试结果，支持始终允许标记。
 */
import { UxElement } from "../ux-element/index.js";
import { TOOL_CALL_APPROVAL_SPEC } from "./tool-call-approval.data.js";
import type { ToolCallApprovalProps } from "./tool-call-approval.types.js";

export const ToolCallApproval = (props: ToolCallApprovalProps) => (
  <UxElement spec={TOOL_CALL_APPROVAL_SPEC} {...props} />
);
