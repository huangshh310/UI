import { cn } from "@matt-ui/utils";
import { Shield } from "lucide-react";
import type { Ref } from "react";
import { useApprovalExpiry, type ApprovalCountdown } from "./approval-card.countdown.js";
import type { ApprovalCardLabels, ApprovalCardProps } from "./approval-card.types.js";
import {
  approvalGhost,
  approvalKbd,
  approvalRiskClass,
  approvalSolid,
} from "./approval-card.variants.js";

export interface ApprovalCardView extends ApprovalCardProps {
  text: ApprovalCardLabels;
  always: boolean;
  busy: boolean;
  countdown?: ApprovalCountdown;
  onAlways: (value: boolean) => void;
  onApprove: () => void;
  onDeny: () => void;
}
function RiskBadge({ risk, text }: { risk: ApprovalCardProps["risk"]; text: ApprovalCardLabels }) {
  if (!risk) return null;
  return (
    <span
      data-slot="approval-risk"
      data-risk={risk}
      className={cn(
        "ml-auto inline-flex h-[22px] shrink-0 items-center rounded-md px-2 text-xs font-medium whitespace-pre",
        approvalRiskClass[risk],
      )}
    >
      {text.risk[risk]}
      <span className="@max-[340px]:hidden">{text.riskSuffix}</span>
    </span>
  );
}
function Details({ details }: { details: ApprovalCardProps["details"] }) {
  if (!details?.length) return null;
  return (
    <dl data-slot="approval-details" className="mt-3 grid grid-cols-[62px_minmax(0,1fr)] gap-y-1">
      {details.map(({ label, value }) => (
        <div className="contents" key={label}>
          <dt className="truncate text-muted-foreground">{label}</dt>
          <dd className="m-0 min-w-0 wrap-anywhere">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
function Clock({ countdown, text }: { countdown?: ApprovalCountdown; text: ApprovalCardLabels }) {
  if (!countdown) return null;
  return (
    <span
      aria-hidden
      className={cn(
        "shrink-0 text-xs tabular-nums",
        countdown.urgent ? "text-warning" : "text-muted-foreground",
      )}
    >
      {text.remaining(countdown.clock)}
    </span>
  );
}
function ApproveButton({ view }: { view: ApprovalCardView }) {
  return (
    <button
      type="button"
      onClick={view.onApprove}
      aria-disabled={view.busy}
      aria-keyshortcuts="Meta+Enter Control+Enter"
      className={cn(approvalSolid, view.busy && "cursor-progress opacity-70")}
    >
      {view.busy && (
        <span
          aria-hidden
          data-slot="approval-busy"
          className="size-3 rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {view.text.approve}
      {view.shortcuts && (
        <kbd aria-hidden className={approvalKbd}>
          ⌘↵
        </kbd>
      )}
    </button>
  );
}
function DenyButton({ view }: { view: ApprovalCardView }) {
  return (
    <>
      {view.onEdit && (
        <button type="button" onClick={view.onEdit} className={approvalGhost}>
          {view.text.edit}
        </button>
      )}
      <button
        type="button"
        onClick={view.onDeny}
        aria-disabled={view.busy}
        className={cn(approvalGhost, view.busy && "cursor-progress opacity-60")}
      >
        {view.text.deny}
        {view.shortcuts && (
          <kbd aria-hidden className={cn(approvalKbd, "rounded bg-foreground/5 px-1")}>
            Esc
          </kbd>
        )}
      </button>
    </>
  );
}
function AlwaysBox({ view }: { view: ApprovalCardView }) {
  if (!view.allowAlways) return null;
  return (
    <label className="inline-flex min-w-0 cursor-pointer items-center gap-2 text-muted-foreground">
      <input
        type="checkbox"
        checked={view.always}
        onChange={(e) => view.onAlways(e.target.checked)}
        className="size-4 shrink-0 cursor-pointer appearance-none rounded-[5px] border border-solid border-transparent bg-card shadow-xs checked:border-card-foreground checked:bg-card-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      />
      <span className="truncate">{view.text.always}</span>
    </label>
  );
}
export function ApprovalActions({ view }: { view: ApprovalCardView }) {
  return (
    <div data-slot="approval-actions" className="flex flex-wrap items-center gap-x-2 gap-y-2">
      <AlwaysBox view={view} />
      <Clock countdown={view.countdown} text={view.text} />
      <div className="ml-auto flex items-center gap-1 @max-[400px]:w-full @max-[400px]:justify-end">
        <DenyButton view={view} />
        <ApproveButton view={view} />
      </div>
    </div>
  );
}
export function ApprovalBody({
  view,
  withFoot,
  heading,
}: {
  view: ApprovalCardView;
  withFoot: boolean;
  heading: string;
}) {
  const icon = view.icon ?? <Shield size={16} strokeWidth={1.6} />;
  const content = view.preview ?? view.children;
  return (
    <div className="px-4 pt-4 pb-4">
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="grid size-8 shrink-0 place-items-center rounded-[9px] text-foreground [&_svg]:size-4"
        >
          {icon}
        </span>
        <div className="min-w-0 flex-1">
          <span id={heading} className="m-0 block truncate text-sm leading-5 font-[550]">
            {view.title}
          </span>
          {view.description && (
            <p className="m-0 truncate text-[13px] text-muted-foreground">{view.description}</p>
          )}
        </div>
        <RiskBadge risk={view.risk} text={view.text} />
      </div>
      {content && <div className="mt-3.5 border-t border-border/70 pt-3.5">{content}</div>}
      <Details details={view.details} />
      {withFoot && (
        <div className="mt-3.5 border-t border-border/70 pt-3">
          <ApprovalActions view={view} />
        </div>
      )}
    </div>
  );
}
export function ApprovalResolved({
  status,
  title,
  text,
  rowRef,
}: {
  status: "approved" | "denied";
  title: string;
  text: ApprovalCardLabels;
  rowRef: Ref<HTMLDivElement>;
}) {
  const approved = status === "approved";
  return (
    <div
      ref={rowRef}
      tabIndex={-1}
      data-slot="approval-resolved"
      data-status={status}
      className="flex h-12 items-center gap-3 rounded-2xl bg-card px-4 text-[13px] shadow-sm ring-1 ring-border outline-none"
    >
      <span
        aria-hidden
        className={cn(
          "grid size-7 shrink-0 place-items-center rounded-full",
          approved ? "bg-success/15 text-success" : "bg-muted text-muted-foreground",
        )}
      >
        <svg viewBox="0 0 16 16" fill="none" data-slot="approval-mark" className="size-3.5">
          <path
            d={approved ? "M4.2 8.4 6.9 11 11.8 5.6" : "M5.2 5.2 10.8 10.8M10.8 5.2 5.2 10.8"}
            pathLength={1}
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
          />
        </svg>
      </span>
      <bdi className="min-w-0 flex-1 truncate font-medium">{title}</bdi>
      <span className="shrink-0 text-muted-foreground">
        {approved ? text.approved : text.denied}
        <span className="whitespace-pre @max-[340px]:hidden">{text.resolvedAt}</span>
      </span>
    </div>
  );
}
export function ApprovalPendingCard({
  view,
  heading,
  paused,
  onTimeout,
}: {
  view: ApprovalCardView;
  heading: string;
  paused: boolean;
  onTimeout: () => void;
}) {
  const countdown = useApprovalExpiry(view.expiresIn, paused, onTimeout);
  const active = { ...view, countdown };
  return (
    <>
      <div className="rounded-2xl bg-card shadow-sm ring-1 ring-border">
        <ApprovalBody view={active} heading={heading} withFoot={view.actions !== "tray"} />
      </div>
      {view.actions === "tray" && (
        <div className="mt-2 rounded-xl bg-muted/60 px-3 py-2.5">
          <ApprovalActions view={active} />
        </div>
      )}
    </>
  );
}
