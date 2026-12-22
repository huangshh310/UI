// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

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
import { ArrowRight, ArrowUp, Bot, ChevronLeft, ChevronRight, GitFork } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  type RefObject,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const decisionTreeVariants =
  "@container/tree mx-auto box-border w-full max-w-[756px] min-w-0 font-sans text-[13px] leading-[18px] text-card-foreground [&_*]:box-border";
export const branchAction =
  "m-0 inline-flex cursor-pointer appearance-none items-center gap-2 rounded-md border-0 bg-transparent p-1 text-left font-sans text-[13px] leading-[18px] text-inherit outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-default";
export const branchBox = "relative min-w-0 rounded-lg bg-card shadow-xs ring-1 ring-border/60";
export const branchLine =
  "relative grid min-w-0 grid-cols-[minmax(0,1fr)] items-center gap-2 @min-[640px]/tree:grid-cols-[minmax(0,184px)_minmax(0,1fr)] @min-[640px]/tree:gap-6";
export const branchKey =
  "inline-grid size-4 shrink-0 place-items-center rounded-sm bg-foreground/6 font-sans text-[10.5px] leading-4 font-medium text-muted-foreground";
export const branchIcon =
  "grid size-[18px] shrink-0 place-items-center overflow-hidden rounded-sm bg-card shadow-xs ring-1 ring-border [&_svg]:size-3";
export const branchPick = "text-[11.5px] leading-[14px] font-normal text-trail-strong";
export type TreeDecisionText =
  string | readonly (string | { text: string; note: string; source?: string })[];

export interface TreeDecisionOption {
  label: string;
  icon?: ReactNode;
  effects?: readonly TreeDecisionText[];
  apps?: readonly ReactNode[];
  pick?: boolean;
  next?: TreeQuestion;
}

export interface TreeQuestion {
  question: string;
  options: readonly TreeDecisionOption[];
}

export interface DecisionTreeItem extends TreeQuestion {
  id: string;
  agent: string;
  context?: string;
  model?: string;
  icon?: ReactNode;
  risk?: "high" | "medium" | "low";
}

export type TreeDecision = DecisionTreeItem;

export type DecisionTreeData = readonly DecisionTreeItem[];

export type TreeDecisionChoice =
  { index: number; option: TreeDecisionOption; path?: readonly number[] } | { other: string };

export interface DecisionTreeHandle {
  hover: (index: number | null) => void;
  choose: (index: number) => void;
  setOther: (text: string) => void;
  send: () => void;
  next: () => void;
  previous: () => void;
  peek: () => void;
}

export interface DecisionTreeLabels extends DataStateLabels {
  title: string;
  waitingCount: (count: number) => string;
  pagerPosition: (current: number, total: number) => string;
  previousDecision: string;
  nextDecision: string;
  riskHigh: string;
  riskMedium: string;
  agentPick: string;
  agentNote: string;
  followUpCount: (count: number) => string;
  otherTrigger: string;
  otherAria: string;
  otherPlaceholder: string;
  send: string;
  sending: string;
  sentReceipt: (name: string) => string;
  submitError: string;
  hintPick: string;
  hintThen: string;
  hintNext: string;
  allResolved: string;
}

export interface DecisionTreeBaseProps
  extends Omit<ComponentProps<"div">, "ref" | "children" | "title">, DataStatusProps {
  title?: ReactNode;
  activeId?: string;
  defaultActiveId?: string;
  onActiveIdChange?: (id: string) => void;
  onChoose?: (
    decision: DecisionTreeItem,
    choice: TreeDecisionChoice,
  ) => string | void | Promise<string | void>;
  ref?: Ref<DecisionTreeHandle>;
  allowOther?: boolean;
  labels?: Partial<DecisionTreeLabels>;
}

export type DecisionTreeProps<TSource = DecisionTreeData> = DecisionTreeBaseProps &
  DataSourceProps<DecisionTreeData, TSource>;
interface Notes {
  flag?: string;
  note: (id?: string) => void;
  labels: DecisionTreeLabels;
}

