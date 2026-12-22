// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { Shield } from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  type Ref,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const approvalCardVariants =
  "@container relative box-border w-full min-w-0 font-sans text-[13px] leading-5 text-card-foreground [&_*]:box-border";
export const approvalCardShell = "relative rounded-2xl bg-card shadow-sm ring-1 ring-border";
export const approvalButton =
  "m-0 inline-flex h-[34px] shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-[10px] border-0 px-3 font-sans text-[13px] leading-5 font-medium outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-card motion-reduce:transition-none";
export const approvalGhost = `${approvalButton} bg-transparent text-card-foreground hover:bg-muted active:scale-[.98]`;
export const approvalSolid = `${approvalButton} bg-card-foreground text-card px-3.5 hover:bg-card-foreground/90 active:scale-[.98] dark:bg-foreground dark:text-background`;
export const approvalKbd =
  "ml-0.5 rounded-[5px] px-1 font-sans text-[10.5px] leading-4 font-medium @max-[400px]:hidden";
export const approvalRiskClass: Record<ApprovalRisk, string> = {
  low: "bg-muted text-muted-foreground",
  medium: "bg-warning/12 text-warning",
  high: "bg-destructive/12 text-destructive",
};
export const DEFAULT_APPROVAL_CARD_LABELS: ApprovalCardLabels = {
  approve: "批准",
  deny: "拒绝",
  edit: "编辑",
  always: "始终允许此操作",
  risk: { low: "低", medium: "中", high: "高" },
  riskSuffix: " 风险",
  remaining: (clock) => `剩余 ${clock}`,
  expiryNote: (seconds) => `除非批准，否则 ${seconds} 秒后自动拒绝。悬停或聚焦卡片时暂停计时。`,
  approved: "已批准",
  denied: "已拒绝",
  resolvedAt: " · 刚刚",
  announceApproved: (title) => `已批准：${title}`,
  announceDenied: (title) => `已拒绝：${title}`,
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

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ApprovalCardLabels {
  approve: string;
  deny: string;
  edit: string;
  /** “始终允许”复选框文字 */
  always: string;
  /** 风险徽章的短名称 */
  risk: Record<ApprovalRisk, string>;
  /** 风险徽章后缀，窄容器下隐藏 */
  riskSuffix: string;
  /** 倒计时文字，参数为 m:ss */
  remaining: (clock: string) => string;
  /** 倒计时的读屏说明 */
  expiryNote: (seconds: number) => string;
  /** 结果行状态文字 */
  approved: string;
  denied: string;
  /** 结果行时间后缀，窄容器下隐藏 */
  resolvedAt: string;
  /** 决策后的 live region 播报 */
  announceApproved: (title: string) => string;
  announceDenied: (title: string) => string;
}

export interface ApprovalCardProps extends Omit<ComponentProps<"div">, "title" | "children"> {
  /** 审批标题，也是审批分组的可访问名称 */
  title: string;
  description?: ReactNode;
  risk?: ApprovalRisk;
  /** 头部图标，默认盾牌 */
  icon?: ReactNode;
  details?: readonly ApprovalDetail[];
  /** 自定义预览内容 */
  preview?: ReactNode;
  /** 未提供 preview 时作为预览内容 */
  children?: ReactNode;
  /** 受控的审批状态 */
  status?: ApprovalStatus;
  /** 非受控的初始审批状态，默认 "pending" */
  defaultStatus?: ApprovalStatus;
  /** 审批状态变化回调（批准承诺完成、拒绝或超时） */
  onStatusChange?: (status: ApprovalStatus) => void;
  /** 批准回调；返回 Promise 时进入忙碌态，reject 后回到待审批 */
  onApprove?: (decision: ApprovalDecision) => void | Promise<void>;
  onDeny?: (deny: ApprovalDeny) => void;
  /** 提供时渲染编辑按钮 */
  onEdit?: () => void;
  /** 自动拒绝倒计时（秒） */
  expiresIn?: number;
  onExpire?: () => void;
  /** 是否显示“始终允许”复选框，默认 true */
  allowAlways?: boolean;
  /** 是否显示快捷键提示，默认 true */
  shortcuts?: boolean;
  /** 卡片上方的小标签 */
  label?: ReactNode;
  /** 动作区位置：卡片内或卡片下方托盘 */
  actions?: "tray" | "card";
  /** 覆盖组件内部文案 */
  labels?: Partial<ApprovalCardLabels>;
}
interface ApprovalCardView extends ApprovalCardProps {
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
function ApprovalActions({ view }: { view: ApprovalCardView }) {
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
function ApprovalResolved({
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
  onChange: ((status: ApprovalStatus) => void) | undefined,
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
      onChange?.(next);
    },
    [controlled, onChange, root],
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
    input.onStatusChange,
    root,
    row,
  );
  const { onDeny, onExpire } = input;
  const { busy, approve } = useApprovalSubmit(always, input.onApprove, settle);
  const deny = useCallback(
    (reason: ApprovalDenyReason) => {
      settle("denied");
      onDeny?.({ reason });
    },
    [settle, onDeny],
  );
  useApprovalEvents({ root, pending, busy, paused: setPaused, approve, deny });
  const timeout = useCallback(() => {
    onExpire?.();
    deny("timeout");
  }, [onExpire, deny]);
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
function decisionText(status: ApprovalStatus, title: string, text: ApprovalCardLabels) {
  if (status === "approved") return text.announceApproved(title);
  if (status === "denied") return text.announceDenied(title);
  return "";
}
/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
const nativeDivProps = ({
  title: _title,
  description: _description,
  risk: _risk,
  icon: _icon,
  details: _details,
  preview: _preview,
  children: _children,
  status: _status,
  defaultStatus: _defaultStatus,
  onStatusChange: _onStatusChange,
  onApprove: _onApprove,
  onDeny: _onDeny,
  onEdit: _onEdit,
  expiresIn: _expiresIn,
  onExpire: _onExpire,
  allowAlways: _allowAlways,
  shortcuts: _shortcuts,
  label: _label,
  actions: _actions,
  labels: _labels,
  className: _className,
  ...rest
}: ApprovalCardProps) => rest;
function approvalView(
  input: ApprovalCardProps,
  state: Decision,
  text: ApprovalCardLabels,
): ApprovalCardView {
  const { allowAlways = true, shortcuts = true, actions = "card" } = input;
  return {
    ...input,
    text,
    allowAlways,
    shortcuts,
    actions,
    always: state.always,
    busy: state.busy,
    onAlways: state.setAlways,
    onApprove: state.actions.approve,
    onDeny: state.actions.denyUser,
  };
}
function ApprovalFieldset({
  view,
  state,
  text,
  heading,
  note,
  root,
  row,
}: {
  view: ApprovalCardView;
  state: Decision;
  text: ApprovalCardLabels;
  heading: string;
  note: string;
  root: RefObject<HTMLFieldSetElement | null>;
  row: RefObject<HTMLDivElement | null>;
}) {
  const { title, label, expiresIn } = view;
  const paused = state.paused || state.busy;
  return (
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
          text={text}
          rowRef={row}
        />
      )}
    </fieldset>
  );
}

export function ApprovalCard(input: ApprovalCardProps) {
  const root = useRef<HTMLFieldSetElement | null>(null);
  const row = useRef<HTMLDivElement | null>(null);
  const state = useApprovalDecision(input, root, row);
  const heading = useId();
  const note = useId();
  const text = useMemo(
    () => ({ ...DEFAULT_APPROVAL_CARD_LABELS, ...input.labels }),
    [input.labels],
  );
  const view = approvalView(input, state, text);
  const { title, expiresIn, className } = view;
  return (
    <div
      data-slot="approval-card"
      data-status={state.status}
      className={cn(approvalCardVariants, className)}
      {...nativeDivProps(input)}
    >
      <style>{approvalMotion}</style>
      <ApprovalFieldset
        view={view}
        state={state}
        text={text}
        heading={heading}
        note={note}
        root={root}
        row={row}
      />
      {expiresIn !== undefined && (
        <span id={note} className="sr-only">
          {text.expiryNote(Math.ceil(expiresIn))}
        </span>
      )}
      <output aria-live="polite" className="sr-only">
        {decisionText(state.status, title, text)}
      </output>
    </div>
  );
}
