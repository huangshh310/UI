"use client";

/**
 * DecisionInbox：白卡列表承载一组等待快速拍板的决策。
 * 每项给出两个快捷答案；回答后被选答案原地变为绿色确认，其余内容淡出，
 * 约一秒后整行折叠收起、计数递减，全部答完进入空态。确认期间可撤回。
 * 决策数据由使用者经 data 提供（可经 adapter 转换），作答经 onDecide / onCustomAnswer / onUndo 回传，
 * 回答集合可受控（answers / onAnswersChange），并内置加载 / 空 / 错误状态。
 */
import { cn } from "@matt-ui/utils";
import { TriangleAlert } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import type { ChooseHandler } from "./decision-inbox.form.js";
import { DEFAULT_DECISION_INBOX_LABELS } from "./decision-inbox.model.js";
import { DecisionRow, InboxEmpty, type RowActions } from "./decision-inbox.parts.js";
import type {
  DecisionInboxAnswers,
  DecisionInboxItem,
  DecisionInboxLabels,
  DecisionInboxProps,
} from "./decision-inbox.types.js";
import { decisionInboxVariants } from "./decision-inbox.variants.js";
import { useDecisionAnswers } from "./use-decision-inbox.js";

const PixelSparkle = ({ className }: { className?: string }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 12 12"
    className={cn("size-3 motion-safe:animate-pulse", className)}
  >
    <path
      fill="currentColor"
      d="M5 0h2v3h3v2H7v2h3v2H7v3H5V9H2V7h3V5H2V3h3V0Z"
      fillRule="evenodd"
    />
  </svg>
);

const EMPTY_ITEMS: DecisionInboxItem[] = [];

const CountRow = ({
  waiting,
  description,
  labels,
}: {
  waiting: number;
  description?: string;
  labels: DecisionInboxLabels;
}) => (
  <header
    data-slot="decision-inbox-header"
    className="flex items-center gap-2 border-b border-solid border-border/70 px-4 py-2.5 dark:border-white/8"
  >
    <TriangleAlert aria-hidden="true" className="size-3.5 shrink-0 text-warning" />
    <h2 className="m-0 text-xs font-medium text-foreground tabular-nums">
      {waiting > 0 ? labels.waiting(waiting) : labels.none}
    </h2>
    {description && <p className="m-0 truncate text-[11px] text-muted-foreground">{description}</p>}
    <span className="ml-auto inline-flex shrink-0 items-center">
      <PixelSparkle className="text-info" />
    </span>
  </header>
);

const DecisionList = ({
  decisions,
  answers,
  labels,
  actions,
}: {
  decisions: DecisionInboxItem[];
  answers: DecisionInboxAnswers;
  labels: DecisionInboxLabels;
  actions: RowActions;
}) => (
  <div data-slot="decision-inbox-list">
    {decisions.map((decision) => {
      const answer = answers[decision.id];
      if (answer?.phase === "done") return null;
      return (
        <DecisionRow
          key={decision.id}
          decision={decision}
          answer={answer}
          labels={labels}
          actions={actions}
        />
      );
    })}
  </div>
);

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeSectionProps<TSource>(props: DecisionInboxProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    description: _description,
    answers: _answers,
    defaultAnswers: _defaultAnswers,
    onAnswersChange: _onAnswersChange,
    labels: _labels,
    onDecide: _onDecide,
    onUndo: _onUndo,
    onCustomAnswer: _onCustomAnswer,
    className: _className,
    ...rest
  } = props;
  return rest;
}

/** 绑定读屏播报的行内动作；未提供业务回调的动作不渲染入口 */
function useRowActions<TSource>(props: DecisionInboxProps<TSource>, labels: DecisionInboxLabels) {
  const { answers, choose, undo } = useDecisionAnswers(props);
  const [announcement, setAnnouncement] = useState("");
  const chooseAndAnnounce: ChooseHandler = (decisionId, optionId, label, customText) => {
    setAnnouncement(labels.selected(label));
    choose(decisionId, optionId, label, customText);
  };
  const actions: RowActions = {
    onChoose: props.onDecide && chooseAndAnnounce,
    onCustom: props.onCustomAnswer && chooseAndAnnounce,
    onUndo: props.onUndo && undo,
  };
  return { answers, actions, announcement };
}

export function DecisionInbox<TSource = DecisionInboxItem[]>(props: DecisionInboxProps<TSource>) {
  const decisions = useAdaptedData(props) ?? EMPTY_ITEMS;
  const labels = useMemo(
    () => ({ ...DEFAULT_DECISION_INBOX_LABELS, ...props.labels }),
    [props.labels],
  );
  const { answers, actions, announcement } = useRowActions(props, labels);
  const waiting = decisions.filter((decision) => answers[decision.id] === undefined).length;
  const remaining = decisions.some((decision) => answers[decision.id]?.phase !== "done");
  const status = resolveDataStatus(props.status, !remaining);
  const landmarkId = useId();

  return (
    <section
      data-slot="decision-inbox"
      data-status={status}
      aria-label={`${props.title ?? labels.title} ${landmarkId}`}
      aria-busy={status === "loading" || undefined}
      className={cn(decisionInboxVariants(), props.className)}
      {...nativeSectionProps(props)}
    >
      <div className="overflow-hidden rounded-2xl border border-solid border-border/75 bg-card shadow-sm dark:border-white/10">
        <CountRow
          waiting={status === "success" ? waiting : 0}
          description={props.description}
          labels={labels}
        />
        <DataState
          status={status}
          error={props.error}
          onRetry={props.onRetry}
          loadingState={props.loadingState}
          emptyState={props.emptyState ?? <InboxEmpty labels={labels} />}
          errorState={props.errorState}
          labels={labels}
          className="rounded-none"
        >
          <DecisionList decisions={decisions} answers={answers} labels={labels} actions={actions} />
        </DataState>
        <output className="sr-only">{announcement}</output>
      </div>
    </section>
  );
}
