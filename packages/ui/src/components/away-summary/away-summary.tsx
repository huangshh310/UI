"use client";

import { cn } from "@matt-ui/utils";
import { useId, useRef, type RefObject } from "react";
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "../data-state/index.js";
import { AwayDivider, AwayFooter, AwayHeader, AwayRow } from "./away-summary.parts.js";
import { useAwayController } from "./away-summary.state.js";
import type {
  AwayItem,
  AwaySummaryBaseProps,
  AwaySummaryData,
  AwaySummaryLabels,
  AwaySummaryProps,
} from "./away-summary.types.js";
import { awayCardClass, awayFoldClass, awayMotion } from "./away-summary.variants.js";

function nativeDivProps<TSource>({
  data: _d,
  adapter: _a,
  status: _st,
  error: _e,
  onRetry: _r,
  loadingState: _ls,
  emptyState: _es,
  errorState: _ers,
  since: _s,
  onAction: _act,
  onDismiss: _dis,
  collapsed: _c,
  defaultCollapsed: _dc,
  onCollapsedChange: _cc,
  limit: _l,
  timeStyle: _t,
  now: _n,
  formatDate: _fd,
  labels: _lb,
  className: _cn,
  ...rest
}: AwaySummaryProps<TSource>) {
  return rest;
}

interface AwayListProps {
  items: readonly AwayItem[];
  labels: AwaySummaryLabels;
  pendingIds: ReadonlySet<string>;
  changedIds: ReadonlySet<string>;
  canAct: boolean;
  registerAction: (id: string, node: HTMLButtonElement | null) => void;
  onFocusAction: (id: string) => void;
  onRunAction: (item: AwayItem) => void;
}

function AwayRowList({
  items,
  labels,
  pendingIds,
  changedIds,
  canAct,
  ...handlers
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
          canAct={canAct}
          {...handlers}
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

interface AwayCardFrameProps {
  headingId: string;
  status: DataStatus;
  statusProps: AwaySummaryBaseProps;
  cardRef: RefObject<HTMLElement | null>;
  moreRef: RefObject<HTMLButtonElement | null>;
  ctrl: ReturnType<typeof useAwayController>;
}

function AwayDataRegion({
  status,
  statusProps,
  ctrl,
}: Pick<AwayCardFrameProps, "status" | "statusProps" | "ctrl">) {
  const { model } = ctrl;
  return (
    <DataState
      status={status}
      error={statusProps.error}
      onRetry={statusProps.onRetry}
      loadingState={statusProps.loadingState}
      emptyState={statusProps.emptyState}
      errorState={statusProps.errorState}
      labels={model.labels}
      className="p-3.5"
    >
      <AwayRowsSection
        visible={model.visible}
        extra={model.extra}
        expanded={ctrl.expanded}
        labels={model.labels}
        pendingIds={ctrl.pendingIds}
        changedIds={model.changedIds}
        canAct={ctrl.canAct}
        registerAction={ctrl.registerAction}
        onFocusAction={ctrl.rememberFocus}
        onRunAction={ctrl.runAction}
      />
    </DataState>
  );
}

function AwayCardFrame({
  headingId,
  status,
  statusProps,
  cardRef,
  moreRef,
  ctrl,
}: AwayCardFrameProps) {
  const { model } = ctrl;
  return (
    <div className={awayFoldClass(!ctrl.collapsed)} inert={ctrl.collapsed || undefined}>
      <div className="min-h-0 overflow-hidden p-px">
        <article
          ref={cardRef}
          aria-labelledby={headingId}
          aria-busy={status === "loading" || undefined}
          data-slot="away-card"
          className={awayCardClass()}
        >
          <AwayHeader
            headingId={headingId}
            when={model.when}
            counts={model.counts}
            showCounts={status === "success"}
            labels={model.labels}
          />
          <AwayDataRegion status={status} statusProps={statusProps} ctrl={ctrl} />
          <AwayFooter
            extraCount={status === "success" ? model.extra.length : 0}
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

export function AwaySummary<TSource = AwaySummaryData>(allProps: AwaySummaryProps<TSource>) {
  const headingId = useId();
  const dividerRef = useRef<HTMLButtonElement | null>(null);
  const moreRef = useRef<HTMLButtonElement | null>(null);
  const cardRef = useRef<HTMLElement | null>(null);
  const adapted = useAdaptedData(allProps);
  const status = resolveDataStatus(allProps.status, !adapted || adapted.items.length === 0);
  const ctrl = useAwayController(allProps, adapted, dividerRef, cardRef);

  return (
    <div
      data-slot="away-summary"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn("@container w-full", allProps.className)}
      {...nativeDivProps(allProps)}
    >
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
      <AwayCardFrame
        headingId={headingId}
        status={status}
        statusProps={allProps}
        cardRef={cardRef}
        moreRef={moreRef}
        ctrl={ctrl}
      />
      <output aria-live="polite" aria-atomic="true" className="sr-only">
        {ctrl.model.announcement}
      </output>
    </div>
  );
}
