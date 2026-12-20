"use client";

/**
 * Trace：智能体推理、工具调用、CI 运行等过程的可展开步骤轨迹。
 * 数据由使用者经 data（或 data + adapter）提供，数据区域带加载 / 空 / 错误状态；
 * 原生 button 承载展开折叠语义与键盘操作；
 * 父行聚合状态不做自动推导，由使用方自行计算后通过节点 status 传入。
 */
import { cn } from "@matt-ui/utils";
import { CheckCircle2, ChevronRight, Circle, CircleX, Loader2 } from "lucide-react";
import { useId, useMemo } from "react";
import type { ReactNode } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { DEFAULT_TRACE_LABELS, useTraceExpanded } from "./trace.model.js";
import type { TraceLabels, TraceNode, TraceProps, TraceStatus } from "./trace.types.js";
import {
  traceBadgeVariants,
  traceGroupVariants,
  traceIconVariants,
  traceRootVariants,
  traceRowVariants,
  traceToggleVariants,
} from "./trace.variants.js";

const STATUS_ICONS: Record<TraceStatus, ReactNode> = {
  pending: <Circle aria-hidden="true" className="size-3.5" />,
  running: (
    <Loader2 aria-hidden="true" className="size-3.5 animate-spin motion-reduce:animate-none" />
  ),
  success: <CheckCircle2 aria-hidden="true" className="size-3.5" />,
  failed: <CircleX aria-hidden="true" className="size-3.5" />,
};

interface TraceHeadingProps {
  node: TraceNode;
  expandable: boolean;
  expanded: boolean;
  labels: TraceLabels;
}

/** 行首内容：chevron、状态图标、标题与状态文字徽章（状态不只靠颜色传达） */
const TraceHeading = ({ node, expandable, expanded, labels }: TraceHeadingProps) => (
  <>
    {expandable && (
      <ChevronRight
        aria-hidden="true"
        className={cn(
          "size-3.5 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
          expanded && "rotate-90",
        )}
      />
    )}
    <span className={traceIconVariants({ status: node.status })}>
      {node.icon ?? STATUS_ICONS[node.status]}
    </span>
    <span className="min-w-0 flex-1 truncate">{node.title}</span>
    <span data-slot="trace-badge" className={traceBadgeVariants({ status: node.status })}>
      {labels[node.status]}
    </span>
  </>
);

/** 行渲染共享的上下文：展开查询、切换与文案 */
interface TraceRowContext {
  isExpanded: (id: string) => boolean;
  onToggle: (id: string) => void;
  labels: TraceLabels;
}

interface TraceRegionProps {
  node: TraceNode;
  regionId: string;
  hasChildren: boolean;
  ctx: TraceRowContext;
}

/** 展开区域：详情内容与带缩进参考线的嵌套子步骤 */
const TraceRegion = ({ node, regionId, hasChildren, ctx }: TraceRegionProps) => (
  <div id={regionId} data-slot="trace-region">
    {node.detail && (
      <div
        data-slot="trace-detail"
        className="px-2 pt-0.5 pb-1.5 pl-[34px] text-xs text-muted-foreground"
      >
        {node.detail}
      </div>
    )}
    {hasChildren && (
      <div data-slot="trace-group" className={traceGroupVariants()}>
        {node.children!.map((child) => (
          <TraceRow key={child.id} node={child} ctx={ctx} />
        ))}
      </div>
    )}
  </div>
);

const TraceRow = ({ node, ctx }: { node: TraceNode; ctx: TraceRowContext }) => {
  const regionId = useId();
  const expanded = ctx.isExpanded(node.id);
  const hasChildren = Boolean(node.children && node.children.length > 0);
  const expandable = Boolean(node.detail) || hasChildren;
  const heading = (
    <TraceHeading node={node} expandable={expandable} expanded={expanded} labels={ctx.labels} />
  );

  return (
    <div data-slot="trace-node">
      <div
        data-slot="trace-row"
        data-status={node.status}
        className={traceRowVariants({ status: node.status })}
      >
        {expandable ? (
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={regionId}
            className={traceToggleVariants()}
            onClick={() => ctx.onToggle(node.id)}
          >
            {heading}
          </button>
        ) : (
          <div className="flex min-w-0 flex-1 items-center gap-1.5 px-2 py-1.5 pl-[26px] text-[13px]">
            {heading}
          </div>
        )}
        {node.actions && (
          <div data-slot="trace-actions" className="flex shrink-0 items-center pr-1.5">
            {node.actions}
          </div>
        )}
      </div>
      {expandable && expanded && (
        <TraceRegion node={node} regionId={regionId} hasChildren={hasChildren} ctx={ctx} />
      )}
    </div>
  );
};

const EMPTY_NODES: TraceNode[] = [];

/** 剥离组件自有属性，其余原生属性透传到根 section */
function nativeSectionProps<TSource>(props: TraceProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    expanded: _expanded,
    defaultExpanded: _defaultExpanded,
    onExpandedChange: _onExpandedChange,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

export function Trace<TSource = TraceNode[]>(props: TraceProps<TSource>) {
  const nodes = useAdaptedData(props) ?? EMPTY_NODES;
  const status = resolveDataStatus(props.status, nodes.length === 0);
  const labels = useMemo(() => ({ ...DEFAULT_TRACE_LABELS, ...props.labels }), [props.labels]);
  const { isExpanded, toggle } = useTraceExpanded({
    nodes,
    expanded: props.expanded,
    defaultExpanded: props.defaultExpanded,
    onExpandedChange: props.onExpandedChange,
  });
  const ctx: TraceRowContext = { isExpanded, onToggle: toggle, labels };

  return (
    <section
      data-slot="trace"
      data-status={status}
      aria-label={labels.region}
      aria-busy={status === "loading" || undefined}
      className={cn(traceRootVariants(), props.className)}
      {...nativeSectionProps(props)}
    >
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
      >
        {nodes.map((node) => (
          <TraceRow key={node.id} node={node} ctx={ctx} />
        ))}
      </DataState>
    </section>
  );
}
