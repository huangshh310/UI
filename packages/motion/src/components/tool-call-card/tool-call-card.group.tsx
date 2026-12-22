"use client";

/**
 * ToolCallGroup：把多张 ToolCallCard 折叠为一行汇总（调用数、失败数、总耗时）。
 * 汇总读取子卡片的 data（提供 adapter 时先转换），分组本身不持有业务数据。
 */
import { cn } from "@matt-ui/utils";
import { ChevronDown, Wrench } from "lucide-react";
import {
  Children,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useId,
  useMemo,
  useState,
} from "react";
import { DEFAULT_TOOL_CALL_GROUP_LABELS, formatToolCallDuration } from "./tool-call-card.model.js";
import type {
  ToolCallCardBaseProps,
  ToolCallCardData,
  ToolCallGroupLabels,
  ToolCallGroupProps,
} from "./tool-call-card.types.js";
import { tccGroupBtn } from "./tool-call-card.variants.js";

/** 子卡片上与汇总相关的属性；adapter 的源数据类型在分组层面未知 */
interface ChildCardProps extends Pick<ToolCallCardBaseProps, "icon"> {
  data?: unknown;
  adapter?: (source: unknown) => ToolCallCardData;
}

function childCall(props: ChildCardProps): ToolCallCardData | undefined {
  if (props.data === undefined) return undefined;
  return props.adapter ? props.adapter(props.data) : (props.data as ToolCallCardData);
}

function summarizeGroupChildren(children: ReactNode) {
  let count = 0;
  let running = 0;
  let failed = 0;
  let totalMs = 0;
  const icons: ReactNode[] = [];
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    const props = (child as ReactElement<ChildCardProps>).props;
    const call = childCall(props);
    if (!call) return;
    count += 1;
    if (icons.length < 3) icons.push(props.icon ?? <Wrench size={11} />);
    if (call.state === "running") running += 1;
    if (call.state === "error") failed += 1;
    if (typeof call.duration === "number") totalMs += call.duration;
  });
  return { count, running, failed, totalMs, icons };
}

function nativeGroupDivProps(props: ToolCallGroupProps) {
  const {
    children: _children,
    duration: _duration,
    defaultOpen: _defaultOpen,
    open: _open,
    onOpenChange: _onOpenChange,
    surface: _surface,
    formatDuration: _formatDuration,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function StackedToolIcons({ icons }: { icons: readonly ReactNode[] }) {
  if (icons.length === 0) return null;
  return (
    <span aria-hidden="true" className="flex items-center -space-x-1.5">
      {icons.map((icon, idx) => (
        <span
          className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-card text-muted-foreground ring-1 ring-border shadow-2xs"
          key={idx}
        >
          {icon}
        </span>
      ))}
    </span>
  );
}

function GroupSummary({
  props,
  labels,
}: {
  props: ToolCallGroupProps;
  labels: ToolCallGroupLabels;
}) {
  const stats = summarizeGroupChildren(props.children);
  const ms = props.duration ?? (stats.totalMs > 0 ? stats.totalMs : undefined);
  const durationText = ms === undefined ? "" : (props.formatDuration ?? formatToolCallDuration)(ms);
  return (
    <>
      <StackedToolIcons icons={stats.icons} />
      <span className="font-medium text-card-foreground">
        {stats.running > 0 ? labels.running : labels.title(stats.count)}
      </span>
      {stats.failed > 0 && (
        <span className="font-medium text-destructive">· {labels.failed(stats.failed)}</span>
      )}
      {durationText && <span className="tabular-nums">· {durationText}</span>}
    </>
  );
}

export function ToolCallGroup(props: ToolCallGroupProps) {
  const [inner, setInner] = useState(props.defaultOpen ?? false);
  const isOpen = props.open ?? inner;
  const listId = useId();
  const labels = useMemo(
    () => ({ ...DEFAULT_TOOL_CALL_GROUP_LABELS, ...props.labels }),
    [props.labels],
  );
  const toggle = () => {
    if (props.open === undefined) setInner(!isOpen);
    props.onOpenChange?.(!isOpen);
  };

  return (
    <div
      {...nativeGroupDivProps(props)}
      data-slot="tool-call-group"
      data-surface={props.surface ?? "clean"}
      className={cn("flex w-full flex-col gap-2 font-sans", props.className)}
    >
      <button
        type="button"
        data-slot="tool-call-group-trigger"
        aria-expanded={isOpen}
        aria-controls={listId}
        onClick={toggle}
        className={tccGroupBtn}
      >
        <GroupSummary props={props} labels={labels} />
        <ChevronDown
          size={13}
          aria-hidden="true"
          className={cn(
            "transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
            isOpen && "rotate-180",
          )}
        />
      </button>
      {isOpen && (
        <div id={listId} data-slot="tool-call-group-list" className="flex flex-col gap-2">
          {props.children}
        </div>
      )}
    </div>
  );
}
