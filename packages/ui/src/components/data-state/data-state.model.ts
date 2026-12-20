/**
 * DataState 的数据适配与状态推导：供全部数据驱动组件复用。
 */
import { useMemo } from "react";
import type { DataSourceProps, DataStateLabels, DataStatus } from "./data-state.types.js";

export const DEFAULT_DATA_STATE_LABELS: DataStateLabels = {
  loading: "加载中",
  empty: "暂无数据",
  error: "加载失败",
  retry: "重试",
};

/** 显式 status 优先；否则按数据是否为空推导 */
export const resolveDataStatus = (status: DataStatus | undefined, isEmpty: boolean): DataStatus =>
  status ?? (isEmpty ? "empty" : "success");

/** 提供 adapter 时把源数据转换为组件数据模型，否则原样返回；adapter 或 data 引用变化时才重新转换 */
export const useAdaptedData = <TData, TSource>({
  data,
  adapter,
}: DataSourceProps<TData, TSource>): TData | undefined =>
  useMemo(() => {
    if (data === undefined) return undefined;
    // 解构后 TypeScript 不再关联 data 与 adapter 所属的联合分支：有 adapter 时 data 是源数据，否则已是数据模型
    return adapter ? adapter(data as TSource) : (data as TData);
  }, [data, adapter]);
