/**
 * 模型尝试行：状态标记、进度格与悬浮详情卡片。
 */
import { Bot } from "lucide-react";
import type { ReactNode } from "react";
import {
  fbkAttemptMs,
  fbkAttemptStatusText,
  fbkBlockCount,
  fbkBlocksOn,
  fbkMetaTime,
  fbkStatusBadge,
  fbkTimeRow,
  type FallbackChainView,
} from "./fallback-chain.data.js";
import type { FallbackAttempt, FallbackDetail } from "./fallback-chain.types.js";
import { fbkModelClass, fbkPopClass } from "./fallback-chain.variants.js";

interface FbkModelRowProps {
  attempt: FallbackAttempt;
  index: number;
  isNext: boolean;
  now: number;
  startedAt?: number;
  tooltipId: string;
  view: FallbackChainView;
}

const fbkModelDetailRow = (label: string, value: ReactNode, key: string) => (
  <span className="fbk-pop-row" key={key}>
    <span className="fbk-pop-label">{label}</span>
    <span className="fbk-pop-value">{value}</span>
  </span>
);

const fbkDetailRows = (details: readonly FallbackDetail[] | undefined, rows: ReactNode[]) => {
  details?.forEach((detail, index) =>
    rows.push(fbkModelDetailRow(detail.label, detail.value, `detail-${index}`)),
  );
};

function FbkModelPop({
  attempt,
  tooltipId,
  ms,
  view,
}: {
  attempt: FallbackAttempt;
  tooltipId: string;
  ms: number;
  view: FallbackChainView;
}) {
  const { labels, formatCost } = view;
  const rows: ReactNode[] = [
    fbkModelDetailRow(labels.fieldModel, attempt.model, "model"),
    fbkModelDetailRow(labels.fieldTime, fbkTimeRow(attempt, ms, view), "time"),
  ];
  if (attempt.cost !== undefined) {
    rows.push(fbkModelDetailRow(labels.fieldCost, formatCost(attempt.cost), "cost"));
  }
  fbkDetailRows(attempt.details, rows);
  if (attempt.reason?.trim()) {
    rows.push(fbkModelDetailRow(labels.fieldWhy, attempt.reason.trim(), "reason"));
  }
  const headLogo = attempt.providerLogo ?? attempt.logo ?? <Bot size={16} aria-hidden />;
  const status = attempt.status;
  const badge = fbkStatusBadge(status, labels);
  const tone = status === "waiting" || status === "skipped" ? "waiting" : status;
  return (
    <span className={fbkPopClass} id={tooltipId} role="tooltip">
      <span className="fbk-pop-head">
        <span className="fbk-pop-logo">{headLogo}</span>
        <span className="fbk-pop-who">
          <span className="fbk-pop-title">{attempt.provider ?? attempt.model}</span>
          {attempt.region && <span className="fbk-pop-sub">{attempt.region}</span>}
        </span>
        <span className="fbk-pop-badge" data-tone={tone}>
          {badge}
        </span>
      </span>
      <span className="fbk-pop-rows">{rows}</span>
    </span>
  );
}

export function FallbackChainModelRow({
  attempt,
  index,
  isNext,
  now,
  startedAt,
  tooltipId,
  view,
}: FbkModelRowProps) {
  const ms = fbkAttemptMs(attempt, now, startedAt);
  const statusText = fbkAttemptStatusText(attempt, isNext, view.labels);
  const on = fbkBlocksOn(attempt, ms);
  const costText =
    attempt.status !== "waiting" && attempt.status !== "skipped" && attempt.cost !== undefined
      ? view.formatCost(attempt.cost)
      : "";
  return (
    <li
      data-slot="fallback-chain-model"
      className={fbkModelClass}
      data-status={attempt.status}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 模型列表项通过键盘焦点展示请求诊断详情。
      tabIndex={0}
      aria-describedby={tooltipId}
    >
      <span className="fbk-logo">
        {attempt.logo ?? <Bot size={16} aria-hidden />}
        <span className="fbk-n" aria-hidden="true">
          {index + 1}
        </span>
      </span>
      <ModelLabel attempt={attempt} statusText={statusText} />
      <span className="fbk-meta">
        <span>{fbkMetaTime(attempt, ms, view)}</span>
        <span>{costText}</span>
      </span>
      <span className="fbk-blocks" aria-hidden="true">
        {Array.from({ length: fbkBlockCount }, (_, block) => (
          <i key={block} data-on={block < on ? "true" : undefined} />
        ))}
      </span>
      <FbkModelPop attempt={attempt} tooltipId={tooltipId} ms={ms} view={view} />
    </li>
  );
}

function ModelLabel({ attempt, statusText }: { attempt: FallbackAttempt; statusText: string }) {
  return (
    <span className="fbk-who">
      <span className="fbk-top">
        <span className="fbk-name" title={attempt.model}>
          {attempt.model}
        </span>
        {attempt.provider && (
          <span className="fbk-provider" title={attempt.provider}>
            {attempt.provider}
          </span>
        )}
      </span>
      <span className="fbk-status" title={statusText}>
        {statusText}
      </span>
    </span>
  );
}
