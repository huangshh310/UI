/* oxlint-disable jsx-a11y/prefer-tag-over-role -- 决策表使用 CSS Grid 与容器查询排布，保留 WAI-ARIA table/row/cell 语义 */
/**
 * DecisionTable 的规则行与明细浮层。
 */
import { cn } from "@matt-ui/utils";
import type { KeyboardEvent } from "react";
import { ConditionDisplay, ResultMark, RuleOutput } from "./decision-table.cells.js";
import type { Truth } from "./decision-table.conditions.js";
import type { ConditionCell, RuleEvaluation } from "./decision-table.dmn.js";
import type { DetailPosition, RowState } from "./decision-table.state.js";
import type { DecisionOutput, DecisionRule, DecisionTableLabels } from "./decision-table.types.js";
import {
  dmnAny,
  dmnCell,
  dmnCellDivider,
  dmnNote,
  dmnNum,
  dmnNumActive,
  dmnNumHit,
  dmnPopHead,
  dmnPopNote,
  dmnPopTag,
  dmnPopTagHit,
  dmnPopTagMiss,
  dmnPopTitle,
  dmnPopover,
  dmnRow,
  dmnStrChip,
  dmnWhyExpr,
  dmnWhyLabel,
  dmnWhyList,
  dmnWhyRow,
  dmnWhyTest,
  dmnWhyValue,
} from "./decision-table.variants.js";

function rowStatusLabel(index: number, state: RowState, labels: DecisionTableLabels): string {
  const n = index + 1;
  if (state === "hit") return labels.ruleMatched(n);
  if (state === "miss") return labels.ruleMissed(n);
  return labels.ruleNumber(n);
}

function revealedResult(
  state: RowState,
  revealed: number,
  cellIndex: number,
  cell: ConditionCell,
): Truth | null {
  if (state === "hit") return cell.result;
  if (state === "miss" || state === "now") {
    return cellIndex < revealed ? cell.result : null;
  }
  return null;
}

const RuleCells = ({
  evaluation,
  state,
  revealed,
  labels,
}: {
  evaluation: RuleEvaluation;
  state: RowState;
  revealed: number;
  labels: DecisionTableLabels;
}) => (
  <>
    {evaluation.cells.map((cell, cellIndex) => {
      const result = revealedResult(state, revealed, cellIndex, cell);
      return (
        <span key={cell.input.id} role="cell" className={dmnCell} data-kind="in">
          <ConditionDisplay cell={cell} />
          {result && <ResultMark result={result} labels={labels} animate />}
        </span>
      );
    })}
  </>
);

const RowDecor = ({ state }: { state: RowState }) => {
  if (state !== "now" && state !== "hit") return null;
  return (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0 left-0 w-[3px]",
          state === "now" ? "bg-(--dt-blue)" : "bg-(--dt-ok)",
        )}
      />
      {state === "hit" && <span data-sweep="" aria-hidden="true" />}
    </>
  );
};

interface RuleRowProps {
  index: number;
  evaluation: RuleEvaluation;
  outputs: readonly DecisionOutput[];
  state: RowState;
  revealed: number;
  tabbable: boolean;
  open: boolean;
  detailId?: string;
  labels: DecisionTableLabels;
  onActivate: (index: number) => void;
  onFocus: (index: number) => void;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>, index: number) => void;
  registerRow: (index: number, node: HTMLDivElement | null) => void;
}

export const RuleRow = (props: RuleRowProps) => {
  const { index, evaluation, outputs, state, revealed, tabbable, open, detailId, labels } = props;
  const numberClass = cn(dmnNum, state === "now" && dmnNumActive, state === "hit" && dmnNumHit);
  return (
    <div
      ref={(node) => props.registerRow(index, node)}
      role="row"
      aria-label={rowStatusLabel(index, state, labels)}
      aria-describedby={open ? detailId : undefined}
      tabIndex={tabbable ? 0 : -1}
      data-row={index}
      data-state={state}
      data-open={open ? "" : undefined}
      data-grid-row=""
      className={dmnRow}
      onClick={() => props.onActivate(index)}
      onFocus={() => props.onFocus(index)}
      onKeyDown={(event) => props.onKeyDown(event, index)}
    >
      <RowDecor state={state} />
      <span role="cell" className={numberClass}>
        {index + 1}
      </span>
      <RuleCells evaluation={evaluation} state={state} revealed={revealed} labels={labels} />
      {outputs.map((output, outputIndex) => (
        <span
          key={output.id}
          role="cell"
          data-kind="out"
          data-out-pop={state === "hit" ? "" : undefined}
          className={cn(dmnCell, outputIndex === 0 && dmnCellDivider)}
        >
          <RuleOutput value={evaluation.rule.then?.[output.id]} />
        </span>
      ))}
      <span role="cell" data-col="note" data-kind="note" className={dmnCell}>
        {evaluation.rule.note && (
          <span className={dmnNote} dir="auto">
            {evaluation.rule.note}
          </span>
        )}
      </span>
    </div>
  );
};

const WhyRow = ({ cell, labels }: { cell: ConditionCell; labels: DecisionTableLabels }) => (
  <li className={dmnWhyRow}>
    <span className={dmnWhyLabel} dir="auto">
      {cell.label}
    </span>
    <span className={dmnWhyTest}>
      <b className={dmnWhyValue}>{cell.formatted}</b>
      {cell.any ? (
        <span className={dmnAny}>{labels.anyCondition}</span>
      ) : cell.chips ? (
        cell.chips.map((chip, chipIndex) => (
          <span key={`${chip}-${chipIndex}`} className={dmnStrChip} dir="auto">
            {chip}
          </span>
        ))
      ) : (
        <span className={dmnWhyExpr} dir="ltr">
          {cell.display}
        </span>
      )}
    </span>
    <ResultMark result={cell.result} labels={labels} />
  </li>
);

export const RuleDetailCard = ({
  id,
  index,
  rule,
  evaluation,
  position,
  labels,
}: {
  id: string;
  index: number;
  rule: DecisionRule;
  evaluation: RuleEvaluation;
  position: DetailPosition;
  labels: DecisionTableLabels;
}) => (
  <div
    id={id}
    role="tooltip"
    data-slot="decision-detail"
    data-detail-card=""
    className={dmnPopover}
    style={{ top: position.top, left: position.left }}
  >
    <div className={dmnPopHead}>
      <b className={dmnPopTitle}>{labels.ruleNumber(index + 1)}</b>
      <span className={cn(dmnPopTag, evaluation.matched ? dmnPopTagHit : dmnPopTagMiss)}>
        {evaluation.matched ? labels.ruleMatchesTag : labels.ruleMissesTag}
      </span>
    </div>
    <ul className={dmnWhyList}>
      {evaluation.cells.map((cell) => (
        <WhyRow key={cell.input.id} cell={cell} labels={labels} />
      ))}
    </ul>
    {rule.note && (
      <p className={dmnPopNote} dir="auto">
        {rule.note}
      </p>
    )}
  </div>
);
