"use client";

import { cn } from "@matt-ui/utils";
import { AnimatePresence, motion } from "motion/react";
import { ShieldCheck } from "lucide-react";
import { useRef } from "react";
import { AgentNoteCard } from "./review-center.flagged.js";
import { ReviewFooter } from "./review-center.footer.js";
import { canEditItem } from "./review-center.model.js";
import { FlagCountHint, ProposalContent } from "./review-center.proposal.js";
import { ReviewHeader, ReviewQueue } from "./review-center.queue.js";
import { oldestInfo, useClock, useWorkspaceShortcuts } from "./review-center.shortcuts.js";
import { useReviewState, type ReviewState } from "./review-center.state.js";
import type { ReviewCenterProps, ReviewItem, ReviewRisk } from "./review-center.types.js";
import {
  rvcDetailPane,
  rvcDetailScroll,
  rvcIconBox,
  rvcLayout,
  rvcRoot,
} from "./review-center.variants.js";

const DEFAULT_REASONS = ["信息有误", "风险过高", "未获授权", "其他"];

function riskBadge(risk: ReviewRisk) {
  if (risk === "low") return null;
  const high = risk === "high";
  return (
    <span
      className={cn(
        "rounded-sm px-1.5 py-0.5 text-xs leading-4 font-medium",
        high ? "bg-destructive/10 text-destructive" : "bg-warning/15 text-warning",
      )}
    >
      {high ? "高风险" : "中风险"}
    </span>
  );
}

function EmptyCaughtUp({ reviewed, total }: { reviewed: number; total: number }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
      <span className="inline-flex size-11 items-center justify-center rounded-xl bg-success/10 text-success ring-1 ring-success/25">
        <ShieldCheck size={20} aria-hidden="true" />
      </span>
      <h2 className="m-0 text-sm font-semibold text-card-foreground">全部审阅完成</h2>
      <p className="m-0 max-w-64 text-xs leading-5 text-muted-foreground">
        已完成 {reviewed} / {total} 项审批，新的待审项会自动出现在左侧队列。
      </p>
    </div>
  );
}

function ItemMeta({
  item,
  flagCount,
  onCycleFlag,
}: {
  item: ReviewItem;
  flagCount: number;
  onCycleFlag: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <span className={rvcIconBox} aria-hidden="true">
        {item.icon ?? <ShieldCheck />}
      </span>
      <div className="flex min-w-0 flex-col">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs leading-4 font-semibold text-card-foreground">{item.agent}</span>
          {riskBadge(item.risk)}
        </div>
        {item.model && (
          <span className="text-xs leading-4 text-muted-foreground">{item.model}</span>
        )}
      </div>
      <FlagCountHint count={flagCount} onCycle={onCycleFlag} />
    </div>
  );
}

function ActiveDetail({ state, item }: { state: ReviewState; item: ReviewItem }) {
  return (
    <motion.div
      key={item.id}
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.14 }}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 详情滚动区支持键盘滚动
      tabIndex={0}
      className={rvcDetailScroll}
    >
      <ItemMeta item={item} flagCount={state.flags.length} onCycleFlag={state.cycleFlag} />
      <div className="flex flex-col gap-1">
        <h2 className="m-0 text-base leading-6 font-semibold text-card-foreground">{item.title}</h2>
        {item.reasoning && (
          <p className="m-0 text-xs leading-5 text-muted-foreground">
            <strong className="font-medium text-card-foreground">依据</strong> {item.reasoning}
          </p>
        )}
      </div>
      <ProposalContent
        item={item}
        editing={state.mode === "edit"}
        draft={state.draft}
        activeFlag={state.activeFlag}
        onSelectFlag={state.setActiveFlag}
        onFieldChange={(key, value) =>
          state.setDraft((prev) => ({ ...prev, fields: { ...prev.fields, [key]: value } }))
        }
        onTextChange={(value) => state.setDraft((prev) => ({ ...prev, text: value }))}
      />
      {state.activeFlag && (
        <AgentNoteCard flag={state.activeFlag} onClose={() => state.setActiveFlag(null)} />
      )}
    </motion.div>
  );
}

function DetailPane({ state, reasons }: { state: ReviewState; reasons: readonly string[] }) {
  return (
    <div className={rvcDetailPane}>
      <AnimatePresence mode="wait" initial={false}>
        {state.current ? (
          <ActiveDetail state={state} item={state.current} />
        ) : (
          <EmptyCaughtUp key="empty" reviewed={state.reviewedCount} total={state.totalCount} />
        )}
      </AnimatePresence>
      <ReviewFooter
        mode={state.mode}
        disabled={!state.current}
        canEdit={Boolean(state.current && canEditItem(state.current))}
        reasons={reasons}
        onApprove={state.approve}
        onEdit={state.edit}
        onSave={state.save}
        onOpenReject={() => state.setMode("reject")}
        onReject={state.reject}
        onSkip={state.skip}
        onCancel={() => state.setMode("view")}
      />
    </div>
  );
}

const CUSTOM_KEYS = new Set([
  "ref",
  "items",
  "title",
  "reviewed",
  "total",
  "sla",
  "now",
  "lowConfidence",
  "reasons",
  "order",
  "filter",
  "defaultFilter",
  "searchable",
  "surface",
  "onFilterChange",
  "onDecide",
  "onUndo",
  "onSkip",
  "className",
]);

function filterSectionProps(props: ReviewCenterProps) {
  const rest: Record<string, unknown> = Object.create(null);
  for (const [key, value] of Object.entries(props)) {
    if (!CUSTOM_KEYS.has(key)) rest[key] = value;
  }
  return rest;
}

function statusAnnouncement(state: ReviewState) {
  if (!state.last) return "";
  return `${state.last.decision === "approve" ? "已批准" : "已拒绝"}，当前待审 ${state.pending.length} 项`;
}

function resolveMeta(restProps: ReviewCenterProps) {
  return {
    sla: restProps.sla ?? 1_800_000,
    reasons: restProps.reasons ?? DEFAULT_REASONS,
    title: restProps.title ?? "审阅中心",
  };
}

export function ReviewCenter({ ref, ...restProps }: ReviewCenterProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const state = useReviewState(restProps, ref);
  const now = useClock(restProps.now);
  const meta = resolveMeta(restProps);
  const oldest = oldestInfo(state.pending, now, meta.sla);
  useWorkspaceShortcuts(rootRef, state, meta.reasons);
  const sectionProps = filterSectionProps(restProps);

  return (
    <div
      {...sectionProps}
      ref={rootRef}
      data-slot="review-center"
      data-surface={restProps.surface ?? "clean"}
      className={cn(rvcRoot, restProps.className)}
    >
      <ReviewHeader
        title={meta.title}
        reviewedCount={state.reviewedCount}
        totalCount={state.totalCount}
        oldestAge={oldest.age}
        oldestTone={oldest.tone}
        last={state.last}
        onUndo={state.undo}
      />
      <div className={rvcLayout}>
        <ReviewQueue
          items={state.visible}
          selectedId={state.current?.id ?? null}
          skippedIds={state.skippedIds}
          filter={state.filter}
          counts={state.counts}
          searchable={Boolean(restProps.searchable)}
          search={state.search}
          now={now}
          sla={meta.sla}
          onFilterChange={state.setFilter}
          onSearchChange={state.setSearch}
          onSelect={state.select}
        />
        <DetailPane state={state} reasons={meta.reasons} />
      </div>
      <output className="sr-only" aria-live="polite" aria-atomic="true">
        {statusAnnouncement(state)}
      </output>
    </div>
  );
}
