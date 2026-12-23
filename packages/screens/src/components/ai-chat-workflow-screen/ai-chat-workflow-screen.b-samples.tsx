"use client";

/**
 * AiChatWorkflowScreen 底部停靠日志与样例数据分栏抽屉（Logs + Sample Data / Node Config）。
 */
import { cn } from "@matt-ui/utils";
import { CheckCircle2, CircleDashed, Table2, XCircle } from "lucide-react";
import { useState } from "react";
import {
  formatWorkflowNumber,
  getWorkflowNodeKindLabel,
  getWorkflowStatusLabel,
  type ResolvedWorkflowNode,
  type ResolvedWorkflowSampleRow,
  type WorkflowDerivedState,
} from "./ai-chat-workflow-screen.a-model.js";
import type {
  AiChatWorkflowLabels,
  AiWorkflowSampleStatus,
} from "./ai-chat-workflow-screen.types.js";
import {
  aiChatWorkflowStatusVariants,
  workflowNodeGroupTagVariants,
  workflowSampleRowClass,
} from "./ai-chat-workflow-screen.variants.js";

const SampleStatusIcon = ({ status }: { status: AiWorkflowSampleStatus }) => {
  if (status === "passed") {
    return <CheckCircle2 className="size-3.5 shrink-0 text-success" aria-hidden="true" />;
  }
  if (status === "failed") {
    return <XCircle className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />;
  }
  return <CircleDashed className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />;
};

const LogStepItem = (p: {
  node: ResolvedWorkflowNode;
  active: boolean;
  labels: AiChatWorkflowLabels;
  formatValue?: (value: number) => string;
  onSelect: () => void;
}) => (
  <button
    type="button"
    role="tab"
    aria-selected={p.active}
    onClick={p.onSelect}
    className={cn(
      "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 px-2 py-1.5 text-left text-[11.5px] transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring",
      p.active
        ? "bg-secondary font-medium text-foreground"
        : "bg-transparent text-muted-foreground hover:bg-secondary/50 hover:text-foreground",
    )}
  >
    <span className="flex min-w-0 items-center gap-1.5">
      <span className={workflowNodeGroupTagVariants({ kind: p.node.kind })}>
        {getWorkflowNodeKindLabel(p.node.kind, p.labels).slice(0, 2)}
      </span>
      <span className="truncate">{p.node.title}</span>
    </span>
    {p.node.latencyMs !== undefined && (
      <span className="shrink-0 font-mono text-[10px] text-muted-foreground tabular-nums">
        {p.labels.latencyUnit(formatWorkflowNumber(p.node.latencyMs, p.formatValue))}
      </span>
    )}
  </button>
);

const LogsSidebarList = (p: {
  derived: WorkflowDerivedState;
  selectedNodeId?: string;
  labels: AiChatWorkflowLabels;
  formatValue?: (value: number) => string;
  onSelectNode: (nodeId: string) => void;
}) => {
  const passedText = formatWorkflowNumber(p.derived.passedCount, p.formatValue);
  const totalText = formatWorkflowNumber(p.derived.sampleRows.length, p.formatValue);
  return (
    <div className="flex w-[220px] shrink-0 flex-col border-r border-border/70 bg-card">
      <div className="flex h-9 shrink-0 items-center justify-between gap-2 border-b border-border/60 px-3">
        <span className="text-[11.5px] font-semibold text-foreground">执行日志</span>
        <span className="rounded-md bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground tabular-nums">
          {p.labels.sampleSummary(passedText, totalText)}
        </span>
      </div>
      <div
        role="tablist"
        aria-orientation="vertical"
        aria-label={p.labels.workflowSectionTitle}
        className="min-h-0 flex-1 space-y-1 overflow-y-auto p-2"
      >
        {p.derived.nodes.map((node) => (
          <LogStepItem
            key={node.id}
            node={node}
            active={node.id === p.selectedNodeId}
            labels={p.labels}
            formatValue={p.formatValue}
            onSelect={() => p.onSelectNode(node.id)}
          />
        ))}
      </div>
    </div>
  );
};

