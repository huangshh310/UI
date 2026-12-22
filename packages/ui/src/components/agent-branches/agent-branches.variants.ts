/**
 * AgentBranches 的样式定义。
 */
import type { BranchTone } from "./agent-branches.types.js";

export const agentBranchesVariants =
  "@container box-border w-full min-w-0 overflow-hidden rounded-2xl border border-solid border-border bg-muted/50 font-sans text-xs text-foreground shadow-sm [&_*]:box-border";
export const branchFocus =
  "cursor-pointer border-0 p-0 font-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";
export const branchTones: Record<BranchTone, string> = {
  blue: "text-palette-blue",
  violet: "text-palette-purple",
  teal: "text-palette-teal",
  orange: "text-palette-orange",
  pink: "text-palette-pink",
  green: "text-palette-green",
};
export const branchPalette = Object.keys(branchTones) as BranchTone[];
export const laneHeight = 52;
