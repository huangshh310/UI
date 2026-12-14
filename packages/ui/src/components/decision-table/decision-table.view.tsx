/* oxlint-disable jsx-a11y/prefer-tag-over-role -- 决策表使用 CSS Grid 与容器查询排布，保留 WAI-ARIA table 语义 */
/**
 * DecisionTable 的视图编排：把检查状态、规则交互、明细浮层与页脚组合起来。
 */
import { cn } from "@matt-ui/utils";
import { useCallback, useId, useMemo, useRef, type CSSProperties } from "react";
import { HIT_POLICY_LABELS, TableHead } from "./decision-table.cells.js";
import { evaluateRules, type RuleEvaluation } from "./decision-table.dmn.js";
import { DecisionFooter } from "./decision-table.footer.js";
import { DecisionHeader, RequestBar } from "./decision-table.head.js";
import { useRuleInteraction } from "./decision-table.interaction.js";
import { RuleDetailCard, RuleRow } from "./decision-table.rows.js";
import {
  useDecisionCheck,
  useDetailPosition,
  useHorizontalOverflow,
  type CheckSnapshot,
} from "./decision-table.state.js";
import type {
  DecisionHitPolicy,
  DecisionInput,
  DecisionOutput,
  DecisionTableProps,
} from "./decision-table.types.js";
import {
  decisionTableStyle,
  decisionTableVariants,
  dmnEmpty,
  dmnEmptyHint,
  dmnEmptyTitle,
  dmnFrame,
  dmnTable,
} from "./decision-table.variants.js";

function assignRef(ref: DecisionTableProps["ref"], node: HTMLElement | null): void {
  if (typeof ref === "function") ref(node);
  else if (ref) ref.current = node;
}

function resolvePolicy(policy: DecisionHitPolicy | undefined): DecisionHitPolicy {
  if (policy && Object.hasOwn(HIT_POLICY_LABELS, policy)) return policy;
  return "F";
}

function trackWeight(width: number | undefined): number {
  if (width === undefined) return 1;
  return Number.isFinite(width) && width > 0 ? Math.max(0.25, width) : 1;
}

function buildGrid(
  inputs: readonly DecisionInput[],
  outputs: readonly DecisionOutput[],
): CSSProperties {
  const inputTracks = inputs.map((input) => `minmax(84px, ${trackWeight(input.width)}fr)`);
  const outputTracks = outputs.map((output) => `minmax(96px, ${trackWeight(output.width)}fr)`);
  const compact = ["34px", ...inputTracks, ...outputTracks];
  const full = [...compact, "minmax(140px, 1.25fr)"];
  const compactMin = 34 + inputs.length * 84 + outputs.length * 96;
  const style = {
    "--dt-cols": full.join(" "),
    "--dt-cols-compact": compact.join(" "),
    "--dt-min-full": `${compactMin + 140}px`,
    "--dt-min-compact": `${compactMin}px`,
  };
  return style as CSSProperties;
}

function liveInputIndex(
  snapshot: CheckSnapshot,
  evaluations: readonly RuleEvaluation[],
): number | null {
  if (snapshot.phase !== "checking") return null;
  const index = snapshot.active ?? 0;
  const evaluation = evaluations[index];
  if (!evaluation || snapshot.rows[index] !== "now") return null;
  const revealed = snapshot.revealed[index] ?? 0;
  const stopAt = evaluation.matched
    ? evaluation.cells.length
    : Math.max(0, evaluation.firstFail + 1);
  return revealed < stopAt ? revealed : null;
}

function useTableController(props: DecisionTableProps) {
  const uid = useId();
  const rootRef = useRef<HTMLElement | null>(null);
  const policy = resolvePolicy(props.hitPolicy);
  const evaluations = useMemo(
    () => evaluateRules(props.inputs, props.rules, props.request),
    [props.inputs, props.rules, props.request],
  );
  const snapshot = useDecisionCheck({
    request: props.request,
    evaluations,
    hitPolicy: policy,
    pace: props.pace ?? 420,
    onDecide: props.onDecide,
  });
  const interaction = useRuleInteraction(rootRef, props.rules.length);
  const position = useDetailPosition(rootRef, interaction.activeOpen);
  const gridStyle = useMemo(
    () => buildGrid(props.inputs, props.outputs),
    [props.inputs, props.outputs],
  );
  const bindRoot = useCallback(
    (node: HTMLElement | null) => {
      rootRef.current = node;
      assignRef(props.ref, node);
    },
    [props.ref],
  );
  const openEvaluation =
    interaction.activeOpen === null ? null : evaluations[interaction.activeOpen];
  return {
    inputs: props.inputs,
    outputs: props.outputs,
    label: props.name || "Decision table",
    policy,
    evaluations,
    snapshot,
    interaction,
    position,
    gridStyle,
    liveInput: liveInputIndex(snapshot, evaluations),
    bindRoot,
    detailId: `${uid}-detail`,
    openEvaluation,
  };
}