function Consequence({ line, flag, note, labels }: { line: TreeDecisionText } & Notes) {
  const uid = useId();
  if (typeof line === "string") return <span>{line}</span>;
  return (
    <span>
      {line.map((item, i) => {
        if (typeof item === "string") return item;
        const id = uid + "-" + i;
        return (
          <span key={id} className="relative">
            <button
              type="button"
              data-tree-note={id}
              aria-describedby={id}
              onMouseEnter={() => note(id)}
              onMouseLeave={() => note()}
              onFocus={() => note(id)}
              onBlur={() => note()}
              onClick={() => note(id)}
              className={cn(
                branchAction,
                "relative inline rounded-sm bg-warning/10 px-0.5 py-0 text-xs leading-[17px] text-warning hover:bg-warning/15",
              )}
            >
              {item.text}
            </button>
            <span
              role="tooltip"
              id={id}
              hidden={flag !== id}
              className="absolute bottom-full left-0 z-(--ui-z-tooltip) mb-1 w-48 max-w-[66cqw] rounded-lg bg-popover p-3 text-popover-foreground shadow-lg ring-1 ring-border @min-[640px]/tree:-left-12"
            >
              <strong className="block text-warning">{labels.agentNote}</strong>
              {item.note}
              {item.source && (
                <span className="mt-1 block text-muted-foreground">{item.source}</span>
              )}
            </span>
          </span>
        );
      })}
    </span>
  );
}

interface BranchProps extends Notes {
  option: TreeDecisionOption;
  index: number;
  select: (i: number, child?: number) => void;
  active: number | null;
  selected?: number;
  hover: (i: number | null) => void;
  busy: boolean;
}

function Branch(props: BranchProps) {
  const { option, index, active, hover, select, busy, selected, labels } = props;
  const chosen = selected === index;
  const lit = active === index || chosen;
  return (
    <div
      className={branchLine}
      data-slot="decision-tree-branch"
      data-tree-branch=""
      data-pick={option.pick || undefined}
      data-selected-branch={chosen || undefined}
      onMouseEnter={() => hover(index)}
      onMouseLeave={() => hover(null)}
      onFocus={() => hover(index)}
      onBlur={() => hover(null)}
    >
      <button
        type="button"
        disabled={busy}
        data-tree-option=""
        aria-keyshortcuts={selected === undefined ? String(index + 1) : undefined}
        aria-pressed={option.next ? chosen : undefined}
        onClick={() => select(index)}
        className={cn(
          branchAction,
          branchBox,
          "items-start px-3 py-[9px] font-medium hover:bg-card",
          option.pick && "shadow-sm ring-trail/25",
          lit && "shadow-md shadow-trail/20 ring-trail/40",
        )}
      >
        <span aria-hidden className={cn(branchKey, "mt-px")}>
          {index + 1}
        </span>
        <span className="grid min-w-0 gap-0.5">
          <Label option={option} />
          {option.pick && <span className={branchPick}>{labels.agentPick}</span>}
        </span>
      </button>
      <BranchPreview {...props} />
    </div>
  );
}

function BranchPreview(props: BranchProps) {
  const { option } = props;
  return option.next ? (
    <FollowUp {...props} />
  ) : option.effects?.length ? (
    <div
      data-tree-target=""
      className="ml-[18px] min-w-0 justify-self-start rounded-lg bg-foreground/[0.025] px-3 py-[9px] ring-1 ring-border @min-[640px]/tree:ml-0"
    >
      <Effects option={option} flag={props.flag} note={props.note} labels={props.labels} />
    </div>
  ) : null;
}

interface OtherProps {
  index: number;
  input: RefObject<HTMLTextAreaElement | null>;
  other?: string;
  busy: boolean;
  labels: DecisionTreeLabels;
  edit: (v: string) => void;
  send: () => void;
}

function Instruction({ index, input, other, busy, labels, edit, send }: OtherProps) {
  return (
    <div className={branchLine} data-slot="decision-tree-other" data-tree-branch="">
      {other === undefined ? (
        <button
          type="button"
          disabled={busy}
          className={cn(
            branchAction,
            "justify-self-start rounded-lg px-3 py-[9px] text-muted-foreground ring-1 ring-foreground/10 ring-inset @min-[640px]/tree:justify-self-stretch",
          )}
          aria-keyshortcuts={String(index + 1)}
          onClick={() => edit("")}
        >
          <span aria-hidden className={branchKey}>
            {index + 1}
          </span>
          {labels.otherTrigger}
        </button>
      ) : (
        <div
          className={cn(
            branchBox,
            "flex items-end gap-1 p-2 focus-within:ring-2 focus-within:ring-ring @min-[640px]/tree:col-span-2",
          )}
        >
          <textarea
            rows={2}
            ref={input}
            disabled={busy}
            aria-label={labels.otherAria}
            value={other}
            onChange={(e) => edit(e.target.value)}
            className="m-0 w-full min-w-0 resize-none border-0 bg-transparent p-0 font-[inherit] text-inherit outline-none [field-sizing:content]"
            placeholder={labels.otherPlaceholder}
          />
          <button
            type="button"
            aria-label={labels.send}
            disabled={busy || !other.trim()}
            className={cn(branchAction, "bg-primary text-primary-foreground hover:bg-primary/90")}
            onClick={send}
          >
            <ArrowUp size={15} />
          </button>
        </div>
      )}
    </div>
  );
}

