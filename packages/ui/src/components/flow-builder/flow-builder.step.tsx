/**
 * FlowBuilder 的步骤卡片：图标块、标题/详情、状态标签、note 与进度条。
 * 卡片是 aria-pressed 切换按钮，状态以 aria-describedby 读出。
 */
import { cn } from "@matt-ui/utils";
import { Check, LoaderCircle, Trash2, X } from "lucide-react";
import type { KeyboardEvent } from "react";
import { FLOW_KIND_LABEL, flowSeconds } from "./flow-builder.model.js";
import type { FlowStatus, FlowStep } from "./flow-builder.types.js";
import { FlowIcon, FlowMark } from "./flow-builder.marks.js";
import {
  FLOW_STATUS_META,
  flowBuilderCard,
  flowBuilderDelete,
  flowBuilderDetail,
  flowBuilderFace,
  flowBuilderFaceSkipped,
  flowBuilderGlow,
  flowBuilderMeter,
  flowBuilderMeterFill,
  flowBuilderMeterRow,
  flowBuilderNote,
  flowBuilderNoteShine,
  flowBuilderNum,
  flowBuilderStep,
  flowBuilderStepTitle,
  flowBuilderTag,
  flowBuilderTagIdle,
  flowBuilderText,
  flowBuilderTile,
  flowBuilderTileQuiet,
  flowBuilderTileSkipped,
  flowBuilderTop,
} from "./flow-builder.variants.js";

export interface FlowStepCardProps {
  step: FlowStep;
  status: FlowStatus;
  selected: boolean;
  /** 已耗时（ms）；未运行为 undefined */
  elapsed?: number;
  statusId: string;
  onSelect: (id: string) => void;
  onRemove?: (id: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>, id: string) => void;
}

function StatusTag({ step, status, id }: { step: FlowStep; status: FlowStatus; id: string }) {
  if (status === "idle") {
    return (
      <span id={id} className={cn(flowBuilderTag, flowBuilderTagIdle)}>
        {FLOW_KIND_LABEL[step.kind]}
      </span>
    );
  }
  const meta = FLOW_STATUS_META[status];
  return (
    <span id={id} data-tone={status} className={cn(flowBuilderTag, meta.tag)}>
      {status === "running" && <LoaderCircle aria-hidden="true" />}
      {status === "done" && <Check aria-hidden="true" />}
      {status === "failed" && <X aria-hidden="true" />}
      {meta.label}
    </span>
  );
}

function Meter({ status, elapsed }: Pick<FlowStepCardProps, "status" | "elapsed">) {
  return (
    <span className={flowBuilderMeterRow} aria-hidden="true">
      <span className={flowBuilderMeter}>
        {status !== "idle" && (
          <i
            data-slot="flow-builder-fill"
            className={cn(flowBuilderMeterFill, FLOW_STATUS_META[status].meter)}
          />
        )}
      </span>
      <span className={flowBuilderNum}>{elapsed === undefined ? "–" : flowSeconds(elapsed)}</span>
    </span>
  );
}

/** 图标块：触发器实底，其余白底描边，skipped 透明 */
function tileClass(kind: FlowStep["kind"], skipped: boolean) {
  if (kind === "trigger") return flowBuilderTile;
  return cn(flowBuilderTile, skipped ? flowBuilderTileSkipped : flowBuilderTileQuiet);
}

function CardFace(props: FlowStepCardProps) {
  const { step, status, elapsed, statusId } = props;
  const icon = step.icon ?? (step.kind === "branch" ? "branch" : "flash");
  const skipped = status === "skipped";
  return (
    <span className={cn(flowBuilderFace, skipped && flowBuilderFaceSkipped)}>
      {status === "running" && (
        <span data-slot="flow-builder-glow" className={flowBuilderGlow} aria-hidden="true" />
      )}
      <span className={cn(flowBuilderTop, props.onRemove && "pe-7")}>
        <span className={tileClass(step.kind, skipped)}>
          {step.kind === "agent" ? <FlowMark /> : <FlowIcon icon={icon} />}
        </span>
        <span className={flowBuilderText}>
          <span className={flowBuilderStepTitle} dir="auto">
            {step.title}
          </span>
          {step.detail && (
            <span className={flowBuilderDetail} dir="auto">
              {step.detail}
            </span>
          )}
        </span>
        <StatusTag key={status} step={step} status={status} id={statusId} />
      </span>
      {step.note && (
        <span className={flowBuilderNote} dir="auto">
          {step.note}
          {status === "running" && (
            <span
              data-slot="flow-builder-note-shine"
              className={flowBuilderNoteShine}
              aria-hidden="true"
            />
          )}
        </span>
      )}
      <Meter status={status} elapsed={elapsed} />
    </span>
  );
}

export function FlowStepCard(props: FlowStepCardProps) {
  const { step, status, selected, statusId, onSelect, onRemove, onKeyDown } = props;
  return (
    <div
      data-slot="flow-builder-step"
      data-step={step.id}
      data-kind={step.kind}
      data-status={status}
      className={flowBuilderStep}
    >
      <button
        type="button"
        data-slot="flow-builder-card"
        className={cn(flowBuilderCard, "group")}
        aria-pressed={selected}
        aria-describedby={statusId}
        title={step.detail ? `${step.title} – ${step.detail}` : step.title}
        onClick={() => onSelect(step.id)}
        onKeyDown={(event) => onKeyDown(event, step.id)}
      >
        <CardFace {...props} />
      </button>
      {onRemove && (
        <button
          type="button"
          data-slot="flow-builder-delete"
          className={flowBuilderDelete}
          aria-label={`Delete ${step.title}`}
          title="Delete step"
          onClick={() => onRemove(step.id)}
        >
          <Trash2 aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
