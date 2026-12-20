/* oxlint-disable jsx-a11y/prefer-tag-over-role -- 决策表使用 CSS Grid 与容器查询排布，保留 WAI-ARIA table/row/cell 语义 */
/**
 * DecisionTable 的单元格、输出徽章、结果标记与表头。
 */
import { cn } from "@matt-ui/utils";
import { Check, CircleHelp, X } from "lucide-react";
import type { Truth } from "./decision-table.conditions.js";
import type { ConditionCell } from "./decision-table.dmn.js";
import type {
  DecisionHitPolicy,
  DecisionInput,
  DecisionOutput,
  DecisionOutputBadge,
  DecisionOutputValue,
  DecisionTableLabels,
} from "./decision-table.types.js";
import {
  dmnAny,
  dmnCellDivider,
  dmnChips,
  dmnCorner,
  dmnExpr,
  dmnHeadRow,
  dmnOut,
  dmnOutLogo,
  dmnOutPlain,
  dmnOutText,
  dmnOutTone,
  dmnOutTones,
  dmnResult,
  dmnResultNo,
  dmnResultUnknown,
  dmnResultYes,
  dmnStrChip,
  dmnTh,
  dmnThLabel,
  dmnThType,
} from "./decision-table.variants.js";

export const ConditionDisplay = ({ cell }: { cell: ConditionCell }) => {
  if (cell.any) return <span className={dmnAny}>–</span>;
  if (cell.chips) {
    return (
      <span className={dmnChips}>
        {cell.chips.map((chip, index) => (
          <span key={`${chip}-${index}`} className={dmnStrChip} dir="auto">
            {chip}
          </span>
        ))}
      </span>
    );
  }
  return (
    <span className={dmnExpr} dir="ltr" title={cell.display}>
      {cell.display}
    </span>
  );
};

export const RuleOutput = ({ value }: { value: DecisionOutputValue | undefined }) => {
  if (value === undefined || value === null) return <span className={dmnAny}>–</span>;
  const item: DecisionOutputBadge = typeof value === "string" ? { text: value } : value;
  const tone = item.tone;
  return (
    <span className={cn(dmnOut, tone && dmnOutTone, tone ? dmnOutTones[tone] : dmnOutPlain)}>
      {item.logo !== undefined && item.logo !== null && (
        <span className={dmnOutLogo} aria-hidden="true">
          {item.logo}
        </span>
      )}
      <span className={dmnOutText} dir="auto">
        {item.text}
      </span>
    </span>
  );
};

export const ResultMark = ({
  result,
  labels,
  animate = false,
}: {
  result: Truth;
  labels: DecisionTableLabels;
  animate?: boolean;
}) => {
  const Icon = result === "true" ? Check : result === "false" ? X : CircleHelp;
  const aria =
    result === "true"
      ? labels.truthTrue
      : result === "false"
        ? labels.truthFalse
        : labels.truthUnknown;
  return (
    <span
      role="img"
      aria-label={aria}
      data-result={result}
      data-result-in={animate ? "" : undefined}
      className={cn(
        dmnResult,
        result === "true" ? dmnResultYes : result === "false" ? dmnResultNo : dmnResultUnknown,
      )}
    >
      <Icon size={result === "unknown" ? 10 : 9} strokeWidth={3} aria-hidden="true" />
    </span>
  );
};

export const TableHead = ({
  inputs,
  outputs,
  hitPolicy,
  labels,
}: {
  inputs: readonly DecisionInput[];
  outputs: readonly DecisionOutput[];
  hitPolicy: DecisionHitPolicy;
  labels: DecisionTableLabels;
}) => (
  <div className={dmnHeadRow} role="row" data-grid-row="">
    <span
      role="columnheader"
      aria-label={labels.hitPolicyAria(labels.hitPolicies[hitPolicy])}
      className={dmnCorner}
    >
      {hitPolicy}
    </span>
    {inputs.map((input) => (
      <span key={input.id} role="columnheader" className={dmnTh}>
        <b className={dmnThLabel} dir="auto">
          {input.label}
        </b>
        <span className={dmnThType}>{input.type ?? "string"}</span>
      </span>
    ))}
    {outputs.map((output, index) => (
      <span
        key={output.id}
        role="columnheader"
        className={cn(dmnTh, index === 0 && dmnCellDivider)}
      >
        <b className={dmnThLabel} dir="auto">
          {output.label}
        </b>
      </span>
    ))}
    <span role="columnheader" className={dmnTh} data-col="note">
      <b className={dmnThLabel}>{labels.noteColumn}</b>
    </span>
  </div>
);
