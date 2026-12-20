import { cn } from "@matt-ui/utils";
import { Check, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import type { RefObject } from "react";
import { AwayMark } from "./away-summary.mark.js";
import { itemActionLabel, kindLabelText } from "./away-summary.model.js";
import type { AwayItem, AwayItemKind, AwaySummaryLabels } from "./away-summary.types.js";
import { awayActionButtonClass, awayDotClass, awayFocusRing } from "./away-summary.variants.js";

interface AwayDividerProps {
  when: string;
  total: number;
  urgentKind: AwayItemKind;
  needsCount: number;
  labels: AwaySummaryLabels;
  buttonRef: RefObject<HTMLButtonElement | null>;
  onOpen: () => void;
}

export function AwayDivider({
  when,
  total,
  urgentKind,
  needsCount,
  labels,
  buttonRef,
  onOpen,
}: AwayDividerProps) {
  const summaryText = when ? labels.divider(when, total) : `${labels.title} · ${total}`;
  return (
    <div data-slot="away-divider" className="flex min-w-0 items-center gap-2 py-0.5">
      <span className="h-px min-w-2 flex-1 bg-border" aria-hidden="true" />
      <button
        ref={buttonRef}
        type="button"
        aria-expanded="false"
        data-slot="away-divider-button"
        onClick={onOpen}
        className={cn(
          "inline-flex h-7 min-w-0 cursor-pointer items-center gap-1.5 rounded-full ps-2.5 pe-2 text-xs leading-4 text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-muted/70 hover:text-foreground",
          awayFocusRing,
        )}
      >
        <span className={cn("size-1.5 shrink-0 rounded-full", awayDotClass(urgentKind))} />
        <span className="min-w-0 truncate tabular-nums">{summaryText}</span>
        {needsCount > 0 ? <span className="sr-only">，{labels.needsYou(needsCount)}</span> : null}
        <ChevronDown className="size-3 shrink-0 opacity-60" aria-hidden="true" />
      </button>
      <span className="h-px min-w-2 flex-1 bg-border" aria-hidden="true" />
    </div>
  );
}

interface AwayHeaderProps {
  headingId: string;
  when: string;
  counts: { needsYou: number; failed: number; done: number };
  showCounts: boolean;
  labels: AwaySummaryLabels;
}

function buildCountPills(
  counts: { needsYou: number; failed: number; done: number },
  labels: AwaySummaryLabels,
) {
  const pills: Array<{ kind: AwayItemKind; count: number; text: string }> = [];
  if (counts.needsYou > 0) {
    pills.push({
      kind: "needs-you",
      count: counts.needsYou,
      text: labels.needsYou(counts.needsYou),
    });
  }
  if (counts.failed > 0) {
    pills.push({ kind: "failed", count: counts.failed, text: labels.failed(counts.failed) });
  }
  if (counts.done > 0) {
    pills.push({ kind: "done", count: counts.done, text: labels.done(counts.done) });
  }
  return pills;
}

export function AwayHeader({ headingId, when, counts, showCounts, labels }: AwayHeaderProps) {
  const pills = showCounts ? buildCountPills(counts, labels) : [];

  return (
    <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 border-b border-border/80 px-3.5 pt-2.5 pb-[9px]">
      <div
        id={headingId}
        className="flex min-w-0 items-baseline gap-1.5 truncate text-[13px] leading-5"
      >
        <span className="font-medium text-foreground">{labels.title}</span>
        {when ? (
          <>
            <span aria-hidden="true" className="text-muted-foreground/50">
              ·
            </span>
            <span className="font-normal text-muted-foreground tabular-nums">{when}</span>
          </>
        ) : null}
      </div>

      {pills.length > 0 ? (
        <div className="flex shrink-0 flex-wrap items-center gap-x-1.5 text-xs leading-4 text-muted-foreground whitespace-nowrap tabular-nums">
          {pills.map((pill, idx) => (
            <span key={pill.kind} className="inline-flex items-center gap-1.5">
              {idx > 0 ? (
                <span aria-hidden="true" className="text-muted-foreground/45">
                  ·
                </span>
              ) : null}
              <span className={cn("size-1.5 shrink-0 rounded-full", awayDotClass(pill.kind))} />
              <span key={`${pill.kind}-${pill.count}`} data-slot="away-count-num">
                {pill.text}
              </span>
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function AwayRowAction({
  item,
  actionLabel,
  working,
  registerAction,
  onFocusAction,
  onRunAction,
}: {
  item: AwayItem;
  actionLabel: string;
  working: boolean;
  registerAction: (id: string, node: HTMLButtonElement | null) => void;
  onFocusAction: (id: string) => void;
  onRunAction: (item: AwayItem) => void;
}) {
  return (
    <button
      ref={(node) => registerAction(item.id, node)}
      type="button"
      data-slot="away-action"
      data-kind={item.kind}
      aria-label={`${actionLabel}：${item.title}`}
      aria-busy={working || undefined}
      aria-disabled={working || undefined}
      className={awayActionButtonClass(item.kind, working)}
      onFocus={() => onFocusAction(item.id)}
      onClick={() => onRunAction(item)}
    >
      <span className={cn("max-w-full truncate", working && "opacity-0")}>{actionLabel}</span>
      {working ? (
        <Loader2
          className="absolute size-3 animate-spin text-muted-foreground"
          aria-hidden="true"
        />
      ) : null}
    </button>
  );
}

function AwayRowText({ title, detail, pop }: { title: string; detail?: string; pop: boolean }) {
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)]">
      <div
        dir="auto"
        title={title}
        className="truncate text-[13px] font-medium leading-5 text-foreground"
      >
        {title}
      </div>
      {detail ? (
        <div
          key={pop ? detail : "detail"}
          data-slot="away-detail"
          data-pop={pop ? "true" : undefined}
          dir="auto"
          title={detail}
          className="truncate text-xs leading-4 text-muted-foreground"
        >
          {detail}
        </div>
      ) : null}
    </div>
  );
}

interface AwayRowProps {
  item: AwayItem;
  labels: AwaySummaryLabels;
  working: boolean;
  pop: boolean;
  canAct: boolean;
  registerAction: (id: string, node: HTMLButtonElement | null) => void;
  onFocusAction: (id: string) => void;
  onRunAction: (item: AwayItem) => void;
}

export function AwayRow({
  item,
  labels,
  working,
  pop,
  canAct,
  registerAction,
  onFocusAction,
  onRunAction,
}: AwayRowProps) {
  const actionLabel = canAct ? itemActionLabel(item, labels) : null;
  const hasDetail = Boolean(item.detail);

  return (
    <li
      data-slot="away-row"
      data-kind={item.kind}
      className="grid h-12 grid-cols-[14px_minmax(0,1fr)_auto] items-center gap-x-2.5 rounded-lg ps-2.5 pe-2 transition-colors duration-(--ui-duration-fast) hover:bg-muted/45"
    >
      <span className={cn("inline-flex", hasDetail ? "mt-[9px] self-start" : "self-center")}>
        <AwayMark kind={item.kind} pop={pop} />
        <span className="sr-only">{kindLabelText(item.kind, labels)}：</span>
      </span>
      <AwayRowText title={item.title} detail={item.detail} pop={pop} />
      {actionLabel !== null ? (
        <AwayRowAction
          item={item}
          actionLabel={actionLabel}
          working={working}
          registerAction={registerAction}
          onFocusAction={onFocusAction}
          onRunAction={onRunAction}
        />
      ) : null}
    </li>
  );
}

interface AwayFooterProps {
  extraCount: number;
  expanded: boolean;
  labels: AwaySummaryLabels;
  moreRef: RefObject<HTMLButtonElement | null>;
  onToggleMore: () => void;
  onDismiss: () => void;
}

export function AwayFooter({
  extraCount,
  expanded,
  labels,
  moreRef,
  onToggleMore,
  onDismiss,
}: AwayFooterProps) {
  return (
    <div className="flex items-center gap-1 border-t border-border/80 px-1.5 pt-1 pb-1.5">
      {extraCount > 0 ? (
        <button
          ref={moreRef}
          type="button"
          aria-expanded={expanded}
          data-slot="away-more"
          onClick={onToggleMore}
          className={cn(
            "inline-flex h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-xs font-medium leading-4 text-muted-foreground whitespace-nowrap transition-colors duration-(--ui-duration-fast) hover:bg-muted/65 hover:text-foreground [@media(hover:none)]:h-9",
            awayFocusRing,
          )}
        >
          <span>{expanded ? labels.showLess : labels.showMore(extraCount)}</span>
          {expanded ? (
            <ChevronUp className="size-3 shrink-0 opacity-65" aria-hidden="true" />
          ) : (
            <ChevronDown className="size-3 shrink-0 opacity-65" aria-hidden="true" />
          )}
        </button>
      ) : null}

      <button
        type="button"
        aria-expanded="true"
        data-slot="away-dismiss"
        onClick={onDismiss}
        className={cn(
          "ms-auto inline-flex h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-xs font-medium leading-4 text-muted-foreground whitespace-nowrap transition-colors duration-(--ui-duration-fast) hover:bg-muted/65 hover:text-foreground [@media(hover:none)]:h-9",
          awayFocusRing,
        )}
      >
        <Check className="size-3 shrink-0 opacity-75" aria-hidden="true" />
        <span>{labels.dismiss}</span>
      </button>
    </div>
  );
}
