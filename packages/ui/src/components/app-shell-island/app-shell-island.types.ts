/**
 * AppShellIsland 的公开类型定义。
 */
import type { AppShellBaseProps, AppShellData, AppShellLabels } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStatusProps } from "../data-state/index.js";

export type AppShellIslandData = AppShellData;
export type AppShellIslandLabels = AppShellLabels;

export type AppShellIslandProps<TSource = AppShellIslandData> = Omit<AppShellBaseProps, "frame"> &
  DataStatusProps &
  DataSourceProps<AppShellIslandData, TSource>;
