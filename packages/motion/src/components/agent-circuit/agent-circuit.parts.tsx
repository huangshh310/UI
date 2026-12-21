"use client";

import { ShieldCheck, UserRound, Wrench } from "lucide-react";
import type { CSSProperties } from "react";
import type { CircuitViewContext } from "./agent-circuit.chip.js";
import { isSafeAvatarSrc } from "./agent-circuit.geometry.js";
import type { CircuitCallBlock, ComputedToolView } from "./agent-circuit.model.js";
import { ToolLatencyRuler } from "./agent-circuit.ruler.js";
import type { AgentCircuitTool } from "./agent-circuit.types.js";
import {
  acircToolAvatar,
  acircToolBadge,
  acircToolCard,
  acircToolList,
} from "./agent-circuit.variants.js";

function ToolLeadingMark({ tool }: { tool: AgentCircuitTool }) {
  if (tool.kind === "rule") {
    return (
      <span className={acircToolBadge}>
        {tool.badge ?? <ShieldCheck className="size-3" aria-hidden="true" />}
      </span>
    );
  }
  if (tool.kind === "person") {
    if (isSafeAvatarSrc(tool.avatar)) {
      return (
        <img
          src={tool.avatar}
          alt={tool.avatarAlt ?? tool.name}
          className={acircToolAvatar}
          width={18}
          height={18}
        />
      );
    }
    return (
      <span className="inline-flex size-[18px] shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
        {tool.icon ?? <UserRound className="size-3" aria-hidden="true" />}
      </span>
    );
  }
  return (
    <span className="inline-flex size-[18px] shrink-0 items-center justify-center text-foreground">
      {tool.icon ?? <Wrench className="size-3.5 text-muted-foreground" aria-hidden="true" />}
    </span>
  );
}

function resolveToolMetaText({
  toolView,
  inspectedBlock,
  view,
}: {
  toolView: ComputedToolView;
  inspectedBlock: CircuitCallBlock | null;
  view: CircuitViewContext;
}): { text: string; toneClass: string } {
  if (inspectedBlock?.step.result) {
    return {
      text: inspectedBlock.step.result,
      toneClass: inspectedBlock.fail ? "text-destructive" : "text-foreground",
    };
  }
  if (toolView.active && toolView.activeArg) {
    return { text: toolView.activeArg, toneClass: "text-foreground" };
  }
  if (toolView.calls.length === 0) return { text: "", toneClass: "text-muted-foreground" };
  const total = view.formatDuration(toolView.totalLatency);
  const text =
    toolView.calls.length === 1 ? total : view.labels.callsSummary(toolView.calls.length, total);
  return {
    text,
    toneClass: toolView.failed ? "text-destructive" : "text-muted-foreground",
  };
}

function ToolCardHeader({
  toolView,
  inspectedBlock,
  view,
}: {
  toolView: ComputedToolView;
  inspectedBlock: CircuitCallBlock | null;
  view: CircuitViewContext;
}) {
  const meta = resolveToolMetaText({ toolView, inspectedBlock, view });
  return (
    <div className="flex min-w-0 items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-1.5">
        <ToolLeadingMark tool={toolView.tool} />
        <span className="truncate text-[12.5px] font-medium text-foreground">
          {toolView.tool.name}
        </span>
      </div>
      {meta.text && (
        <span
          data-slot="agent-circuit-tool-meta"
          title={meta.text}
          className={`max-w-[58%] truncate text-right font-mono text-[11px] ${meta.toneClass}`}
        >
          {meta.text}
        </span>
      )}
    </div>
  );
}

function ToolCardItem({
  toolView,
  hoveredStepId,
  selectedStepId,
  view,
  onHoverStep,
  onSelectStep,
}: {
  toolView: ComputedToolView;
  hoveredStepId: string | null;
  selectedStepId: string | null;
  view: CircuitViewContext;
  onHoverStep: (stepId: string | null) => void;
  onSelectStep: (block: CircuitCallBlock) => void;
}) {
  const inspected =
    toolView.calls.find((c) => c.stepId === hoveredStepId) ??
    toolView.calls.find((c) => c.stepId === selectedStepId) ??
    null;
  const borderStyle: CSSProperties | undefined = toolView.failed
    ? { borderColor: "var(--ui-destructive)" }
    : toolView.active
      ? { borderColor: toolView.color }
      : undefined;

  return (
    <li
      data-slot="agent-circuit-tool"
      data-tool-id={toolView.tool.id}
      data-active={toolView.active || undefined}
      data-failed={toolView.failed || undefined}
      style={borderStyle}
      className={acircToolCard}
    >
      <ToolCardHeader toolView={toolView} inspectedBlock={inspected} view={view} />
      <ToolLatencyRuler
        toolView={toolView}
        selectedStepId={selectedStepId}
        reducedMotion={view.reducedMotion}
        formatDuration={view.formatDuration}
        labels={view.labels}
        onHoverStep={onHoverStep}
        onSelectStep={onSelectStep}
      />
    </li>
  );
}

/** 右侧工具卡片栈 */
export function ToolCardStack({
  tools,
  hoveredStepId,
  selectedStepId,
  view,
  onHoverStep,
  onSelectStep,
}: {
  tools: ComputedToolView[];
  hoveredStepId: string | null;
  selectedStepId: string | null;
  view: CircuitViewContext;
  onHoverStep: (stepId: string | null) => void;
  onSelectStep: (block: CircuitCallBlock) => void;
}) {
  return (
    <ul data-slot="agent-circuit-tools" className={acircToolList}>
      {tools.map((toolView) => (
        <ToolCardItem
          key={toolView.tool.id}
          toolView={toolView}
          hoveredStepId={hoveredStepId}
          selectedStepId={selectedStepId}
          view={view}
          onHoverStep={onHoverStep}
          onSelectStep={onSelectStep}
        />
      ))}
    </ul>
  );
}
