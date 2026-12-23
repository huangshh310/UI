/**
 * FolderDetailScreen 视觉变体与静态类名常量。
 */
import { cva } from "class-variance-authority";

export const folderDetailRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false: "h-[740px] min-h-[580px] overflow-hidden rounded-2xl border border-border shadow-xs",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const folderDetailScrollClass =
  "flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-6 py-6 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[720px]:px-8 @[720px]:py-7";

export const folderDetailPrimaryBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-[12px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const folderDetailSecondaryBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-3 text-[12px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const folderDetailFilterPillVariants = cva(
  "box-border inline-flex h-7 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 px-2.5 text-[12px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      active: {
        true: "bg-secondary text-foreground",
        false: "bg-transparent text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const folderDetailKindBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
  {
    variants: {
      kind: {
        doc: "bg-palette-blue/14 text-palette-blue",
        sheet: "bg-palette-green/14 text-palette-green",
        slide: "bg-palette-amber/16 text-palette-amber",
        image: "bg-palette-purple/14 text-palette-purple",
        code: "bg-signal/12 text-signal",
        archive: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { kind: "doc" },
  },
);

export const folderDetailCardClass = "group relative box-border flex min-w-0 flex-col gap-2";

export const folderDetailPreviewSurfaceClass =
  "relative flex h-[126px] w-full items-center justify-center overflow-hidden rounded-xl bg-secondary/35 shadow-[0_0_0_0.5px_var(--ui-border)] transition-[background-color,box-shadow] duration-(--ui-duration-fast) group-hover:bg-secondary/60 group-hover:shadow-[0_0_0_0.5px_var(--ui-border),0_2px_8px_rgba(0,0,0,0.04)]";

export const folderDetailMenuClass =
  "absolute right-0 top-full z-(--ui-z-dropdown) mt-1 box-border min-w-36 overflow-hidden rounded-xl bg-popover p-1 text-popover-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_6px_20px_rgba(0,0,0,0.08)]";
