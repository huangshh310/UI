/**
 * DecisionTable 的页脚：实时播报结果与历史请求人脸。
 */
import { cn } from "@matt-ui/utils";
import { RuleOutput } from "./decision-table.cells.js";
import type { RuleEvaluation } from "./decision-table.dmn.js";
import { Face } from "./decision-table.head.js";
import type { CheckSnapshot, RowState } from "./decision-table.state.js";
import type {
  DecisionOutput,
  DecisionRequest,
  DecisionTableLabels,
} from "./decision-table.types.js";
import {
  dmnArrow,
  dmnDecided,
  dmnDivider,
  dmnFaceButton,
  dmnFaceCurrent,
  dmnFaceStatic,
  dmnFoot,
  dmnHistory,
  dmnQuiet,
  dmnResultArea,
  dmnSrOnly,
} from "./decision-table.variants.js";

function statusMessage(
  phase: CheckSnapshot["phase"],
  active: number | null,
  total: number,
  labels: DecisionTableLabels,
): string {
  if (total === 0) return labels.noRules;
  if (phase === "checking") {
    const current = Math.min(Math.max((active ?? 0) + 1, 1), total);
    return labels.checkingRule(current, total);
  }
  if (phase === "idle") return labels.noRequest;
  return labels.noRuleMatched;
}

interface DecisionStatusProps {
  phase: CheckSnapshot["phase"];
  active: number | null;
  total: number;
  rows: readonly RowState[];
  evaluations: readonly RuleEvaluation[];
  outputs: readonly DecisionOutput[];
  labels: DecisionTableLabels;
}

const DecisionStatus = ({
  phase,
  active,
  total,
  rows,
  evaluations,
  outputs,
  labels,
}: DecisionStatusProps) => {
  const matched = evaluations
    .map((evaluation, index) => ({ evaluation, index }))
    .filter((item) => rows[item.index] === "hit");
  if (phase !== "done" || matched.length === 0) {
    return (
      <output className={dmnResultArea} aria-live="polite" aria-atomic="true">
        <span className={dmnQuiet}>{statusMessage(phase, active, total, labels)}</span>
      </output>
    );
  }
  const numbers = matched.map((item) => item.index + 1);
  const ruleLabel =
    numbers.length === 1 ? labels.matchedSingle(numbers[0]!) : labels.matchedMultiple(numbers);
  return (
    <output className={dmnResultArea} aria-live="polite" aria-atomic="true">
      <span className={dmnDecided} aria-hidden="true">
        <span className={dmnQuiet}>{ruleLabel}</span>
        <span className={dmnArrow} aria-hidden="true">
          →
        </span>
        {matched.map((item, matchIndex) => (
          <span
            key={item.evaluation.rule.id}
            className="inline-flex min-w-0 flex-wrap items-center gap-1.5"
          >
            {matchIndex > 0 && <span className={dmnDivider} aria-hidden="true" />}
            {outputs.map((output) => (
              <RuleOutput key={output.id} value={item.evaluation.rule.then?.[output.id]} />
            ))}
          </span>
        ))}
      </span>
      <span className={dmnSrOnly}>{labels.matchedAnnouncement(ruleLabel)}</span>
    </output>
  );
};

const HistoryFaces = ({
  history,
  currentRequestId,
  labels,
  onPick,
}: {
  history?: readonly DecisionRequest[];
  currentRequestId?: string;
  labels: DecisionTableLabels;
  onPick?: (requestId: string) => void;
}) => {
  if (!history || history.length === 0) return null;
  return (
    <div className={dmnHistory} data-slot="decision-history">
      <span className={dmnQuiet}>{labels.recent}</span>
      {history.map((item) => {
        const current = item.id === currentRequestId;
        if (!onPick) {
          return (
            <span
              key={item.id}
              className={cn(dmnFaceStatic, current && dmnFaceCurrent)}
              title={item.name}
            >
              <Face request={item} small />
            </span>
          );
        }
        return (
          <button
            key={item.id}
            type="button"
            className={cn(dmnFaceButton, current && dmnFaceCurrent)}
            aria-label={labels.checkAgainAria(item.name)}
            title={item.name}
            onClick={() => onPick(item.id)}
          >
            <Face request={item} small />
          </button>
        );
      })}
    </div>
  );
};

export interface DecisionFooterProps {
  phase: CheckSnapshot["phase"];
  active: number | null;
  rows: readonly RowState[];
  total: number;
  evaluations: readonly RuleEvaluation[];
  outputs: readonly DecisionOutput[];
  history?: readonly DecisionRequest[];
  currentRequestId?: string;
  labels: DecisionTableLabels;
  onPick?: (requestId: string) => void;
}

export const DecisionFooter = (props: DecisionFooterProps) => (
  <footer data-slot="decision-footer" className={dmnFoot}>
    <DecisionStatus
      phase={props.phase}
      active={props.active}
      total={props.total}
      rows={props.rows}
      evaluations={props.evaluations}
      outputs={props.outputs}
      labels={props.labels}
    />
    <HistoryFaces
      history={props.history}
      currentRequestId={props.currentRequestId}
      labels={props.labels}
      onPick={props.onPick}
    />
  </footer>
);
