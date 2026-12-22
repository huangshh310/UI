/**
 * AppShellFlat 的公开类型定义。
 */
import type { AppShellBaseProps, AppShellData, AppShellLabels } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStatusProps } from "../data-state/index.js";

export type AppShellFlatData = AppShellData;
export type AppShellFlatLabels = AppShellLabels;

export type AppShellFlatProps<TSource = AppShellFlatData> = Omit<AppShellBaseProps, "frame"> &
  DataStatusProps &
  DataSourceProps<AppShellFlatData, TSource>;
