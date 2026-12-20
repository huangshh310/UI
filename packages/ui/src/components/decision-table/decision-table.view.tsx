/* oxlint-disable jsx-a11y/prefer-tag-over-role -- 决策表使用 CSS Grid 与容器查询排布，保留 WAI-ARIA table 语义 */
/**
 * DecisionTable 的视图编排：把数据适配、状态视图、检查状态、规则交互、明细浮层与页脚组合起来。
 */
import { cn } from "@matt-ui/utils";
import { useCallback, useId, useMemo, useRef } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { TableHead } from "./decision-table.cells.js";
import { evaluateRules } from "./decision-table.dmn.js";
import { DecisionFooter } from "./decision-table.footer.js";
import { DecisionHeader, RequestBar } from "./decision-table.head.js";
import { useRuleInteraction } from "./decision-table.interaction.js";
import {
  buildDecisionGrid,
  liveInputIndex,
  mergeDecisionLabels,
  normalizeTableData,
  resolvePolicy,
} from "./decision-table.model.js";
import { RuleDetailCard, RuleRow } from "./decision-table.rows.js";
import {
  useDecisionCheck,
  useDetailPosition,
  useHorizontalOverflow,
} from "./decision-table.state.js";
import type {
  DecisionTableBaseProps,
  DecisionTableData,
  DecisionTableProps,
} from "./decision-table.types.js";
import {
  decisionTableStyle,
  decisionTableVariants,
  dmnFrame,
  dmnTable,
} from "./decision-table.variants.js";

function assignRef(ref: DecisionTableBaseProps["ref"], node: HTMLElement | null): void {
  if (typeof ref === "function") ref(node);
  else if (ref) ref.current = node;
}

function nativeSectionProps<TSource>(props: DecisionTableProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    className: _className,
    ref: _ref,
    "aria-label": _ariaLabel,
    name: _name,
    hitPolicy: _hitPolicy,
    agent: _agent,
    version: _version,
    openRule: _openRule,
    defaultOpenRule: _defaultOpenRule,
    onOpenRuleChange: _onOpenRuleChange,
    onPick: _onPick,
    onDecide: _onDecide,
    pace: _pace,
    formatValue: _formatValue,
    labels: _labels,
    ...rest
  } = props;
  return rest;
}

function useTableModel<TSource>(props: DecisionTableProps<TSource>) {
  const adapted = useAdaptedData(props);
  const labels = useMemo(() => mergeDecisionLabels(props.labels), [props.labels]);
  const model = useMemo(() => normalizeTableData(adapted), [adapted]);
  const status = resolveDataStatus(props.status, adapted === undefined || model.rules.length === 0);
  const policy = resolvePolicy(props.hitPolicy ?? model.hitPolicy);
  const evaluations = useMemo(
    () => evaluateRules(model.inputs, model.rules, model.request, props.formatValue),
    [model.inputs, model.rules, model.request, props.formatValue],
  );
  const gridStyle = useMemo(
    () => buildDecisionGrid(model.inputs, model.outputs),
    [model.inputs, model.outputs],
  );
  return {
    ...model,
    labels,
    status,
    policy,
    evaluations,
    gridStyle,
    label: props.name || labels.title,
    agent: props.agent ?? model.agent,
    version: props.version ?? model.version,
  };
}

function useTableController<TSource>(props: DecisionTableProps<TSource>) {
  const uid = useId();
  const rootRef = useRef<HTMLElement | null>(null);
  const model = useTableModel(props);
  const snapshot = useDecisionCheck({
    request: model.status === "success" ? model.request : undefined,
    evaluations: model.evaluations,
    hitPolicy: model.policy,
    pace: props.pace ?? 420,
    onDecide: props.onDecide,
  });
  const interaction = useRuleInteraction({
    rootRef,
    count: model.rules.length,
    openRule: props.openRule,
    defaultOpenRule: props.defaultOpenRule,
    onOpenRuleChange: props.onOpenRuleChange,
  });
  const position = useDetailPosition(rootRef, interaction.activeOpen);
  const bindRoot = useCallback(
    (node: HTMLElement | null) => {
      rootRef.current = node;
      assignRef(props.ref, node);
    },
    [props.ref],
  );
  const openEvaluation =
    interaction.activeOpen === null ? null : model.evaluations[interaction.activeOpen];
  return {
    ...model,
    snapshot,
    interaction,
    position,
    liveInput: liveInputIndex(snapshot, model.evaluations),
    bindRoot,
    detailId: `${uid}-detail`,
    openEvaluation,
  };
}

