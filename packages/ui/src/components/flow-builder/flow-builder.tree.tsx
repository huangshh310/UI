/**
 * FlowBuilder 的流程画布：主序列、If/else 分叉与空态入口。
 * 分叉用横线加圆角肘形连到各路径，路径被 skipped 时整条淡出。
 */
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { cn } from "@matt-ui/utils";
import { Plus } from "lucide-react";
import type { KeyboardEvent } from "react";
import { FlowLink, FlowTemplateMenu } from "./flow-builder.link.js";
import { flowStatusOf } from "./flow-builder.model.js";
import { FlowStepCard } from "./flow-builder.step.js";
import type {
  FlowBuilderLabels,
  FlowStatus,
  FlowStatusMap,
  FlowStep,
  FlowTemplate,
} from "./flow-builder.types.js";
import {
  flowBuilderElbow,
  flowBuilderElbowDown,
  flowBuilderElbowFirst,
  flowBuilderElbowLast,
  flowBuilderElbowMid,
  flowBuilderDot,
  flowBuilderEmpty,
  flowBuilderFlow,
  flowBuilderFork,
  flowBuilderItem,
  flowBuilderLane,
  flowBuilderLaneDim,
  flowBuilderLanes,
  flowBuilderLineIdle,
  flowBuilderLineLit,
  flowBuilderPath,
  flowBuilderPathSkipped,
  flowBuilderStart,
  flowBuilderStartTile,
  flowBuilderStem,
  flowBuilderText,
  flowBuilderDetail,
  flowBuilderStepTitle,
} from "./flow-builder.variants.js";

export interface FlowTreeContext {
  status?: FlowStatusMap;
  selectedId: string | null;
  elapsed: Record<string, number>;
  running: boolean;
  /** 禁用时卡片不可选中 */
  disabled: boolean;
  templates: readonly FlowTemplate[];
  labels: FlowBuilderLabels;
  statusId: (id: string) => string;
  onSelect: (id: string) => void;
  onRemove?: (id: string) => void;
  onStepKeyDown: (event: KeyboardEvent<HTMLButtonElement>, id: string) => void;
  /** 在某个位置打开「+」菜单选择模板；只读时省略，不渲染「+」 */
  onInsert?: (pathId: string | null, index: number, template: FlowTemplate) => void;
}

/** 某个位置的插入回调；只读或没有模板时返回 undefined */
function insertAt(ctx: FlowTreeContext, pathId: string | null, index: number) {
  const { onInsert } = ctx;
  if (!onInsert || ctx.templates.length === 0) return undefined;
  return (template: FlowTemplate) => onInsert(pathId, index, template);
}

/** 入线色调：skipped 灰、前一步未运行浅色、已经过点亮 */
function linkTone(status: FlowStatus, previousStatus: FlowStatus): "idle" | "lit" | "skipped" {
  if (status === "skipped") return "skipped";
  return previousStatus === "idle" ? "idle" : "lit";
}

interface SequenceProps {
  steps: readonly FlowStep[];
  pathId: string | null;
  ctx: FlowTreeContext;
  leadLabel: string;
}

/** 一个步骤项：入线 + 卡片，branch 再跟一个分叉 */
function StepItem(props: SequenceProps & { step: FlowStep; index: number }) {
  const { step, index, steps, pathId, ctx, leadLabel } = props;
  const status = flowStatusOf(ctx.status, step, pathId);
  const previous = steps[index - 1];
  const previousStatus = previous ? flowStatusOf(ctx.status, previous, pathId) : "idle";
  const label = previous ? ctx.labels.addAfter(previous.title) : leadLabel;
  return (
    <>
      <div
        className={flowBuilderItem}
        style={
          {
            "--flow-delay": `calc(var(--ui-duration-instant) * ${Math.min(index, 3)})`,
          } as React.CSSProperties
        }
      >
        {(previous || pathId !== null) && (
          <FlowLink
            tone={linkTone(status, previousStatus)}
            running={status === "running"}
            locked={ctx.running}
            label={label}
            templates={ctx.templates}
            onPick={insertAt(ctx, pathId, index)}
            position={previous ? "between" : "lead"}
          />
        )}
        <FlowStepCard
          step={step}
          status={status}
          selected={ctx.selectedId === step.id}
          disabled={ctx.disabled}
          elapsed={ctx.elapsed[step.id]}
          statusId={ctx.statusId(step.id)}
          labels={ctx.labels}
          onSelect={ctx.onSelect}
          onRemove={ctx.selectedId === step.id ? ctx.onRemove : undefined}
          onKeyDown={ctx.onStepKeyDown}
        />
      </div>
      {step.kind === "branch" && step.paths && step.paths.length > 0 && (
        <Fork step={step} ctx={ctx} />
      )}
    </>
  );
}

