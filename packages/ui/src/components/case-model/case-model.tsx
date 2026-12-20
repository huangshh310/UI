"use client";

/**
 * CaseModel：按阶段展示案件材料、任务依赖与里程碑的回放面板。
 * 案件数据由使用者提供（data，可经 adapter 转换）；批准与计划只在提供 onApprove / onPlan 时出现，
 * 当前案件与暂停状态支持受控与非受控，加载 / 空 / 错误态由 DataState 渲染。
 */
import { Tabs } from "@base-ui/react/tabs";
import { cn } from "@matt-ui/utils";
import { useMemo, useState } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { CaseTrigger } from "./case-model.detail.js";
import { CaseDocuments, CaseFolders } from "./case-model.header.js";
import { caseLayout, CaseWires, type CaseLayout } from "./case-model.layout.js";
import { DEFAULT_CASE_MODEL_LABELS } from "./case-model.model.js";
import { useCaseRun, type CaseOptions, type CaseView } from "./case-model.state.js";
import type { CaseModelItem, CaseModelProps } from "./case-model.types.js";
import { caseInset, caseModelVariants, caseMotion, caseTray } from "./case-model.variants.js";
import { CaseViewport } from "./case-model.viewport.js";

function CasePlan({ layout, view, scale }: { layout: CaseLayout; view: CaseView; scale: number }) {
  return (
    <Tabs.Panel
      value={view.file.id}
      tabIndex={-1}
      data-slot="case-panel"
      className={cn(caseTray, "relative rounded-2xl rounded-tl-none outline-none")}
      style={{ height: layout.height }}
    >
      <CaseAreas layout={layout} />
      <CaseWires layout={layout} run={view.run} />
      {layout.columns.map(({ stage, x, nodes }) => (
        <div key={stage.id} style={{ left: x + 16 }} className="absolute top-0 w-[208px]">
          {nodes.map((place) => (
            <CaseTrigger
              key={place.node.id}
              top={layout.top.has(place.node.id)}
              place={place}
              view={view}
              scale={scale}
            />
          ))}
        </div>
      ))}
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {view.run.events.map((event) => view.labels.announce(event.type, event.label)).join("")}
      </span>
    </Tabs.Panel>
  );
}
function CaseAreas({ layout }: { layout: CaseLayout }) {
  return layout.columns.map(({ stage, x }) => (
    <div
      key={stage.id}
      style={{ left: x }}
      className={cn(
        caseInset,
        "absolute inset-y-4 w-[240px] rounded-2xl border border-dashed border-foreground/10 p-3",
      )}
    >
      <bdi
        className={cn(
          caseTray,
          "block w-fit max-w-full truncate rounded-sm px-1.5 text-[11px] leading-[18px] text-muted-foreground",
        )}
      >
        {stage.label}
      </bdi>
    </div>
  ));
}
interface CaseBoardProps {
  files: readonly CaseModelItem[];
  file: CaseModelItem;
  options: CaseOptions;
  choose: (id: string) => void;
}
function CaseBoard({ files, file, options, choose }: CaseBoardProps) {
  const view = useCaseRun(file, options);
  const layout = useMemo(() => caseLayout(file), [file]);
  return (
    <CaseViewport width={layout.width} close={() => view.setOpened(null)}>
      {(scale) => (
        <Tabs.Root
          value={file.id}
          onValueChange={(id) => choose(String(id))}
          data-paused={view.paused || !!view.opened || undefined}
        >
          <div className="flex h-12 justify-between gap-3">
            <CaseFolders files={files} current={file.id} label={options.labels.cases} />
            <CaseDocuments view={view} width={layout.width} />
          </div>
          <CasePlan key={file.id} layout={layout} view={view} scale={scale} />
        </Tabs.Root>
      )}
    </CaseViewport>
  );
}
/** 当前案件：受控 case 优先，否则使用内部状态；找不到时回退首项 */
function useCurrentCase<TSource>(props: CaseModelProps<TSource>, files: readonly CaseModelItem[]) {
  const [inner, setInner] = useState(props.defaultCase);
  const file = files.find((f) => f.id === (props.case ?? inner)) ?? files[0];
  const choose = (id: string) => {
    if (id === file?.id) return;
    if (props.case === undefined) setInner(id);
    props.onCaseChange?.(id);
  };
  return { file, choose };
}
/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: CaseModelProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    case: _case,
    defaultCase: _defaultCase,
    onCaseChange: _onCaseChange,
    paused: _paused,
    defaultPaused: _defaultPaused,
    onPausedChange: _onPausedChange,
    autoApprove: _autoApprove,
    loop: _loop,
    onApprove: _onApprove,
    onPlan: _onPlan,
    onRestart: _onRestart,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}
const NO_CASES: readonly CaseModelItem[] = [];
export function CaseModel<TSource = CaseModelItem[]>(props: CaseModelProps<TSource>) {
  const files = useAdaptedData(props) ?? NO_CASES;
  const status = resolveDataStatus(props.status, files.length === 0);
  const labels = useMemo(() => ({ ...DEFAULT_CASE_MODEL_LABELS, ...props.labels }), [props.labels]);
  const { file, choose } = useCurrentCase(props, files);
  const options: CaseOptions = { ...props, labels };
  return (
    <div
      {...nativeDivProps(props)}
      dir="ltr"
      data-slot="case-model"
      data-status={status}
      className={cn(caseModelVariants, props.className)}
    >
      <style>{caseMotion}</style>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
      >
        {file && <CaseBoard files={files} file={file} options={options} choose={choose} />}
      </DataState>
    </div>
  );
}
