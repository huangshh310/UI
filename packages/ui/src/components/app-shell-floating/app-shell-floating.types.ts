/**
 * AppShellFloating 的公开类型定义。
 */
import type { AppShellBaseProps, AppShellData, AppShellLabels } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStatusProps } from "../data-state/index.js";

export type AppShellFloatingData = AppShellData;
export type AppShellFloatingLabels = AppShellLabels;

export type AppShellFloatingProps<TSource = AppShellFloatingData> = Omit<
  AppShellBaseProps,
  "frame"
> &
  DataStatusProps &
  DataSourceProps<AppShellFloatingData, TSource>;
