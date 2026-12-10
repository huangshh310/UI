"use client";

/**
 * Trace：智能体推理、工具调用、CI 运行等过程的可展开步骤轨迹。
 * 数据驱动、零交互底座，原生 button 承载展开折叠语义与键盘操作；
 * 父行聚合状态不做自动推导，由使用方自行计算后通过节点 status 传入。
 */
import { cn } from "@matt-ui/utils";
import { CheckCircle2, ChevronRight, Circle, CircleX, Loader2 } from "lucide-react";
import { useId, useState } from "react";
import type { ReactNode } from "react";
import type { TraceNode, TraceProps, TraceStatus } from "./trace.types.js";
import {
  traceBadgeVariants,
  traceGroupVariants,
  traceIconVariants,
  traceRootVariants,
  traceRowVariants,
  traceToggleVariants,
} from "./trace.variants.js";

/** 状态文字徽章：状态不只靠颜色传达，低视力与色弱用户也能分辨 */
const STATUS_LABELS: Record<TraceStatus, string> = {
  pending: "排队中",
  running: "运行中",
  success: "成功",
  failed: "失败",
};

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
}

/** 行首内容：chevron、状态图标、标题与状态文字徽章 */
const TraceHeading = ({ node, expandable, expanded }: TraceHeadingProps) => (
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
    <span className={traceBadgeVariants({ status: node.status })}>
      {STATUS_LABELS[node.status]}
    </span>
  </>
);

interface TraceRegionProps {
  node: TraceNode;
  regionId: string;
  hasChildren: boolean;
  isExpanded: (id: string) => boolean;
  onToggle: (id: string) => void;
}

/** 展开区域：详情内容与带缩进参考线的嵌套子步骤 */
const TraceRegion = ({ node, regionId, hasChildren, isExpanded, onToggle }: TraceRegionProps) => (
  <div id={regionId}>
    {node.detail && (
      <div className="px-2 pt-0.5 pb-1.5 pl-[34px] text-xs text-muted-foreground">
        {node.detail}
      </div>
    )}
    {hasChildren && (
      <div className={traceGroupVariants()}>
        {node.children!.map((child) => (
          <TraceRow key={child.id} node={child} isExpanded={isExpanded} onToggle={onToggle} />
        ))}
      </div>
    )}
  </div>
);

interface TraceRowProps {
  node: TraceNode;
  isExpanded: (id: string) => boolean;
  onToggle: (id: string) => void;
}

const TraceRow = ({ node, isExpanded, onToggle }: TraceRowProps) => {
  const regionId = useId();
  const expanded = isExpanded(node.id);
  const hasChildren = Boolean(node.children && node.children.length > 0);
  const expandable = Boolean(node.detail) || hasChildren;
  const heading = <TraceHeading node={node} expandable={expandable} expanded={expanded} />;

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
            onClick={() => onToggle(node.id)}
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
        <TraceRegion
          node={node}
          regionId={regionId}
          hasChildren={hasChildren}
          isExpanded={isExpanded}
          onToggle={onToggle}
        />
      )}
    </div>
  );
};

/** 收集节点级 defaultExpanded 标记（含后代） */
const collectDefaultExpanded = (nodes: TraceNode[], sink: Set<string>) => {
  for (const node of nodes) {
    if (node.defaultExpanded) sink.add(node.id);
    if (node.children) collectDefaultExpanded(node.children, sink);
  }
};

export const Trace = ({
  nodes,
  expanded,
  defaultExpanded,
  onExpandedChange,
  ariaLabel = "步骤轨迹",
  className,
  ...props
}: TraceProps) => {
  const [innerExpanded, setInnerExpanded] = useState<string[]>(() => {
    const sink = new Set(defaultExpanded ?? []);
    collectDefaultExpanded(nodes, sink);
    return [...sink];
  });
  const current = expanded ?? innerExpanded;
  const isExpanded = (id: string) => current.includes(id);

  const toggle = (id: string) => {
    const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
    if (expanded === undefined) setInnerExpanded(next);
    onExpandedChange?.(next);
  };

  return (
    <section
      data-slot="trace"
      aria-label={ariaLabel}
      className={cn(traceRootVariants(), className)}
      {...props}
    >
      {nodes.map((node) => (
        <TraceRow key={node.id} node={node} isExpanded={isExpanded} onToggle={toggle} />
      ))}
    </section>
  );
};
