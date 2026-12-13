// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { Shield } from "lucide-react";
import {
  type ReactNode,
  type Ref,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

export const approvalCardVariants =
  "@container relative box-border w-full min-w-0 font-sans text-[13px] leading-5 text-card-foreground [&_*]:box-border";
export const approvalCardShell = "relative rounded-2xl bg-card shadow-sm ring-1 ring-border";
export const approvalButton =
  "m-0 inline-flex h-[34px] shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-[10px] border-0 px-3 font-sans text-[13px] leading-5 font-medium outline-none transition-colors duration-(--ui-duration-fast) focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-reduce:transition-none";
export const approvalGhost = `${approvalButton} bg-transparent text-card-foreground hover:bg-muted active:scale-[.98]`;
export const approvalSolid = `${approvalButton} bg-card-foreground text-card px-3.5 hover:bg-card-foreground/90 active:scale-[.98] dark:bg-foreground dark:text-background`;
export const approvalKbd =
  "ml-0.5 rounded-[5px] px-1 font-sans text-[10.5px] leading-4 font-medium @max-[400px]:hidden";
export const approvalRiskMeta: Record<ApprovalRisk, { name: string; className: string }> = {
  low: { name: "低风险", className: "bg-muted text-muted-foreground" },
  medium: { name: "中风险", className: "bg-warning/12 text-warning" },
  high: { name: "高风险", className: "bg-destructive/12 text-destructive" },
};
export const approvalMotion = `@media (prefers-reduced-motion:no-preference){
 @keyframes matt-approval-resolve{from{opacity:0;translate:0 4px}}
 @keyframes matt-approval-check{from{stroke-dashoffset:1}}
 @keyframes matt-approval-busy{to{transform:rotate(360deg)}}
 [data-slot=approval-resolved]{animation:matt-approval-resolve var(--ui-duration-normal) var(--ui-ease-out)}
 [data-slot=approval-mark] path{stroke-dasharray:1;animation:matt-approval-check var(--ui-duration-normal) var(--ui-ease-out) var(--ui-duration-fast) backwards}
 [data-slot=approval-busy]{animation:matt-approval-busy calc(var(--ui-duration-slow)*2) linear infinite}
}`;
export type ApprovalRisk = "low" | "medium" | "high";
export type ApprovalStatus = "pending" | "approved" | "denied";
export type ApprovalDenyReason = "user" | "timeout";

export interface ApprovalDetail {
  label: string;
  value: ReactNode;
}
export interface ApprovalDecision {
  always: boolean;
}
export interface ApprovalDeny {
  reason: ApprovalDenyReason;
}

export interface ApprovalCardProps {
  title: string;
  description?: ReactNode;
  risk?: ApprovalRisk;
  icon?: ReactNode;
  details?: readonly ApprovalDetail[];
  preview?: ReactNode;
  children?: ReactNode;
  status?: ApprovalStatus;
  defaultStatus?: ApprovalStatus;
  onApprove?: (decision: ApprovalDecision) => void | Promise<void>;
  onDeny?: (deny: ApprovalDeny) => void;
  onEdit?: () => void;
  expiresIn?: number;
  onExpire?: () => void;
  allowAlways?: boolean;
  alwaysLabel?: string;
  approveLabel?: string;
  denyLabel?: string;
  editLabel?: string;
  shortcuts?: boolean;
  label?: ReactNode;
  actions?: "tray" | "card";
  className?: string;
}
interface ApprovalCardView extends ApprovalCardProps {
  always: boolean;
  busy: boolean;
  countdown?: ApprovalCountdown;
  onAlways: (value: boolean) => void;
  onApprove: () => void;
  onDeny: () => void;
}
function RiskBadge({ risk }: { risk: ApprovalCardProps["risk"] }) {
  if (!risk) return null;
  const meta = approvalRiskMeta[risk];
  return (
    <span
      className={cn(
        "ml-auto inline-flex h-[22px] shrink-0 items-center rounded-md px-2 text-xs font-medium",
        meta.className,
      )}
    >
      {risk === "high" ? "高" : risk === "medium" ? "中" : "低"}
      <span className="@max-[340px]:hidden">&nbsp;风险</span>
    </span>
  );
}
function Details({ details }: { details: ApprovalCardProps["details"] }) {
  if (!details?.length) return null;
  return (
    <dl className="mt-3 grid grid-cols-[62px_minmax(0,1fr)] gap-y-1">
      {details.map(({ label, value }) => (
        <div className="contents" key={label}>
          <dt className="truncate text-muted-foreground">{label}</dt>
          <dd className="m-0 min-w-0 wrap-anywhere">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
function Clock({ countdown }: { countdown?: ApprovalCountdown }) {
  if (!countdown) return null;
  return (
    <span
      aria-hidden
      className={cn(
        "shrink-0 text-xs tabular-nums",
        countdown.urgent ? "text-warning" : "text-muted-foreground",
      )}
    >
      剩余 {countdown.clock}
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
      {view.approveLabel}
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
          {view.editLabel}
        </button>
      )}
      <button
        type="button"
        onClick={view.onDeny}
        aria-disabled={view.busy}
        className={cn(approvalGhost, view.busy && "cursor-progress opacity-60")}
      >
        {view.denyLabel}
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
        className="size-4 shrink-0 cursor-pointer appearance-none rounded-[5px] border border-solid border-input bg-card checked:border-card-foreground checked:bg-card-foreground focus-visible:ring-2 focus-visible:ring-ring"
      />
      <span className="truncate">{view.alwaysLabel}</span>
    </label>
  );
}
function ApprovalActions({ view }: { view: ApprovalCardView }) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
      <AlwaysBox view={view} />
      <Clock countdown={view.countdown} />
      <div className="ml-auto flex items-center gap-1 @max-[400px]:w-full @max-[400px]:justify-end">
        <DenyButton view={view} />
        <ApproveButton view={view} />
      </div>
    </div>
  );
}
function ApprovalBody({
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
        <RiskBadge risk={view.risk} />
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
function ApprovalResolved({
  status,
  title,
  rowRef,
}: {
  status: "approved" | "denied";
  title: string;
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
        {approved ? "已批准" : "已拒绝"}
        <span className="@max-[340px]:hidden"> · 刚刚</span>
      </span>
    </div>
  );
}
function ApprovalPendingCard({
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
function approvalClock(seconds: number) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}
function useApprovalExpiry(expiresIn: number | undefined, paused: boolean, onTimeout: () => void) {
  const [left, setLeft] = useState(expiresIn ?? 0);
  const fired = useRef(false);
  const stopped = left <= 0;
  useEffect(() => {
    if (expiresIn === undefined || paused || stopped) return;
    const timer = setInterval(() => setLeft((value) => Math.max(0, value - 0.1)), 100);
    return () => clearInterval(timer);
  }, [expiresIn, paused, stopped]);
  useEffect(() => {
    if (expiresIn === undefined || !stopped || fired.current) return;
    fired.current = true;
    onTimeout();
  }, [expiresIn, stopped, onTimeout]);
  return expiresIn === undefined
    ? undefined
    : { left, urgent: left <= 10, clock: approvalClock(left) };
}
type ApprovalCountdown = { left: number; urgent: boolean; clock: string };
function useApprovalStatus(
  controlled: ApprovalStatus | undefined,
  initial: ApprovalStatus,
  root: RefObject<HTMLFieldSetElement | null>,
  row: RefObject<HTMLDivElement | null>,
) {
  const [inner, setInner] = useState<ApprovalStatus>(initial);
  const focusRow = useRef(false);
  const status = controlled ?? inner;
  const settle = useCallback(
    (next: ApprovalStatus) => {
      focusRow.current = Boolean(root.current?.contains(document.activeElement));
      if (controlled === undefined) setInner(next);
    },
    [controlled, root],
  );
  useEffect(() => {
    if (status === "pending" || !focusRow.current) return;
    focusRow.current = false;
    row.current?.focus({ preventScroll: true });
  }, [status, row]);
  return { status, pending: status === "pending", settle };
}
function useApprovalSubmit(
  always: boolean,
  onApprove: ApprovalCardProps["onApprove"],
  settle: (next: ApprovalStatus) => void,
) {
  const [busy, setBusy] = useState(false);
  const approve = useCallback(async () => {
    const result = onApprove?.({ always });
    if (result instanceof Promise) {
      setBusy(true);
      try {
        await result;
      } catch {
        return;
      } finally {
        setBusy(false);
      }
    }
    settle("approved");
  }, [always, onApprove, settle]);
  return { busy, approve };
}
function useApprovalEvents(input: {
  root: RefObject<HTMLFieldSetElement | null>;
  pending: boolean;
  busy: boolean;
  paused: (value: boolean) => void;
  approve: () => Promise<void>;
  deny: (reason: ApprovalDenyReason) => void;
}) {
  const { root, pending, busy, paused, approve, deny } = input;
  const latest = useRef({ pending, busy });
  useEffect(() => {
    latest.current = { pending, busy };
  }, [pending, busy]);
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const enter = () => paused(true),
      leave = () => paused(false);
    const key = (event: KeyboardEvent) => {
      if (!latest.current.pending || latest.current.busy) return;
      if (event.key === "Escape") {
        event.preventDefault();
        deny("user");
      }
      if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        void approve();
      }
    };
    element.addEventListener("pointerenter", enter);
    element.addEventListener("pointerleave", leave);
    element.addEventListener("focusin", enter);
    element.addEventListener("focusout", leave);
    element.addEventListener("keydown", key);
    return () => {
      element.removeEventListener("pointerenter", enter);
      element.removeEventListener("pointerleave", leave);
      element.removeEventListener("focusin", enter);
      element.removeEventListener("focusout", leave);
      element.removeEventListener("keydown", key);
    };
  }, [root, paused, approve, deny]);
}
function useApprovalDecision(
  input: ApprovalCardProps,
  root: RefObject<HTMLFieldSetElement | null>,
  row: RefObject<HTMLDivElement | null>,
) {
  const [always, setAlways] = useState(false);
  const [paused, setPaused] = useState(false);
  const { status, pending, settle } = useApprovalStatus(
    input.status,
    input.defaultStatus ?? "pending",
    root,
    row,
  );
  const { busy, approve } = useApprovalSubmit(always, input.onApprove, settle);
  const deny = useCallback(
    (reason: ApprovalDenyReason) => {
      settle("denied");
      input.onDeny?.({ reason });
    },
    [settle, input],
  );
  useApprovalEvents({ root, pending, busy, paused: setPaused, approve, deny });
  const timeout = useCallback(() => {
    input.onExpire?.();
    deny("timeout");
  }, [input, deny]);
  return {
    status,
    pending,
    busy,
    always,
    setAlways,
    paused,
    timeout,
    actions: { approve: () => void approve(), denyUser: () => deny("user") },
  };
}
type Decision = ReturnType<typeof useApprovalDecision>;
function decisionText(status: ApprovalStatus, title: string) {
  if (status === "approved") return `已批准：${title}`;
  if (status === "denied") return `已拒绝：${title}`;
  return "";
}
function approvalView(input: ApprovalCardProps, state: Decision): ApprovalCardView {
  const {
    allowAlways = true,
    alwaysLabel = "始终允许此操作",
    approveLabel = "批准",
    denyLabel = "拒绝",
    editLabel = "编辑",
    shortcuts = true,
    actions = "card",
  } = input;
  return {
    ...input,
    allowAlways,
    alwaysLabel,
    approveLabel,
    denyLabel,
    editLabel,
    shortcuts,
    actions,
    always: state.always,
    busy: state.busy,
    onAlways: state.setAlways,
    onApprove: state.actions.approve,
    onDeny: state.actions.denyUser,
  };
}
export function ApprovalCard(input: ApprovalCardProps) {
  const root = useRef<HTMLFieldSetElement | null>(null);
  const row = useRef<HTMLDivElement | null>(null);
  const state = useApprovalDecision(input, root, row);
  const heading = useId();
  const note = useId();
  const view = approvalView(input, state);
  const { title, label, expiresIn, className } = view;
  const paused = state.paused || state.busy;
  return (
    <div data-slot="approval-card" className={cn(approvalCardVariants, className)}>
      <style>{approvalMotion}</style>
      <fieldset
        ref={root}
        aria-labelledby={heading}
        aria-describedby={expiresIn === undefined ? undefined : note}
        aria-busy={state.busy || undefined}
        className="m-0 min-w-0 border-0 p-0"
      >
        {label && <div className="mb-1.5 text-[11px] leading-4 text-muted-foreground">{label}</div>}
        {state.pending ? (
          <ApprovalPendingCard
            key={`${state.status}:${expiresIn}`}
            view={view}
            heading={heading}
            paused={paused}
            onTimeout={state.timeout}
          />
        ) : (
          <ApprovalResolved
            status={state.status === "approved" ? "approved" : "denied"}
            title={title}
            rowRef={row}
          />
        )}
      </fieldset>
      {expiresIn !== undefined && (
        <span id={note} className="sr-only">
          除非批准，否则 {Math.ceil(expiresIn)} 秒后自动拒绝。悬停或聚焦卡片时暂停计时。
        </span>
      )}
      <output aria-live="polite" className="sr-only">
        {decisionText(state.status, title)}
      </output>
    </div>
  );
}
