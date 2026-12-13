"use client";

import { cn } from "@matt-ui/utils";
import { useCallback, useId, useMemo, useRef, useState, type RefObject } from "react";
import { countAwayKinds, formatAwayTime, mergeAwayLabels } from "./away-summary.model.js";
import { AwayDivider, AwayFooter, AwayHeader, AwayRow } from "./away-summary.parts.js";
import {
  useAwayChanges,
  useAwayClock,
  useAwayCollapse,
  useAwayEscape,
  useAwayFocusManager,
  useAwayPending,
  useStableAwayOrder,
} from "./away-summary.state.js";
import type {
  AwayItem,
  AwayItemKind,
  AwaySummaryLabels,
  AwaySummaryProps,
} from "./away-summary.types.js";
import { awayCardClass, awayFoldClass, awayMotion } from "./away-summary.variants.js";

interface AwayListProps {
  items: readonly AwayItem[];
  labels: AwaySummaryLabels;
  pendingIds: ReadonlySet<string>;
  changedIds: ReadonlySet<string>;
  registerAction: (id: string, node: HTMLButtonElement | null) => void;
  onFocusAction: (id: string) => void;
  onRunAction: (item: AwayItem) => void;
}

function AwayRowList({
  items,
  labels,
  pendingIds,
  changedIds,
  registerAction,
  onFocusAction,
  onRunAction,
}: AwayListProps) {
  return (
    <ul className="m-0 grid list-none grid-cols-[minmax(0,1fr)] p-0">
      {items.map((item) => (
        <AwayRow
          key={item.id}
          item={item}
          labels={labels}
          working={pendingIds.has(item.id)}
          pop={changedIds.has(item.id)}
          registerAction={registerAction}
          onFocusAction={onFocusAction}
          onRunAction={onRunAction}
        />
      ))}
    </ul>
  );
}

