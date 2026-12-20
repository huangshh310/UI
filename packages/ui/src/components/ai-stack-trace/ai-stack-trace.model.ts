/**
 * AiStackTrace 的默认文案、数字格式化与纯文本堆栈序列化。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { AiStackCause, AiStackFrame, AiStackTraceLabels } from "./ai-stack-trace.types.js";

export const DEFAULT_AI_STACK_TRACE_LABELS: AiStackTraceLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "错误堆栈",
  commandPrefix: "已执行",
  exitCode: (code) => `exit ${code}`,
  failedBadge: "失败",
  collapseTrace: "折叠错误堆栈",
  expandTrace: "展开错误堆栈",
  askFix: "请求修复",
  copyTrace: "复制错误堆栈",
  copySnippet: (file) => `复制 ${file} 代码片段`,
  frameworkFrames: (count) => `${count} 个框架帧`,
  frameworkDefault: "framework",
  causedBy: "Caused by",
};

export const defaultFormatStackNumber = (value: number): string => String(value);

export function formatRawTrace(
  name: string,
  message: string,
  frames: readonly AiStackFrame[],
  cause?: AiStackCause | null,
): string {
  const causeLine = cause
    ? [`Caused by ${cause.name}${cause.code ? ` ${cause.code}` : ""}: ${cause.message}`]
    : [];
  return [
    `${name}: ${message}`,
    ...frames.map((frame) => `  at ${frame.fn ? `${frame.fn} ` : ""}${frame.location}`),
    ...causeLine,
  ].join("\n");
}