const SampleDataRow = (p: {
  row: ResolvedWorkflowSampleRow;
  selected: boolean;
  labels: AiChatWorkflowLabels;
  onSelect: (id: string) => void;
}) => (
  <button
    type="button"
    aria-pressed={p.selected}
    data-slot="workflow-sample-row"
    data-row-id={p.row.id}
    data-status={p.row.effectiveStatus}
    onClick={() => p.onSelect(p.row.id)}
    className={workflowSampleRowClass}
  >
    <div className="min-w-0">
      <div className="flex items-center gap-1.5">
        <SampleStatusIcon status={p.row.effectiveStatus} />
        <span className="truncate text-[11.5px] font-medium text-foreground">{p.row.label}</span>
      </div>
      <p className="m-0 mt-0.5 truncate font-mono text-[10.5px] text-muted-foreground">
        {p.row.inputSummary}
      </p>
    </div>
    <p
      className={cn(
        "m-0 truncate text-[11px]",
        p.row.effectiveStatus === "failed" ? "text-destructive" : "text-muted-foreground",
      )}
    >
      {p.row.effectiveStatus === "failed" && p.row.errorMessage
        ? p.row.errorMessage
        : (p.row.outputSummary ?? "—")}
    </p>
    <span
      className={aiChatWorkflowStatusVariants({
        tone: p.row.needsRetest ? "warning" : p.row.effectiveStatus,
      })}
    >
      {p.row.needsRetest
        ? p.labels.retestNeeded
        : getWorkflowStatusLabel(p.row.effectiveStatus, p.labels)}
    </span>
  </button>
);

const NodeConfigInspector = (p: { node?: ResolvedWorkflowNode }) => {
  if (!p.node?.configPairs?.length) {
    return <p className="m-0 p-3 text-[11.5px] text-muted-foreground">当前节点暂无额外参数配置</p>;
  }
  return (
    <dl data-slot="workflow-node-inspector" className="m-0 grid grid-cols-2 gap-2 p-3">
      {p.node.configPairs.map((pair) => (
        <div
          key={pair.key}
          className="rounded-lg bg-secondary/50 px-2.5 py-1.5 shadow-[0_0_0_0.5px_var(--ui-border)]"
        >
          <dt className="text-[10.5px] text-muted-foreground">{pair.key}</dt>
          <dd className="m-0 mt-0.5 truncate font-mono text-[11.5px] text-foreground">
            {pair.value}
          </dd>
        </div>
      ))}
    </dl>
  );
};

const DrawerDetailHeader = (p: {
  selectedNode?: ResolvedWorkflowNode;
  fallbackTitle: string;
  tab: "samples" | "config";
  onTabChange: (next: "samples" | "config") => void;
}) => (
  <div className="flex h-9 shrink-0 items-center justify-between gap-2 border-b border-border/60 px-3">
    <div className="flex min-w-0 items-center gap-2">
      <span className="truncate text-[11.5px] font-semibold text-foreground">
        {p.selectedNode?.title ?? p.fallbackTitle}
      </span>
      {p.selectedNode?.connector && (
        <span className="hidden items-center gap-1 rounded-md bg-secondary/80 px-1.5 py-0.5 text-[10.5px] text-muted-foreground @[540px]:inline-flex">
          <Table2 className="size-3" aria-hidden="true" />
          {p.selectedNode.connector}
        </span>
      )}
    </div>
    <div className="inline-flex shrink-0 items-center gap-0.5 rounded-lg bg-secondary/80 p-0.5">
      {(
        [
          ["samples", "样例数据"],
          ["config", "节点配置"],
        ] as const
      ).map(([key, label]) => (
        <button
          key={key}
          type="button"
          aria-pressed={p.tab === key}
          onClick={() => p.onTabChange(key)}
          className="box-border cursor-pointer appearance-none rounded-md border-0 bg-transparent px-2 py-0.5 text-[10.5px] font-medium text-muted-foreground outline-none hover:text-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-[0_0_0_0.5px_var(--ui-border)]"
        >
          {label}
        </button>
      ))}
    </div>
  </div>
);

export interface WorkflowDockedLogsDrawerProps {
  derived: WorkflowDerivedState;
  selectedNode?: ResolvedWorkflowNode;
  selectedSampleRowId: string;
  labels: AiChatWorkflowLabels;
  formatValue?: (value: number) => string;
  onSelectNode: (nodeId: string) => void;
  onSelectSampleRow: (rowId: string) => void;
}

export const WorkflowDockedLogsDrawer = (p: WorkflowDockedLogsDrawerProps) => {
  const [tab, setTab] = useState<"samples" | "config">("samples");
  return (
    <div
      data-slot="workflow-logs-drawer"
      className="flex h-[216px] shrink-0 border-t border-border/70 bg-card"
    >
      <LogsSidebarList
        derived={p.derived}
        selectedNodeId={p.selectedNode?.id}
        labels={p.labels}
        formatValue={p.formatValue}
        onSelectNode={p.onSelectNode}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <DrawerDetailHeader
          selectedNode={p.selectedNode}
          fallbackTitle={p.labels.sampleSectionTitle}
          tab={tab}
          onTabChange={setTab}
        />
        <div
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
          className="min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
        >
          {tab === "samples" ? (
            p.derived.sampleRows.map((row) => (
              <SampleDataRow
                key={row.id}
                row={row}
                selected={p.selectedSampleRowId === row.id}
                labels={p.labels}
                onSelect={p.onSelectSampleRow}
              />
            ))
          ) : (
            <NodeConfigInspector node={p.selectedNode} />
          )}
        </div>
      </div>
    </div>
  );
};
