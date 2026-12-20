/**
 * DataState：数据驱动组件的数据区域状态视图。
 * 加载态为带读屏文案的骨架，空态复用 EmptyState，错误态带 role="alert" 与可选重试；
 * 每种状态都可由 loadingState / emptyState / errorState 整体替换，成功态直接渲染 children。
 */
import { cn } from "@matt-ui/utils";
import { CircleAlert } from "lucide-react";
import { Button } from "../button/index.js";
import { EmptyState } from "../empty-state/index.js";
import { DEFAULT_DATA_STATE_LABELS } from "./data-state.model.js";
import type { DataStateLabels, DataStateProps } from "./data-state.types.js";
import { dataStateErrorIcon, dataStateRoot, dataStateSkeletonRow } from "./data-state.variants.js";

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
