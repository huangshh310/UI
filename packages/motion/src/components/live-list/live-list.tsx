"use client";

import { cn } from "@matt-ui/utils";
import { MotionConfig } from "motion/react";
import { useId, type FocusEvent, type PointerEvent, type ReactNode } from "react";
import { LiveComposer } from "./live-list.composer.js";
import { useLiveListController } from "./live-list.controller.js";
import { LiveHeader, LiveNewPill } from "./live-list.header.js";
import { resolveLiveListData, resolveLiveListLabels } from "./live-list.model.js";
import { LiveListScrollBody, LiveLoadingBody, type RowRenderCtx } from "./live-list.sections.js";
import type { LiveListProps } from "./live-list.types.js";
import {
  LIVE_LIST_DEFAULTS,
  LIVE_LIST_SURFACE_CLASS,
  LIVE_LIST_TRAY_CLASS,
} from "./live-list.variants.js";

const stripLiveListProps = (props: Omit<LiveListProps, "ref">) => {
  const {
    data: _data,
    title: _title,
    people: _people,
    groups: _groups,
    items: _items,
    defaultItems: _defaultItems,
    me: _me,
    height: _height,
    settleMs: _settleMs,
    freshMs: _freshMs,
    idleHoldMs: _idleHoldMs,
    defaultDoneCollapsed: _defaultDoneCollapsed,
    onItemsChange: _onItemsChange,
    onToggleItem: _onToggleItem,
    onAddItem: _onAddItem,
    disabled: _disabled,
    readOnly: _readOnly,
    loading: _loading,
    error: _error,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
};

const resolveRuntimeOptions = (inputProps: Omit<LiveListProps, "ref">) => ({
  height: inputProps.height ?? LIVE_LIST_DEFAULTS.height,
  settleMs: inputProps.settleMs ?? LIVE_LIST_DEFAULTS.settleMs,
  freshMs: inputProps.freshMs ?? LIVE_LIST_DEFAULTS.freshMs,
  idleHoldMs: inputProps.idleHoldMs ?? LIVE_LIST_DEFAULTS.idleHoldMs,
  defaultDoneCollapsed: inputProps.defaultDoneCollapsed ?? true,
  disabled: Boolean(inputProps.disabled),
  readOnly: Boolean(inputProps.readOnly),
  loading: Boolean(inputProps.loading),
});

const LiveErrorBanner = ({ error }: { error: ReactNode }) =>
  error ? (
    <div
      role="alert"
      data-slot="live-list-error"
      className="border-0 border-b border-solid border-destructive/25 bg-destructive/10 px-3.5 py-2 text-[12px] text-destructive"
    >
      {error}
    </div>
  ) : null;

const LiveSurfaceFrame = ({
  ctrl,
  children,
}: {
  ctrl: ReturnType<typeof useLiveListController>;
  children: ReactNode;
}) => {
  const onFocus = (event: FocusEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    ctrl.handleFocusIn(target.tagName === "INPUT" || target.matches(":focus-visible"));
  };
  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget as Node | null;
    ctrl.handleFocusOut(Boolean(next && event.currentTarget.contains(next)));
  };
  const onEnter = (event: PointerEvent<HTMLDivElement>) =>
    ctrl.handlePointerEnter(event.pointerType);
  const onLeave = (event: PointerEvent<HTMLDivElement>) =>
    ctrl.handlePointerLeave(event.pointerType);
  const onDown = (event: PointerEvent<HTMLDivElement>) => ctrl.handlePointerDown(event.pointerType);

  return (
    <div
      data-slot="live-list-surface"
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      onPointerDown={onDown}
      onFocus={onFocus}
      onBlur={onBlur}
      className={LIVE_LIST_SURFACE_CLASS}
    >
      {children}
    </div>
  );
};

interface LiveCardContentProps {
  baseId: string;
  error: ReactNode;
  opt: ReturnType<typeof resolveRuntimeOptions>;
  groups: ReturnType<typeof resolveLiveListData>["groups"];
  labels: ReturnType<typeof resolveLiveListLabels>;
  ctrl: ReturnType<typeof useLiveListController>;
  rowCtx: RowRenderCtx;
}

const LiveCardContent = ({
  baseId,
  error,
  opt,
  groups,
  labels,
  ctrl,
  rowCtx,
}: LiveCardContentProps) => (
  <LiveSurfaceFrame ctrl={ctrl}>
    <LiveErrorBanner error={error} />
    <LiveNewPill
      count={ctrl.buckets.queuedItems.length}
      contributors={ctrl.pillContributors}
      labels={labels}
      onFlush={() => ctrl.flushSnap(true)}
    />
    {opt.loading ? (
      <LiveLoadingBody height={opt.height} label={labels.loadingLabel} />
    ) : (
      <LiveListScrollBody
        baseId={baseId}
        height={opt.height}
        groups={groups}
        buckets={ctrl.buckets}
        shut={ctrl.shut}
        ctx={rowCtx}
        onToggleGroup={ctrl.toggleGroup}
      />
    )}
    {!opt.readOnly && (
      <LiveComposer
        draft={ctrl.draft}
        groupQuery={ctrl.groupQuery}
        activeMatchIndex={ctrl.activeMatchIndex}
        disabled={opt.disabled || opt.loading}
        labels={labels}
        onDraftChange={ctrl.handleDraftChange}
        onActiveMatchChange={ctrl.setActiveMatchIndex}
        onSelectGroup={ctrl.selectGroupMatch}
        onDismissPopover={ctrl.dismissPopover}
        onSubmit={ctrl.submitDraft}
      />
    )}
  </LiveSurfaceFrame>
);

const buildRowCtx = (
  ctrl: ReturnType<typeof useLiveListController>,
  opt: ReturnType<typeof resolveRuntimeOptions>,
  labels: ReturnType<typeof resolveLiveListLabels>,
): RowRenderCtx => ({
  peopleById: ctrl.peopleById,
  freshIds: ctrl.freshIds,
  disabled: opt.disabled,
  readOnly: opt.readOnly,
  labels,
  onToggleItem: ctrl.toggleItem,
});

export const LiveList = ({ ref, ...inputProps }: LiveListProps) => {
  const baseId = useId();
  const resolved = resolveLiveListData(inputProps);
  const labels = resolveLiveListLabels(inputProps.labels);
  const opt = resolveRuntimeOptions(inputProps);
  const ctrl = useLiveListController({
    ...opt,
    ...resolved,
    defaultItems: inputProps.defaultItems ?? [],
    onItemsChange: inputProps.onItemsChange,
    onToggleItem: inputProps.onToggleItem,
    onAddItem: inputProps.onAddItem,
  });

  return (
    <MotionConfig reducedMotion="user">
      <div
        {...stripLiveListProps(inputProps)}
        ref={ref}
        data-slot="live-list"
        data-disabled={opt.disabled ? "true" : undefined}
        data-readonly={opt.readOnly ? "true" : undefined}
        className={cn(LIVE_LIST_TRAY_CLASS, inputProps.className)}
      >
        <LiveHeader
          title={resolved.title}
          finishedCount={ctrl.buckets.finishedCount}
          totalCount={ctrl.buckets.totalCount}
          people={resolved.people}
          labels={labels}
        />
        <LiveCardContent
          baseId={baseId}
          error={inputProps.error}
          opt={opt}
          groups={resolved.groups}
          labels={labels}
          ctrl={ctrl}
          rowCtx={buildRowCtx(ctrl, opt, labels)}
        />
      </div>
    </MotionConfig>
  );
};