type TableController = ReturnType<typeof useTableController>;

function DecisionTop({
  props,
  controller,
}: {
  props: DecisionTableProps;
  controller: TableController;
}) {
  return (
    <>
      <DecisionHeader
        name={props.name}
        version={props.version}
        ruleCount={props.rules.length}
        hitPolicy={controller.policy}
        agent={props.agent}
      />
      {props.request && (
        <RequestBar
          request={props.request}
          inputs={props.inputs}
          liveInput={controller.liveInput}
        />
      )}
    </>
  );
}

function RuleFrame({ controller }: { controller: TableController }) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const overflow = useHorizontalOverflow(frameRef);
  const { evaluations, gridStyle, policy, snapshot, interaction } = controller;
  return (
    <div
      ref={frameRef}
      className={dmnFrame}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 窄屏横向滚动的表格需要可键盘聚焦
      tabIndex={overflow ? 0 : undefined}
    >
      {evaluations.length === 0 ? (
        <div className={dmnEmpty} data-empty-enter="">
          <span className={dmnEmptyTitle}>No rules</span>
          <span className={dmnEmptyHint}>Add a rule to decide this request.</span>
        </div>
      ) : (
        <div
          role="table"
          aria-label={controller.label}
          data-grid-table=""
          className={dmnTable}
          style={gridStyle}
        >
          <TableHead inputs={controller.inputs} outputs={controller.outputs} hitPolicy={policy} />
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
              onActivate={interaction.activate}
              onFocus={interaction.focusRow}
              onKeyDown={interaction.handleKeyDown}
              registerRow={interaction.registerRow}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function DecisionFoot({
  props,
  controller,
}: {
  props: DecisionTableProps;
  controller: TableController;
}) {
  const { snapshot } = controller;
  return (
    <DecisionFooter
      phase={snapshot.phase}
      active={snapshot.active}
      rows={snapshot.rows}
      total={props.rules.length}
      evaluations={controller.evaluations}
      outputs={controller.outputs}
      history={props.history}
      currentRequestId={props.request?.id}
      onPick={props.onPick}
    />
  );
}

function DetailSection({ controller }: { controller: TableController }) {
  const { interaction, openEvaluation, detailId, position } = controller;
  if (!openEvaluation || interaction.activeOpen === null) return null;
  return (
    <RuleDetailCard
      id={detailId}
      index={interaction.activeOpen}
      rule={openEvaluation.rule}
      evaluation={openEvaluation}
      position={position}
    />
  );
}

export const DecisionTableView = (props: DecisionTableProps) => {
  const {
    className,
    ref: _ref,
    "aria-label": ariaLabel,
    name: _name,
    inputs: _inputs,
    outputs: _outputs,
    rules: _rules,
    request: _request,
    hitPolicy: _hitPolicy,
    agent: _agent,
    version: _version,
    history: _history,
    onPick: _onPick,
    onDecide: _onDecide,
    pace: _pace,
    ...rest
  } = props;
  const controller = useTableController(props);
  const { bindRoot, snapshot } = controller;
  return (
    <section
      ref={bindRoot}
      data-slot="decision-table"
      data-state={snapshot.phase}
      aria-label={ariaLabel ?? `Decision table ${props.name} ${controller.detailId}`}
      className={cn(decisionTableVariants, className)}
      {...rest}
    >
      <style>{decisionTableStyle}</style>
      <DecisionTop props={props} controller={controller} />
      <RuleFrame controller={controller} />
      <DecisionFoot props={props} controller={controller} />
      <DetailSection controller={controller} />
    </section>
  );
};
