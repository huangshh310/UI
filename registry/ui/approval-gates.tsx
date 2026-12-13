// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { Check, ChevronDown, ChevronLeft, ChevronRight, Lock, Pencil, X } from "lucide-react";
import { type ReactNode, type RefObject, useEffect, useId, useRef, useState } from "react";

export const approvalGatesVariants =
  "@container relative box-border mx-auto flex w-full max-w-[560px] min-w-0 flex-col gap-3.5 font-sans text-[13px] leading-5 text-foreground [&_*]:box-border";
export const gatePanel = "rounded-xl bg-card shadow-xs ring-1 ring-border";
export const gatePill =
  "inline-flex h-5 shrink-0 items-center gap-1 rounded-[5px] bg-warning/16 px-1.5 text-[11.5px] leading-4 font-medium text-warning";
export const gateBadge =
  "inline-flex h-[21px] shrink-0 items-center gap-1 rounded-[5px] px-1.5 text-[11.5px] leading-4 font-medium";
export const gateGhost =
  "m-0 inline-flex h-[29px] shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-[7px] border-0 bg-transparent px-2.5 font-sans text-[13px] leading-5 font-medium text-card-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none";
export const gateSolid =
  "m-0 inline-flex h-[29px] shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-[7px] border-0 bg-card-foreground px-3 font-sans text-[13px] leading-5 font-medium text-card outline-none transition-colors duration-(--ui-duration-fast) hover:bg-card-foreground/90 focus-visible:ring-2 focus-visible:ring-ring active:scale-[.98] motion-reduce:transition-none dark:bg-foreground dark:text-background";
export const gateOutline =
  "m-0 inline-flex h-[29px] shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-[7px] border-0 bg-card px-2.5 font-sans text-[13px] leading-5 font-medium text-card-foreground shadow-xs ring-1 ring-border outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none";
export const gateKindName: Record<GateKind, string> = {
  tool: "工具调用",
  file: "文件修改",
  agent: "子智能体",
  message: "消息",
};
export const gateStatusName: Record<GateStatus, string> = {
  open: "待决定",
  approved: "已批准",
  edited: "已修改后批准",
  rejected: "已拒绝",
};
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

