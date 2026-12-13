// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import {
  ChevronLeft,
  ChevronRight,
  CircleDot,
  GitBranch,
  GitMerge,
  GitPullRequest,
  Users,
} from "lucide-react";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

export const issueContainer =
  "@container/issue mx-auto w-full max-w-[360px] min-w-0 font-sans text-xs leading-4 text-muted-foreground [&_*]:box-border";
export const issueSurface =
  "absolute overflow-hidden rounded-xl bg-card shadow-sm ring-1 ring-border";
export const issueArrow =
  "m-0 inline-flex size-7 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-card p-0 text-card-foreground shadow-xs ring-1 ring-border outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:bg-accent motion-reduce:transition-none";
export const issueLevels = {
  urgent: { text: "紧急", bars: 3 },
  high: { text: "高", bars: 3 },
  medium: { text: "中", bars: 2 },
  low: { text: "低", bars: 1 },
};
export interface AgentIssue {
  id: string;
  title: string;
  text?: string;
  icon?: ReactNode;
  color?: string;
  time?: string;
  ref?: { kind: "pr" | "merged" | "branch"; label: string };
  priority?: "urgent" | "high" | "medium" | "low";
  users?: number;
  diff?: { add: number; del: number };
  owner?: { id: string; name: string; color?: string; working?: boolean };
}
export interface AgentIssueStackProps extends Omit<
  ComponentProps<"section">,
  "children" | "onChange"
