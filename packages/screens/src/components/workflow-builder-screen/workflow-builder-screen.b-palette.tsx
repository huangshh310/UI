"use client";

/**
 * WorkflowBuilderScreen 左侧可点击/拖拽添加的节点面板与节点类型图标。
 */
import { GitBranch, Plus, Send, SlidersHorizontal, Sparkles, Zap } from "lucide-react";
import {
  BUILDER_NODE_KINDS,
  getBuilderKindDescription,
  getBuilderKindLabel,
} from "./workflow-builder-screen.a-model.js";
import type {
  WorkflowBuilderLabels,
  WorkflowBuilderNodeKind,
} from "./workflow-builder-screen.types.js";
import {
  builderPaletteButtonClass,
  builderScrollAreaClass,
  workflowBuilderKindIconVariants,
} from "./workflow-builder-screen.variants.js";

export const BuilderNodeKindIcon = ({ kind }: { kind: WorkflowBuilderNodeKind }) => {
  if (kind === "trigger") return <Zap className="size-3 shrink-0" aria-hidden="true" />;
  if (kind === "condition") return <GitBranch className="size-3 shrink-0" aria-hidden="true" />;
  if (kind === "transform") {
    return <SlidersHorizontal className="size-3 shrink-0" aria-hidden="true" />;
  }
  if (kind === "ai") return <Sparkles className="size-3 shrink-0" aria-hidden="true" />;
  return <Send className="size-3 shrink-0" aria-hidden="true" />;
};

const BuilderPaletteCard = ({
  kind,
  labels,
  onAddKind,
}: {
  kind: WorkflowBuilderNodeKind;
  labels: WorkflowBuilderLabels;
  onAddKind: (kind: WorkflowBuilderNodeKind) => void;
}) => {
  const kindLabel = getBuilderKindLabel(kind, labels);
  return (
    <button
      type="button"
      draggable
      aria-label={labels.addNodeAction(kindLabel)}
      data-slot="workflow-palette-item"
      data-kind={kind}
      onClick={() => onAddKind(kind)}
      onDragStart={(event) => {
        event.dataTransfer.setData("application/x-matt-workflow-kind", kind);
        event.dataTransfer.effectAllowed = "copy";
      }}
      className={`${builderPaletteButtonClass} min-w-[172px] @[900px]:min-w-0`}
    >
      <span className={workflowBuilderKindIconVariants({ kind })}>
        <BuilderNodeKindIcon kind={kind} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-1 text-[12px] font-medium text-foreground">
          <span className="truncate">{kindLabel}</span>
          <Plus className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
        </span>
        <span className="mt-0.5 block truncate text-[10.5px] leading-snug text-muted-foreground">
          {getBuilderKindDescription(kind, labels)}
        </span>
      </span>
    </button>
  );
};

export interface BuilderPalettePaneProps {
  regionLabel: string;
  labels: WorkflowBuilderLabels;
  onAddKind: (kind: WorkflowBuilderNodeKind) => void;
}

export const BuilderPalettePane = ({ regionLabel, labels, onAddKind }: BuilderPalettePaneProps) => (
  <aside
    aria-label={regionLabel}
    data-slot="workflow-builder-palette"
    className="flex min-h-0 flex-col border-b border-border/60 bg-card @[900px]:border-r @[900px]:border-b-0"
  >
    <div className="border-b border-border/60 px-3 py-2">
      <h2 className="m-0 text-[11.5px] font-semibold text-foreground">{labels.paletteTitle}</h2>
      <p className="m-0 mt-0.5 text-[10.5px] text-muted-foreground">{labels.paletteHint}</p>
    </div>
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={`${builderScrollAreaClass} flex flex-row gap-1.5 p-2.5 @[900px]:flex-col`}
    >
      {BUILDER_NODE_KINDS.map((kind) => (
        <BuilderPaletteCard key={kind} kind={kind} labels={labels} onAddKind={onAddKind} />
      ))}
    </div>
  </aside>
);