export interface ApprovalGatesProps {
  gates: readonly ApprovalGate[];
  task?: string;
  live?: boolean;
  title?: string;
  onDecide?: (id: string, decision: GateDecision, value?: string) => void;
  className?: string;
}
const kindLabel: Record<ApprovalGate["kind"], string> = {
  file: "修改",
  message: "消息",
  tool: "参数",
  agent: "提示词",
};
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
function lineMark(line: GateLine) {
  if (line.type === "ctx") return null;
  return <span className="sr-only">{line.type === "del" ? "Removed: " : "Added: "}</span>;
}
function GateDiffBlock({ file, lines }: GateDiff) {
  return (
    <div className="mt-2 overflow-hidden rounded-lg bg-muted/60">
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
            {lineMark(line)}
            <span className="min-w-0">{line.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
function Context({ steps }: { steps?: readonly string[] }) {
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
        完整上下文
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
  onDraft,
  onCancel,
  onSave,
}: {
  draft: string;
  onDraft: (value: string) => void;
  onCancel: () => void;
  onSave: () => void;
}) {
  return (
    <div className="mt-2">
      <textarea
        aria-label="修改内容"
        value={draft}
        onChange={(event) => onDraft(event.target.value)}
        rows={5}
        className="w-full resize-y rounded-lg border border-solid border-input bg-card px-3 py-2 font-sans text-[13px] leading-5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <div className="mt-2 flex justify-end gap-1">
        <button type="button" onClick={onCancel} className={gateGhost}>
          取消
        </button>
        <button type="button" onClick={onSave} className={gateSolid}>
          保存并批准
        </button>
      </div>
    </div>
  );
}
function GateTop({ gate }: { gate: ApprovalGate }) {
  return (
    <div className="flex items-center gap-2">
      <GateMark seed={gate.agent} />
      <span className="min-w-0 flex-1 truncate text-[12.5px] text-muted-foreground">
        {gate.agent} · {gateKindName[gate.kind]}
        {gate.at ? ` · ${gate.at}` : ""}
      </span>
      {gate.holds?.length ? (
        <span className={cn(gateBadge, "bg-warning/16 text-warning")}>
          <Lock aria-hidden size={11} />
          Blocking
        </span>
      ) : null}
    </div>
  );
}
function GateBody({
  gate,
  editing,
  draft,
  actions,
}: {
  gate: ApprovalGate;
  editing: boolean;
  draft: string;
  actions: GateCardActions;
}) {
  if (editing)
    return (
      <Editor
        draft={draft}
        onDraft={actions.onDraft}
        onCancel={actions.onCancel}
        onSave={actions.onSave}
      />
    );
  return (
    <>
      <InputPanel gate={gate} />
      {gate.diff?.map((file) => (
        <GateDiffBlock key={file.file} {...file} />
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
      <Context steps={gate.context} />
    </>
  );
}
function GateFooter({ gate, actions }: { gate: ApprovalGate; actions: GateCardActions }) {
  return (
    <div className="mt-3.5 flex items-center gap-1 border-t border-border/70 pt-2.5">
      <button type="button" onClick={actions.onEdit} className={gateGhost}>
        <Pencil aria-hidden size={12} />
        {gate.kind === "file" ? "请求修改" : "编辑"}
      </button>
      <div className="ml-auto flex items-center gap-1">
        <button type="button" onClick={actions.onReject} className={gateOutline}>
          拒绝
        </button>
        <button data-gate-approve type="button" onClick={actions.onApprove} className={gateSolid}>
          批准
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
  actions,
}: {
  gate: ApprovalGate;
  editing: boolean;
  draft: string;
  actions: GateCardActions;
}) {
  return (
    <div data-slot="gate-card" className={cn(gatePanel, "relative px-4 pt-3.5 pb-3")}>
      <GateTop gate={gate} />
      <h3 className="m-0 mt-2.5 text-[15px] leading-6 font-semibold wrap-anywhere">
        {gate.action}
      </h3>
      <p className="m-0 mt-1 text-[13px] text-muted-foreground wrap-anywhere">{gate.reason}</p>
      <div className="mt-3 text-[10.5px] leading-4 font-medium tracking-wide text-muted-foreground uppercase">
        {kindLabel[gate.kind]}
      </div>
      <GateBody gate={gate} editing={editing} draft={draft} actions={actions} />
      {!editing && <GateFooter gate={gate} actions={actions} />}
    </div>
  );
}
function DecidedDetail({ gate }: { gate: ApprovalGate }) {
  if (gate.note)
    return (
      <p className="m-0 px-2 py-1.5 text-[12.5px] text-muted-foreground wrap-anywhere">
        备注：{gate.note}
      </p>
    );
  if (!gate.diff?.length) return null;
  return (
    <div className="px-1 pb-1.5">
      {gate.diff.map((file) => (
        <GateDiffBlock key={file.file} {...file} />
      ))}
    </div>
  );
}
function DecidedRow({
  gate,
  expanded,
  onToggle,
}: {
  gate: ApprovalGate;
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <>
      <button
        type="button"
        aria-expanded={expanded}
        onClick={onToggle}
        className="flex w-full cursor-pointer items-center gap-2 rounded-[9px] border-0 bg-transparent px-2 py-1.5 text-left font-sans text-[13px] outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span
          aria-hidden
          className={cn(
            "grid size-4 shrink-0 place-items-center rounded-full",
            gate.status === "rejected"
              ? "bg-muted text-muted-foreground"
              : "bg-success/15 text-success",
          )}
        >
          {gate.status === "rejected" ? <X size={10} /> : <Check size={10} />}
        </span>
        <span className="min-w-0 flex-1 truncate font-medium">{gate.action}</span>
        <span className="hidden shrink-0 text-muted-foreground @min-[420px]:inline">
          {gate.agent}
        </span>
        <span className="shrink-0 text-muted-foreground">
          {gateStatusName[gate.status]}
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
      {expanded && <DecidedDetail gate={gate} />}
    </>
  );
}
function DecidedList({
  gates,
  open,
  onToggle,
}: {
  gates: readonly ApprovalGate[];
  open: ReadonlySet<string>;
  onToggle: (id: string) => void;
}) {
  if (!gates.length) return null;
  return (
    <div className="mt-1">
      <div className="px-1 text-[10.5px] leading-4 font-medium tracking-wide text-muted-foreground uppercase">
        已决定
      </div>
      <ul className="m-0 mt-1 grid list-none gap-1 p-0">
        {gates.map((gate) => (
          <li key={gate.id}>
            <DecidedRow
              gate={gate}
              expanded={open.has(gate.id)}
              onToggle={() => onToggle(gate.id)}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
function GateStackView({ stack, live }: { stack: ReturnType<typeof useGateStack>; live: boolean }) {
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
interface LocalDecision {
  status: GateStatus;
  note?: string;
}
const decisionName: Record<GateDecision, string> = {
  approved: "已批准",
  edited: "已修改并批准",
  rejected: "已拒绝",
};
function useGateDecisions(input: ApprovalGatesProps) {
  const { gates, onDecide } = input;
  const [decisions, setDecisions] = useState<Record<string, LocalDecision>>({});
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [announce, setAnnounce] = useState("");
  const merged: ApprovalGate[] = gates.map((gate) => ({ ...gate, ...decisions[gate.id] }));
  const open = merged.filter((gate) => gate.status === "open");
  const decided = merged.filter((gate) => gate.status !== "open");
  function decide(gate: ApprovalGate, decision: GateDecision, value?: string) {
    setDecisions((prev) => ({
      ...prev,
      [gate.id]: { status: decision, note: value ?? prev[gate.id]?.note },
    }));
    setEditing(null);
    setAnnounce(
      `${decisionName[decision]}：${gate.action}，剩余 ${Math.max(0, open.length - 1)} 个请求`,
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
  return {
    merged,
    open,
    decided,
    editing,
    draft,
    announce,
    setEditing,
    setDraft,
    decide,
    startEdit,
  };
}
function useGateNavigation(open: readonly ApprovalGate[], root: RefObject<HTMLDivElement | null>) {
  const [page, setPage] = useState(0);
  const index = Math.min(page, Math.max(0, open.length - 1));
  const current = open[index];
  const currentId = current?.id;
  useEffect(() => {
    root.current
      ?.querySelector<HTMLButtonElement>("[data-gate-approve]")
      ?.focus({ preventScroll: true });
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- 只在当前请求变化后聚焦新卡片的批准按钮；root 为稳定引用
  }, [currentId]);
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const key = (event: KeyboardEvent) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (open.length < 2) return;
      event.preventDefault();
      setPage((value) =>
        Math.min(open.length - 1, Math.max(0, value + (event.key === "ArrowRight" ? 1 : -1))),
      );
    };
    element.addEventListener("keydown", key);
    return () => element.removeEventListener("keydown", key);
  }, [open.length, root]);
  const move = (delta: number) => setPage(Math.min(open.length - 1, Math.max(0, index + delta)));
  return { index, current, move };
}
function useGateExpanded() {
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  function toggle(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  return { expanded, toggle };
}
function useGateStack(input: ApprovalGatesProps, root: RefObject<HTMLDivElement | null>) {
  const decisions = useGateDecisions(input);
  const navigation = useGateNavigation(decisions.open, root);
  const list = useGateExpanded();
  return { ...decisions, ...navigation, ...list };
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
function GateSummary(input: {
  title: string;
  task?: string;
  waiting: number;
  decided: number;
  total: number;
  run: string;
  live: boolean;
}) {
  const { title, task, waiting, decided, total, run, live } = input;
  const instance = useId();
  return (
    <section className={cn(gatePanel, "px-4 pt-3 pb-3.5")} aria-label={`${title} ${instance}`}>
      <div className="flex items-center gap-2">
        <span
          aria-hidden
          className="grid size-[18px] place-items-center rounded-[5px] bg-muted-foreground/15 text-muted-foreground"
        >
          <Lock size={11} />
        </span>
        <h2 className="m-0 shrink-0 text-[13px] leading-5 font-semibold">{title}</h2>
        {task && (
          <span
            className="min-w-0 flex-1 truncate text-[12.5px] text-muted-foreground"
            title={task}
          >
            {task}
          </span>
        )}
        <span data-slot="gate-pill" className={gatePill}>
          <span aria-hidden className="size-1.5 rounded-full bg-current" />
          {waiting || live ? "等待你确认" : "已结束"}
        </span>
      </div>
      <div className="mt-2.5 grid grid-cols-[1fr_1fr_2.5fr] gap-3">
        <Stats label="等待你确认" value={String(waiting)} />
        <Stats label="已决定" value={`${decided}/${total}`} />
        <Stats label="运行" value={run} muted={!live && !waiting} />
      </div>
    </section>
  );
}
function GateHolds({ holds }: { holds?: readonly string[] }) {
  if (!holds?.length) return null;
  return (
    <div className="flex min-w-0 items-center gap-1.5 px-1 text-[12px] text-warning">
      <Lock aria-hidden size={12} />
      <span className="min-w-0 wrap-anywhere">
        {holds.length === 1
          ? `等待 1 步：${holds[0]}`
          : `等待 ${holds.length} 步：${holds.join("、")}`}
      </span>
    </div>
  );
}
function GatePager({
  index,
  count,
  onMove,
}: {
  index: number;
  count: number;
  onMove: (delta: number) => void;
}) {
  if (count < 2) return null;
  const button =
    "grid size-6 cursor-pointer place-items-center rounded-md border-0 bg-transparent text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-40";
  return (
    <div className="flex shrink-0 items-center gap-0.5 text-[12px] text-muted-foreground">
      <button
        type="button"
        aria-label="上一个请求"
        onClick={() => onMove(-1)}
        disabled={index === 0}
        className={button}
      >
        <ChevronLeft size={13} />
      </button>
      <span className="tabular-nums">
        {index + 1} / {count}
      </span>
      <button
        type="button"
        aria-label="下一个请求"
        onClick={() => onMove(1)}
        disabled={index === count - 1}
        className={button}
      >
        <ChevronRight size={13} />
      </button>
    </div>
  );
}
function runText(open: number, live: boolean, steps: number) {
  if (open) return `暂停 – ${steps} 步等待 ${open} 个审批`;
  return live ? "运行中" : "已完成";
}
export function ApprovalGates(input: ApprovalGatesProps) {
  const { task, live = false, title = "审批", className } = input;
  const root = useRef<HTMLDivElement | null>(null);
  const stack = useGateStack(input, root);
  const steps = stack.open.reduce((sum, gate) => sum + (gate.holds?.length ?? 0), 0);
  return (
    <div ref={root} data-slot="approval-gates" className={cn(approvalGatesVariants, className)}>
      <style>{gateMotion}</style>
      <GateSummary
        title={title}
        task={task}
        waiting={stack.open.length}
        decided={stack.decided.length}
        total={stack.merged.length}
        run={runText(stack.open.length, live, steps)}
        live={live}
      />
      <GateStackView stack={stack} live={live} />
      <DecidedList gates={stack.decided} open={stack.expanded} onToggle={stack.toggle} />
      <output aria-live="polite" className="sr-only">
        {stack.announce}
      </output>
    </div>
  );
}
