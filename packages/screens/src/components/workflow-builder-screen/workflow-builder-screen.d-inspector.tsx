"use client";

/**
 * WorkflowBuilderScreen 右侧节点配置检查器：支持编辑节点名称、说明与参数键值对。
 */
import { Check, Plus, Save } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { formatBuilderNumber, getBuilderKindLabel } from "./workflow-builder-screen.a-model.js";
import { BuilderNodeKindIcon } from "./workflow-builder-screen.b-palette.js";
import type {
  WorkflowBuilderLabels,
  WorkflowBuilderNode,
  WorkflowBuilderNodeParam,
  WorkflowBuilderStepTrace,
} from "./workflow-builder-screen.types.js";
import {
  builderInputClass,
  builderPrimaryButtonClass,
  builderScrollAreaClass,
  builderSecondaryButtonClass,
  builderTextareaClass,
  workflowBuilderKindBadgeVariants,
} from "./workflow-builder-screen.variants.js";

export interface BuilderInspectorPaneProps {
  regionLabel: string;
  node?: WorkflowBuilderNode;
  trace?: WorkflowBuilderStepTrace;
  labels: WorkflowBuilderLabels;
  formatValue?: (value: number) => string;
  onUpdateNode: (updated: WorkflowBuilderNode) => void;
}

const BuilderParamRow = ({
  param,
  index,
  uid,
  labels,
  onChange,
}: {
  param: WorkflowBuilderNodeParam;
  index: number;
  uid: string;
  labels: WorkflowBuilderLabels;
  onChange: (index: number, next: WorkflowBuilderNodeParam) => void;
}) => (
  <div className="flex flex-col gap-1.5 rounded-lg bg-card p-2 shadow-[0_0_0_0.5px_var(--ui-border)]">
    <div className="flex items-center justify-between gap-2">
      <label htmlFor={`${uid}-param-${index}`} className="text-[11px] font-medium text-foreground">
        {param.label || param.key}
      </label>
      <span className="font-mono text-[10px] text-muted-foreground">{param.key}</span>
    </div>
    <input
      id={`${uid}-param-${index}`}
      type="text"
      aria-label={param.label || param.key}
      placeholder={labels.paramValuePlaceholder}
      value={param.value}
      onChange={(event) => onChange(index, { ...param, value: event.target.value })}
      className={builderInputClass}
    />
  </div>
);

const BuilderInspectorMeta = ({
  node,
  trace,
  labels,
  formatValue,
}: {
  node: WorkflowBuilderNode;
  trace?: WorkflowBuilderStepTrace;
  labels: WorkflowBuilderLabels;
  formatValue?: (value: number) => string;
}) => (
  <>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className={workflowBuilderKindBadgeVariants({ kind: node.kind })}>
        <BuilderNodeKindIcon kind={node.kind} />
        {getBuilderKindLabel(node.kind, labels)}
      </span>
      <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {labels.positionSummary(
          formatBuilderNumber(node.x, formatValue),
          formatBuilderNumber(node.y, formatValue),
        )}
      </span>
    </div>
    {trace?.status === "completed" && (
      <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-success/12 px-2.5 py-1 text-[11px] font-medium text-success tabular-nums">
        <Check className="size-3 shrink-0" aria-hidden="true" />
        {labels.stepStatusCompleted} ·{" "}
        {labels.stepDurationLabel(formatBuilderNumber(trace.durationMs, formatValue))}
      </div>
    )}
  </>
);

const BuilderInspectorBasicFields = ({
  uid,
  name,
  description,
  labels,
  onNameChange,
  onDescriptionChange,
}: {
  uid: string;
  name: string;
  description: string;
  labels: WorkflowBuilderLabels;
  onNameChange: (next: string) => void;
  onDescriptionChange: (next: string) => void;
}) => (
  <>
    <label htmlFor={`${uid}-name`} className="flex flex-col gap-1 text-[11.5px] text-foreground">
      <span className="font-medium text-muted-foreground">{labels.fieldNodeName}</span>
      <input
        id={`${uid}-name`}
        type="text"
        required
        value={name}
        onChange={(event) => onNameChange(event.target.value)}
        className={builderInputClass}
      />
    </label>
    <label htmlFor={`${uid}-desc`} className="flex flex-col gap-1 text-[11.5px] text-foreground">
      <span className="font-medium text-muted-foreground">{labels.fieldNodeDescription}</span>
      <textarea
        id={`${uid}-desc`}
        value={description}
        onChange={(event) => onDescriptionChange(event.target.value)}
        className={builderTextareaClass}
      />
    </label>
  </>
);

