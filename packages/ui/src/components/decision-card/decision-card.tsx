"use client";

/**
 * DecisionCard：聊天输入框上方的待决策卡片。问题列表由使用者经 data 提供（可经 adapter 转换），
 * 组件负责分页、折叠、作答交互与加载 / 空 / 错误状态；作答经 onDecide 回传，未提供时只读展示。
 */
import { cn } from "@matt-ui/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useId, useState } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { DecisionChoices } from "./decision-card.choices.js";
import { useDecisions } from "./decision-card.state.js";
import type {
  DecisionAnswer,
  DecisionCardItem,
  DecisionCardLabels,
  DecisionCardProps,
} from "./decision-card.types.js";
import { cardAction, cardMotion, decisionCardVariants } from "./decision-card.variants.js";

const EMPTY: readonly DecisionCardItem[] = [];

interface CardHeaderProps {
  task?: string;
  labels: DecisionCardLabels;
  index: number;
  count: number;
  page: (by: number) => void;
  later: () => void;
}
function CardHeader({ task, labels, index, count, page, later }: CardHeaderProps) {
  return (
    <div
      data-slot="decision-card-header"
      className="flex min-w-0 items-center gap-1 px-1.5 pt-1.5 pb-1 text-xs text-muted-foreground"
    >
      <span className="shrink-0 rounded-sm bg-warning/10 px-1.5 py-0.5 text-[11px] font-medium text-warning">
        {labels.needsYou}
      </span>
      <span className="min-w-0 flex-1 truncate pl-1" title={task}>
        {task}
      </span>
      {count > 1 && (
        <>
          <button
            type="button"
            aria-label={labels.previous}
            className={cardAction}
            onClick={() => page(-1)}
          >
            <ChevronLeft size={13} aria-hidden />
          </button>
          <span className="shrink-0 tabular-nums">{labels.of(index + 1, count)}</span>
          <button
            type="button"
            aria-label={labels.next}
            className={cardAction}
            onClick={() => page(1)}
          >
            <ChevronRight size={13} aria-hidden />
          </button>
        </>
      )}
      <button type="button" className={cardAction} aria-keyshortcuts="Escape" onClick={later}>
        {labels.later}
      </button>
    </div>
  );
}

function Question({ decision, id }: { decision: DecisionCardItem; id: string }) {
  return (
    <div data-slot="decision-card-question" className="px-1.5 py-1">
      <div id={id} className="text-sm leading-5 font-medium break-words">
        {decision.question}
      </div>
      {decision.facts && (
        <dl className="mt-2 mb-1 grid gap-1">
          {decision.facts.map((f) => (
            <div key={f.label} className="grid grid-cols-[minmax(0,60px)_minmax(0,1fr)] gap-2">
              <dt className="truncate text-muted-foreground">{f.label}</dt>
              <dd className="m-0 line-clamp-2 break-words">{f.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

interface ExpandedProps {
  decision: DecisionCardItem;
  header: CardHeaderProps;
  reveal?: number;
  /** 未提供 onDecide 时为 undefined，不渲染作答入口 */
  answer?: (choice: DecisionAnswer, name: string) => void;
  folded: boolean;
  toggle: () => void;
}
function CardPanel({ decision, header, reveal, answer, folded, toggle }: ExpandedProps) {
  const { labels } = header;
  const [drafts, setDrafts] = useState(new Map<string, string>());
  const id = useId();
  if (folded)
    return (
      <div
        data-slot="decision-card-folded"
        className="flex items-center justify-between gap-2 px-3 py-1.5 text-muted-foreground"
      >
        <span>{labels.waiting(header.count)}</span>
        <button type="button" className={cardAction} onClick={toggle}>
          {labels.show}
        </button>
      </div>
    );
  return (
    <fieldset
      key={reveal}
      data-revealed={reveal}
      aria-labelledby={id}
      className="m-0 min-w-0 rounded-xl border-0 px-1.5 pt-0 pb-1.5"
    >
      <CardHeader {...header} />
      <Question id={id} decision={decision} />
      {answer && (
        <DecisionChoices
          key={decision.id}
          decision={decision}
          labels={labels}
          draft={drafts.get(decision.id) ?? ""}
          update={(text) => setDrafts(new Map(drafts).set(decision.id, text))}
          answer={(choice, name) => {
            if (drafts.has(decision.id)) {
              const next = new Map(drafts);
              next.delete(decision.id);
              setDrafts(next);
            }
            answer(choice, name);
          }}
        />
      )}
    </fieldset>
  );
}

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: DecisionCardProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    onDecide: _onDecide,
    onLater: _onLater,
    folded: _folded,
    defaultFolded: _defaultFolded,
    onFoldedChange: _onFoldedChange,
    activeId: _activeId,
    defaultActiveId: _defaultActiveId,
    onActiveIdChange: _onActiveIdChange,
    answered: _answered,
    defaultAnswered: _defaultAnswered,
    onAnsweredChange: _onAnsweredChange,
    reveal: _reveal,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function DecisionPanelShell({
  focus,
  decision,
  header,
  reveal,
  answer,
}: {
  focus: ReturnType<typeof useDecisions>["focus"];
  decision: DecisionCardItem;
  header: CardHeaderProps;
  reveal?: number;
  answer?: (choice: DecisionAnswer, name: string) => void;
}) {
  return (
    <div
      {...focus.container}
      onKeyDownCapture={(e) => {
        if (e.key !== "Escape" || focus.folded || e.nativeEvent.isComposing) return;
        e.preventDefault();
        e.stopPropagation();
        header.later();
      }}
    >
      <CardPanel
        decision={decision}
        header={header}
        reveal={reveal}
        answer={answer}
        folded={focus.folded}
        toggle={focus.toggle}
      />
    </div>
  );
}

export function DecisionCard<TSource = DecisionCardItem[]>(props: DecisionCardProps<TSource>) {
  const items = useAdaptedData(props) ?? EMPTY;
  const { focus, decision, announcement, header, answer, labels } = useDecisions(items, props);
  const status = resolveDataStatus(props.status, !decision);
  return (
    <>
      <div
        {...nativeDivProps(props)}
        data-slot="decision-card"
        data-status={status}
        aria-busy={status === "loading" || undefined}
        className={cn(decisionCardVariants, props.className)}
      >
        <style>{cardMotion}</style>
        <DataState
          status={status}
          error={props.error}
          onRetry={props.onRetry}
          loadingState={props.loadingState}
          emptyState={props.emptyState}
          errorState={props.errorState}
          labels={labels}
          skeletonRows={3}
        >
          {decision && (
            <DecisionPanelShell
              focus={focus}
              decision={decision}
              header={header}
              reveal={props.reveal}
              answer={props.onDecide ? answer : undefined}
            />
          )}
        </DataState>
      </div>
      <output className="sr-only" aria-atomic="true">
        {announcement}
      </output>
    </>
  );
}