function Effects({ option, ...notes }: { option: TreeDecisionOption } & Notes) {
  if (!option.effects?.length) return null;
  return (
    <div className="flex min-w-0 items-center gap-2.5 text-xs leading-[17px] text-muted-foreground">
      <div className="grid min-w-0 gap-px [overflow-wrap:anywhere]">
        {option.effects.map((line, i) => (
          <Consequence key={i} line={line} {...notes} />
        ))}
      </div>
      {!!option.apps?.length && (
        <span aria-hidden className="flex shrink-0 -space-x-[3px]">
          {option.apps.map((app, i) => (
            <span className={cn(branchIcon, "size-5 rounded-md")} key={i}>
              {app}
            </span>
          ))}
        </span>
      )}
    </div>
  );
}

function Label({ option }: { option: TreeDecisionOption }) {
  return (
    <span className="flex min-w-0 items-center gap-[7px] [overflow-wrap:anywhere]">
      {option.icon && (
        <span aria-hidden className={branchIcon}>
          {option.icon}
        </span>
      )}
      <span>{option.label}</span>
    </span>
  );
}

function ChildBranch({
  child,
  i,
  parent,
}: {
  child: TreeDecisionOption;
  i: number;
  parent: BranchProps;
}) {
  const { select, index, selected, busy, flag, note, labels } = parent;
  const open = index === selected;
  return (
    <div
      data-child-card=""
      data-pick={child.pick || undefined}
      className={cn(
        branchBox,
        "grid max-w-full gap-0.5 px-2.5 pt-1.5 pb-[7px] hover:ring-trail/40 focus-within:ring-trail/40",
        child.pick && "ring-trail/25",
      )}
    >
      <button
        type="button"
        data-tree-child=""
        disabled={busy}
        onClick={() => select(index, i)}
        aria-keyshortcuts={open ? String(i + 1) : undefined}
        className={cn(
          branchAction,
          "flex-wrap gap-y-0.5 p-0 font-medium after:absolute after:inset-0 after:rounded-lg hover:bg-transparent",
        )}
      >
        {open && (
          <span aria-hidden className={branchKey}>
            {i + 1}
          </span>
        )}
        <Label option={child} />
        {child.pick && <span className={branchPick}>{labels.agentPick}</span>}
      </button>
      <Effects option={child} flag={flag} note={note} labels={labels} />
    </div>
  );
}

function FollowUp(props: BranchProps) {
  const { option, index, selected, labels } = props;
  const next = option.next!;
  const open = selected === index;
  return (
    <div className="ml-[18px] grid min-w-0 justify-items-start gap-2 @min-[640px]/tree:ml-0">
      <div
        data-tree-target=""
        className={cn(
          branchBox,
          "px-2.5 py-1.5 text-[12.5px] leading-[17px] font-medium [overflow-wrap:anywhere]",
        )}
      >
        {next.question}
        {!open && (
          <span className="ml-1.5 font-normal text-muted-foreground @min-[640px]/tree:hidden">
            {labels.followUpCount(next.options.length)}
          </span>
        )}
      </div>
      <div
        className={cn(
          "min-w-0 justify-items-start gap-1.5 pl-[22px] @min-[640px]/tree:grid",
          open ? "grid" : "hidden",
        )}
      >
        {next.options.map((child, i) => (
          <ChildBranch key={child.label} child={child} i={i} parent={props} />
        ))}
      </div>
    </div>
  );
}
interface TreeLink {
  d: string;
  branch: number;
  pick: boolean;
}

function elbow(x: number, y: number, endX: number, endY: number, vertical: boolean) {
  const delta = endY - y;
  const radius = Math.min(7, (endX - x) / 2, Math.abs(delta) / 2);
  const turn = Math.sign(delta) * radius;
  const middle = (x + endX) / 2;
  const start = vertical
    ? `M${x} ${y}`
    : `M${x} ${y} H${middle - radius} q${radius} 0 ${radius} ${turn}`;
  return `${start} V${endY - turn} q0 ${turn} ${radius} ${turn} H${endX}`;
}

