"use client";

/**
 * AppShellFloating：灰色画布配双侧浮动白卡的三栏应用外壳。
 */
import { cn } from "@matt-ui/utils";
import { AppShell } from "../app-shell-inset/index.js";
import type { AppShellFloatingData, AppShellFloatingProps } from "./app-shell-floating.types.js";
import { appShellFloatingFrameClass } from "./app-shell-floating.variants.js";

export const AppShellFloating = <TSource = AppShellFloatingData,>({
  className,
  ...props
}: AppShellFloatingProps<TSource>) => (
  <AppShell {...props} frame="floating" className={cn(appShellFloatingFrameClass, className)} />
);
