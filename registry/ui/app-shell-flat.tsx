// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AppShellFlat：单像素发丝细线分隔的全铺三栏应用外壳。
 */

import {
  AppShell,
  type AppShellBaseProps,
  type AppShellData,
  type AppShellLabels,
} from "@/components/ui/app-shell-inset";
import { type DataSourceProps, type DataStatusProps } from "@/components/ui/data-state";
import { cn } from "@/lib/utils";

export const appShellFlatFrameClass = "bg-card";
export type AppShellFlatData = AppShellData;
export type AppShellFlatLabels = AppShellLabels;

export type AppShellFlatProps<TSource = AppShellFlatData> = Omit<AppShellBaseProps, "frame"> &
  DataStatusProps &
  DataSourceProps<AppShellFlatData, TSource>;
export const AppShellFlat = <TSource = AppShellFlatData,>({
  className,
  ...props
}: AppShellFlatProps<TSource>) => (
  <AppShell {...props} frame="flat" className={cn(appShellFlatFrameClass, className)} />
);
