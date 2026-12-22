import type { ApprovalCardLabels, ApprovalRisk } from "./approval-card.types.js";

export const approvalCardVariants =
  "@container relative box-border w-full min-w-0 font-sans text-[13px] leading-5 text-card-foreground [&_*]:box-border";
export const approvalCardShell = "relative rounded-2xl bg-card shadow-sm ring-1 ring-border";
export const approvalButton =
  "m-0 inline-flex h-[34px] shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-[10px] border-0 px-3 font-sans text-[13px] leading-5 font-medium outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-card motion-reduce:transition-none";
export const approvalGhost = `${approvalButton} bg-transparent text-card-foreground hover:bg-muted active:scale-[.98]`;
export const approvalSolid = `${approvalButton} bg-card-foreground text-card px-3.5 hover:bg-card-foreground/90 active:scale-[.98] dark:bg-foreground dark:text-background`;
export const approvalKbd =
  "ml-0.5 rounded-[5px] px-1 font-sans text-[10.5px] leading-4 font-medium @max-[400px]:hidden";
export const approvalRiskClass: Record<ApprovalRisk, string> = {
  low: "bg-muted text-muted-foreground",
  medium: "bg-warning/12 text-warning",
  high: "bg-destructive/12 text-destructive",
};
export const DEFAULT_APPROVAL_CARD_LABELS: ApprovalCardLabels = {
  approve: "批准",
  deny: "拒绝",
  edit: "编辑",
  always: "始终允许此操作",
  risk: { low: "低", medium: "中", high: "高" },
  riskSuffix: " 风险",
  remaining: (clock) => `剩余 ${clock}`,
  expiryNote: (seconds) => `除非批准，否则 ${seconds} 秒后自动拒绝。悬停或聚焦卡片时暂停计时。`,
  approved: "已批准",
  denied: "已拒绝",
  resolvedAt: " · 刚刚",
  announceApproved: (title) => `已批准：${title}`,
  announceDenied: (title) => `已拒绝：${title}`,
};
export const approvalMotion = `@media (prefers-reduced-motion:no-preference){
 @keyframes matt-approval-resolve{from{opacity:0;translate:0 4px}}
 @keyframes matt-approval-check{from{stroke-dashoffset:1}}
 @keyframes matt-approval-busy{to{transform:rotate(360deg)}}
 [data-slot=approval-resolved]{animation:matt-approval-resolve var(--ui-duration-normal) var(--ui-ease-out)}
 [data-slot=approval-mark] path{stroke-dasharray:1;animation:matt-approval-check var(--ui-duration-normal) var(--ui-ease-out) var(--ui-duration-fast) backwards}
 [data-slot=approval-busy]{animation:matt-approval-busy calc(var(--ui-duration-slow)*2) linear infinite}
}`;