function AwayRowsSection({
  visible,
  extra,
  expanded,
  ...rest
}: Omit<AwayListProps, "items"> & {
  visible: readonly AwayItem[];
  extra: readonly AwayItem[];
  expanded: boolean;
}) {
  if (visible.length === 0) {
    return (
      <div className="px-3.5 py-3.5 text-center text-xs text-muted-foreground">
        {rest.labels.empty}
      </div>
    );
  }
  return (
    <div className="p-1">
      <AwayRowList items={visible} {...rest} />
      {extra.length > 0 ? (
        <div className={awayFoldClass(expanded)} inert={!expanded || undefined}>
          <div className="min-h-0 overflow-hidden">
            <AwayRowList items={extra} {...rest} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function useAwayModel(props: AwaySummaryProps) {
  const labels = useMemo(() => mergeAwayLabels(props.labels), [props.labels]);
  const nowMs = useAwayClock(props.now);
  const when = formatAwayTime(props.since, nowMs, props.timeStyle ?? "duration", labels);
  const ordered = useStableAwayOrder(props.items);
  const counts = useMemo(() => countAwayKinds(ordered), [ordered]);
  const { announcement, changedIds } = useAwayChanges(ordered, labels);
  const safeLimit = Math.max(1, props.limit ?? 5);
  const visible = ordered.slice(0, safeLimit);
  const extra = ordered.slice(safeLimit);
  const urgentKind: AwayItemKind =
    counts.needsYou > 0 ? "needs-you" : counts.failed > 0 ? "failed" : "done";

  return { labels, when, ordered, counts, announcement, changedIds, visible, extra, urgentKind };
}

function useAwayController(
  allProps: AwaySummaryProps,
  dividerRef: RefObject<HTMLButtonElement | null>,
  cardRef: RefObject<HTMLElement | null>,
) {
  const [expanded, setExpanded] = useState(false);
  const model = useAwayModel(allProps);
  const { pendingIds, runAction } = useAwayPending(allProps.onAction);
  const { collapsed, setCollapsed } = useAwayCollapse(
    allProps.collapsed,
    allProps.defaultCollapsed ?? false,
    allProps.onCollapsedChange,
  );
  const { registerAction, rememberFocus, focusAction } = useAwayFocusManager(
    collapsed,
    model.ordered,
    dividerRef,
  );
  useAwayEscape(
    collapsed,
    cardRef,
    useCallback(() => setCollapsed(true), [setCollapsed]),
  );

  function toggleMore() {
    const next = !expanded;
    setExpanded(next);
    if (next && model.extra[0]) {
      const targetId = model.extra[0].id;
      queueMicrotask(() => focusAction(targetId));
    }
  }

  function dismiss() {
    allProps.onDismiss?.();
    setCollapsed(true);
  }

  return {
    model,
    expanded,
    collapsed,
    setCollapsed,
    pendingIds,
    runAction,
    registerAction,
    rememberFocus,
    toggleMore,
    dismiss,
  };
}

interface AwayCardFrameProps {
  headingId: string;
  cardRef: RefObject<HTMLElement | null>;
  moreRef: RefObject<HTMLButtonElement | null>;
  ctrl: ReturnType<typeof useAwayController>;
}

function AwayCardFrame({ headingId, cardRef, moreRef, ctrl }: AwayCardFrameProps) {
  const { model } = ctrl;
  return (
    <div className={awayFoldClass(!ctrl.collapsed)} inert={ctrl.collapsed || undefined}>
      <div className="min-h-0 overflow-hidden p-px">
        <article
          ref={cardRef}
          aria-labelledby={headingId}
          data-slot="away-card"
          className={awayCardClass()}
        >
          <AwayHeader
            headingId={headingId}
            when={model.when}
            counts={model.counts}
            labels={model.labels}
          />
          <AwayRowsSection
            visible={model.visible}
            extra={model.extra}
            expanded={ctrl.expanded}
            labels={model.labels}
            pendingIds={ctrl.pendingIds}
            changedIds={model.changedIds}
            registerAction={ctrl.registerAction}
            onFocusAction={ctrl.rememberFocus}
            onRunAction={ctrl.runAction}
          />
          <AwayFooter
            extraCount={model.extra.length}
            expanded={ctrl.expanded}
            labels={model.labels}
            moreRef={moreRef}
            onToggleMore={ctrl.toggleMore}
            onDismiss={ctrl.dismiss}
          />
        </article>
      </div>
    </div>
  );
}

export function AwaySummary(allProps: AwaySummaryProps) {
  const {
    since: _s,
    items: _i,
    onAction: _a,
    onDismiss: _d,
    collapsed: _c,
    defaultCollapsed: _dc,
    onCollapsedChange: _cc,
    limit: _l,
    timeStyle: _t,
    now: _n,
    labels: _lb,
    className,
    ...rest
  } = allProps;
  const headingId = useId();
  const dividerRef = useRef<HTMLButtonElement | null>(null);
  const moreRef = useRef<HTMLButtonElement | null>(null);
  const cardRef = useRef<HTMLElement | null>(null);
  const ctrl = useAwayController(allProps, dividerRef, cardRef);

  return (
    <div data-slot="away-summary" className={cn("@container w-full", className)} {...rest}>
      <style>{awayMotion}</style>
      <div className={awayFoldClass(ctrl.collapsed)} inert={!ctrl.collapsed || undefined}>
        <div className="min-h-0 overflow-hidden">
          <AwayDivider
            when={ctrl.model.when}
            total={ctrl.model.ordered.length}
            urgentKind={ctrl.model.urgentKind}
            needsCount={ctrl.model.counts.needsYou}
            labels={ctrl.model.labels}
            buttonRef={dividerRef}
            onOpen={() => ctrl.setCollapsed(false)}
          />
        </div>
      </div>
      <AwayCardFrame headingId={headingId} cardRef={cardRef} moreRef={moreRef} ctrl={ctrl} />
      <output aria-live="polite" aria-atomic="true" className="sr-only">
        {ctrl.model.announcement}
      </output>
    </div>
  );
}
