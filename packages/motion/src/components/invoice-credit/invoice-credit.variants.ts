import { cn } from "@matt-ui/utils";
import type { InvoiceCreditStyleVariant } from "./invoice-credit.types.js";

export const invoiceCreditRootClass = (variant: InvoiceCreditStyleVariant) =>
  cn(
    "@container relative box-border flex w-full max-w-[760px] min-w-0 flex-col text-[13px] leading-5 text-foreground antialiased",
    variant === "classic"
      ? "rounded-2xl bg-secondary/55 p-3.5 shadow-[0_0_0_0.5px_var(--ui-border)]"
      : "bg-transparent",
  );

export const invoiceCreditSheetClass = (variant: InvoiceCreditStyleVariant, active: boolean) =>
  cn(
    "col-start-1 row-start-1 box-border flex w-full min-w-0 flex-col rounded-[12px] bg-card px-5 py-6 text-foreground @[560px]:px-9 @[560px]:pt-8 @[560px]:pb-7",
    variant === "classic"
      ? "shadow-[0_0_0_0.5px_var(--ui-border),0_4px_16px_-4px_rgba(0,0,0,0.09)]"
      : "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.1),0_1px_2px_0_rgba(0,0,0,0.05)]",
    active ? "relative z-10" : "pointer-events-none z-0 select-none",
  );

export const invoiceCreditSectionHeadingClass = (variant: InvoiceCreditStyleVariant) =>
  cn(
    "m-0 text-muted-foreground",
    variant === "classic"
      ? "text-xs font-medium"
      : "text-[10px] leading-4 font-semibold tracking-[0.05em] uppercase",
  );

export const invoiceCreditActionBtnClass = (variant: InvoiceCreditStyleVariant) =>
  cn(
    "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    variant === "classic"
      ? "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)]"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

export const invoiceCreditPrimaryBtnClass = (variant: InvoiceCreditStyleVariant) =>
  cn(
    "box-border inline-flex h-7.5 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-all duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-35 motion-reduce:transition-none",
    variant === "classic" &&
      "shadow-[0_1px_2px_rgba(0,0,0,0.18),inset_0_1px_0_rgba(255,255,255,0.16)]",
  );

export const invoiceCreditCheckboxClass = (checked: boolean, disabled: boolean) =>
  cn(
    "relative box-border inline-flex size-4 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-[5px] border-0 p-0 transition-colors duration-(--ui-duration-fast) outline-none before:absolute before:-inset-2 before:content-[''] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    checked
      ? "bg-signal text-white"
      : "bg-card text-transparent shadow-[inset_0_0_0_1px_var(--ui-border)] hover:shadow-[inset_0_0_0_1px_var(--ui-muted-foreground)]",
    disabled && "cursor-not-allowed opacity-55",
  );

export const invoiceCreditAmountInputClass = (variant: InvoiceCreditStyleVariant) =>
  cn(
    "box-border h-7 w-[104px] rounded-md border-0 px-2 text-right font-mono text-xs text-foreground tabular-nums transition-colors duration-(--ui-duration-fast) outline-none focus-visible:bg-card focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 @[560px]:w-[120px]",
    variant === "classic"
      ? "bg-card shadow-[0_0_0_0.5px_var(--ui-border),inset_0_1px_1px_rgba(0,0,0,0.03)]"
      : "bg-secondary/50 shadow-[0_0_0_0.5px_var(--ui-border)]",
  );
