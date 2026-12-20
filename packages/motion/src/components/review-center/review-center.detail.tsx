import { cn } from "@matt-ui/utils";
import { AnimatePresence, motion } from "motion/react";
import { ShieldCheck } from "lucide-react";
import { AgentNoteCard } from "./review-center.flagged.js";
import { ReviewFooter } from "./review-center.footer.js";
import { canEditItem } from "./review-center.model.js";
import { FlagCountHint, ProposalContent } from "./review-center.proposal.js";
import type { ReviewState } from "./review-center.state.js";
import type { ReviewCenterLabels, ReviewItem, ReviewRisk } from "./review-center.types.js";
import { rvcDetailPane, rvcDetailScroll, rvcIconBox } from "./review-center.variants.js";

function riskBadge(risk: ReviewRisk, labels: ReviewCenterLabels) {
  if (risk === "low") return null;
  const high = risk === "high";
  return (
    <span
      className={cn(
        "rounded-sm px-1.5 py-0.5 text-xs leading-4 font-medium",
        high ? "bg-destructive/10 text-destructive" : "bg-warning/15 text-warning",
      )}
    >
      {high ? labels.riskHigh : labels.riskMedium}
    </span>
  );
}

function EmptyCaughtUp({
  reviewed,
  total,
  labels,
}: {
  reviewed: number;
  total: number;
  labels: ReviewCenterLabels;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
      <span className="inline-flex size-11 items-center justify-center rounded-xl bg-success/10 text-success ring-1 ring-success/25">
        <ShieldCheck size={20} aria-hidden="true" />
      </span>
      <h2 className="m-0 text-sm font-semibold text-card-foreground">{labels.allCaughtUpTitle}</h2>
      <p className="m-0 max-w-64 text-xs leading-5 text-muted-foreground">
        {labels.allCaughtUpDescription(reviewed, total)}
      </p>
    </div>
  );
}

function ItemMeta({
  item,
  flagCount,
  labels,
  onCycleFlag,
}: {
  item: ReviewItem;
  flagCount: number;
  labels: ReviewCenterLabels;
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
          {riskBadge(item.risk, labels)}
        </div>
        {item.model && (
          <span className="text-xs leading-4 text-muted-foreground">{item.model}</span>
        )}
      </div>
      <FlagCountHint count={flagCount} labels={labels} onCycle={onCycleFlag} />
    </div>
  );
}

function ActiveDetailHeading({ item, labels }: { item: ReviewItem; labels: ReviewCenterLabels }) {
  return (
    <div className="flex flex-col gap-1">
      <h2 className="m-0 text-base leading-6 font-semibold text-card-foreground">{item.title}</h2>
      {item.reasoning && (
        <p className="m-0 text-xs leading-5 text-muted-foreground">
          <strong className="font-medium text-card-foreground">{labels.reasoning}</strong>{" "}
          {item.reasoning}
        </p>
      )}
    </div>
  );
}

interface ActiveDetailProps {
  state: ReviewState;
  item: ReviewItem;
  labels: ReviewCenterLabels;
}

function ActiveDetail({ state, item, labels }: ActiveDetailProps) {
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
      <ItemMeta
        item={item}
        flagCount={state.flags.length}
        labels={labels}
        onCycleFlag={state.cycleFlag}
      />
      <ActiveDetailHeading item={item} labels={labels} />
      <ProposalContent
        item={item}
        editing={state.mode === "edit"}
        draft={state.draft}
        activeFlag={state.activeFlag}
        labels={labels}
        onSelectFlag={state.setActiveFlag}
        onFieldChange={(key, value) =>
          state.setDraft((prev) => ({ ...prev, fields: { ...prev.fields, [key]: value } }))
        }
        onTextChange={(value) => state.setDraft((prev) => ({ ...prev, text: value }))}
      />
      {state.activeFlag && (
        <AgentNoteCard
          flag={state.activeFlag}
          labels={labels}
          onClose={() => state.setActiveFlag(null)}
        />
      )}
    </motion.div>
  );
}

export interface DetailPaneProps {
  state: ReviewState;
  reasons: readonly string[];
  labels: ReviewCenterLabels;
  canDecide: boolean;
  canSkip: boolean;
}

export function DetailPane({ state, reasons, labels, canDecide, canSkip }: DetailPaneProps) {
  return (
    <div data-slot="review-center-detail" className={rvcDetailPane}>
      <AnimatePresence mode="wait" initial={false}>
        {state.current ? (
          <ActiveDetail state={state} item={state.current} labels={labels} />
        ) : (
          <EmptyCaughtUp
            key="empty"
            reviewed={state.reviewedCount}
            total={state.totalCount}
            labels={labels}
          />
        )}
      </AnimatePresence>
      <ReviewFooter
        mode={state.mode}
        disabled={!state.current}
        canEdit={Boolean(state.current && canEditItem(state.current))}
        canDecide={canDecide}
        canSkip={canSkip}
        reasons={reasons}
        labels={labels}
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
