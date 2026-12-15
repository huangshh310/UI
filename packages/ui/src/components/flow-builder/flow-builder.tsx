"use client";

/**
 * FlowBuilder：自上而下的自动化流程，就地搭建——每条线上的「+」加一步，
 * If / else 分叉出命名路径，测试运行让光点沿线流动并逐步点亮。
 * 第一步是触发器；运行状态由外部 status 喂入，耗时由组件从状态变化测量。
 */
import { cn } from "@matt-ui/utils";
import { useFlowController } from "./flow-builder.controller.js";
import { FlowCanvas, FlowFoot, FlowHead } from "./flow-builder.parts.js";
import { FlowTree } from "./flow-builder.tree.js";
import type { FlowBuilderProps, FlowTemplate } from "./flow-builder.types.js";
import { flowBuilderMotion, flowBuilderRoot } from "./flow-builder.variants.js";

/** 默认「+」菜单模板 */
export const FLOW_DEFAULT_TEMPLATES: FlowTemplate[] = [
  { kind: "agent", title: "Ask an agent", detail: "Reads, sorts, writes" },
  { kind: "action", title: "Send email", detail: "Gmail", icon: "mail" },
  { kind: "action", title: "Post message", detail: "Slack", icon: "slack" },
  { kind: "action", title: "Update record", detail: "Database", icon: "database" },
  { kind: "action", title: "HTTP request", detail: "Any API", icon: "http" },
  { kind: "branch", title: "If / else", detail: "Split into two paths", icon: "branch" },
  { kind: "wait", title: "Wait", detail: "1 hour", icon: "wait" },
];

/** 默认触发器模板 */
export const FLOW_DEFAULT_TRIGGERS: FlowTemplate[] = [
  { kind: "trigger", title: "Webhook", detail: "When a request comes in", icon: "webhook" },
  { kind: "trigger", title: "Schedule", detail: "Every day at 9:00", icon: "schedule" },
  {
    kind: "trigger",
    title: "Form submitted",
    detail: "When someone fills in a form",
    icon: "form",
  },
];

/** 透传到根节点前剔除流程控制属性 */
function omitFlowProps(props: FlowBuilderProps) {
  const {
    steps: _steps,
    status: _status,
    selected: _selected,
    defaultSelected: _defaultSelected,
    onSelect: _onSelect,
    onStepsChange: _onStepsChange,
    defaultSteps: _defaultSteps,
    ...rootProps
  } = props;
  return rootProps;
}

export function FlowBuilder({
  name = "Untitled workflow",
  templates = FLOW_DEFAULT_TEMPLATES,
  triggers = FLOW_DEFAULT_TRIGGERS,
  onRun,
  onStop,
  height = 420,
  className,
  ...rest
}: FlowBuilderProps) {
  const control = useFlowController({ ...rest, onRun }, templates);
  const rootProps = omitFlowProps(rest);
  return (
    <div
      ref={control.rootRef} // oxlint-disable-line react/refs -- 误报：传递 ref 对象本身而非读取 .current
      data-slot="flow-builder"
      className={cn(flowBuilderRoot, className)}
      {...rootProps}
    >
      {/* oxlint-disable react/refs -- 误报：control 为普通对象，以下均为其布尔/数值字段而非 ref */}
      <FlowHead
        name={name}
        count={control.count}
        running={control.running}
        runDisabled={control.runDisabled}
        showRun={control.showRun}
        onRun={onRun}
        onStop={onStop}
      />
      {/* oxlint-enable react/refs */}
      <FlowCanvas // oxlint-disable-line react/refs -- 误报：传递 ref 对象本身而非读取 .current
        canvasRef={control.canvasRef}
        height={height}
        {...control.pan}
      >
        <FlowTree steps={control.steps} triggers={triggers} ctx={control.ctx} />
      </FlowCanvas>
      <FlowFoot summary={control.summary} canUndo={control.canUndo} onUndo={control.onUndo} />
      <output className="sr-only" aria-live="polite" aria-atomic="true">
        {control.message}
      </output>
      <style>{flowBuilderMotion}</style>
    </div>
  );
}