function treeRoutes(tree: HTMLElement) {
  const origin = tree.getBoundingClientRect();
  const root = tree.querySelector("[data-tree-root]")!.getBoundingClientRect();
  const routes: TreeLink[] = [];
  function link(from: DOMRect, to: DOMRect, branch: number, pick: boolean, inset?: number) {
    if (!to.width) return;
    const x = (inset === undefined ? from.right : from.left + inset) - origin.left;
    const y = (inset === undefined ? from.top + from.height / 2 : from.bottom) - origin.top;
    routes.push({
      branch,
      pick,
      d: elbow(
        x,
        y,
        to.left - origin.left,
        to.top + to.height / 2 - origin.top,
        inset !== undefined,
      ),
    });
  }
  tree.querySelectorAll<HTMLElement>("[data-tree-branch]").forEach((row, index) => {
    const option = row.firstElementChild!.getBoundingClientRect();
    const narrow = option.left < root.right;
    const pick = row.hasAttribute("data-pick");
    link(root, option, index, pick, narrow ? 18 : undefined);
    const target = row.querySelector("[data-tree-target]")?.getBoundingClientRect();
    if (!target) return;
    link(option, target, index, pick, narrow ? 16 : undefined);
    row
      .querySelectorAll("[data-child-card]")
      .forEach((child) =>
        link(
          target,
          child.getBoundingClientRect(),
          index,
          pick && child.hasAttribute("data-pick"),
          14,
        ),
      );
  });
  return routes;
}

function TreeLines({ active, selected }: { active: number | null; selected?: number }) {
  const svg = useRef<SVGSVGElement>(null);
  const [links, setLinks] = useState<TreeLink[]>([]);
  useLayoutEffect(() => {
    const tree = svg.current!.parentElement!;
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setLinks(treeRoutes(tree)));
    observer.observe(tree);
    tree
      .querySelectorAll(
        "[data-tree-root],[data-tree-branch],[data-tree-target],[data-child-card],[data-tree-option]",
      )
      .forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);
  return (
    <svg
      ref={svg}
      aria-hidden
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
      fill="none"
      stroke="currentColor"
    >
      {links.map(({ branch, pick, d }, i) => (
        <path
          key={i}
          d={d}
          className={cn(
            "transition-colors duration-(--ui-duration-normal) motion-reduce:transition-none",
            active === null
              ? pick
                ? "text-trail/45"
                : "text-foreground/10"
              : active === branch
                ? "text-trail/60"
                : "text-foreground/5",
            selected !== undefined && selected !== branch && "hidden",
          )}
        />
      ))}
    </svg>
  );
}
function RiskBadge({
  risk,
  labels,
}: {
  risk?: DecisionTreeItem["risk"];
  labels: DecisionTreeLabels;
}) {
  const text = risk === "high" ? labels.riskHigh : risk === "medium" ? labels.riskMedium : "";
  if (!text) return null;
  return (
    <span
      className={cn(
        "absolute bottom-full left-0.5 mb-1.5 rounded-sm px-[7px] text-[11.5px] leading-5 font-medium",
        risk === "high" ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning",
      )}
    >
      {text}
    </span>
  );
}

function QuestionCard({
  decision,
  question,
  labels,
}: {
  decision: DecisionTreeItem;
  question: string;
  labels: DecisionTreeLabels;
}) {
  const { risk, model, context, agent, icon } = decision;
  return (
    <div
      data-slot="decision-tree-question"
      data-tree-root=""
      className={cn(branchBox, "px-4 pt-3.5 pb-[15px] [overflow-wrap:anywhere]")}
    >
      <RiskBadge risk={risk} labels={labels} />
      <div className="mb-2.5 flex items-center gap-2.5">
        <span
          aria-hidden
          className="grid size-7 shrink-0 place-items-center rounded-md bg-card shadow-xs ring-1 ring-border"
        >
          {icon ?? <Bot size={15} />}
        </span>
        <div className="grid min-w-0 gap-px">
          <span className="truncate font-medium">{agent}</span>
          {model && (
            <span className="truncate text-xs leading-4 text-muted-foreground">{model}</span>
          )}
        </div>
      </div>
      <strong className="block text-[13.5px] leading-5 font-medium text-balance @min-[640px]/tree:max-w-[18ch]">
        {question}
      </strong>
      {context && (
        <div className="mt-1.5 text-xs leading-[17px] text-pretty text-muted-foreground">
          {context}
        </div>
      )}
    </div>
  );
}

