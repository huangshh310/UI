// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AppShellIsland：纯白主画布配双侧灰底圆角岛式面板的三栏应用外壳。
 */

import {
  AppShell,
  type AppShellBaseProps,
  type AppShellData,
  type AppShellLabels,
} from "@/components/ui/app-shell-inset";
import { type DataSourceProps, type DataStatusProps } from "@/components/ui/data-state";
import { cn } from "@/lib/utils";

export const appShellIslandFrameClass = "bg-card";
export type AppShellIslandData = AppShellData;
export type AppShellIslandLabels = AppShellLabels;

export type AppShellIslandProps<TSource = AppShellIslandData> = Omit<AppShellBaseProps, "frame"> &
  DataStatusProps &
  DataSourceProps<AppShellIslandData, TSource>;
export const AppShellIsland = <TSource = AppShellIslandData,>({
  className,
  ...props
}: AppShellIslandProps<TSource>) => (
  <AppShell {...props} frame="island" className={cn(appShellIslandFrameClass, className)} />
);
