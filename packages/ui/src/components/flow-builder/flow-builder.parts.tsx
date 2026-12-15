/**
 * FlowBuilder 的头部、画布容器与底部汇总行。
 */
import { cn } from "@matt-ui/utils";
import { Play, Square, Undo2 } from "lucide-react";
import type { PointerEvent, RefObject } from "react";
import type { FlowRunSummary } from "./flow-builder.model.js";
import {
  FLOW_SUMMARY_TONE,
  flowBuilderCanvas,
  flowBuilderFrame,
  flowBuilderCount,
  flowBuilderFoot,
  flowBuilderFootText,
  flowBuilderHead,
  flowBuilderName,
  flowBuilderPill,
  flowBuilderRun,
  flowBuilderStop,
  flowBuilderTitle,
  flowBuilderUndo,
} from "./flow-builder.variants.js";

export interface FlowHeadProps {
  name: string;
  count: number;
  running: boolean;
  runDisabled: boolean;
  showRun: boolean;
  onRun?: () => void;
  onStop?: () => void;
}

export function FlowHead({
  name,
  count,
  running,
  runDisabled,
  showRun,
  onRun,
  onStop,
}: FlowHeadProps) {
  return (
    <div className={flowBuilderHead}>
      <div className={flowBuilderName}>
        <h2 className={flowBuilderTitle}>{name}</h2>
        <span className={flowBuilderCount}>{count} steps</span>
      </div>
      {showRun && (
        <button
          type="button"
          className={cn(flowBuilderRun, running && flowBuilderStop)}
          disabled={runDisabled}
          onClick={() => (running ? onStop?.() : onRun?.())}
        >
          {running ? <Square aria-hidden="true" /> : <Play aria-hidden="true" />}
          {running ? "Stop" : "Run test"}
        </button>
      )}
    </div>
  );
}

export interface FlowCanvasProps {
  canvasRef: RefObject<HTMLDivElement | null>;
  height: number;
  panning: boolean;
  onPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerUp: () => void;
  onPointerCancel: () => void;
  children: React.ReactNode;
}

/** 画布：固定高度、双向滚动、软边遮罩、拖拽平移 */
export function FlowCanvas(props: FlowCanvasProps) {
  const { canvasRef, height, panning, children, ...pan } = props;
  return (
    <div className={flowBuilderFrame}>
      <div
        ref={canvasRef}
        data-slot="flow-builder-canvas"
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 双向滚动画布需要可用键盘聚焦并平移
        tabIndex={0}
        className={cn(flowBuilderCanvas, panning && "cursor-grabbing select-none")}
        style={{
          height,
          maskImage:
            "linear-gradient(transparent, currentColor 20px, currentColor calc(100% - 20px), transparent), linear-gradient(90deg, transparent, currentColor 16px, currentColor calc(100% - 16px), transparent)",
          maskComposite: "intersect",
          WebkitMaskComposite: "source-in",
        }}
        onPointerDown={pan.onPointerDown}
        onPointerMove={pan.onPointerMove}
        onPointerUp={pan.onPointerUp}
        onPointerCancel={pan.onPointerCancel}
      >
        {children}
      </div>
    </div>
  );
}

export interface FlowFootProps {
  summary: FlowRunSummary | null;
  canUndo: boolean;
  onUndo: () => void;
}

export function FlowFoot({ summary, canUndo, onUndo }: FlowFootProps) {
  return (
    <div
      data-slot="flow-builder-foot"
      className={flowBuilderFoot}
      aria-live="polite"
      aria-atomic="true"
    >
      {summary ? (
        <>
          <span className={cn(flowBuilderPill, FLOW_SUMMARY_TONE[summary.tone])}>
            {summary.label}
          </span>
          <span className={flowBuilderFootText}>{summary.text}</span>
        </>
      ) : (
        <span className={flowBuilderFootText}>Add steps with the + on each line</span>
      )}
      {canUndo && (
        <button type="button" className={flowBuilderUndo} onClick={onUndo}>
          <Undo2 aria-hidden="true" />
          Undo
        </button>
      )}
    </div>
  );
}
