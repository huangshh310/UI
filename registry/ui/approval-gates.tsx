// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * ApprovalGates：把智能体运行中的待审批请求叠成卡片堆。
 * 数据由使用者经 data 提供（可经 adapter 从自有审批流接口转换），
 * 决策动作通过 onDecide 回传（未提供时不渲染动作入口），支持受控分页、受控展开与加载 / 空 / 错误状态。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { Check, ChevronDown, ChevronLeft, ChevronRight, Lock, Pencil, X } from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  type Ref,
  type RefObject,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const approvalGatesVariants =
  "@container relative box-border mx-auto flex w-full max-w-[560px] min-w-0 flex-col gap-3.5 font-sans text-[13px] leading-5 text-foreground [&_*]:box-border";
export const gatePanel = "rounded-xl bg-card shadow-xs ring-1 ring-border";
export const gatePill =
  "inline-flex h-5 shrink-0 items-center gap-1 rounded-[5px] bg-warning/16 px-1.5 text-[11.5px] leading-4 font-medium text-warning";
export const gateBadge =
  "inline-flex h-[21px] shrink-0 items-center gap-1 rounded-[5px] px-1.5 text-[11.5px] leading-4 font-medium";
export const gateGhost =
  "m-0 inline-flex h-[29px] shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-[7px] border-0 bg-transparent px-2.5 font-sans text-[13px] leading-5 font-medium text-card-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";
export const gateSolid =
  "m-0 inline-flex h-[29px] shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-[7px] border-0 bg-card-foreground px-3 font-sans text-[13px] leading-5 font-medium text-card outline-none transition-colors duration-(--ui-duration-fast) hover:bg-card-foreground/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[.98] motion-reduce:transition-none dark:bg-foreground dark:text-background";
