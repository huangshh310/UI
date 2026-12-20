/**
 * TypingGuard 示例数据。
 */
export interface ApprovalRequestDemoItem {
  id: string;
  command: string;
}

export const APPROVAL_COMMAND_SAMPLES = ["pnpm test", "pnpm build", "git status --short"] as const;

export const createApprovalRequest = (seq: number): ApprovalRequestDemoItem => ({
  id: `req-${seq}`,
  command: APPROVAL_COMMAND_SAMPLES[(seq - 1) % APPROVAL_COMMAND_SAMPLES.length]!,
});

export const createBatchRequestIds = (startIndex: number): string[] => [
  `req-${startIndex + 1}`,
  `req-${startIndex + 2}`,
  `req-${startIndex + 3}`,
];
