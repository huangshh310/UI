// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AppShellFloating：灰色画布配双侧浮动白卡的三栏应用外壳。
 */

import {
  AppShell,
  type AppShellBaseProps,
  type AppShellData,
  type AppShellLabels,
} from "@/components/ui/app-shell-inset";
import { type DataSourceProps, type DataStatusProps } from "@/components/ui/data-state";
import { cn } from "@/lib/utils";

export const appShellFloatingFrameClass = "bg-background";
export type AppShellFloatingData = AppShellData;
export type AppShellFloatingLabels = AppShellLabels;

export type AppShellFloatingProps<TSource = AppShellFloatingData> = Omit<
  AppShellBaseProps,
  "frame"
> &
  DataStatusProps &
  DataSourceProps<AppShellFloatingData, TSource>;
export const AppShellFloating = <TSource = AppShellFloatingData,>({
  className,
  ...props
}: AppShellFloatingProps<TSource>) => (
  <AppShell {...props} frame="floating" className={cn(appShellFloatingFrameClass, className)} />
);