const BuilderInspectorParamsSection = ({
  uid,
  params,
  labels,
  onAddParam,
  onParamChange,
}: {
  uid: string;
  params: readonly WorkflowBuilderNodeParam[];
  labels: WorkflowBuilderLabels;
  onAddParam: () => void;
  onParamChange: (index: number, next: WorkflowBuilderNodeParam) => void;
}) => (
  <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
    <div className="flex items-center justify-between gap-2">
      <legend className="p-0 text-[11.5px] font-semibold text-foreground">
        {labels.fieldParamsHeading}
      </legend>
      <button type="button" onClick={onAddParam} className={builderSecondaryButtonClass}>
        <Plus className="size-3" aria-hidden="true" />
        {labels.addParamAction}
      </button>
    </div>
    {params.map((param, index) => (
      <BuilderParamRow
        key={`${param.key}-${index}`}
        param={param}
        index={index}
        uid={uid}
        labels={labels}
        onChange={onParamChange}
      />
    ))}
  </fieldset>
);

const useBuilderInspectorDraft = (node: WorkflowBuilderNode, labels: WorkflowBuilderLabels) => {
  const [name, setName] = useState(node.name);
  const [description, setDescription] = useState(node.description ?? "");
  const [params, setParams] = useState<readonly WorkflowBuilderNodeParam[]>(node.params);
  const [justSaved, setJustSaved] = useState(false);

  return {
    name,
    description,
    params,
    justSaved,
    setJustSaved,
    onNameChange: (next: string) => {
      setName(next);
      setJustSaved(false);
    },
    onDescriptionChange: (next: string) => {
      setDescription(next);
      setJustSaved(false);
    },
    onAddParam: () => {
      const num = params.length + 1;
      setParams((prev) => [
        ...prev,
        { key: `param_${num}`, label: `${labels.paramKeyPlaceholder} ${num}`, value: "" },
      ]);
      setJustSaved(false);
    },
    onParamChange: (index: number, next: WorkflowBuilderNodeParam) => {
      setParams((prev) => prev.map((item, idx) => (idx === index ? next : item)));
      setJustSaved(false);
    },
  };
};

const BuilderInspectorFooter = ({
  justSaved,
  labels,
}: {
  justSaved: boolean;
  labels: WorkflowBuilderLabels;
}) => (
  <div className="flex items-center justify-between gap-2 border-t border-border/60 pt-3">
    <span className="inline-flex items-center gap-1 text-[11px] text-success">
      {justSaved && <Check className="size-3" aria-hidden="true" />}
      {justSaved ? labels.savedHint : ""}
    </span>
    <button type="submit" className={builderPrimaryButtonClass}>
      <Save className="size-3" aria-hidden="true" />
      {labels.saveNodeAction}
    </button>
  </div>
);

const BuilderInspectorForm = (props: {
  node: WorkflowBuilderNode;
  trace?: WorkflowBuilderStepTrace;
  labels: WorkflowBuilderLabels;
  formatValue?: (value: number) => string;
  onUpdateNode: (updated: WorkflowBuilderNode) => void;
}) => {
  const uid = useId();
  const draft = useBuilderInspectorDraft(props.node, props.labels);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = draft.name.trim();
    if (!trimmed) return;
    props.onUpdateNode({
      ...props.node,
      name: trimmed,
      description: draft.description.trim() || undefined,
      params: draft.params,
    });
    draft.setJustSaved(true);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 p-3">
      <BuilderInspectorMeta
        node={props.node}
        trace={props.trace}
        labels={props.labels}
        formatValue={props.formatValue}
      />
      <BuilderInspectorBasicFields
        uid={uid}
        name={draft.name}
        description={draft.description}
        labels={props.labels}
        onNameChange={draft.onNameChange}
        onDescriptionChange={draft.onDescriptionChange}
      />
      <BuilderInspectorParamsSection
        uid={uid}
        params={draft.params}
        labels={props.labels}
        onAddParam={draft.onAddParam}
        onParamChange={draft.onParamChange}
      />
      <BuilderInspectorFooter justSaved={draft.justSaved} labels={props.labels} />
    </form>
  );
};

export const BuilderInspectorPane = ({
  regionLabel,
  node,
  trace,
  labels,
  formatValue,
  onUpdateNode,
}: BuilderInspectorPaneProps) => (
  <aside
    aria-label={regionLabel}
    data-slot="workflow-builder-inspector"
    className="flex min-h-0 flex-col border-t border-border/60 bg-card @[900px]:border-t-0 @[900px]:border-l"
  >
    <div className="border-b border-border/60 px-3 py-2">
      <h2 className="m-0 text-[11.5px] font-semibold text-foreground">{labels.inspectorTitle}</h2>
    </div>
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={builderScrollAreaClass}
    >
      {node ? (
        <BuilderInspectorForm
          key={`${node.id}-${node.name}-${node.params.length}`}
          node={node}
          trace={trace}
          labels={labels}
          formatValue={formatValue}
          onUpdateNode={onUpdateNode}
        />
      ) : (
        <p className="m-0 p-4 text-xs text-muted-foreground">{labels.inspectorEmptyHint}</p>
      )}
    </div>
  </aside>
);