interface TreeNavProps {
  titleId: string;
  title: ReactNode;
  showCount: boolean;
  count: number;
  index: number;
  step: (n: number) => void;
  busy: boolean;
  labels: DecisionTreeLabels;
}

function TreePager({ count, index, labels }: Pick<TreeNavProps, "count" | "index" | "labels">) {
  return (
    <span className="order-last flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          aria-hidden
          className={cn("size-[5px] rounded-full bg-foreground/15", i === index && "bg-foreground")}
        />
      ))}
      <span className="sr-only @min-[420px]/tree:not-sr-only @min-[420px]/tree:ml-1.5">
        {labels.pagerPosition(index + 1, count)}
      </span>
    </span>
  );
}

function TreeNav(p: TreeNavProps) {
  const arrow = cn(
    branchAction,
    "size-6 justify-center opacity-0 group-hover/nav:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100",
  );
  return (
    <div data-slot="decision-tree-nav" className="group/nav flex h-5 items-center gap-2">
      <GitFork aria-hidden size={16} className="rotate-90 text-trail" />
      <span id={p.titleId} className="truncate font-medium">
        {p.title}
      </span>
      {p.showCount && (
        <span className="mr-auto truncate text-xs text-muted-foreground @max-[310px]/tree:sr-only">
          {p.labels.waitingCount(p.count)}
        </span>
      )}
      {p.showCount && p.count > 1 && (
        <>
          <button
            type="button"
            disabled={p.busy}
            className={cn(arrow, "ml-auto shrink-0")}
            aria-label={p.labels.previousDecision}
            onClick={() => p.step(-1)}
          >
            <ChevronLeft size={15} />
          </button>
          <TreePager count={p.count} index={p.index} labels={p.labels} />
          <button
            type="button"
            disabled={p.busy}
            className={cn(arrow, "-ml-1 shrink-0")}
            aria-label={p.labels.nextDecision}
            onClick={() => p.step(1)}
          >
            <ChevronRight size={15} />
          </button>
        </>
      )}
    </div>
  );
}

function TreeHint({
  nested,
  total,
  count,
  labels,
}: {
  nested: boolean;
  total: number;
  count: number;
  labels: DecisionTreeLabels;
}) {
  return (
    <div className="mt-3 flex h-5 items-center gap-1.5 text-xs text-muted-foreground @min-[640px]/tree:mt-4">
      {nested ? labels.hintThen : labels.hintPick}
      <kbd className={branchKey}>1</kbd>–<kbd className={branchKey}>{total}</kbd>
      {!nested && count > 1 && (
        <>
          · {labels.hintNext}
          <kbd className={branchKey}>
            <ArrowRight aria-hidden size={11} />
          </kbd>
        </>
      )}
    </div>
  );
}
export const DEFAULT_DECISION_TREE_LABELS: DecisionTreeLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无待处理决策",
  title: "待决策项",
  waitingCount: (count) => `${count} 项待处理`,
  pagerPosition: (current, total) => `${current} / ${total}`,
  previousDecision: "上一项决策",
  nextDecision: "下一项决策",
  riskHigh: "高风险",
  riskMedium: "中风险",
  agentPick: "推荐方案",
  agentNote: "智能体说明",
  followUpCount: (count) => `${count} 个选项`,
  otherTrigger: "自定义指令…",
  otherAria: "输入自定义指令",
  otherPlaceholder: "告诉智能体你想改用什么处理方式…",
  send: "发送",
  sending: "发送中…",
  sentReceipt: (name) => `${name} · 已发送`,
  submitError: "发送失败，请重试。",
  hintPick: "选择分支",
  hintThen: "继续选择",
  hintNext: "下一项",
  allResolved: "全部决策已处理完成",
};

interface Receipt {
  name: string;
  answer?: string;
}

interface UseQueueOptions {
  decisions: readonly DecisionTreeItem[];
  activeId?: string;
  defaultActiveId?: string;
  onActiveIdChange?: (id: string) => void;
}

