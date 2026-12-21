"use client";

import { AnimatePresence } from "motion/react";
import type { VisibleListBuckets } from "./live-list.model.js";
import { LiveFoldPanel, LiveGroupHeader, LiveGrowRow, LiveRow } from "./live-list.row.js";
import type { LiveGroup, LiveItem, LiveListLabels, LivePerson } from "./live-list.types.js";
import { LIVE_LIST_DONE_GROUP_ID, LIVE_LIST_SCROLL_CLASS } from "./live-list.variants.js";

export interface RowRenderCtx {
  peopleById: ReadonlyMap<string, LivePerson>;
  freshIds: ReadonlySet<string>;
  disabled: boolean;
  readOnly: boolean;
  labels: LiveListLabels;
  onToggleItem: (id: string) => void;
}

const GroupItemRows = ({ items, ctx }: { items: readonly LiveItem[]; ctx: RowRenderCtx }) => (
  <AnimatePresence initial={false}>
    {items.length === 0 ? (
      <LiveGrowRow key="__empty">
        <div className="flex h-9 items-center px-2.5 text-[12.5px] text-muted-foreground">
          {ctx.labels.emptyGroup}
        </div>
      </LiveGrowRow>
    ) : (
      items.map((item) => (
        <LiveGrowRow key={item.id}>
          <LiveRow
            item={item}
            person={ctx.peopleById.get(item.by)}
            fresh={ctx.freshIds.has(item.id)}
            disabled={ctx.disabled}
            readOnly={ctx.readOnly}
            labels={ctx.labels}
            onToggle={() => ctx.onToggleItem(item.id)}
          />
        </LiveGrowRow>
      ))
    )}
  </AnimatePresence>
);

const LiveGroupSection = ({
  group,
  items,
  open,
  panelId,
  ctx,
  onToggleGroup,
}: {
  group: LiveGroup;
  items: readonly LiveItem[];
  open: boolean;
  panelId: string;
  ctx: RowRenderCtx;
  onToggleGroup: () => void;
}) => (
  <div data-slot="live-list-group" data-group={group.id} className="py-0.5">
    <LiveGroupHeader
      groupId={group.id}
      label={group.label}
      hue={group.hue}
      count={items.length}
      open={open}
      panelId={panelId}
      onToggle={onToggleGroup}
    />
    <LiveFoldPanel id={panelId} groupId={group.id} open={open}>
      <GroupItemRows items={items} ctx={ctx} />
    </LiveFoldPanel>
  </div>
);

const LiveDoneSection = ({
  items,
  open,
  panelId,
  ctx,
  onToggleGroup,
}: {
  items: readonly LiveItem[];
  open: boolean;
  panelId: string;
  ctx: RowRenderCtx;
  onToggleGroup: () => void;
}) => (
  <div
    data-slot="live-list-done-section"
    className="mt-1 border-0 border-t border-solid border-border pt-1"
  >
    <LiveGroupHeader
      groupId={LIVE_LIST_DONE_GROUP_ID}
      label={ctx.labels.doneGroup}
      count={items.length}
      open={open}
      quiet
      panelId={panelId}
      onToggle={onToggleGroup}
    />
    <LiveFoldPanel id={panelId} groupId={LIVE_LIST_DONE_GROUP_ID} open={open}>
      <AnimatePresence initial={false}>
        {items.map((item) => (
          <LiveGrowRow key={item.id}>
            <LiveRow
              item={item}
              person={ctx.peopleById.get(item.by)}
              fresh={false}
              disabled={ctx.disabled}
              readOnly={ctx.readOnly}
              labels={ctx.labels}
              onToggle={() => ctx.onToggleItem(item.id)}
            />
          </LiveGrowRow>
        ))}
      </AnimatePresence>
    </LiveFoldPanel>
  </div>
);

export const LiveLoadingBody = ({ height, label }: { height: number; label: string }) => (
  <output
    data-slot="live-list-loading"
    aria-label={label}
    style={{ height }}
    className="flex flex-col gap-3 px-4 py-4"
  >
    {[0, 1, 2, 3].map((idx) => (
      <div key={idx} className="flex items-center gap-2.5">
        <span className="size-4 shrink-0 animate-pulse rounded-[5px] bg-muted" />
        <span className="h-3.5 flex-1 animate-pulse rounded-md bg-muted" />
        <span className="size-5 shrink-0 animate-pulse rounded-full bg-muted" />
      </div>
    ))}
  </output>
);

export interface LiveListScrollBodyProps {
  baseId: string;
  height: number;
  groups: readonly LiveGroup[];
  buckets: VisibleListBuckets;
  shut: Record<string, boolean>;
  ctx: RowRenderCtx;
  onToggleGroup: (groupId: string) => void;
}

export const LiveListScrollBody = (p: LiveListScrollBodyProps) => {
  const isEmpty = p.groups.length === 0 && p.buckets.doneItems.length === 0;
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      data-slot="live-list-body"
      style={{ height: p.height }}
      className={LIVE_LIST_SCROLL_CLASS}
    >
      {isEmpty ? (
        <div className="flex h-full items-center justify-center px-4 text-[12.5px] text-muted-foreground">
          {p.ctx.labels.emptyList}
        </div>
      ) : (
        <>
          {p.groups.map((group) => (
            <LiveGroupSection
              key={group.id}
              group={group}
              items={p.buckets.byGroup.get(group.id) ?? []}
              open={!p.shut[group.id]}
              panelId={`${p.baseId}-panel-${group.id}`}
              ctx={p.ctx}
              onToggleGroup={() => p.onToggleGroup(group.id)}
            />
          ))}
          {p.buckets.doneItems.length > 0 && (
            <LiveDoneSection
              items={p.buckets.doneItems}
              open={!p.shut[LIVE_LIST_DONE_GROUP_ID]}
              panelId={`${p.baseId}-panel-done`}
              ctx={p.ctx}
              onToggleGroup={() => p.onToggleGroup(LIVE_LIST_DONE_GROUP_ID)}
            />
          )}
        </>
      )}
    </div>
  );
};
