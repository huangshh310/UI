/**
 * CommitTrail 的卡片、行、类型标签与统一焦点环。
 */
import { cva } from "class-variance-authority";

export const commitTrailVariants = cva(
  "@container flex max-h-[344px] min-w-0 w-full max-w-[440px] flex-col overflow-hidden rounded-xl bg-card p-2 pt-1 pb-2.5 font-sans text-[13px] leading-5 text-card-foreground shadow-xs ring-1 ring-border/70",
);

export const COMMIT_TRAIL_FOCUS =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const commitTrailRowVariants = cva(
  "relative flex h-8 min-w-0 w-full cursor-pointer items-center rounded-md px-2 text-left transition-colors duration-(--ui-duration-fast) hover:bg-secondary/40 aria-expanded:bg-secondary/40",
);

export const commitTrailSubRowVariants = cva(
  "relative flex h-6 min-w-0 w-full cursor-pointer items-center rounded-md pr-2 pl-[46px] text-left transition-colors duration-(--ui-duration-fast) hover:bg-secondary/40 aria-expanded:bg-secondary/40",
);

export const commitTrailKindVariants = cva(
  "ml-2 inline-flex h-5 shrink-0 items-center overflow-hidden rounded-md px-[7px] font-medium text-[11px] leading-none @max-[360px]:size-1.5 @max-[360px]:rounded-full @max-[360px]:bg-current @max-[360px]:p-0 @max-[360px]:text-[0px]",
  {
    variants: {
      kind: {
        feature: "bg-commit-feature/12 text-commit-feature",
        fix: "bg-commit-fix/12 text-commit-fix",
        refactor: "bg-commit-refactor/12 text-commit-refactor",
        docs: "bg-commit-docs/12 text-commit-docs",
        release: "bg-commit-release/12 text-commit-release",
      },
    },
    defaultVariants: { kind: "feature" },
  },
);