/** 一条序列（主序列或路径内）：步骤之间画线，末尾也留一个「+」 */
function Sequence({ steps, pathId, ctx, leadLabel }: SequenceProps) {
  const last = steps[steps.length - 1];
  return (
    <>
      {steps.map((step, index) => (
        <StepItem
          key={step.id}
          step={step}
          index={index}
          steps={steps}
          pathId={pathId}
          ctx={ctx}
          leadLabel={leadLabel}
        />
      ))}
      {!last?.paths?.length && (
        <FlowLink
          tone="idle"
          running={false}
          locked={ctx.running}
          label={last ? ctx.labels.addAfter(last.title) : leadLabel}
          templates={ctx.templates}
          onPick={insertAt(ctx, pathId, steps.length)}
          position={last ? "tail" : "empty"}
        />
      )}
    </>
  );
}

/** 分叉：竖干 + 横线 + 每条路径的肘形与命名胶囊 */
function Fork({ step, ctx }: { step: FlowStep; ctx: FlowTreeContext }) {
  const paths = step.paths ?? [];
  const stemTone =
    flowStatusOf(ctx.status, step, null) === "idle" ? flowBuilderLineIdle : flowBuilderLineLit;
  return (
    <div data-slot="flow-builder-fork" className={flowBuilderFork}>
      <span className={cn(flowBuilderStem, stemTone)} aria-hidden="true" />
      <i className={flowBuilderDot} aria-hidden="true" />
      <div className={flowBuilderLanes}>
        {paths.map((path, index) => {
          const skipped = ctx.status?.[path.id] === "skipped";
          const elbow =
            paths.length === 1
              ? flowBuilderElbowDown
              : index === 0
                ? cn(flowBuilderElbow, flowBuilderElbowFirst)
                : index === paths.length - 1
                  ? cn(flowBuilderElbow, flowBuilderElbowLast)
                  : cn(flowBuilderElbow, flowBuilderElbowMid);
          return (
            <div
              key={path.id}
              data-slot="flow-builder-lane"
              data-skipped={skipped ? "true" : undefined}
              className={cn(flowBuilderLane, skipped && flowBuilderLaneDim)}
            >
              <span className={elbow} aria-hidden="true" />
              <span
                className={cn(flowBuilderPath, skipped && flowBuilderPathSkipped)}
                title={path.label}
                dir="auto"
              >
                {path.label}
              </span>
              <Sequence
                steps={path.steps}
                pathId={path.id}
                ctx={ctx}
                leadLabel={ctx.labels.addAtPathStart(path.label)}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** 空态：有触发器模板且可编辑时为虚线卡片「Add a trigger」，否则只显示空态提示 */
function EmptyStart({
  triggers,
  labels,
  onPick,
}: {
  triggers: readonly FlowTemplate[];
  labels: FlowBuilderLabels;
  onPick?: (template: FlowTemplate) => void;
}) {
  if (!onPick || triggers.length === 0) {
    return (
      <div data-slot="flow-builder-empty" className={cn(flowBuilderEmpty, flowBuilderDetail)}>
        {labels.empty}
      </div>
    );
  }
  return (
    <div data-slot="flow-builder-empty" className={flowBuilderEmpty}>
      <FlowTemplateMenu label={labels.addTrigger} templates={triggers} onPick={onPick}>
        <BaseMenu.Trigger
          data-slot="flow-builder-start"
          className={flowBuilderStart}
          // oxlint-disable-next-line jsx-a11y/control-has-associated-label -- 可见文本在子元素中，构成可访问名称
          render={<button type="button" />}
        >
          <span className={flowBuilderStartTile}>
            <Plus aria-hidden="true" />
          </span>
          <span className={flowBuilderText}>
            <span className={flowBuilderStepTitle}>{labels.addTrigger}</span>
            <span className={flowBuilderDetail}>{labels.addTriggerDetail}</span>
          </span>
        </BaseMenu.Trigger>
      </FlowTemplateMenu>
    </div>
  );
}

export function FlowTree({
  steps,
  triggers,
  ctx,
}: {
  steps: readonly FlowStep[];
  triggers: readonly FlowTemplate[];
  ctx: FlowTreeContext;
}) {
  const { onInsert } = ctx;
  return (
    <div data-slot="flow-builder-flow" className={flowBuilderFlow}>
      {steps.length === 0 ? (
        <EmptyStart
          triggers={triggers}
          labels={ctx.labels}
          onPick={onInsert && ((template) => onInsert(null, 0, template))}
        />
      ) : (
        <Sequence steps={steps} pathId={null} ctx={ctx} leadLabel={ctx.labels.addAtStart} />
      )}
    </div>
  );
}
