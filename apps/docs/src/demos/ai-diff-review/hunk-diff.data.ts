import type { HunkDiffData } from "@matt-ui/ui";

/** 3 个变更块的 Q3 退款规则改动，涵盖数值替换、不等行增删对齐与变量引用 */
export const Q3_REFUND_DIFF: HunkDiffData = {
  title: "应用 Q3 退款规则",
  file: "src/billing/refunds.ts",
  hunks: [
    {
      id: "limits",
      scope: "LIMITS",
      oldStart: 12,
      newStart: 12,
      lines: [
        ["ctx", "export const LIMITS = {"],
        ["del", "  windowDays: 30,"],
        ["add", "  windowDays: 45,"],
        ["ctx", "  autoRefundMax: 150,"],
        ["del", "  approvalOver: 1000,"],
        ["add", "  approvalOver: 500,"],
        ["ctx", "}"],
      ],
    },
    {
      id: "refund",
      scope: "refund(order)",
      oldStart: 28,
      newStart: 28,
      lines: [
        ["ctx", "export function refund(order: Order) {"],
        ["del", "  if (order.damaged) return hold(order)"],
        ["add", "  if (order.damaged && isSmall(order)) {"],
        ["add", "    return issue(order, 'damaged')"],
        ["add", "  }"],
        ["ctx", "  return review(order)"],
      ],
    },
    {
      id: "approval",
      scope: "needsApproval(order)",
      oldStart: 41,
      newStart: 43,
      lines: [
        ["ctx", "function needsApproval(order: Order) {"],
        ["del", "  return order.total > 1000"],
        ["add", "  return order.total > LIMITS.approvalOver"],
        ["ctx", "}"],
      ],
    },
  ],
};

/** 流式写入示例：指数退避重试改动 */
export const RETRY_BACKOFF_DIFF: HunkDiffData = {
  title: "为请求重试增加指数退避",
  file: "src/lib/fetch.ts",
  hunks: [
    {
      id: "backoff",
      scope: "retryDelay(attempt)",
      oldStart: 8,
      newStart: 8,
      lines: [
        ["ctx", "function retryDelay(attempt: number) {"],
        ["del", "  return 500"],
        ["add", "  return Math.min(8000, 250 * 2 ** attempt)"],
        ["ctx", "}"],
      ],
    },
    {
      id: "request",
      scope: "fetchWithRetry(url)",
      oldStart: 24,
      newStart: 24,
      lines: [
        ["ctx", "export async function fetchWithRetry(url: string) {"],
        ["del", "  for (let i = 0; i < 2; i++) {"],
        ["add", "  for (let i = 0; i < 4; i++) {"],
        ["ctx", "    const res = await fetch(url)"],
        ["ctx", "    if (res.ok) return res"],
        ["add", "    await sleep(retryDelay(i))"],
        ["ctx", "  }"],
      ],
    },
  ],
};

/** 单变更块精简审阅示例 */
export const SINGLE_HUNK_DIFF: HunkDiffData = {
  title: "到期日期统一按 UTC 输出",
  file: "src/lib/dates.ts",
  hunks: [
    {
      id: "due-date",
      scope: "formatDueDate(iso)",
      oldStart: 14,
      newStart: 14,
      lines: [
        ["ctx", "export function formatDueDate(iso: string) {"],
        ["del", "  return new Date(iso).toLocaleDateString()"],
        ["add", "  return new Date(iso).toISOString().slice(0, 10)"],
        ["ctx", "}"],
      ],
    },
  ],
};
