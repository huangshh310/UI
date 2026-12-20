import { GateCard, type GateCardActions } from "./approval-gates.card.js";
import type { useGateStack } from "./approval-gates.state.js";
import { GateHolds, GatePager } from "./approval-gates.summary.js";
import type { ApprovalGate, ApprovalGatesLabels } from "./approval-gates.types.js";

function buildCardActions(
  stack: ReturnType<typeof useGateStack>,
  current: ApprovalGate,
): GateCardActions | undefined {
  if (!stack.canDecide) return undefined;
  return {
    onEdit: () => stack.startEdit(current),
    onCancel: () => stack.setEditing(null),
    onDraft: stack.setDraft,
    onApprove: () => stack.decide(current, "approved"),
    onReject: () => stack.decide(current, "rejected"),
    onSave: () => stack.decide(current, "edited", stack.draft.trim() || undefined),
  };
}

function StackBackdrop() {
  return (
    <>
      <span
        aria-hidden
        className="absolute inset-x-4 top-0 h-4 rounded-t-[14px] bg-card ring-1 ring-border opacity-45"
      />
      <span
        aria-hidden
        className="absolute inset-x-3 top-1 h-4 rounded-t-[14px] bg-card ring-1 ring-border opacity-70"
      />
    </>
  );
}

export function GateStackView({
  stack,
  live,
  labels,
  formatValue,
}: {
  stack: ReturnType<typeof useGateStack>;
  live: boolean;
  labels: ApprovalGatesLabels;
  formatValue: (value: number) => string;
}) {
  const { current, index, editing, draft } = stack;
  if (!current) {
    return (
      <p data-slot="gate-stack-empty" className="m-0 px-1 py-2 text-[13px] text-muted-foreground">
        {live ? labels.noPendingLive : labels.noPending}
      </p>
    );
  }
  return (
    <div data-slot="gate-stack" className="relative pt-2">
      <StackBackdrop />
      <div className="relative flex flex-col gap-1.5">
        <GateCard
          gate={current}
          editing={editing === current.id}
          draft={draft}
          labels={labels}
          actions={buildCardActions(stack, current)}
        />
        <div className="flex items-center gap-2">
          <GateHolds holds={current.holds} labels={labels} formatValue={formatValue} />
          <div className="ml-auto">
            <GatePager
              index={index}
              count={stack.open.length}
              labels={labels}
              formatValue={formatValue}
              onMove={stack.move}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
