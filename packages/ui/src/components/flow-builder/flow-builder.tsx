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
import type { FlowBuilderProps } from "./flow-builder.types.js";
import { flowBuilderMotion, flowBuilderRoot } from "./flow-builder.variants.js";

/** 透传到根节点前剔除流程控制属性 */
function omitFlowProps(props: FlowBuilderProps) {
  const {
    name: _name,
    steps: _steps,
    defaultSteps: _defaultSteps,
    onStepsChange: _onStepsChange,
    templates: _templates,
    triggers: _triggers,
    status: _status,
    selected: _selected,
    defaultSelected: _defaultSelected,
    onSelect: _onSelect,
    onRun: _onRun,
    onStop: _onStop,
    height: _height,
    readOnly: _readOnly,
    disabled: _disabled,
    error: _error,
    labels: _labels,
    className: _className,
    ...rootProps
  } = props;
  return rootProps;
}

export function FlowBuilder(props: FlowBuilderProps) {
  const { name, triggers = [], onRun, onStop, height = 420, error, className } = props;
  const control = useFlowController(props);
  const rootProps = omitFlowProps(props);
  return (
    <div
      ref={control.rootRef} // oxlint-disable-line react/refs -- 误报：传递 ref 对象本身而非读取 .current
      data-slot="flow-builder"
      data-disabled={props.disabled ? "true" : undefined}
      data-readonly={props.readOnly ? "true" : undefined}
      className={cn(flowBuilderRoot, className)}
      {...rootProps}
    >
      {/* oxlint-disable react/refs -- 误报：control 为普通对象，以下均为其布尔/数值字段而非 ref */}
      <FlowHead
        name={name ?? control.labels.untitled}
        count={control.count}
        running={control.running}
        runDisabled={control.runDisabled}
        showRun={control.showRun}
        labels={control.labels}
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
      <FlowFoot
        summary={control.summary}
        error={error}
        canUndo={control.canUndo}
        labels={control.labels}
        onUndo={control.onUndo}
      />
      <output className="sr-only" aria-live="polite" aria-atomic="true">
        {control.message}
      </output>
      <style>{flowBuilderMotion}</style>
    </div>
  );
}
