import { cn } from "@matt-ui/utils";
import type { LiveSessionSurface } from "./live-session.types.js";

export const liveSessionRootClass = (surface: LiveSessionSurface, className?: string): string =>
  cn(
    "@container/lsc relative box-border flex w-full min-w-0 flex-col font-sans text-foreground antialiased",
    surface === "classic"
      ? "rounded-2xl border border-border bg-muted/45 p-3 shadow-xs @[860px]/lsc:p-4"
      : "rounded-2xl bg-background/60 p-3 ring-1 ring-inset ring-border/75 @[860px]/lsc:p-4",
    className,
  );

export const liveSessionGridClass = (): string =>
  "grid w-full min-w-0 grid-cols-1 items-stretch gap-4 @[860px]/lsc:grid-cols-[minmax(0,1fr)_304px]";

export const liveSessionStreamClass = (surface: LiveSessionSurface): string =>
  cn(
    "flex h-full min-w-0 flex-col justify-between rounded-xl p-3",
    surface === "classic"
      ? "border border-border bg-card shadow-xs"
      : "bg-card/80 ring-1 ring-inset ring-border/70",
  );

export const liveSessionSteeringClass = (surface: LiveSessionSurface): string =>
  cn(
    "max-w-none rounded-xl",
    surface === "classic"
      ? "border border-border shadow-xs ring-0"
      : "shadow-none ring-1 ring-inset ring-border/75",
  );

export const liveSessionContextClass = (surface: LiveSessionSurface): string =>
  cn(
    "max-w-none rounded-xl",
    surface === "classic"
      ? "border border-border shadow-xs ring-0"
      : "shadow-none ring-1 ring-inset ring-border/75",
  );
