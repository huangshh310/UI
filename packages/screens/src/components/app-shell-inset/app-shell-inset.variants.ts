/**
 * AppShell 视觉变体与静态类名常量。
 * 四种壳体形态（inset / flat / floating / island）遵循纯净中性表面阶梯与 0.5px 细环微影规范。
 */
import { cva } from "class-variance-authority";

export const appShellRootVariants = cva(
  "@container relative box-border flex h-[740px] min-h-[560px] w-full min-w-0 overflow-hidden text-[13px] text-foreground antialiased",
  {
    variants: {
      frame: {
        flat: "bg-card",
        inset: "bg-background",
        floating: "bg-background",
        island: "bg-card",
      },
    },
    defaultVariants: { frame: "inset" },
  },
);

export const appShellSidebarVariants = cva(
  "box-border hidden shrink-0 flex-col overflow-hidden transition-[width] duration-(--ui-duration-slow) ease-(--ui-ease-out) @[780px]:flex",
  {
    variants: {
      frame: {
        flat: "border-r border-solid border-border/80 bg-background/70",
        inset: "bg-transparent",
        floating:
          "my-2 ml-2 rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)]",
        island: "my-2 ml-2 rounded-xl bg-background shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { frame: "inset" },
  },
);

export const appShellMainWrapperVariants = cva(
  "relative box-border flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden",
  {
    variants: {
      frame: {
        flat: "bg-card",
        inset:
          "@[780px]:my-2 @[780px]:rounded-xl bg-card @[780px]:border @[780px]:border-solid @[780px]:border-border/80",
        floating: "bg-transparent",
        island: "bg-transparent",
      },
    },
    defaultVariants: { frame: "inset" },
  },
);

export const appShellWorkspaceVariants = cva(
  "box-border hidden shrink-0 flex-col overflow-hidden transition-[width] duration-(--ui-duration-slow) ease-(--ui-ease-out) @[780px]:flex",
  {
    variants: {
      frame: {
        flat: "border-l border-solid border-border/80 bg-card",
        inset: "my-2 mr-2 ml-1 rounded-xl border border-solid border-border/80 bg-secondary/45",
        floating:
          "my-2 mr-2 ml-1 rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)]",
        island:
          "my-2 mr-2 ml-1 rounded-xl bg-background shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { frame: "inset" },
  },
);

export const appShellIconButtonClass =
  "box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-[7px] border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-foreground/[0.04] hover:text-foreground dark:hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const appShellFloatingTriggerClass =
  "box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-[7px] border-0 bg-card p-0 text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)] transition-all duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const appShellNavItemClass =
  "box-border flex h-[30px] w-full cursor-pointer appearance-none items-center gap-2 rounded-lg border-0 bg-transparent px-2 text-left text-[13px] font-normal text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-foreground/[0.03] hover:text-foreground dark:hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring aria-[current=page]:bg-foreground/[0.055] dark:aria-[current=page]:bg-white/10 aria-[current=page]:font-medium aria-[current=page]:text-foreground";

export const appShellRailItemClass =
  "box-border inline-flex size-8 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-foreground/[0.04] hover:text-foreground dark:hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring aria-[current=page]:bg-foreground/[0.06] dark:aria-[current=page]:bg-white/10 aria-[current=page]:text-foreground";

export const appShellSearchTriggerClass =
  "box-border flex h-8 w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 bg-card pr-1.5 pl-2.5 text-left text-[13px] text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)] transition-shadow duration-(--ui-duration-fast) outline-none hover:text-foreground hover:shadow-[0_0_0_0.5px_var(--ui-input),0_1px_3px_rgba(0,0,0,0.06)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const appShellSectionCardClass =
  "box-border overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.08),0_1px_2px_0_rgba(0,0,0,0.04)]";

export const appShellMenuSurfaceClass =
  "box-border z-(--ui-z-dropdown) min-w-56 overflow-hidden rounded-xl bg-popover p-1 text-popover-foreground shadow-lg ring-1 ring-border/70";

export const appShellMenuItemClass =
  "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-[7px] border-0 bg-transparent px-2.5 py-1.5 text-left text-[13px] text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const appShellDangerMenuItemClass =
  "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-[7px] border-0 bg-transparent px-2.5 py-1.5 text-left text-[13px] text-destructive transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const appShellScrollAreaClass =
  "min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