type TableController = ReturnType<typeof useTableController>;

function RuleFrame({ controller }: { controller: TableController }) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const overflow = useHorizontalOverflow(frameRef);
  const { evaluations, gridStyle, policy, snapshot, interaction, labels } = controller;
  return (
    <div
      ref={frameRef}
      data-slot="decision-frame"
      className={dmnFrame}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 窄屏横向滚动的表格需要可键盘聚焦
      tabIndex={overflow ? 0 : undefined}
    >
      <div
        role="table"
        aria-label={controller.label}
        data-grid-table=""
        className={dmnTable}
        style={gridStyle}
      >
        <TableHead
          inputs={controller.inputs}
          outputs={controller.outputs}
          hitPolicy={policy}
          labels={labels}
        />
        {evaluations.map((evaluation, index) => (
          <RuleRow
            key={evaluation.rule.id || index}
            index={index}
            evaluation={evaluation}
            outputs={controller.outputs}
            state={snapshot.rows[index] ?? "wait"}
            revealed={snapshot.revealed[index] ?? 0}
            tabbable={index === interaction.safeTabStop}
            open={interaction.activeOpen === index}
            detailId={interaction.activeOpen === index ? controller.detailId : undefined}
            labels={labels}
            onActivate={interaction.activate}
            onFocus={interaction.focusRow}
            onKeyDown={interaction.handleKeyDown}
            registerRow={interaction.registerRow}
          />
        ))}
      </div>
    </div>
  );
}

function DecisionBody({
  props,
  controller,
}: {
  props: DecisionTableBaseProps;
  controller: TableController;
}) {
  const { snapshot, labels, request, history, openEvaluation, interaction, detailId, position } =
    controller;
  return (
    <>
      {request && (
        <RequestBar
          request={request}
          inputs={controller.inputs}
          liveInput={controller.liveInput}
          labels={labels}
          formatValue={props.formatValue}
        />
      )}
      <RuleFrame controller={controller} />
      <DecisionFooter
        phase={snapshot.phase}
        active={snapshot.active}
        rows={snapshot.rows}
        total={controller.rules.length}
        evaluations={controller.evaluations}
        outputs={controller.outputs}
        history={history}
        currentRequestId={request?.id}
        labels={labels}
        onPick={props.onPick}
      />
      {openEvaluation && interaction.activeOpen !== null && (
        <RuleDetailCard
          id={detailId}
          index={interaction.activeOpen}
          rule={openEvaluation.rule}
          evaluation={openEvaluation}
          position={position}
          labels={labels}
        />
      )}
    </>
  );
}

export function DecisionTableView<TSource = DecisionTableData>(props: DecisionTableProps<TSource>) {
  const controller = useTableController(props);
  const { bindRoot, snapshot, status, labels } = controller;
  return (
    <section
      ref={bindRoot}
      data-slot="decision-table"
      data-status={status}
      data-state={snapshot.phase}
      aria-busy={status === "loading" || undefined}
      aria-label={props["aria-label"] ?? `${controller.label} ${controller.detailId}`}
      className={cn(decisionTableVariants, props.className)}
      {...nativeSectionProps(props)}
    >
      <style>{decisionTableStyle}</style>
      <DecisionHeader
        name={props.name}
        version={controller.version}
        ruleCount={controller.rules.length}
        hitPolicy={controller.policy}
        agent={controller.agent}
        labels={labels}
      />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        className="m-4"
      >
        <DecisionBody props={props} controller={controller} />
      </DataState>
    </section>
  );
}
