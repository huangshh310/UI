import { cn } from "@matt-ui/utils";
import type { IntegrationSettingsSurface } from "./integration-settings.types.js";

export const INTEGRATION_SETTINGS_CSS = `@media (prefers-reduced-motion: no-preference) {
@keyframes matt-is-spin {
  to { transform: rotate(360deg); }
}
@keyframes matt-is-shimmer {
  from { background-position: 140% 0; }
  to { background-position: -40% 0; }
}
[data-slot="is-spinner"] {
  transform-origin: center;
  animation: matt-is-spin 0.85s linear infinite;
}
[data-slot="is-shimmer"] {
  background-image: linear-gradient(
    105deg,
    var(--ui-muted-foreground) 25%,
    var(--ui-foreground) 50%,
    var(--ui-muted-foreground) 75%
  );
  background-size: 240% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation: matt-is-shimmer 1.6s linear infinite;
}
}`;

export const isRootClass = (surface: IntegrationSettingsSurface, className?: string) =>
  cn(
    "relative box-border w-full max-w-[560px] font-sans text-card-foreground antialiased tabular-nums [&_*]:box-border",
    surface === "classic"
      ? "rounded-[18px] bg-muted/85 p-1 shadow-[0_0_0_1px_var(--ui-border),0_6px_22px_-6px_rgba(0,0,0,0.12)]"
      : "rounded-xl bg-card shadow-[0_0_0_1px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.06)] dark:shadow-[0_0_0_1px_var(--ui-border),0_2px_10px_rgba(0,0,0,0.45)]",
    className,
  );

export const isInnerClass = (surface: IntegrationSettingsSurface) =>
  cn(
    "w-full",
    surface === "classic"
      ? "rounded-[14px] border border-border bg-card shadow-2xs"
      : "rounded-xl bg-card",
  );

export const isSwitchTrackClass = (checked: boolean) =>
  cn(
    "relative inline-flex h-[18px] w-8 shrink-0 cursor-pointer appearance-none items-center rounded-full border-0 p-0.5 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
    checked ? "bg-signal" : "bg-border-strong",
  );

export const isSwitchThumbClass = (checked: boolean) =>
  cn(
    "pointer-events-none block size-[14px] rounded-full bg-signal-foreground shadow-xs transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
    checked ? "translate-x-[14px]" : "translate-x-0",
  );

export const isCollapseGridClass = (open: boolean) =>
  cn(
    "grid transition-[grid-template-rows,opacity] duration-(--ui-duration-normal) ease-out motion-reduce:transition-none",
    open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
  );

export const isKeyBarClass = (freshRevealed: boolean) =>
  cn(
    "flex h-9 w-full min-w-0 items-center gap-1 rounded-lg border px-3 transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
    freshRevealed ? "border-success/30 bg-success-soft/60" : "border-border bg-card",
  );

export const isDomainShellClass = (invalid: boolean) =>
  cn(
    "flex h-9 w-full min-w-0 items-center rounded-lg border transition-colors duration-(--ui-duration-fast) focus-within:ring-2 motion-reduce:transition-none",
    invalid
      ? "border-destructive/45 bg-destructive-soft/60 focus-within:border-destructive focus-within:ring-destructive/20"
      : "border-border bg-card focus-within:border-border-strong focus-within:ring-ring/20",
  );

export const isTzOptionClass = (selected: boolean) =>
  cn(
    "flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 px-2.5 py-1.5 text-left text-[13px] leading-5 outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    selected
      ? "bg-secondary font-medium text-foreground"
      : "bg-transparent text-foreground hover:bg-secondary/70",
  );

export const IS_CLS = {
  header: "flex items-center justify-between gap-3 px-5 py-4",
  identity: "flex min-w-0 flex-1 items-center gap-3",
  logoBox:
    "flex size-10 shrink-0 items-center justify-center rounded-[10px] border border-border bg-card text-sm font-semibold text-foreground shadow-xs",
  titleRow: "flex min-w-0 items-center gap-2",
  name: "truncate text-[15px] leading-5 font-semibold text-foreground",
  countBadge:
    "inline-flex shrink-0 items-center rounded-[5px] bg-muted px-1.5 py-0.5 font-mono text-[11px] leading-none font-medium text-muted-foreground tabular-nums",
  meta: "mt-0.5 truncate text-xs leading-4 text-muted-foreground",
  bodySections: "divide-y divide-border border-t border-border",
  section: "px-5 py-4",
  label: "mb-2 block text-[13px] leading-4 font-medium text-foreground",
  generateBtn:
    "flex h-9 w-full cursor-pointer appearance-none items-center justify-between rounded-lg border border-border bg-muted/75 px-3 text-[13px] font-medium text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-65 motion-reduce:transition-none",
  keyCode: "min-w-0 flex-1 truncate font-mono text-xs text-foreground",
  keyIconBtn:
    "inline-flex size-6 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
  regenBtn:
    "inline-flex h-6 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-md border border-border bg-card px-2 text-xs font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
  keyNotice: "mt-1.5 block text-xs leading-4 text-success",
  domainPrefix: "shrink-0 select-none pl-3 pr-0.5 text-[13px] text-muted-foreground",
  domainInput:
    "h-full min-w-0 flex-1 border-0 bg-transparent pr-2 text-[13px] text-foreground placeholder:text-muted-foreground outline-none disabled:cursor-not-allowed disabled:opacity-60",
  domainValidMark: "mr-3 inline-flex shrink-0 items-center text-success",
  hint: "mt-1.5 text-xs leading-4 text-muted-foreground",
  error: "mt-1.5 text-xs leading-4 text-destructive",
  tzWrap: "relative",
  tzTrigger:
    "flex h-9 w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 text-left text-[13px] text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:border-border-strong focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
  tzPopover:
    "absolute top-full right-0 left-0 z-(--ui-z-popover) mt-1.5 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg",
  tzSearchWrap:
    "mb-1.5 flex h-8 items-center gap-2 rounded-lg border border-border bg-card px-2.5 focus-within:border-border-strong focus-within:ring-2 focus-within:ring-ring/20",
  tzSearchInput:
    "h-full min-w-0 flex-1 border-0 bg-transparent text-xs text-foreground placeholder:text-muted-foreground outline-none",
  tzList: "m-0 max-h-[200px] list-none space-y-0.5 overflow-y-auto p-0",
  tzEmpty: "px-2.5 py-4 text-center text-xs text-muted-foreground",
  saveBar:
    "flex items-center justify-between gap-3 rounded-b-xl border-t border-border bg-muted/45 px-5 py-3",
  saveStatus: "flex items-center gap-2 text-xs font-medium text-muted-foreground",
  saveDot: "inline-block size-1.5 shrink-0 rounded-full bg-signal",
  saveActions: "flex shrink-0 items-center gap-2",
  discardBtn:
    "inline-flex h-8 cursor-pointer appearance-none items-center justify-center rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
  saveBtn:
    "inline-flex h-8 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-primary px-3.5 text-xs font-medium text-primary-foreground outline-none transition-opacity duration-(--ui-duration-fast) hover:opacity-90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-45 motion-reduce:transition-none",
} as const;