export const gateOutline =
  "m-0 inline-flex h-[29px] shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-[7px] border-0 bg-card px-2.5 font-sans text-[13px] leading-5 font-medium text-card-foreground shadow-xs ring-1 ring-border outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const gateMotion = `@media (prefers-reduced-motion:no-preference){
 @keyframes matt-gate-rise{from{opacity:0;translate:0 8px;scale:.99}}
 @keyframes matt-gate-in{from{opacity:0;translate:0 -6px}}
 @keyframes matt-gate-pulse{50%{opacity:.35}}
 [data-slot=gate-card]{animation:matt-gate-rise var(--ui-duration-normal) var(--ui-ease-out)}
 [data-slot=gate-pill]::before{animation:matt-gate-pulse calc(var(--ui-duration-slow)*3) ease-in-out infinite}
 [data-slot=gate-decided]{animation:matt-gate-in var(--ui-duration-normal) var(--ui-ease-out)}
}`;
export type GateKind = "tool" | "file" | "agent" | "message";
export type GateStatus = "open" | "approved" | "edited" | "rejected";
export type GateDecision = "approved" | "edited" | "rejected";

export interface GateLine {
  type: "del" | "add" | "ctx";
  text: string;
}
export interface GateDiff {
  file: string;
  lines: readonly GateLine[];
}
export interface GateFile {
  name: string;
  meta?: string;
}

export interface ApprovalGate {
  id: string;
  agent: string;
  avatar?: ReactNode;
  kind: GateKind;
  action: string;
  reason: string;
  status: GateStatus;
  at?: string;
  input?: string;
  diff?: readonly GateDiff[];
  files?: readonly GateFile[];
  context?: readonly string[];
  holds?: readonly string[];
  note?: string;
}

export type ApprovalGatesItem = ApprovalGate;
export type ApprovalGatesData = readonly ApprovalGate[];

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ApprovalGatesLabels extends DataStateLabels {
  /** 汇总栏默认标题 */
  title: string;
  /** 汇总栏状态胶囊：等待中 */
  pillWaiting: string;
  /** 汇总栏状态胶囊：已结束 */
  pillEnded: string;
  /** 汇总统计标签 */
  statWaiting: string;
  statDecided: string;
  statRun: string;
  /** 运行状态描述 */
  runPaused: (steps: string, openCount: string) => string;
  runLive: string;
  runCompleted: string;
  /** 卡片堆全部处理完毕时的提示 */
  noPendingLive: string;
  noPending: string;
  /** 已决定分组标题 */
  decidedHeading: string;
  /** 阻塞标记文案 */
  blocking: string;
  /** 类型名称（头部元信息） */
  kindName: (kind: GateKind) => string;
  /** 类型内容区块标题 */
  kindSectionLabel: (kind: GateKind) => string;
  /** 状态显示文案 */
  statusName: (status: GateStatus) => string;
  /** 决策动作名称（用于读屏播报） */
  decisionName: (decision: GateDecision) => string;
  /** 决策后的读屏播报文案 */
  announceDecided: (decisionLabel: string, action: string, remaining: string) => string;
  /** 卡片底部按钮与编辑器文案 */
  edit: string;
  requestChange: string;
  reject: string;
  approve: string;
  cancel: string;
  saveAndApprove: string;
  editInputLabel: string;
  /** 前置步骤折叠按钮 */
  fullContext: string;
  /** 备注前缀 */
  notePrefix: (note: string) => string;
  /** 被阻塞后续步骤提示 */
  holdsSingle: (hold: string) => string;
  holdsMultiple: (count: string, holds: readonly string[]) => string;
  /** 分页器无障碍标签 */
  prevRequest: string;
  nextRequest: string;
  /** Diff 增删行读屏前缀 */
  diffRemoved: string;
  diffAdded: string;
}

export interface ApprovalGatesBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 本次运行的目标，显示在标题右侧 */
  task?: string;
  /** 运行仍在进行；没有待审批时汇总栏显示运行中 */
  live?: boolean;
  /** 汇总栏标题 */
  title?: ReactNode;
  /** 受控的当前待审批卡片索引 */
  page?: number;
  /** 非受控的初始卡片索引，默认 0 */
  defaultPage?: number;
  /** 切换当前卡片索引时触发 */
  onPageChange?: (page: number) => void;
  /** 受控的已决定列表展开项 ID */
  expandedIds?: readonly string[];
  /** 非受控的初始已决定列表展开项 ID */
  defaultExpandedIds?: readonly string[];
  /** 展开或收起已决定项时触发 */
  onExpandedIdsChange?: (ids: string[]) => void;
  /** 覆盖计数与分页数字格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<ApprovalGatesLabels>;
  /** 审批决策回调；未提供时不渲染批准、拒绝与编辑操作入口 */
  onDecide?: (id: string, decision: GateDecision, value?: string) => void;
}

export type ApprovalGatesProps<TSource = ApprovalGatesData> = ApprovalGatesBaseProps &
  DataSourceProps<ApprovalGatesData, TSource>;
function messageParts(input: string) {
  const [subject, ...body] = input.split("\n");
  return { subject, body: body.join("\n") };
}

function InputPanel({ gate }: { gate: ApprovalGate }) {
  if (!gate.input) return null;
  if (gate.kind === "message") {
    const { subject, body } = messageParts(gate.input);
    return (
      <div className="mt-2 rounded-lg bg-muted/60 px-3 py-2.5">
        <div className="font-medium wrap-anywhere">{subject}</div>
        {body && (
          <div className="mt-1 whitespace-pre-wrap text-muted-foreground wrap-anywhere">{body}</div>
        )}
      </div>
    );
  }
  const mono = gate.kind === "tool" || gate.kind === "file";
  return (
    <pre
      className={cn(
        "m-0 mt-2 overflow-x-auto rounded-lg bg-muted/60 px-3 py-2.5 text-[12px] leading-[18px] whitespace-pre-wrap wrap-anywhere",
        mono && "font-mono",
      )}
    >
      {gate.input}
    </pre>
  );
}

function lineMark(line: GateLine, labels: ApprovalGatesLabels) {
  if (line.type === "ctx") return null;
  return (
    <span className="sr-only">{line.type === "del" ? labels.diffRemoved : labels.diffAdded}</span>
  );
}

function GateDiffBlock({ file, lines, labels }: GateDiff & { labels: ApprovalGatesLabels }) {
  return (
    <div data-slot="gate-diff" className="mt-2 overflow-hidden rounded-lg bg-muted/60">
      <div className="px-3 pt-2 pb-1 font-mono text-[11.5px] text-muted-foreground">{file}</div>
      <div className="pb-2 font-mono text-[12px] leading-[18px]">
        {lines.map((line, index) => (
          <div
            key={`${file}-${index}`}
            className={cn(
              "flex gap-1.5 px-3 whitespace-pre-wrap wrap-anywhere",
              line.type === "del" && "bg-destructive/10",
              line.type === "add" && "bg-success/10",
            )}
          >
            <span aria-hidden className="shrink-0 text-muted-foreground">
              {line.type === "del" ? "−" : line.type === "add" ? "+" : " "}
            </span>
            {lineMark(line, labels)}
            <span className="min-w-0">{line.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Context({ steps, labels }: { steps?: readonly string[]; labels: ApprovalGatesLabels }) {
  const [open, setOpen] = useState(false);
  if (!steps?.length) return null;
  return (
    <div className="mt-1">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={cn(gateGhost, "h-6 gap-1 px-1.5 text-[12.5px] text-muted-foreground")}
      >
        {labels.fullContext}
        <ChevronDown
          aria-hidden
          size={13}
          className={cn("transition-transform", open && "rotate-180")}
        />
      </button>
      {open && (
        <ol className="m-0 mt-1 grid list-none gap-1 border-l border-border pl-3 text-[12.5px] text-muted-foreground">
          {steps.map((step) => (
            <li className="wrap-anywhere" key={step}>
              {step}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function Editor({
  draft,
  labels,
  onDraft,
  onCancel,
  onSave,
}: {
  draft: string;
  labels: ApprovalGatesLabels;
  onDraft: (value: string) => void;
  onCancel: () => void;
  onSave: () => void;
}) {
  return (
    <div className="mt-2">
      <textarea
        aria-label={labels.editInputLabel}
        value={draft}
        onChange={(event) => onDraft(event.target.value)}
        rows={5}
        className="w-full resize-y rounded-lg border border-solid border-transparent bg-card shadow-xs px-3 py-2 font-sans text-[13px] leading-5 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      />
      <div className="mt-2 flex justify-end gap-1">
        <button type="button" onClick={onCancel} className={gateGhost}>
          {labels.cancel}
        </button>
        <button type="button" onClick={onSave} className={gateSolid}>
          {labels.saveAndApprove}
        </button>
      </div>
    </div>
  );
}

function GateTop({ gate, labels }: { gate: ApprovalGate; labels: ApprovalGatesLabels }) {
  return (
    <div className="flex items-center gap-2">
      {gate.avatar ?? <GateMark seed={gate.agent} />}
      <span className="min-w-0 flex-1 truncate text-[12.5px] text-muted-foreground">
        {gate.agent} · {labels.kindName(gate.kind)}
        {gate.at ? ` · ${gate.at}` : ""}
      </span>
      {gate.holds?.length ? (
        <span className={cn(gateBadge, "bg-warning/16 text-warning")}>
          <Lock aria-hidden size={11} />
          {labels.blocking}
        </span>
      ) : null}
    </div>
  );
}

function GateCardBody({
  gate,
  editing,
  draft,
  labels,
  actions,
}: {
  gate: ApprovalGate;
  editing: boolean;
  draft: string;
  labels: ApprovalGatesLabels;
  actions?: GateCardActions;
}) {
  if (editing && actions) {
    return (
      <Editor
        draft={draft}
        labels={labels}
        onDraft={actions.onDraft}
        onCancel={actions.onCancel}
        onSave={actions.onSave}
      />
    );
  }
  return (
    <>
      <InputPanel gate={gate} />
      {gate.diff?.map((file) => (
        <GateDiffBlock key={file.file} {...file} labels={labels} />
      ))}
      {gate.files?.length ? (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {gate.files.map((file) => (
            <span
              key={file.name}
              className="rounded-md bg-muted/60 px-2 py-0.5 font-mono text-[11.5px]"
            >
              {file.name}
              {file.meta ? <span className="ml-1 text-muted-foreground">{file.meta}</span> : null}
            </span>
          ))}
        </div>
      ) : null}
      <Context steps={gate.context} labels={labels} />
    </>
  );
}

function GateFooter({
  gate,
  labels,
  actions,
}: {
  gate: ApprovalGate;
  labels: ApprovalGatesLabels;
  actions: GateCardActions;
}) {
  return (
    <div
      data-slot="gate-card-actions"
      className="mt-3.5 flex items-center gap-1 border-t border-border/70 pt-2.5"
    >
      <button type="button" onClick={actions.onEdit} className={gateGhost}>
        <Pencil aria-hidden size={12} />
        {gate.kind === "file" ? labels.requestChange : labels.edit}
      </button>
      <div className="ml-auto flex items-center gap-1">
        <button type="button" onClick={actions.onReject} className={gateOutline}>
          {labels.reject}
        </button>
        <button data-gate-approve type="button" onClick={actions.onApprove} className={gateSolid}>
          {labels.approve}
        </button>
      </div>
    </div>
  );
}

interface GateCardActions {
  onEdit: () => void;
  onCancel: () => void;
  onDraft: (value: string) => void;
  onApprove: () => void;
  onReject: () => void;
  onSave: () => void;
}

function GateCard({
  gate,
  editing,
  draft,
  labels,
  actions,
}: {
  gate: ApprovalGate;
  editing: boolean;
  draft: string;
  labels: ApprovalGatesLabels;
  actions?: GateCardActions;
}) {
  return (
    <div data-slot="gate-card" className={cn(gatePanel, "relative px-4 pt-3.5 pb-3")}>
      <GateTop gate={gate} labels={labels} />
      <h3 className="m-0 mt-2.5 text-[15px] leading-6 font-semibold wrap-anywhere">
        {gate.action}
      </h3>
      <p className="m-0 mt-1 text-[13px] text-muted-foreground wrap-anywhere">{gate.reason}</p>
      <div className="mt-3 text-[10.5px] leading-4 font-medium tracking-wide text-muted-foreground uppercase">
        {labels.kindSectionLabel(gate.kind)}
      </div>
      <GateCardBody gate={gate} editing={editing} draft={draft} labels={labels} actions={actions} />
      {!editing && actions && <GateFooter gate={gate} labels={labels} actions={actions} />}
    </div>
  );
}

function DecidedDetail({ gate, labels }: { gate: ApprovalGate; labels: ApprovalGatesLabels }) {
  if (gate.note) {
    return (
      <p className="m-0 px-2 py-1.5 text-[12.5px] text-muted-foreground wrap-anywhere">
        {labels.notePrefix(gate.note)}
      </p>
    );
  }
  if (!gate.diff?.length) return null;
  return (
    <div className="px-1 pb-1.5">
      {gate.diff.map((file) => (
        <GateDiffBlock key={file.file} {...file} labels={labels} />
      ))}
    </div>
  );
}

function DecidedIcon({ rejected }: { rejected: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-4 shrink-0 place-items-center rounded-full",
        rejected ? "bg-muted text-muted-foreground" : "bg-success/15 text-success",
      )}
    >
      {rejected ? <X size={10} /> : <Check size={10} />}
    </span>
  );
}

function DecidedRow({
  gate,
  expanded,
  labels,
  onToggle,
}: {
  gate: ApprovalGate;
  expanded: boolean;
  labels: ApprovalGatesLabels;
  onToggle: () => void;
}) {
  return (
    <>
      <button
        type="button"
        aria-expanded={expanded}
        onClick={onToggle}
        className="flex w-full cursor-pointer items-center gap-2 rounded-[9px] border-0 bg-transparent px-2 py-1.5 text-left font-sans text-[13px] outline-none hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <DecidedIcon rejected={gate.status === "rejected"} />
        <span className="min-w-0 flex-1 truncate font-medium">{gate.action}</span>
        <span className="hidden shrink-0 text-muted-foreground @min-[420px]:inline">
          {gate.agent}
        </span>
        <span className="shrink-0 text-muted-foreground">
          {labels.statusName(gate.status)}
          {gate.at ? <span className="hidden @min-[340px]:inline"> · {gate.at}</span> : null}
        </span>
        <ChevronDown
          aria-hidden
          size={13}
          className={cn(
            "shrink-0 text-muted-foreground transition-transform",
            expanded && "rotate-180",
          )}
        />
      </button>
      {expanded && <DecidedDetail gate={gate} labels={labels} />}
    </>
  );
}

function DecidedList({
  gates,
  open,
  labels,
  onToggle,
}: {
  gates: readonly ApprovalGate[];
  open: ReadonlySet<string>;
  labels: ApprovalGatesLabels;
  onToggle: (id: string) => void;
}) {
  if (!gates.length) return null;
  return (
    <div data-slot="gate-decided-list" className="mt-1">
      <div className="px-1 text-[10.5px] leading-4 font-medium tracking-wide text-muted-foreground uppercase">
        {labels.decidedHeading}
      </div>
      <ul className="m-0 mt-1 grid list-none gap-1 p-0">
        {gates.map((gate) => (
          <li key={gate.id} data-slot="gate-decided">
            <DecidedRow
              gate={gate}
              expanded={open.has(gate.id)}
              labels={labels}
              onToggle={() => onToggle(gate.id)}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
const KIND_NAMES: Record<GateKind, string> = {
  tool: "工具调用",
  file: "文件修改",
  agent: "子智能体",
  message: "消息",
};

const KIND_SECTIONS: Record<GateKind, string> = {
  file: "修改",
  message: "消息",
  tool: "参数",
  agent: "提示词",
};

const STATUS_NAMES: Record<GateStatus, string> = {
  open: "待决定",
  approved: "已批准",
  edited: "已修改后批准",
  rejected: "已拒绝",
};

const DECISION_NAMES: Record<GateDecision, string> = {
  approved: "已批准",
  edited: "已修改并批准",
  rejected: "已拒绝",
};

const DEFAULT_APPROVAL_GATES_LABELS: ApprovalGatesLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "审批",
  pillWaiting: "等待你确认",
  pillEnded: "已结束",
  statWaiting: "等待你确认",
  statDecided: "已决定",
  statRun: "运行",
  runPaused: (steps, openCount) => `暂停 – ${steps} 步等待 ${openCount} 个审批`,
  runLive: "运行中",
  runCompleted: "已完成",
  noPendingLive: "没有待审批的请求，运行继续。",
  noPending: "没有待审批的请求。",
  decidedHeading: "已决定",
  blocking: "Blocking",
  kindName: (kind) => KIND_NAMES[kind],
  kindSectionLabel: (kind) => KIND_SECTIONS[kind],
  statusName: (status) => STATUS_NAMES[status],
  decisionName: (decision) => DECISION_NAMES[decision],
  announceDecided: (decisionLabel, action, remaining) =>
    `${decisionLabel}：${action}，剩余 ${remaining} 个请求`,
  edit: "编辑",
  requestChange: "请求修改",
  reject: "拒绝",
  approve: "批准",
  cancel: "取消",
  saveAndApprove: "保存并批准",
  editInputLabel: "修改内容",
  fullContext: "完整上下文",
  notePrefix: (note) => `备注：${note}`,
  holdsSingle: (hold) => `等待 1 步：${hold}`,
  holdsMultiple: (count, holds) => `等待 ${count} 步：${holds.join("、")}`,
  prevRequest: "上一个请求",
  nextRequest: "下一个请求",
  diffRemoved: "Removed: ",
  diffAdded: "Added: ",
};

const defaultFormatGateNumber = (value: number): string => String(value);

function resolveRunText(
  openCount: number,
  live: boolean,
  steps: number,
  labels: ApprovalGatesLabels,
  formatValue: (value: number) => string,
): string {
  if (openCount > 0) return labels.runPaused(formatValue(steps), formatValue(openCount));
  return live ? labels.runLive : labels.runCompleted;
}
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

function GateStackView({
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
function useGateEditing(
  openCount: number,
  labels: ApprovalGatesLabels,
  formatValue: (value: number) => string,
  onDecide?: ApprovalGatesBaseProps["onDecide"],
) {
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [announce, setAnnounce] = useState("");

  function decide(gate: ApprovalGate, decision: GateDecision, value?: string) {
    setEditing(null);
    setAnnounce(
      labels.announceDecided(
        labels.decisionName(decision),
        gate.action,
        formatValue(Math.max(0, openCount - 1)),
      ),
    );
    onDecide?.(gate.id, decision, value);
  }

  function startEdit(gate: ApprovalGate) {
    setEditing(gate.id);
    setDraft(
      gate.input ??
        gate.diff?.map((file) => file.lines.map((line) => line.text).join("\n")).join("\n") ??
        "",
    );
  }

  return { editing, draft, announce, setEditing, setDraft, decide, startEdit };
}

function useGateNavigation(
  open: readonly ApprovalGate[],
  root: RefObject<HTMLDivElement | null>,
  page: number | undefined,
  defaultPage: number,
  onPageChange: ((next: number) => void) | undefined,
) {
  const [innerPage, setInnerPage] = useState(defaultPage);
  const rawPage = page ?? innerPage;
  const maxIndex = Math.max(0, open.length - 1);
  const index = Math.min(Math.max(0, rawPage), maxIndex);
  const current = open[index];
  const currentId = current?.id;
  const latestRef = useRef({ index, onPageChange });
  useEffect(() => {
    latestRef.current = { index, onPageChange };
  }, [index, onPageChange]);

  const updatePage = (next: number) => {
    const clamped = Math.min(maxIndex, Math.max(0, next));
    if (page === undefined) setInnerPage(clamped);
    latestRef.current.onPageChange?.(clamped);
  };

  useEffect(() => {
    root.current
      ?.querySelector<HTMLButtonElement>("[data-gate-approve]")
      ?.focus({ preventScroll: true });
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- 只在当前请求变化后聚焦新卡片的批准按钮；root 为稳定引用
  }, [currentId]);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (open.length < 2) return;
      event.preventDefault();
      const delta = event.key === "ArrowRight" ? 1 : -1;
      const clamped = Math.min(open.length - 1, Math.max(0, latestRef.current.index + delta));
      if (page === undefined) setInnerPage(clamped);
      latestRef.current.onPageChange?.(clamped);
    };
    element.addEventListener("keydown", onKeyDown);
    return () => element.removeEventListener("keydown", onKeyDown);
  }, [open.length, page, root]);

  const move = (delta: number) => updatePage(index + delta);
  return { index, current, move };
}

function useGateExpanded(
  expandedIds: readonly string[] | undefined,
  defaultExpandedIds: readonly string[],
  onExpandedIdsChange: ((ids: string[]) => void) | undefined,
) {
  const [inner, setInner] = useState<readonly string[]>(defaultExpandedIds);
  const current = expandedIds ?? inner;
  const expanded = useMemo(() => new Set(current), [current]);

  function toggle(id: string) {
    const next = expanded.has(id) ? current.filter((item) => item !== id) : [...current, id];
    if (expandedIds === undefined) setInner(next);
    onExpandedIdsChange?.(next);
  }

  return { expanded, toggle };
}

function useGateStack(
  gates: ApprovalGatesData,
  input: ApprovalGatesBaseProps,
  labels: ApprovalGatesLabels,
  formatValue: (value: number) => string,
  root: RefObject<HTMLDivElement | null>,
) {
  const open = useMemo(() => gates.filter((gate) => gate.status === "open"), [gates]);
  const decided = useMemo(() => gates.filter((gate) => gate.status !== "open"), [gates]);
  const editingState = useGateEditing(open.length, labels, formatValue, input.onDecide);
  const navigation = useGateNavigation(
    open,
    root,
    input.page,
    input.defaultPage ?? 0,
    input.onPageChange,
  );
  const list = useGateExpanded(
    input.expandedIds,
    input.defaultExpandedIds ?? [],
    input.onExpandedIdsChange,
  );
  return {
    merged: gates,
    open,
    decided,
    canDecide: Boolean(input.onDecide),
    ...editingState,
    ...navigation,
    ...list,
  };
}
function GateMark({ seed }: { seed: string }) {
  const mask = Array.from(seed).reduce((n, c) => (n * 33 + c.charCodeAt(0)) & 511, 0) | 341;
  const hue = Array.from(seed).reduce((n, c) => n + c.charCodeAt(0), 0) % 6;
  const colors = [
    "bg-info",
    "bg-success",
    "bg-warning",
    "bg-destructive",
    "bg-primary",
    "bg-muted-foreground",
  ];
  return (
    <span
      aria-hidden
      className="grid size-[18px] shrink-0 place-items-center rounded-[5px] bg-muted"
    >
      <span className={cn("grid grid-cols-3 gap-px", colors[hue])}>
        {Array.from({ length: 9 }, (_, i) => (
          <i
            key={i}
            className="size-[3px] rounded-[.5px]"
            style={{ opacity: mask & (1 << i) ? 1 : 0.22, backgroundColor: "currentColor" }}
          />
        ))}
      </span>
    </span>
  );
}

function Stats({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="min-w-0">
      <div className="text-[10.5px] leading-4 font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </div>
      <div
        className={cn(
          "truncate text-[13px] leading-[19px]",
          muted ? "text-muted-foreground" : "font-medium",
        )}
        title={value}
      >
        {value}
      </div>
    </div>
  );
}

function SummaryStatsRow(p: {
  waiting: number;
  decided: number;
  total: number;
  run: string;
  live: boolean;
  labels: ApprovalGatesLabels;
  formatValue: (value: number) => string;
}) {
  return (
    <div className="mt-2.5 grid grid-cols-[1fr_1fr_2.5fr] gap-3">
      <Stats label={p.labels.statWaiting} value={p.formatValue(p.waiting)} />
      <Stats
        label={p.labels.statDecided}
        value={`${p.formatValue(p.decided)}/${p.formatValue(p.total)}`}
      />
      <Stats label={p.labels.statRun} value={p.run} muted={!p.live && !p.waiting} />
    </div>
  );
}

interface GateSummaryProps {
  title: ReactNode;
  ariaTitle: string;
  task?: string;
  waiting: number;
  decided: number;
  total: number;
  run: string;
  live: boolean;
  showStats: boolean;
  labels: ApprovalGatesLabels;
  formatValue: (value: number) => string;
}

function GateSummary(p: GateSummaryProps) {
  const instance = useId();
  return (
    <section
      data-slot="gate-summary"
      className={cn(gatePanel, "px-4 pt-3 pb-3.5")}
      aria-label={`${p.ariaTitle} ${instance}`}
    >
      <div className="flex items-center gap-2">
        <span
          aria-hidden
          className="grid size-[18px] place-items-center rounded-[5px] bg-muted-foreground/15 text-muted-foreground"
        >
          <Lock size={11} />
        </span>
        <h2 className="m-0 shrink-0 text-[13px] leading-5 font-semibold">{p.title}</h2>
        {p.task && (
          <span
            className="min-w-0 flex-1 truncate text-[12.5px] text-muted-foreground"
            title={p.task}
          >
            {p.task}
          </span>
        )}
        {p.showStats && (
          <span data-slot="gate-pill" className={gatePill}>
            <span aria-hidden className="size-1.5 rounded-full bg-current" />
            {p.waiting || p.live ? p.labels.pillWaiting : p.labels.pillEnded}
          </span>
        )}
      </div>
      {p.showStats && (
        <SummaryStatsRow
          waiting={p.waiting}
          decided={p.decided}
          total={p.total}
          run={p.run}
          live={p.live}
          labels={p.labels}
          formatValue={p.formatValue}
        />
      )}
    </section>
  );
}

function GateHolds({
  holds,
  labels,
  formatValue,
}: {
  holds?: readonly string[];
  labels: ApprovalGatesLabels;
  formatValue: (value: number) => string;
}) {
  if (!holds?.length) return null;
  return (
    <div
      data-slot="gate-holds"
      className="flex min-w-0 items-center gap-1.5 px-1 text-[12px] text-warning"
    >
      <Lock aria-hidden size={12} />
      <span className="min-w-0 wrap-anywhere">
        {holds.length === 1
          ? labels.holdsSingle(holds[0]!)
          : labels.holdsMultiple(formatValue(holds.length), holds)}
      </span>
    </div>
  );
}

function GatePager({
  index,
  count,
  labels,
  formatValue,
  onMove,
}: {
  index: number;
  count: number;
  labels: ApprovalGatesLabels;
  formatValue: (value: number) => string;
  onMove: (delta: number) => void;
}) {
  if (count < 2) return null;
  const button =
    "grid size-6 cursor-pointer place-items-center rounded-md border-0 bg-transparent text-muted-foreground outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-default disabled:opacity-40";
  return (
    <div
      data-slot="gate-pager"
      className="flex shrink-0 items-center gap-0.5 text-[12px] text-muted-foreground"
    >
      <button
        type="button"
        aria-label={labels.prevRequest}
        onClick={() => onMove(-1)}
        disabled={index === 0}
        className={button}
      >
        <ChevronLeft size={13} />
      </button>
      <span className="tabular-nums">
        {formatValue(index + 1)} / {formatValue(count)}
      </span>
      <button
        type="button"
        aria-label={labels.nextRequest}
        onClick={() => onMove(1)}
        disabled={index === count - 1}
        className={button}
      >
        <ChevronRight size={13} />
      </button>
    </div>
  );
}
const EMPTY_GATES: ApprovalGatesData = [];

function nativeDivProps<TSource>(props: ApprovalGatesProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    task: _task,
    live: _live,
    title: _title,
    page: _page,
    defaultPage: _defaultPage,
    onPageChange: _onPageChange,
    expandedIds: _expandedIds,
    defaultExpandedIds: _defaultExpandedIds,
    onExpandedIdsChange: _onExpandedIdsChange,
    formatValue: _formatValue,
    labels: _labels,
    onDecide: _onDecide,
    className: _className,
    ref: _ref,
    ...rest
  } = props;
  return rest;
}

function assignRef(target: Ref<HTMLDivElement> | undefined, node: HTMLDivElement | null) {
  if (typeof target === "function") target(node);
  else if (target && typeof target === "object") target.current = node;
}

function GateBody({
  props,
  status,
  live,
  labels,
  formatValue,
  stack,
}: {
  props: ApprovalGatesBaseProps;
  status: DataStatus;
  live: boolean;
  labels: ApprovalGatesLabels;
  formatValue: (value: number) => string;
  stack: ReturnType<typeof useGateStack>;
}) {
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
    >
      <>
        <GateStackView stack={stack} live={live} labels={labels} formatValue={formatValue} />
        <DecidedList
          gates={stack.decided}
          open={stack.expanded}
          labels={labels}
          onToggle={stack.toggle}
        />
      </>
    </DataState>
  );
}

function buildSummaryProps(
  props: ApprovalGatesBaseProps,
  stack: ReturnType<typeof useGateStack>,
  status: DataStatus,
  live: boolean,
  labels: ApprovalGatesLabels,
  formatValue: (value: number) => string,
) {
  const steps = stack.open.reduce((sum, gate) => sum + (gate.holds?.length ?? 0), 0);
  return {
    title: props.title ?? labels.title,
    ariaTitle: typeof props.title === "string" ? props.title : labels.title,
    task: props.task,
    waiting: stack.open.length,
    decided: stack.decided.length,
    total: stack.merged.length,
    run: resolveRunText(stack.open.length, live, steps, labels, formatValue),
    live,
    showStats: status === "success",
    labels,
    formatValue,
  };
}

export function ApprovalGates<TSource = ApprovalGatesData>(props: ApprovalGatesProps<TSource>) {
  const gates = useAdaptedData(props) ?? EMPTY_GATES;
  const status: DataStatus = resolveDataStatus(props.status, gates.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_APPROVAL_GATES_LABELS, ...props.labels }),
    [props.labels],
  );
  const formatValue = props.formatValue ?? defaultFormatGateNumber;
  const live = props.live ?? false;
  const root = useRef<HTMLDivElement | null>(null);
  const stack = useGateStack(gates, props, labels, formatValue, root);
  const summaryProps = buildSummaryProps(props, stack, status, live, labels, formatValue);

  return (
    <div
      ref={(node) => {
        root.current = node;
        assignRef(props.ref, node);
      }}
      data-slot="approval-gates"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(approvalGatesVariants, props.className)}
      {...nativeDivProps(props)}
    >
      <style>{gateMotion}</style>
      <GateSummary {...summaryProps} />
      <GateBody
        props={props}
        status={status}
        live={live}
        labels={labels}
        formatValue={formatValue}
        stack={stack}
      />
      <output aria-live="polite" className="sr-only">
        {stack.announce}
      </output>
    </div>
  );
}
