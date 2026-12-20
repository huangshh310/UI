"use client";

/**
 * AgentWorkbench：展示请求人、智能体工作进度、附件与工具调用。数据由使用者提供（data，可经 adapter 转换），
 * 组件负责渲染连线、详情卡（受控 / 非受控）、加载 / 空 / 错误状态，打开文件与工具的动作经回调交回使用者。
 */
import { cn } from "@matt-ui/utils";
import { useCallback, useId, useMemo, useState } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { BenchAssistant, BenchPerson } from "./agent-workbench.agent.js";
import { BenchContext } from "./agent-workbench.detail.js";
import { DEFAULT_AGENT_WORKBENCH_LABELS } from "./agent-workbench.model.js";
import { BenchFiles, BenchTools } from "./agent-workbench.resources.js";
import type {
  AgentWorkbenchBaseProps,
  AgentWorkbenchData,
  AgentWorkbenchProps,
  WorkbenchSelection,
  WorkbenchStep,
  WorkbenchTool,
} from "./agent-workbench.types.js";
import { agentWorkbenchVariants, benchMotion } from "./agent-workbench.variants.js";
import { BenchWires } from "./agent-workbench.wires.js";

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeSectionProps<TSource>(props: AgentWorkbenchProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    labels: _labels,
    title: _title,
    selected: _selected,
    defaultSelected: _defaultSelected,
    onSelectedChange: _onSelectedChange,
    onOpenFile: _onOpenFile,
    onOpenTool: _onOpenTool,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useBenchSelection({
  selected,
  defaultSelected,
  onSelectedChange,
}: Pick<AgentWorkbenchBaseProps, "selected" | "defaultSelected" | "onSelectedChange">) {
  const [inner, setInner] = useState<WorkbenchSelection>(defaultSelected ?? null);
  const select = useCallback(
    (id: WorkbenchSelection) => {
      if (selected === undefined) setInner(id);
      onSelectedChange?.(id);
    },
    [selected, onSelectedChange],
  );
  return { selected: selected === undefined ? inner : selected, select };
}

function currentBenchStep(steps: readonly WorkbenchStep[]) {
  for (let i = steps.length - 1; i >= 0; i--) if (steps[i]?.running) return steps[i];
}

export function AgentWorkbench<TSource = AgentWorkbenchData>(props: AgentWorkbenchProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, data === undefined);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_WORKBENCH_LABELS, ...props.labels }),
    [props.labels],
  );
  const { selected, select } = useBenchSelection(props);
  const control = useMemo(() => ({ selected, select, labels }), [selected, select, labels]);
  const instance = useId();
  return (
    <section
      data-slot="agent-workbench"
      data-status={status}
      aria-label={`${props.title ?? "智能体工作台"} ${instance}`}
      aria-busy={status === "loading" || undefined}
      className={cn(agentWorkbenchVariants, props.className)}
      {...nativeSectionProps(props)}
    >
      <style>{benchMotion}</style>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
      >
        {data && (
          <BenchContext.Provider value={control}>
            <BenchStage data={data} onOpenFile={props.onOpenFile} onOpenTool={props.onOpenTool} />
          </BenchContext.Provider>
        )}
      </DataState>
    </section>
  );
}

function stageGridClass(hasFiles: boolean) {
  return cn(
    "grid min-w-0 grid-cols-1 items-center gap-4 @min-[720px]:gap-9",
    hasFiles
      ? "@min-[720px]:grid-cols-[1fr_1.45fr_1.1fr]"
      : "@min-[720px]:mx-auto @min-[720px]:w-full @min-[720px]:max-w-[580px] @min-[720px]:grid-cols-[1fr_1.45fr]",
  );
}

interface BenchStageProps extends Pick<AgentWorkbenchBaseProps, "onOpenFile" | "onOpenTool"> {
  data: AgentWorkbenchData;
}
function BenchStage({ data, onOpenFile, onOpenTool }: BenchStageProps) {
  const { user, agent, steps = [], files = [], tools = [], done = false, reading } = data;
  const current = done ? undefined : currentBenchStep(steps);
  const activeReading = done ? undefined : reading;
  return (
    <div className="relative grid min-w-0 grid-cols-1 gap-4 @min-[720px]:gap-16">
      <div className={stageGridClass(files.length > 0)}>
        <BenchPerson user={user} />
        <BenchAssistant agent={agent} tools={tools} steps={steps} current={current} done={done} />
        {files.length > 0 && (
          <BenchFiles files={files} reading={activeReading} onOpenFile={onOpenFile} />
        )}
      </div>
      {tools.length > 0 && (
        <BenchTools tools={tools} current={current} steps={steps} onOpenTool={onOpenTool} />
      )}
      <BenchConnections tools={tools} hasFiles={files.length > 0} active={current?.at} />
    </div>
  );
}

function BenchConnections({
  tools,
  hasFiles,
  active,
}: {
  tools: readonly WorkbenchTool[];
  hasFiles: boolean;
  active?: string;
}) {
  const overflow = tools.length > 4 && tools.some((tool, i) => i >= 3 && tool.id === active);
  const layout = JSON.stringify([hasFiles, ...tools.map((t) => t.id)]);
  return <BenchWires key={layout} active={overflow ? "more:tools" : active} />;
}
