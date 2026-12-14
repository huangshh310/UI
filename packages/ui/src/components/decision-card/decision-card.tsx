"use client";

import { cn } from "@matt-ui/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { DecisionChoices } from "./decision-card.choices.js";
import type {
  Decision,
  DecisionAnswer,
  DecisionCardProps,
  DecisionCardLabels,
} from "./decision-card.types.js";
import { cardAction, cardMotion, decisionCardVariants } from "./decision-card.variants.js";

const defaultLabels: DecisionCardLabels = {
  needsYou: "Needs you",
  later: "Later",
  show: "Show",
  recommended: "Recommended",
  approve: "Approve",
  decline: "Decline",
  own: "Something else",
  send: "Send",
  previous: "Previous decision",
  next: "Next decision",
  waiting: (n) => `${n} ${n === 1 ? "decision" : "decisions"} waiting`,
  of: (i, n) => `${i} of ${n}`,
};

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
    <div className="flex min-w-0 items-center gap-1 px-1.5 pt-1.5 pb-1 text-xs text-muted-foreground">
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

function Question({ decision, id }: { decision: Decision; id: string }) {
  return (
    <div className="px-1.5 py-1">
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

function useCardFocus(id: string | undefined, defaultFolded: boolean, reveal: number | undefined) {
  const [folded, fold] = useState(defaultFolded);
  const body = useRef<HTMLDivElement>(null);
  const request = useRef(false);
  const within = useRef(false);
  const previous = useRef({ id, reveal });
  useLayoutEffect(() => {
    const showing = previous.current.reveal !== reveal;
    const removed =
      previous.current.id !== id && within.current && document.activeElement === document.body;
    previous.current = { id, reveal };
    if (showing && folded) {
      request.current = true;
      fold(false);
      return;
    }
    if ([showing, request.current, removed].includes(true)) {
      request.current = false;
      const target = folded ? "button" : '[role=option][tabindex="0"],input';
      const row = body.current?.querySelector<HTMLElement>(target);
      row?.focus({ preventScroll: true });
    }
  }, [id, folded, reveal]);
  function toggle() {
    request.current = true;
    fold(!folded);
  }
  function requestFocus() {
    request.current = true;
  }
  const container = {
    ref: body,
    onFocusCapture: () => {
      within.current = true;
    },
    onBlurCapture: (event: React.FocusEvent<HTMLDivElement>) => {
      within.current = event.currentTarget.contains(event.relatedTarget);
    },
  };
  return { container, folded, toggle, requestFocus };
}

function useDecisions({
  decisions,
  onDecide,
  onLater,
  reveal,
  defaultFolded = false,
  labels: custom,
}: DecisionCardProps) {
  const labels = { ...defaultLabels, ...custom };
  const [answered, setAnswered] = useState<string[]>([]);
  const [pageId, setPageId] = useState<string>();
  const [announcement, announce] = useState("");
  const open = decisions.filter((d) => !answered.includes(d.id));
  const index = Math.max(
    0,
    open.findIndex((d) => d.id === pageId),
  );
  const decision = open[index];
  const focus = useCardFocus(decision?.id, defaultFolded, reveal);
  const retained = answered.filter((id) => decisions.some((d) => d.id === id));
  if (retained.length !== answered.length) setAnswered(retained);
  function page(by: number) {
    setPageId(open[(index + by + open.length) % open.length]!.id);
  }
  function answer(value: DecisionAnswer, name: string) {
    if (!decision) return;
    if (open.length > 1) focus.requestFocus();
    setAnswered([...answered, decision.id]);
    setPageId((open[index + 1] ?? open[index - 1])?.id);
    announce(`${name}. ${labels.waiting(open.length - 1)}`);
    onDecide?.(decision.id, value);
  }
  function later() {
    if (!decision) return;
    focus.toggle();
    announce(`${labels.later}. ${labels.waiting(open.length)}`);
    onLater?.(decision.id);
  }
  return {
    labels,
    focus,
    decision,
    answer,
    announcement,
    header: { task: decision?.task, labels, index, count: open.length, page, later },
  };
}

interface ExpandedProps {
  decision: Decision;
  header: CardHeaderProps;
  reveal?: number;
  answer: (choice: DecisionAnswer, name: string) => void;
  folded: boolean;
  toggle: () => void;
}
function CardPanel({ decision, header, reveal, answer, folded, toggle }: ExpandedProps) {
  const { labels } = header;
  const [drafts, setDrafts] = useState(new Map<string, string>());
  const id = useId();
  if (folded)
    return (
      <div className="flex items-center justify-between gap-2 px-3 py-1.5 text-muted-foreground">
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
    </fieldset>
  );
}

export function DecisionCard(props: DecisionCardProps) {
  const {
    decisions,
    onDecide,
    onLater,
    labels: custom,
    defaultFolded,
    reveal,
    className,
    ...root
  } = props;
  const { focus, decision, announcement, header, answer } = useDecisions({
    decisions,
    onDecide,
    onLater,
    labels: custom,
    defaultFolded,
    reveal,
  });
  return (
    <>
      {decision && (
        <div {...root} data-slot="decision-card" className={cn(decisionCardVariants, className)}>
          <style>{cardMotion}</style>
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
        </div>
      )}
      <output className="sr-only" aria-atomic="true">
        {announcement}
      </output>
    </>
  );
}
