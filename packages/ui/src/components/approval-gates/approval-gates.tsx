"use client";

/**
 * ApprovalGates：把智能体运行中的待审批请求叠成卡片堆。
 * 数据由使用者经 data 提供（可经 adapter 从自有审批流接口转换），
 * 决策动作通过 onDecide 回传（未提供时不渲染动作入口），支持受控分页、受控展开与加载 / 空 / 错误状态。
 */
import { cn } from "@matt-ui/utils";
import { useMemo, useRef, type Ref } from "react";
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "../data-state/index.js";
import { DecidedList } from "./approval-gates.decided.js";
import {
  DEFAULT_APPROVAL_GATES_LABELS,
  defaultFormatGateNumber,
  resolveRunText,
} from "./approval-gates.model.js";
import { GateStackView } from "./approval-gates.stack.js";
import { useGateStack } from "./approval-gates.state.js";
import { GateSummary } from "./approval-gates.summary.js";
import type {
  ApprovalGatesBaseProps,
  ApprovalGatesData,
  ApprovalGatesLabels,
  ApprovalGatesProps,
} from "./approval-gates.types.js";
import { approvalGatesVariants, gateMotion } from "./approval-gates.variants.js";

const EMPTY_GATES: ApprovalGatesData = [];

function nativeDivProps<TSource>(props: ApprovalGatesProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    task: _task,
    live: _live,
    title: _title,
    page: _page,
    defaultPage: _defaultPage,
    onPageChange: _onPageChange,
    expandedIds: _expandedIds,
    defaultExpandedIds: _defaultExpandedIds,
    onExpandedIdsChange: _onExpandedIdsChange,
    formatValue: _formatValue,
    labels: _labels,
    onDecide: _onDecide,
    className: _className,
    ref: _ref,
    ...rest
  } = props;
  return rest;
}

function assignRef(target: Ref<HTMLDivElement> | undefined, node: HTMLDivElement | null) {
  if (typeof target === "function") target(node);
  else if (target && typeof target === "object") target.current = node;
}

function GateBody({
  props,
  status,
  live,
  labels,
  formatValue,
  stack,
}: {
  props: ApprovalGatesBaseProps;
  status: DataStatus;
  live: boolean;
  labels: ApprovalGatesLabels;
  formatValue: (value: number) => string;
  stack: ReturnType<typeof useGateStack>;
}) {
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
    >
      <>
        <GateStackView stack={stack} live={live} labels={labels} formatValue={formatValue} />
        <DecidedList
          gates={stack.decided}
          open={stack.expanded}
          labels={labels}
          onToggle={stack.toggle}
        />
      </>
    </DataState>
  );
}

function buildSummaryProps(
  props: ApprovalGatesBaseProps,
  stack: ReturnType<typeof useGateStack>,
  status: DataStatus,
  live: boolean,
  labels: ApprovalGatesLabels,
  formatValue: (value: number) => string,
) {
  const steps = stack.open.reduce((sum, gate) => sum + (gate.holds?.length ?? 0), 0);
  return {
    title: props.title ?? labels.title,
    ariaTitle: typeof props.title === "string" ? props.title : labels.title,
    task: props.task,
    waiting: stack.open.length,
    decided: stack.decided.length,
    total: stack.merged.length,
    run: resolveRunText(stack.open.length, live, steps, labels, formatValue),
    live,
    showStats: status === "success",
    labels,
    formatValue,
  };
}

export function ApprovalGates<TSource = ApprovalGatesData>(props: ApprovalGatesProps<TSource>) {
  const gates = useAdaptedData(props) ?? EMPTY_GATES;
  const status: DataStatus = resolveDataStatus(props.status, gates.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_APPROVAL_GATES_LABELS, ...props.labels }),
    [props.labels],
  );
  const formatValue = props.formatValue ?? defaultFormatGateNumber;
  const live = props.live ?? false;
  const root = useRef<HTMLDivElement | null>(null);
  const stack = useGateStack(gates, props, labels, formatValue, root);
  const summaryProps = buildSummaryProps(props, stack, status, live, labels, formatValue);

  return (
    <div
      ref={(node) => {
        root.current = node;
        assignRef(props.ref, node);
      }}
      data-slot="approval-gates"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(approvalGatesVariants, props.className)}
      {...nativeDivProps(props)}
    >
      <style>{gateMotion}</style>
      <GateSummary {...summaryProps} />
      <GateBody
        props={props}
        status={status}
        live={live}
        labels={labels}
        formatValue={formatValue}
        stack={stack}
      />
      <output aria-live="polite" className="sr-only">
        {stack.announce}
      </output>
    </div>
  );
}