function useQueue({ decisions, activeId, defaultActiveId, onActiveIdChange }: UseQueueOptions) {
  const [order, setOrder] = useState(() => decisions.map((d) => d.id));
  const [removed, mark] = useState<string[]>([]);
  const current = new Map(decisions.map((d) => [d.id, d]));
  const kept = removed.filter((id) => current.has(id));
  if (kept.length !== removed.length) mark(kept);
  const ids = order.filter((id) => current.has(id) && !removed.includes(id));
  for (const id of current.keys()) if (!removed.includes(id) && !ids.includes(id)) ids.push(id);
  if (ids.length !== order.length || ids.some((id, i) => id !== order[i])) setOrder(ids);
  const [innerKey, setInnerKey] = useState<string | undefined>(defaultActiveId);
  const selectedKey = activeId ?? innerKey;
  const index = Math.max(0, ids.indexOf(selectedKey ?? ""));
  const id = ids[index];
  function step(by: number) {
    if (ids.length === 0) return;
    const nextId = ids[(index + by + ids.length) % ids.length];
    if (nextId === undefined) return;
    if (activeId === undefined) setInnerKey(nextId);
    onActiveIdChange?.(nextId);
  }
  function done(completed: string) {
    mark((old) => [...old, completed]);
  }
  return {
    decision: id === undefined ? undefined : current.get(id),
    count: ids.length,
    index,
    step,
    done,
  };
}

function useSubmit(
  decision: DecisionTreeItem | undefined,
  choose: DecisionTreeBaseProps["onChoose"],
  submitErrorLabel: string,
  done: (id: string) => void,
) {
  const [busy, wait] = useState(false);
  const lock = useRef(false);
  const [receipt, record] = useState<Receipt>();
  const [error, report] = useState("");
  async function submit(choice: TreeDecisionChoice) {
    if (!decision || !choose || lock.current) return;
    lock.current = true;
    wait(true);
    report("");
    const name = "other" in choice ? choice.other : choice.option.label;
    try {
      const answer = await choose(decision, choice);
      record({ name, answer: answer || undefined });
      done(decision.id);
    } catch (reason) {
      report(reason instanceof Error ? reason.message : submitErrorLabel);
    } finally {
      lock.current = false;
      wait(false);
    }
  }
  return { busy, receipt, error, submit, clear: () => report("") };
}

interface TreeKeys {
  cancel: () => void;
  step: (n: number) => void;
  peek: () => void;
  choose: (n: number) => void;
  send: () => void;
}

function shortcuts(e: KeyboardEvent<HTMLDivElement>, actions: TreeKeys) {
  if ([e.nativeEvent.isComposing, e.ctrlKey, e.metaKey, e.altKey].includes(true)) return;
  const key = e.key.toLowerCase();
  const field = e.target instanceof HTMLTextAreaElement;
  if (key === "escape") actions.cancel();
  else if (field) {
    if (key !== "enter" || e.shiftKey) return;
    actions.send();
  } else if (key === "f") actions.peek();
  else if (["arrowright", "j"].includes(key)) actions.step(1);
  else if (["arrowleft", "k"].includes(key)) actions.step(-1);
  else if (Number(key) > 0) actions.choose(Number(key) - 1);
  else return;
  e.preventDefault();
}

function resolvePath(decision: DecisionTreeItem | undefined, path: number[]) {
  let question: TreeQuestion | undefined = decision;
  for (const index of path) question = question?.options[index]?.next;
  return question ?? decision;
}

interface UseTreeArgs {
  decisions: readonly DecisionTreeItem[];
  activeId?: string;
  defaultActiveId?: string;
  onActiveIdChange?: (id: string) => void;
  onChoose?: DecisionTreeBaseProps["onChoose"];
  allowOther: boolean;
  submitErrorLabel: string;
}

function useNavigation(args: UseTreeArgs) {
  const queue = useQueue(args);
  const { decision } = queue;
  const [path, setPath] = useState<number[]>([]);
  const controls = useBranchControls();
  const { edit, hover, note } = controls;
  const job = useSubmit(decision, args.onChoose, args.submitErrorLabel, queue.done);
  const question = resolvePath(decision, path.slice(0, -1));
  const [last, remember] = useState(decision?.id);
  if (last !== decision?.id) {
    remember(decision?.id);
    setPath([]);
    edit(undefined);
    hover(null);
    note(undefined);
  }
  function cancel() {
    if (!job.busy) {
      edit(undefined);
      note(undefined);
      hover(null);
      job.clear();
    }
  }
  function step(n: number) {
    if (job.busy) return;
    cancel();
    setPath([]);
    queue.step(n);
  }
  return {
    queue,
    decision,
    path,
    setPath,
    ...controls,
    job,
    question,
    cancel,
    step,
  };
}

