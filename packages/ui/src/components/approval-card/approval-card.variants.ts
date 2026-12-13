import type { ApprovalRisk } from "./approval-card.types.js";

export const approvalCardVariants =
  "@container relative box-border w-full min-w-0 font-sans text-[13px] leading-5 text-card-foreground [&_*]:box-border";
export const approvalCardShell = "relative rounded-2xl bg-card shadow-sm ring-1 ring-border";
export const approvalButton =
  "m-0 inline-flex h-[34px] shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-[10px] border-0 px-3 font-sans text-[13px] leading-5 font-medium outline-none transition-colors duration-(--ui-duration-fast) focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-reduce:transition-none";
export const approvalGhost = `${approvalButton} bg-transparent text-card-foreground hover:bg-muted active:scale-[.98]`;
export const approvalSolid = `${approvalButton} bg-card-foreground text-card px-3.5 hover:bg-card-foreground/90 active:scale-[.98] dark:bg-foreground dark:text-background`;
export const approvalKbd =
  "ml-0.5 rounded-[5px] px-1 font-sans text-[10.5px] leading-4 font-medium @max-[400px]:hidden";
export const approvalRiskMeta: Record<ApprovalRisk, { name: string; className: string }> = {
  low: { name: "低风险", className: "bg-muted text-muted-foreground" },
  medium: { name: "中风险", className: "bg-warning/12 text-warning" },
  high: { name: "高风险", className: "bg-destructive/12 text-destructive" },
};
export const approvalMotion = `@media (prefers-reduced-motion:no-preference){
 @keyframes matt-approval-resolve{from{opacity:0;translate:0 4px}}
 @keyframes matt-approval-check{from{stroke-dashoffset:1}}
 @keyframes matt-approval-busy{to{transform:rotate(360deg)}}
 [data-slot=approval-resolved]{animation:matt-approval-resolve var(--ui-duration-normal) var(--ui-ease-out)}
 [data-slot=approval-mark] path{stroke-dasharray:1;animation:matt-approval-check var(--ui-duration-normal) var(--ui-ease-out) var(--ui-duration-fast) backwards}
 [data-slot=approval-busy]{animation:matt-approval-busy calc(var(--ui-duration-slow)*2) linear infinite}
}`;