> {
  issues: readonly AgentIssue[];
  variant?: "stack" | "cycle";
  autoPlay?: boolean;
  interval?: number;
  label?: string;
  onChange?: (issue: AgentIssue, index: number) => void;
}
const issueRefs = { pr: GitPullRequest, merged: GitMerge, branch: GitBranch };
const issueAmounts = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
function IssueTile({ issue }: { issue: AgentIssue }) {
  return (
    <span
      aria-hidden
      className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-primary [&_svg]:size-3.5"
      style={{
        color: issue.color,
        backgroundColor: "color-mix(in srgb,currentColor 12%,transparent)",
      }}
    >
      {issue.icon ?? <CircleDot />}
    </span>
  );
}
function IssueReference({ item }: { item: NonNullable<AgentIssue["ref"]> }) {
  const Icon = issueRefs[item.kind];
  return (
    <span data-issue-ref="" title={item.label} className="inline-flex min-w-0 items-center gap-1">
      <Icon aria-hidden size={12} className="shrink-0" />
      <span className="truncate">{item.label}</span>
    </span>
  );
}
function IssuePriority({ priority }: { priority: NonNullable<AgentIssue["priority"]> }) {
  const { text, bars } = issueLevels[priority];
  return (
    <span className="inline-flex items-center gap-1.5" title={"优先级：" + text}>
      <svg
        aria-hidden
        width="14"
        height="14"
        viewBox="0 0 14 14"
        fill="currentColor"
        className={priority === "urgent" ? "text-destructive" : undefined}
      >
        {[4, 8, 12].map((h, i) => (
          <rect
            key={h}
            x={i * 4.5 + 1}
            y={13 - h}
            width={3.4}
            height={h}
            rx={1}
            opacity={i < bars ? 1 : 0.2}
          />
        ))}
      </svg>
      <span className="sr-only">优先级：</span>
      {text}
    </span>
  );
}
function IssueImpact({ issue }: { issue: AgentIssue }) {
  if (issue.users !== undefined)
    return (
      <span className="inline-flex items-center gap-1" title={"影响 " + issue.users + " 位用户"}>
        <Users size={13} aria-hidden />
        <span className="sr-only">影响用户：</span>
        {issueAmounts.format(issue.users)}
      </span>
    );
  if (!issue.diff) return null;
  const { add, del } = issue.diff;
  return (
    <span className="tabular-nums" title={"新增 " + add + " 行，删除 " + del + " 行"}>
      <span className="sr-only">代码变更：</span>+{issueAmounts.format(add)} −
      {issueAmounts.format(del)}
    </span>
  );
}
function IssueOwner({ owner }: { owner: NonNullable<AgentIssue["owner"]> }) {
  let seed = 5381;
  for (let i = 0; i < owner.id.length; i++) seed = (seed * 33) ^ owner.id.charCodeAt(i);
  const label = owner.name + (owner.working ? " 处理中" : "");
  return (
    <span title={label} className="ml-auto flex min-w-0 items-center gap-1.5">
      <span className="truncate">{label}</span>
      <svg
        aria-hidden
        width="14"
        height="14"
        viewBox="0 0 15 15"
        className="shrink-0 fill-current text-primary"
        style={{ color: owner.color }}
      >
        {Array.from({ length: 9 }, (_, i) => (
          <rect
            key={i}
            x={(i % 3) * 5 + 1}
            y={Math.floor(i / 3) * 5 + 1}
            width="3.5"
            height="3.5"
            rx="0.5"
            opacity={(seed >> i) & 1 ? 1 : 0.25}
            className={cn(
              owner.working &&
                i === Math.abs(seed % 9) &&
                "animate-pulse motion-reduce:animate-none",
            )}
          />
        ))}
      </svg>
    </span>
  );
}
function IssueStrip({ issue }: { issue: AgentIssue }) {
  return (
    <div data-issue-strip="" className="flex h-11 w-full items-center gap-2 px-2.5">
      <IssueTile issue={issue} />
      <span className="min-w-0 flex-1 truncate font-medium text-card-foreground">
        {issue.title}
      </span>
      {issue.ref && (
        <span className="hidden max-w-[32%] min-w-0 @min-[320px]/issue:inline-flex">
          <IssueReference item={issue.ref} />
        </span>
      )}
    </div>
  );
}
function IssueCard({ issue }: { issue: AgentIssue }) {
  return (
    <div className="flex h-[164px] w-full flex-col px-4 py-3.5">
      <div className="flex items-center gap-2">
        <IssueTile issue={issue} />
        {issue.ref && <IssueReference item={issue.ref} />}
        {issue.time && <span className="ml-auto max-w-[45%] shrink-0 truncate">{issue.time}</span>}
      </div>
      <div
        className="mt-2.5 truncate text-sm leading-5 font-medium text-card-foreground"
        title={issue.title}
      >
        {issue.title}
      </div>
      <div className="mt-1 line-clamp-2 text-[13px] leading-5 wrap-anywhere" title={issue.text}>
        {issue.text}
      </div>
      <div className="mt-auto flex items-center gap-2.5 whitespace-nowrap">
        <IssuePriority priority={issue.priority ?? "medium"} />
        <IssueImpact issue={issue} />
        {issue.owner && <IssueOwner owner={issue.owner} />}
      </div>
    </div>
  );
}
interface IssueLayersProps {
  issues: readonly AgentIssue[];
  index: number;
  cycle: boolean;
  reduced: boolean;
}
interface IssueSlideProps {
  issue: AgentIssue;
  label: string;
  offset: number;
  reduced: boolean;
}
function StackLayer({ issue, label, offset, reduced }: IssueSlideProps) {
  const active = offset === 0;
  const present = useIsPresent();
  const visible = active && present;
  const resting = {
    y: -10 * offset,
    scale: 1 - offset * 0.05,
    opacity: [1, 0.85, 0.6, 0.35][offset],
  };
  const out = { y: 28, scale: 0.96, opacity: 0 };
  return (
    <motion.article
      aria-roledescription="幻灯片"
      aria-label={label}
      aria-hidden={!visible}
      className={cn(
        issueSurface,
        "inset-x-0 bottom-0 h-[164px] origin-top",
        active ? "shadow-md" : "pointer-events-none",
      )}
      initial={active ? out : { ...resting, opacity: 0 }}
      animate={resting}
      exit={active ? out : { opacity: 0 }}
      transition={
        reduced
          ? { duration: 0 }
          : { duration: 0.42, ease: [0.22, 1, 0.36, 1], opacity: { duration: 0.26 } }
      }
    >
      <motion.div
        initial={false}
        animate={{ opacity: active ? 1 : 0 }}
        transition={{ duration: reduced ? 0 : 0.22 }}
      >
        <IssueCard issue={issue} />
      </motion.div>
    </motion.article>
  );
}
function CycleLayer({ issue, label, offset, reduced }: IssueSlideProps) {
  const present = useIsPresent();
  const active = offset === 0;
  const outside = { y: offset > 0 ? -22 : 22, scale: 0.94, opacity: 0 };
  const fade = { duration: reduced ? 0 : 0.28 };
  return (
    <motion.article
      aria-roledescription="幻灯片"
      aria-label={label}
      aria-hidden={!active || !present}
      className={cn(
        issueSurface,
        active
          ? "inset-x-0 top-[52px] h-[164px] shadow-md"
          : "pointer-events-none inset-x-3.5 h-11",
        offset > 0 && "top-0",
        offset < 0 && "bottom-0",
      )}
      layout={!reduced}
      initial={outside}
      animate={{ y: 0, scale: 1, opacity: 1 }}
      exit={outside}
      transition={{ duration: reduced ? 0 : 0.64, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className="absolute inset-x-0 top-0"
        initial={false}
        aria-hidden
        animate={{ opacity: active ? 0 : 1 }}
        transition={fade}
      >
        <IssueStrip issue={issue} />
      </motion.div>
      <motion.div initial={false} animate={{ opacity: active ? 1 : 0 }} transition={fade}>
        <IssueCard issue={issue} />
      </motion.div>
    </motion.article>
  );
}
function issueOffsets(count: number, cycle: boolean) {
  if (cycle) return count > 2 ? [-1, 1, 0] : [1, 0];
  return [3, 2, 1, 0].slice(Math.max(0, 4 - count));
}
function IssueLayers({ issues, index, cycle, reduced }: IssueLayersProps) {
  const count = issues.length;
  const Layer = cycle ? CycleLayer : StackLayer;
  return (
    <div
      className={cn(
        "relative isolate",
        cycle ? "h-[268px]" : count === 1 ? "h-[164px]" : "h-[194px]",
      )}
    >
      <AnimatePresence key={cycle ? "cycle" : "stack"} initial={false}>
        {issueOffsets(count, cycle).map((offset) => {
          const position = (index + offset + count) % count;
          const issue = issues[position]!;
          return (
            <Layer
              key={issue.id}
              label={"第 " + (position + 1) + " 项，共 " + count + " 项：" + issue.title}
              issue={issue}
              offset={offset}
              reduced={reduced}
            />
          );
        })}
      </AnimatePresence>
    </div>
  );
}
function useIssueEnvironment(enabled: boolean, paused: boolean) {
  const [hidden, setHidden] = useState(true);
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(media?.matches ?? false);
      setHidden(document.hidden);
    };
    update();
    document.addEventListener("visibilitychange", update);
    media?.addEventListener("change", update);
    return () => {
      document.removeEventListener("visibilitychange", update);
      media?.removeEventListener("change", update);
    };
  }, []);
  return { playing: enabled && !hidden && !reduced && !paused, reduced };
}
function useIssueRotation(playing: boolean, delay: number, advance: () => void) {
  const callback = useRef(advance);
  useLayoutEffect(() => {
    callback.current = advance;
  });
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => callback.current(), Math.max(1200, delay));
    return () => clearInterval(timer);
  }, [playing, delay]);
}
function isModifiedKey(event: KeyboardEvent<HTMLElement>) {
  return event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey;
}
function useIssueSelection(
  issues: AgentIssueStackProps["issues"],
  onChange: AgentIssueStackProps["onChange"],
) {
  const [id, setId] = useState(issues[0]?.id);
  const index = Math.max(
    0,
    issues.findIndex((item) => item.id === id),
  );
  const current = issues[index];
  if (id !== current?.id) setId(current?.id);
  function move(target: number) {
    const next = (target + issues.length) % issues.length;
    if (next === index) return;
    const issue = issues[next]!;
    setId(issue.id);
    onChange?.(issue, next);
  }
  function key(event: KeyboardEvent<HTMLElement>) {
    if (isModifiedKey(event)) return;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        move(index + 1);
        break;
      case "ArrowLeft":
      case "ArrowUp":
        move(index - 1);
        break;
      case "Home":
        move(0);
        break;
      case "End":
        move(issues.length - 1);
        break;
      default:
        return;
    }
    event.preventDefault();
    event.stopPropagation();
  }
  return { index, move, key };
}
function IssueNavigation({
  index,
  count,
  move,
}: {
  index: number;
  count: number;
  move: (target: number) => void;
}) {
  return (
    <div className="mt-3.5 flex items-center justify-center gap-3">
      <button
        type="button"
        aria-label="上一个问题"
        className={issueArrow}
        onClick={() => move(index - 1)}
      >
        <ChevronLeft aria-hidden size={14} />
      </button>
      <span className="min-w-9 text-center tabular-nums">
        {index + 1} / {count}
      </span>
      <button
        type="button"
        aria-label="下一个问题"
        className={issueArrow}
        onClick={() => move(index + 1)}
      >
        <ChevronRight aria-hidden size={14} />
      </button>
    </div>
  );
}
function useIssueControls(
  props: AgentIssueStackProps,
  key: (event: KeyboardEvent<HTMLElement>) => void,
) {
  const [hovered, hover] = useState(false);
  const [focused, focus] = useState(false);
  const controls: Pick<
    AgentIssueStackProps,
    "onMouseEnter" | "onMouseLeave" | "onFocus" | "onBlur" | "onKeyDown" | "tabIndex"
  > = {
    tabIndex: props.issues.length > 1 ? 0 : undefined,
    onMouseEnter(event) {
      hover(true);
      props.onMouseEnter?.(event);
    },
    onMouseLeave(event) {
      hover(false);
      props.onMouseLeave?.(event);
    },
    onFocus(event) {
      focus(true);
      props.onFocus?.(event);
    },
    onBlur(event) {
      if (!event.currentTarget.contains(event.relatedTarget)) focus(false);
      props.onBlur?.(event);
    },
    onKeyDown(event) {
      props.onKeyDown?.(event);
      key(event);
    },
  };
  return { paused: hovered || focused, controls };
}
function IssueCarousel(input: AgentIssueStackProps) {
  const instanceId = useId();
  const {
    issues,
    variant = "stack",
    autoPlay = true,
    interval = 3200,
    label = "智能体问题",
    onChange,
    className,
    ...props
  } = input;
  const { index, move, key } = useIssueSelection(issues, onChange);
  const { paused, controls } = useIssueControls(input, key);
  const multiple = issues.length > 1;
  const cycle = variant === "cycle" && multiple;
  const { playing, reduced } = useIssueEnvironment(multiple && autoPlay, paused);
  useIssueRotation(playing, interval, () => move(index + 1));
  return (
    <section
      {...props}
      {...controls}
      data-slot="agent-issue-stack"
      aria-label={`${label} ${instanceId}`}
      aria-roledescription="轮播"
      className={cn(
        issueContainer,
        "rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
    >
      <div aria-live={playing ? "off" : "polite"} aria-atomic="true">
        <IssueLayers issues={issues} index={index} cycle={cycle} reduced={reduced} />
      </div>
      {multiple && !cycle && <IssueNavigation index={index} count={issues.length} move={move} />}
    </section>
  );
}
export function AgentIssueStack(props: AgentIssueStackProps) {
  return props.issues.length ? <IssueCarousel {...props} /> : null;
}