function branchOption(branch: TreeQuestion["options"][number] | undefined, child?: number) {
  return child === undefined ? branch : branch?.next?.options[child];
}

function useBranchSelection({
  job,
  question,
  path,
  setPath,
  cancel,
  root,
}: ReturnType<typeof useNavigation>) {
  const request = useRef(false);
  const selected = path.at(-1);
  function select(parent: number, child?: number) {
    if (job.busy || !question) return;
    const branch = question.options[parent];
    const option = branchOption(branch, child);
    if (!option) return;
    cancel();
    const route = path.slice(0, -1);
    route.push(parent);
    if (child !== undefined) route.push(child);
    if (option.next) {
      if (route.length === path.length && selected === parent) {
        setPath(path.slice(0, -1));
        return;
      }
      request.current = true;
      setPath(route);
      return;
    }
    const index = route[route.length - 1]!;
    void job.submit(route.length > 1 ? { option, index, path: route } : { option, index });
  }
  useEffect(() => {
    if (request.current) {
      root.current
        ?.querySelector<HTMLButtonElement>("[data-selected-branch] [data-tree-child]")
        ?.focus();
      request.current = false;
    }
  });
  return { select, selected };
}

function useTree(args: UseTreeArgs, handleRef?: DecisionTreeBaseProps["ref"]) {
  const { allowOther, onChoose } = args;
  const canOther = allowOther && Boolean(onChoose);
  const state = useNavigation(args);
  const { job, question, edit, input, root, path, setPath, cancel, hover, step, peek } = state;
  const { select, selected } = useBranchSelection(state);
  function choose(index: number) {
    if (job.busy || !question) return;
    if (selected !== undefined) select(selected, index);
    else if (canOther && index === question.options.length) edit("");
    else select(index);
  }
  function escape() {
    if (job.busy) return;
    if (state.other === undefined && !state.flag && selected !== undefined) {
      setPath(path.slice(0, -1));
      root.current?.querySelectorAll<HTMLButtonElement>("[data-tree-option]")[selected]?.focus();
    }
    cancel();
  }
  function send() {
    const text = input.current?.value.trim();
    if (text) void job.submit({ other: text });
  }

  useImperativeHandle(handleRef, () => ({
    hover,
    choose,
    setOther: edit,
    send,
    next: () => step(1),
    previous: () => step(-1),
    peek,
  }));
  const onKeyDownCapture = (e: KeyboardEvent<HTMLDivElement>) =>
    shortcuts(e, { cancel: escape, step, peek, send, choose });

  return { ...state, canOther, select, selected, send, onKeyDownCapture };
}

function useBranchControls() {
  const [other, edit] = useState<string>();
  const [active, hover] = useState<number | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [flag, note] = useState<string>();
  useEffect(() => {
    if (other !== undefined) input.current?.focus();
  }, [other]);
  function peek() {
    const flags = Array.from(
      root.current?.querySelectorAll<HTMLButtonElement>("[data-tree-note]") ?? [],
    ).filter(
      (button) => !button.checkVisibility || button.checkVisibility({ visibilityProperty: true }),
    );
    const current = flags.findIndex((n) => n.dataset.treeNote === flag);
    const next = flags[(current + 1) % flags.length];
    next?.focus();
    note(next?.dataset.treeNote);
  }
  return { other, edit, active, hover, input, root, flag, note, peek };
}
const NO_DECISIONS: readonly DecisionTreeItem[] = [];

function stripTreeProps<TSource>(raw: DecisionTreeProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    activeId: _activeId,
    defaultActiveId: _defaultActiveId,
    onActiveIdChange: _onActiveIdChange,
    onChoose: _onChoose,
    ref: _ref,
    allowOther: _allowOther,
    labels: _labels,
    className: _className,
    ...rest
  } = raw;
  return rest;
}

type TreeState = ReturnType<typeof useTree>;

function TreeBranchesList({
  state,
  labels,
  hasNext,
}: {
  state: TreeState;
  labels: DecisionTreeLabels;
  hasNext: boolean;
}) {
  const { question, job, canOther } = state;
  if (!question) return null;
  return (
    <div
      data-slot="decision-tree-branches"
      className={cn(
        "grid min-w-0 gap-3.5 pl-[26px] @min-[640px]/tree:pl-0",
        hasNext && "[&>[data-tree-branch]:not([data-selected-branch])]:invisible",
      )}
    >
      {question.options.map((option, index) => (
        <Branch
          key={index}
          {...state}
          busy={job.busy}
          option={option}
          index={index}
          labels={labels}
        />
      ))}
      {canOther && (
        <Instruction {...state} busy={job.busy} index={question.options.length} labels={labels} />
      )}
    </div>
  );
}

