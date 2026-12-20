// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
/**
 * DataState：数据驱动组件的数据区域状态视图。
 * 加载态为带读屏文案的骨架，空态复用 EmptyState，错误态带 role="alert" 与可选重试；
 * 每种状态都可由 loadingState / emptyState / errorState 整体替换，成功态直接渲染 children。
 */

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";
import { CircleAlert } from "lucide-react";
import { type ComponentProps, type ReactNode, useMemo } from "react";

export const dataStateRoot =
  "box-border flex w-full min-w-0 flex-col items-center justify-center gap-3 rounded-xl px-4 py-8 text-center text-sm";

export const dataStateSkeletonRow = "h-3 rounded-md bg-muted motion-safe:animate-pulse";

export const dataStateErrorIcon =
  "inline-flex size-10 items-center justify-center rounded-xl bg-destructive/10 text-destructive";
/** 数据驱动组件的数据状态 */
export type DataStatus = "loading" | "empty" | "error" | "success";

/** 数据状态的默认文案；各组件的 labels 类型继承它，一并支持覆盖 */
export interface DataStateLabels {
  /** 加载态的读屏文案 */
  loading: string;
  /** 空态标题 */
  empty: string;
  /** 未提供 error 时错误态展示的文案 */
  error: string;
  /** 重试按钮文字 */
  retry: string;
}

/** 数据驱动组件统一暴露的状态属性 */
export interface DataStatusProps {
  /** 数据状态；省略时按数据是否为空推导为 "empty" 或 "success" */
  status?: DataStatus;
  /** status 为 "error" 时展示的错误信息 */
  error?: ReactNode;
  /** 提供时错误态显示重试按钮，点击调用 */
  onRetry?: () => void;
  /** 替换默认加载态 */
  loadingState?: ReactNode;
  /** 替换默认空态 */
  emptyState?: ReactNode;
  /** 替换默认错误态 */
  errorState?: ReactNode;
}

/** 把使用者自有的数据结构转换为组件数据模型的适配函数 */
export type DataAdapter<TSource, TData> = (source: TSource) => TData;

/**
 * 数据来源：直接传入组件数据模型；或传入任意结构的源数据并提供 adapter。
 * 未提供 adapter 时 data 必须是组件数据模型，类型检查阻止未经转换的接口数据直接进入组件。
 */
export type DataSourceProps<TData, TSource = TData> =
  { data?: TData; adapter?: undefined } | { data?: TSource; adapter: DataAdapter<TSource, TData> };

/** DataState 组件的 Props：按已解析的状态渲染加载、空、错误三种状态视图，成功时渲染 children */
export interface DataStateProps extends DataStatusProps, Omit<ComponentProps<"div">, "children"> {
  /** 已解析的数据状态 */
  status: DataStatus;
  /** 覆盖默认状态文案 */
  labels?: Partial<DataStateLabels>;
  /** 默认加载骨架的行数 */
  skeletonRows?: number;
  /** 成功态内容 */
  children?: ReactNode;
}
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
const SKELETON_WIDTHS = ["w-full", "w-11/12", "w-4/5", "w-2/3", "w-3/4"] as const;

const DefaultLoading = ({ rows, label }: { rows: number; label: string }) => (
  <div className="flex w-full flex-col items-stretch gap-2.5">
    {Array.from({ length: rows }, (_, index) => (
      <span
        key={index}
        aria-hidden="true"
        className={cn(dataStateSkeletonRow, SKELETON_WIDTHS[index % SKELETON_WIDTHS.length])}
      />
    ))}
    <span className="sr-only">{label}</span>
  </div>
);

const DefaultError = ({
  error,
  onRetry,
  labels,
}: Pick<DataStateProps, "error" | "onRetry"> & { labels: DataStateLabels }) => (
  <>
    <span aria-hidden="true" className={dataStateErrorIcon}>
      <CircleAlert className="size-5" />
    </span>
    <p className="m-0 max-w-sm text-muted-foreground">{error ?? labels.error}</p>
    {onRetry && (
      <Button variant="outline" size="sm" onClick={onRetry}>
        {labels.retry}
      </Button>
    )}
  </>
);

export const DataState = ({
  status,
  error,
  onRetry,
  loadingState,
  emptyState,
  errorState,
  labels,
  skeletonRows = 3,
  className,
  ...props
}: DataStateProps) => {
  if (status === "success") return props.children;
  const text = { ...DEFAULT_DATA_STATE_LABELS, ...labels };
  const shared = {
    "data-slot": "data-state",
    "data-status": status,
    className: cn(dataStateRoot, className),
    ...props,
    children: undefined,
  };

  if (status === "loading") {
    return (
      <div {...shared} aria-busy="true">
        {loadingState ?? <DefaultLoading rows={skeletonRows} label={text.loading} />}
      </div>
    );
  }
  if (status === "error") {
    return (
      <div {...shared} role="alert">
        {errorState ?? <DefaultError error={error} onRetry={onRetry} labels={text} />}
      </div>
    );
  }
  return (
    <div {...shared}>
      {emptyState ?? <EmptyState variant="compact" compact title={text.empty} />}
    </div>
  );
};
