import { GateCard } from "./approval-gates.card.js";
import type { useGateStack } from "./approval-gates.state.js";
import { GateHolds, GatePager } from "./approval-gates.summary.js";

export function GateStackView({
  stack,
  live,
}: {
  stack: ReturnType<typeof useGateStack>;
  live: boolean;
}) {
  const { current, index, editing, draft } = stack;
  if (!current)
    return (
      <p className="m-0 px-1 py-2 text-[13px] text-muted-foreground">
        {live ? "没有待审批的请求，运行继续。" : "没有待审批的请求。"}
      </p>
    );
  return (
    <div className="relative pt-2">
      <span
        aria-hidden
        className="absolute inset-x-4 top-0 h-4 rounded-t-[14px] bg-card ring-1 ring-border opacity-45"
      />
      <span
        aria-hidden
        className="absolute inset-x-3 top-1 h-4 rounded-t-[14px] bg-card ring-1 ring-border opacity-70"
      />
      <div className="relative flex flex-col gap-1.5">
        <GateCard
          gate={current}
          editing={editing === current.id}
          draft={draft}
          actions={{
            onEdit: () => stack.startEdit(current),
            onCancel: () => stack.setEditing(null),
            onDraft: stack.setDraft,
            onApprove: () => stack.decide(current, "approved"),
            onReject: () => stack.decide(current, "rejected"),
            onSave: () => stack.decide(current, "edited", draft.trim() || undefined),
          }}
        />
        <div className="flex items-center gap-2">
          <GateHolds holds={current.holds} />
          <div className="ml-auto">
            <GatePager index={index} count={stack.open.length} onMove={stack.move} />
          </div>
        </div>
      </div>
    </div>
  );
}
