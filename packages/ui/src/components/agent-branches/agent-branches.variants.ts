/**
 * AgentBranches 的样式定义。
 */
import type { BranchTone } from "./agent-branches.types.js";

export const agentBranchesVariants =
  "@container box-border w-full min-w-0 overflow-hidden rounded-2xl border border-solid border-border bg-muted/50 font-sans text-xs text-foreground shadow-sm [&_*]:box-border";
export const branchFocus =
  "cursor-pointer border-0 p-0 font-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";
export const branchTones: Record<BranchTone, string> = {
  blue: "text-[color:oklch(from_var(--ui-primary,var(--primary))_l_c_242)]",
  violet: "text-primary",
  teal: "text-[color:oklch(from_var(--ui-primary,var(--primary))_l_c_180)]",
  orange: "text-[color:oklch(from_var(--ui-primary,var(--primary))_l_c_61)]",
  pink: "text-[color:oklch(from_var(--ui-primary,var(--primary))_l_c_357)]",
  green: "text-[color:oklch(from_var(--ui-primary,var(--primary))_l_c_150)]",
};
export const branchPalette = Object.keys(branchTones) as BranchTone[];
export const laneHeight = 52;
