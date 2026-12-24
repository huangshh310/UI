import { cn } from "@matt-ui/utils";
import { X } from "lucide-react";
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
  useEffect,
  useId,
  useMemo,
  useRef,
} from "react";
import { formatRouterPct, resolveAgentColor, statusLabelOf } from "./agent-router.a-model.js";
import { ChannelGlyph } from "./agent-router.b-wires.js";
import { RouterPixelMark } from "./agent-router.c-cards.js";
import type {
  AgentRouterDialogProps,
  DialogHeadProps,
  HumanBranchProps,
  RouterAgent,
  RouterRequest,
  ScoreCandidate,
  ScoreRowListProps,
  SummaryBarProps,
} from "./agent-router.types.js";
import { AR_CLS, AR_COLORS, arHumanPillClass, arStatusPillClass } from "./agent-router.variants.js";

export function RouterSummaryBar(p: SummaryBarProps) {
  return (
    <div
      data-slot="ar-summary-bar"
      className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3"
    >
      <div className="min-w-0">
        <h3 className="m-0 truncate text-sm leading-5 font-semibold text-foreground">{p.title}</h3>
        {p.subtitle ? (
          <p className="m-0 mt-0.5 truncate text-xs text-muted-foreground">{p.subtitle}</p>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium tabular-nums">
        <span className="rounded-full bg-info-soft px-2 py-0.5 text-info">
          {p.labels.summaryRouting(p.metrics.routing)}
        </span>
        <span className="rounded-full bg-warning-soft px-2 py-0.5 text-warning">
          {p.labels.summaryEscalated(p.metrics.escalated)}
        </span>
        <span className="rounded-full bg-success-soft px-2 py-0.5 text-success">
          {p.labels.summaryRouted(p.metrics.routed)}
        </span>
        {p.focusedName ? (
          <button type="button" onClick={p.onClearFocus} className={AR_CLS.clearBtn}>
            {p.labels.clearFocus}
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function HumanBranch(p: HumanBranchProps) {
  const id = p.humanAgent?.id ?? "human";
  const name = p.humanAgent?.name ?? p.ctx.labels.humanLabel;
  return (
    <div
      data-slot="ar-human-branch"
      className={cn(
        "z-1 flex flex-col items-end gap-1.5 transition-opacity duration-200",
        p.dimmed && "opacity-35",
      )}
    >
      <button
        type="button"
        data-slot="ar-human-pill"
        aria-pressed={p.focused}
        onClick={() => p.onToggleFocus(id)}
        className={arHumanPillClass(p.ctx.surface, p.focused)}
      >
        <RouterPixelMark id={id} color={AR_COLORS.amber} human size={14} />
        <span>{name}</span>
        <span className="rounded-full bg-warning-soft px-1.5 py-0.5 text-[10px] leading-3 font-semibold text-warning tabular-nums">
          {p.humanQueue.length}
        </span>
      </button>
      {p.focused && p.humanQueue.length > 0 ? (
        <div className="flex w-[192px] flex-col gap-1 rounded-xl border border-border bg-popover p-2 shadow-md">
          {p.humanQueue.map((req) => (
            <button
              key={req.id}
              type="button"
              onClick={() => p.onSelectRequest(req)}
              className={AR_CLS.humanItem}
            >
              {req.title}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function handleDialogKeys(
  event: ReactKeyboardEvent<HTMLDialogElement>,
  dialog: HTMLDialogElement | null,
  onClose: () => void,
) {
  if (event.key === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    onClose();
    return;
  }
  if (event.key !== "Tab" || !dialog) return;
  const items = Array.from(
    dialog.querySelectorAll<HTMLElement>('button:not([disabled]), [tabindex]:not([tabindex="-1"])'),
  );
  if (items.length === 0) return;
  const first = items[0]!;
  const last = items[items.length - 1]!;
  if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function useRouterDialogDismiss(
  dialogRef: RefObject<HTMLDialogElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    dialogRef.current?.focus();
    const onPointerDown = (event: PointerEvent) => {
      if (!dialogRef.current?.contains(event.target as Node)) onClose();
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [dialogRef, onClose]);
}

const buildCandidates = (
  request: RouterRequest,
  targets: readonly RouterAgent[],
): readonly ScoreCandidate[] => {
  const out: ScoreCandidate[] = [];
  for (let index = 0; index < targets.length; index += 1) {
    const agent = targets[index]!;
    const raw =
      request.scores && Object.hasOwn(request.scores, agent.id)
        ? request.scores[agent.id]
        : request.agentId === agent.id
          ? request.confidence
          : 0.12;
    const current =
      request.agentId === agent.id || (Boolean(agent.human) && request.status === "escalated");
    const item: ScoreCandidate = {
      agent,
      color: resolveAgentColor(agent, index),
      pct: formatRouterPct(raw),
      current,
    };
    const pos = out.findIndex((c) => item.pct > c.pct);
    out.splice(pos < 0 ? out.length : pos, 0, item);
  }
  return out;
};

function DialogHead({ request, titleId, labels, onClose }: DialogHeadProps) {
  return (
    <>
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <ChannelGlyph channel={request.channel} />
          <span className="truncate">{request.from}</span>
          <span className={arStatusPillClass(request.status)}>
            {statusLabelOf(request.status, labels)}
          </span>
        </span>
        <button
          type="button"
          aria-label={labels.closeDialog}
          onClick={onClose}
          className={AR_CLS.closeBtn}
        >
          <X aria-hidden="true" size={14} />
        </button>
      </div>
      <h2 id={titleId} className="m-0 text-sm leading-5 font-semibold text-foreground">
        {request.title}
      </h2>
      {request.body || request.summary ? (
        <p className="m-0 text-xs leading-relaxed text-muted-foreground">
          {request.body ?? request.summary}
        </p>
      ) : null}
    </>
  );
}

function ScoreRowList({ requestId, candidates, labels, onReroute }: ScoreRowListProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="text-[11px] font-medium text-muted-foreground">{labels.scoresHeading}</div>
      {candidates.map(({ agent, color, pct, current }) => (
        <button
          key={agent.id}
          type="button"
          data-slot="ar-score-option"
          data-target-id={agent.id}
          aria-pressed={current}
          onClick={() => onReroute(requestId, agent.id)}
          className={cn(AR_CLS.scoreRow, current && AR_CLS.scoreRowActive)}
        >
          <RouterPixelMark id={agent.id} color={color} human={agent.human} size={16} />
          <span className="min-w-0 flex-1 truncate font-medium text-foreground">{agent.name}</span>
          {current ? (
            <span className="rounded-full bg-info-soft px-1.5 py-0.5 text-[10px] leading-3 font-medium text-info">
              {labels.currentTargetTag}
            </span>
          ) : null}
          <span className="h-[3px] w-[56px] shrink-0 overflow-hidden rounded-full bg-border">
            <span
              style={{ width: `${pct}%`, backgroundColor: color }}
              className="block h-full rounded-full"
            />
          </span>
          <span className="w-8 shrink-0 text-right text-[11px] font-medium text-muted-foreground tabular-nums">
            {pct}%
          </span>
        </button>
      ))}
    </div>
  );
}

export function AgentRouterDialog({
  request,
  targets,
  labels,
  onReroute,
  onClose,
}: AgentRouterDialogProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  useRouterDialogDismiss(dialogRef, onClose);
  const candidates = useMemo(() => buildCandidates(request, targets), [request, targets]);
  return (
    <div data-slot="ar-dialog-backdrop" className={AR_CLS.dialogBackdrop}>
      <dialog
        open
        ref={dialogRef}
        tabIndex={-1}
        aria-modal="true"
        aria-labelledby={titleId}
        data-slot="ar-dialog"
        onKeyDown={(e) => handleDialogKeys(e, dialogRef.current, onClose)}
        className={AR_CLS.dialogCard}
      >
        <DialogHead request={request} titleId={titleId} labels={labels} onClose={onClose} />
        <ScoreRowList
          requestId={request.id}
          candidates={candidates}
          labels={labels}
          onReroute={onReroute}
        />
        {request.reason ? (
          <div className="rounded-lg bg-secondary/60 px-3 py-2 text-xs leading-relaxed">
            <div className="mb-0.5 text-[11px] font-medium text-foreground">
              {labels.reasonHeading}
            </div>
            <p className="m-0 text-muted-foreground">{request.reason}</p>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