function TreeBody({ state, labels }: { state: TreeState; labels: DecisionTreeLabels }) {
  const { decision, question, active, selected, path, canOther } = state;
  const reduced = useReducedMotion();
  if (!decision || !question) {
    return (
      <p
        data-slot="decision-tree-resolved"
        className="m-0 py-6 text-center text-xs text-muted-foreground"
      >
        {labels.allResolved}
      </p>
    );
  }
  const next = selected === undefined ? undefined : question.options[selected]?.next;
  return (
    <div data-slot="decision-tree-body" className="pt-10 pb-2 @min-[640px]/tree:pt-11">
      <motion.div
        key={decision.id + ":" + path.slice(0, -1).join("/")}
        initial={reduced ? false : { opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative grid min-w-0 grid-cols-[minmax(0,1fr)] items-center gap-x-7 gap-y-[18px] @min-[640px]/tree:grid-cols-[27%_minmax(0,1fr)]"
      >
        <TreeLines active={selected ?? active} selected={selected} />
        <QuestionCard decision={decision} question={question.question} labels={labels} />
        <TreeBranchesList state={state} labels={labels} hasNext={Boolean(next)} />
      </motion.div>
      <TreeHint
        nested={Boolean(next)}
        total={next ? next.options.length : question.options.length + Number(canOther)}
        count={state.queue.count}
        labels={labels}
      />
    </div>
  );
}

function TreeFooter({ job, labels }: { job: TreeState["job"]; labels: DecisionTreeLabels }) {
  return (
    <>
      {job.error && (
        <div role="alert" data-slot="decision-tree-error" className="mt-3 text-destructive">
          {job.error}
        </div>
      )}
      <output
        data-slot="decision-tree-receipt"
        className="block text-xs text-muted-foreground not-empty:mt-3"
      >
        {job.busy
          ? labels.sending
          : job.receipt && (
              <>
                <span>{labels.sentReceipt(job.receipt.name)}</span>
                <span className="mt-1 block text-card-foreground">{job.receipt.answer}</span>
              </>
            )}
      </output>
    </>
  );
}

function TreeDataRegion({
  raw,
  status,
  state,
  labels,
}: {
  raw: DecisionTreeBaseProps;
  status: DataStatus;
  state: TreeState;
  labels: DecisionTreeLabels;
}) {
  return (
    <div className={cn(status !== "success" && "mt-4")}>
      <DataState
        status={status}
        error={raw.error}
        onRetry={raw.onRetry}
        loadingState={raw.loadingState}
        emptyState={raw.emptyState}
        errorState={raw.errorState}
        labels={labels}
        skeletonRows={4}
      >
        <TreeBody state={state} labels={labels} />
      </DataState>
    </div>
  );
}

export function DecisionTree<TSource = DecisionTreeData>(raw: DecisionTreeProps<TSource>) {
  const { ref, ...withoutRef } = raw;
  const decisions = useAdaptedData(raw) ?? NO_DECISIONS;
  const status = resolveDataStatus(raw.status, decisions.length === 0);
  const labels = useMemo(() => ({ ...DEFAULT_DECISION_TREE_LABELS, ...raw.labels }), [raw.labels]);
  const titleId = useId();
  const state = useTree(
    {
      decisions,
      activeId: raw.activeId,
      defaultActiveId: raw.defaultActiveId,
      onActiveIdChange: raw.onActiveIdChange,
      onChoose: raw.onChoose,
      allowOther: raw.allowOther ?? true,
      submitErrorLabel: labels.submitError,
    },
    ref,
  );
  const { root, queue, job, step, onKeyDownCapture } = state;
  const settled = status === "success";

  return (
    <div
      {...stripTreeProps(withoutRef)}
      ref={root}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      className={cn(decisionTreeVariants, raw.className)}
      data-slot="decision-tree"
      data-status={status}
      onKeyDownCapture={settled ? onKeyDownCapture : undefined}
    >
      <TreeNav
        {...queue}
        titleId={titleId}
        title={raw.title ?? labels.title}
        showCount={settled}
        step={step}
        busy={job.busy}
        labels={labels}
      />
      <TreeDataRegion raw={raw} status={status} state={state} labels={labels} />
      {settled && <TreeFooter job={job} labels={labels} />}
    </div>
  );
}
