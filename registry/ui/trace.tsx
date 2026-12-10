// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Trace：智能体推理、工具调用、CI 运行等过程的可展开步骤轨迹。
 * 数据驱动、零交互底座，原生 button 承载展开折叠语义与键盘操作；
 * 父行聚合状态不做自动推导，由使用方自行计算后通过节点 status 传入。
 */

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { CheckCircle2, ChevronRight, Circle, CircleX, Loader2 } from "lucide-react";
import { type ComponentProps, type ReactNode, useId, useState } from "react";

export const traceRootVariants = cva("flex w-full flex-col gap-0.5 font-sans text-foreground");

export const traceRowVariants = cva(
  "flex items-center gap-0.5 rounded-lg transition-colors duration-(--ui-duration-fast)",
  {
    variants: {
      status: {
        pending: "",
        running: "",
        success: "",
        failed: "bg-destructive/6",
      },
    },
    defaultVariants: {
      status: "pending",
    },
  },
);

export const traceToggleVariants = cva(
  "flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 appearance-none rounded-lg border-0 bg-transparent px-2 py-1.5 text-left font-sans text-[13px] text-foreground outline-none select-none hover:bg-accent/70 focus-visible:ring-2 focus-visible:ring-ring",
);

export const traceBadgeVariants = cva(
  "ml-1 shrink-0 rounded-md border border-solid px-1.5 py-0.5 text-[10px] leading-none font-medium",
  {
    variants: {
      status: {
        pending: "border-border/70 bg-secondary/60 text-muted-foreground",
        running: "border-info/25 bg-info/10 text-info",
        success: "border-success/25 bg-success/10 text-success",
        failed: "border-destructive/25 bg-destructive/10 text-destructive",
      },
    },
    defaultVariants: {
      status: "pending",
    },
  },
);

export const traceIconVariants = cva("inline-flex size-4 shrink-0 items-center justify-center", {
  variants: {
    status: {
      pending: "text-muted-foreground",
      running: "text-info",
      success: "text-success",
      failed: "text-destructive",
    },
  },
  defaultVariants: {
    status: "pending",
  },
});

export const traceGroupVariants = cva(
  "ml-4 flex flex-col gap-0.5 border-l border-solid border-border/75 pl-2 dark:border-white/12",
);
export type TraceStatus = "pending" | "running" | "success" | "failed";

export interface TraceNode {
  /** 步骤唯一 id，用于展开状态管理 */
  id: string;
  /** 步骤标题 */
  title: ReactNode;
  /** 步骤状态：父行聚合状态由使用方自行计算后传入 */
  status: TraceStatus;
  /** 自定义状态图标，默认按状态渲染内建图标 */
  icon?: ReactNode;
  /** 展开后的详情内容（日志、diff 等） */
  detail?: ReactNode;
  /** 嵌套子步骤（如并行子代理） */
  children?: TraceNode[];
  /** 非受控模式下该节点默认展开 */
  defaultExpanded?: boolean;
  /** 行尾自定义操作区，点击不触发展开 */
  actions?: ReactNode;
}

export interface TraceProps extends Omit<ComponentProps<"div">, "children"> {
  /** 步骤节点数组 */
  nodes: TraceNode[];
  /** 受控展开的节点 id 列表 */
  expanded?: string[];
  /** 非受控默认展开的节点 id 列表，与节点级 defaultExpanded 合并 */
  defaultExpanded?: string[];
  /** 展开集合变化回调 */
  onExpandedChange?: (expanded: string[]) => void;
  /** 根容器无障碍名称 */
  ariaLabel?: string;
}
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
