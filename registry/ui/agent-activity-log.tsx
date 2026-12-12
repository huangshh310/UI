// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { Check, File, UserRound } from "lucide-react";
import {
  type CSSProperties,
  type ComponentProps,
  type ReactNode,
  type RefObject,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const agentActivityLogVariants =
  "@container relative box-border w-full min-w-0 overflow-hidden rounded-2xl border border-solid border-border bg-card font-sans text-card-foreground shadow-sm";

export const ACTIVITY_KINDS: Record<AgentActivityEntry["kind"], string> = {
  read: "读取",
  edit: "编辑",
  tool: "工具调用",
  message: "消息",
  test: "测试",
  ask: "提问",
  done: "完成",
  error: "错误",
};

export const ACTIVITY_FOCUS =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card";
export const ANSWER_BUTTON =
  "inline-flex h-7 cursor-pointer items-center rounded-lg border border-solid border-transparent px-2.5 text-xs font-medium motion-safe:transition-colors";

export const ACTIVITY_STYLES = `
[data-slot="agent-activity-log"]:has([data-slot="activity-viewport"]:focus-visible) {
  outline:2px solid var(--ui-ring);outline-offset:2px;
}
[data-slot="activity-viewport"] {
  mask-image:linear-gradient(transparent,#000 var(--activity-top,0px),#000 calc(100% - var(--activity-bottom,0px)),transparent);
}
[data-slot="activity-viewport"][data-above] { --activity-top:14px }
[data-slot="activity-viewport"][data-below] { --activity-bottom:14px }
@keyframes ui-activity-arrive {
  from {opacity:0;transform:translateY(3px)}
  to {opacity:1;transform:translateY(0)}
}
@keyframes ui-activity-shine {
  from {background-position:100% 50%}
  to {background-position:0% 50%}
}
@media (prefers-reduced-motion:no-preference) {
  [data-slot="agent-activity-log"] [data-activity-body] {
    animation:ui-activity-arrive var(--ui-duration-normal) ease-out;
  }
  [data-slot="agent-activity-log"] [data-running] [data-activity-action] {
    background:linear-gradient(105deg,var(--ui-muted-foreground) 38%,var(--ui-info) 50%,var(--ui-muted-foreground) 62%) 100% 50% / 230% 100% text;
    color:transparent;
    animation:ui-activity-shine 2s linear infinite;
  }
}
@media (forced-colors:active) {
  [data-slot="agent-activity-log"] [data-running] [data-activity-action] {color:CanvasText}
}
`;
export type AgentActivityAnswer = "approved" | "denied";

export interface AgentActivityAgent {
  id: string;
  name: string;
  color?: string;
  person?: boolean;
}

export interface AgentActivityEntry {
  id: string;
  kind: "read" | "edit" | "tool" | "message" | "test" | "ask" | "done" | "error";
  action: string;
  agent?: string;
  chip?: { label: string; icon?: ReactNode; href?: string };
  after?: ReactNode;
  quote?: ReactNode;
  badge?: ReactNode;
  status?: "running" | "done" | "failed";
  answer?: AgentActivityAnswer;
  at?: number | Date;
  group?: string;
  thread?: string;
  merges?: readonly string[];
}

export interface AgentActivityLogProps extends Omit<ComponentProps<"div">, "children"> {
  entries: readonly AgentActivityEntry[];
  agents?: readonly AgentActivityAgent[];
  task?: string;
  onAnswer?: (entry: AgentActivityEntry, answer: AgentActivityAnswer) => void;
  formatTime?: (at: Date) => string;
  empty?: ReactNode;
}
interface Branch {
  lane: number;
  fork: number;
  last: number;
  merge?: number;
}

const activityLanes = (entries: readonly AgentActivityEntry[]) => {
  const active = new Map<string, Branch>();
  const branches: Branch[] = [];
  const available: number[] = [];
  let width = 0;
  let main = -1;
  const lanes = entries.map((entry, index) => {
    if (!entry.thread) {
      main = index;
      for (const id of entry.merges ?? []) {
        const branch = active.get(id);
        if (!branch) continue;
        branch.merge = index;
        active.delete(id);
        available.push(branch.lane);
      }
      return 0;
    }
    const existing = active.get(entry.thread);
    if (existing) {
      existing.last = index;
      return existing.lane;
    }
    const branch = { lane: available.pop() ?? ++width, fork: main, last: index };
    active.set(entry.thread, branch);
    branches.push(branch);
    return branch.lane;
  });
  return { branches, lanes, width, main };
};

type Layout = ReturnType<typeof activityLanes>;

const branchPath = (branch: Branch, centers: number[], step: number) => {
  const x = step * branch.lane;
  const end = centers[branch.last] as number;
  const start = centers[branch.fork];
  const merge = branch.merge === undefined ? undefined : centers[branch.merge];
  const path = start === undefined ? `M${x} 0` : `M0 ${start} c0 20 ${x} 10 ${x} 30`;
  if (merge === undefined) return `${path} V${end}`;
  return `${path} V${merge - 30} c0 20 ${-x} 10 ${-x} 30`;
};

const measureRail = (list: HTMLOListElement, layout: Layout) => {
  if (!list.offsetWidth) return [];
  const markers = list.querySelectorAll<HTMLElement>("[data-activity-dot]");
  const centers = Array.from(
    markers,
    (marker) => marker.offsetTop + marker.offsetHeight / 2 + (marker.parentElement?.offsetTop ?? 0),
  );
  const step = parseFloat(getComputedStyle(list).paddingLeft) / (layout.width + 1);
  const paths =
    layout.main < 0 ? [] : [`M0 ${centers[layout.lanes.indexOf(0)]} V${centers[layout.main]}`];
  for (const branch of layout.branches) paths.push(branchPath(branch, centers, step));
  return paths;
};

const ActivityRail = ({
  listRef,
  layout,
}: {
  listRef: RefObject<HTMLOListElement | null>;
  layout: Layout;
}) => {
  const [paths, setPaths] = useState<string[]>([]);
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const draw = () => {
      const next = measureRail(list, layout);
      setPaths((previous) =>
        previous.length === next.length && previous.every((p, i) => p === next[i])
          ? previous
          : next,
      );
    };
    draw();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(draw);
    observer.observe(list);
    for (const item of list.children) observer.observe(item);
    return () => observer.disconnect();
  }, [layout, listRef]);
  return (
    <svg
      aria-hidden="true"
      data-slot="activity-rail"
      className="pointer-events-none absolute inset-0 size-full overflow-visible text-primary/55"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
    >
      {paths.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
};
const resourceUrl = (href: string | undefined) => {
  if (!href || !URL.canParse(href)) return;
  const url = new URL(href);
  if (url.protocol === "http:" || url.protocol === "https:") return url.href;
};

const Resource = ({ chip }: { chip: NonNullable<AgentActivityEntry["chip"]> }) => {
  const url = resourceUrl(chip.href);
  const content = (
    <>
      <span aria-hidden="true" className="inline-flex shrink-0 items-center [&>svg]:size-3.5">
        {chip.icon ?? <File />}
      </span>
      <span className="min-w-0 [overflow-wrap:anywhere]">{chip.label}</span>
    </>
  );
  const style =
    "inline-flex max-w-full items-center gap-1 rounded-md bg-muted px-1.5 py-0.5 align-middle text-xs leading-4 text-foreground no-underline";
  if (!url) return <span className={style}>{content}</span>;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(style, "hover:bg-accent hover:underline", ACTIVITY_FOCUS)}
      onKeyDown={(event) => {
        if (event.key === " ") {
          event.preventDefault();
          if (!event.repeat) event.currentTarget.click();
        }
      }}
    >
      {content}
    </a>
  );
};

const AgentMark = ({ agent }: { agent: AgentActivityAgent }) => (
  <span className="mr-1 inline-flex items-center gap-1.5 align-middle font-medium text-foreground">
    {agent.person ? (
      <UserRound aria-hidden="true" className="size-3.5" />
    ) : (
      <svg
        aria-hidden="true"
        viewBox="0 0 14 14"
        className="size-3.5 shrink-0 fill-current text-info"
        style={{ color: agent.color }}
      >
        <path d="M0 0h4v4H0zM10 0h4v4h-4zM5 5h4v4H5zM0 10h4v4H0zM10 10h4v4h-4z" />
        <path opacity=".45" d="M5 0h4v4H5zM5 10h4v4H5z" />
      </svg>
    )}
    {agent.name}
  </span>
);

type AnswerProps = Pick<AgentActivityLogProps, "onAnswer"> & { entry: AgentActivityEntry };

const Question = ({ entry, onAnswer }: AnswerProps) => {
  if (entry.answer)
    return (
      <p className="m-0 mt-2 inline-flex items-center gap-1 text-xs font-medium" aria-live="polite">
        {entry.answer === "approved" ? (
          <>
            <Check aria-hidden="true" className="size-3.5 text-success" />
            已批准
          </>
        ) : (
          "已暂缓"
        )}
      </p>
    );
  if (!onAnswer) return <p className="m-0 mt-1 text-xs">等待答复</p>;
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      <button
        type="button"
        onClick={() => onAnswer(entry, "approved")}
        className={cn(
          ANSWER_BUTTON,
          ACTIVITY_FOCUS,
          "bg-foreground text-background hover:bg-foreground/90",
        )}
      >
        批准
      </button>
      <button
        type="button"
        onClick={() => onAnswer(entry, "denied")}
        className={cn(
          ANSWER_BUTTON,
          ACTIVITY_FOCUS,
          "border-border bg-card text-foreground hover:bg-muted",
        )}
      >
        暂缓
      </button>
    </div>
  );
};

const ActivityBadge = ({ entry, failed }: { entry: AgentActivityEntry; failed: boolean }) => {
  if (!entry.badge && !failed) return null;
  return (
    <span
      className={cn(
        "inline rounded-md px-1.5 py-0.5 text-xs font-medium",
        failed ? "bg-destructive/10 text-destructive" : "bg-success/10 text-success",
      )}
    >
      {failed && entry.badge && <span className="sr-only">失败，</span>}
      {entry.badge ?? "失败"}
    </span>
  );
};

const markerColor = (failed: boolean, active: boolean) => {
  if (failed) return "bg-destructive";
  return active ? "bg-info ring-4 ring-info/15" : "bg-primary/55";
};

interface RowProps extends AnswerProps {
  agent: AgentActivityAgent | undefined;
  group?: string;
  indent: number;
  formatTime: (at: Date) => string;
}

const ActivityRow = ({ entry, agent, group, indent, formatTime, onAnswer }: RowProps) => {
  const failed = entry.kind === "error" || entry.status === "failed";
  const running = !failed && entry.status === "running";
  const waiting = entry.kind === "ask" && !entry.answer;
  const date = entry.at === undefined ? null : new Date(entry.at);
  return (
    <li className="m-0 min-w-0 p-0" data-running={running || undefined}>
      {group && (
        <p className="m-0 pb-0.5 pt-4 text-xs font-medium text-muted-foreground">{group}</p>
      )}
      <div className="relative grid min-w-0 grid-cols-1 items-start gap-x-3 gap-y-1 py-2 @md:grid-cols-[minmax(0,1fr)_auto]">
        <span
          aria-hidden="true"
          data-activity-dot=""
          style={{ left: `calc(-${indent} * var(--activity-step))` }}
          className={cn(
            "absolute top-4 size-2 -translate-x-1/2 rounded-full border border-solid border-card ring-1 ring-card",
            markerColor(failed, running || waiting),
            running && "motion-safe:animate-pulse",
          )}
        />
        <ActivityBody
          entry={entry}
          agent={agent}
          running={running}
          failed={failed}
          onAnswer={onAnswer}
        />
        {date && (
          <time
            dateTime={date.toISOString()}
            className="text-[11px] leading-5 text-muted-foreground tabular-nums"
          >
            {formatTime(date)}
          </time>
        )}
      </div>
    </li>
  );
};

const ActivityBody = ({
  entry,
  agent,
  running,
  failed,
  onAnswer,
}: AnswerProps & { agent: AgentActivityAgent | undefined; running: boolean; failed: boolean }) => (
  <div
    data-activity-body=""
    className="min-w-0 text-[13px] leading-5 text-muted-foreground [overflow-wrap:anywhere]"
  >
    <span className="sr-only">
      {ACTIVITY_KINDS[entry.kind]}，{running && "运行中，"}
    </span>
    {agent && <AgentMark agent={agent} />}
    <span data-activity-action="" className="align-middle">
      {entry.action}
    </span>{" "}
    {entry.chip && <Resource chip={entry.chip} />} {entry.after}{" "}
    <ActivityBadge entry={entry} failed={failed} />
    {entry.quote && (
      <blockquote className="m-0 mt-2 rounded-lg bg-muted/70 px-3 py-2 text-foreground">
        {entry.quote}
      </blockquote>
    )}
    {entry.kind === "ask" && <Question entry={entry} onAnswer={onAnswer} />}
  </div>
);
const clock = new Intl.DateTimeFormat("zh-CN", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const useFollowLog = () => {
  const viewport = useRef<HTMLElement>(null);
  const following = useRef(true);
  useLayoutEffect(() => {
    const el = viewport.current;
    const content = el?.firstElementChild;
    if (!el || !content) return;
    const refresh = () => {
      const distance = el.scrollHeight - el.clientHeight - el.scrollTop;
      el.toggleAttribute("data-above", el.scrollTop > 1);
      el.toggleAttribute("data-below", distance > 1);
      following.current = distance <= 12;
    };
    const follow = () => {
      if (following.current) el.scrollTop = el.scrollHeight;
      refresh();
    };
    follow();
    el.addEventListener("scroll", refresh, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(follow);
    observer?.observe(content);
    observer?.observe(el);
    return () => {
      observer?.disconnect();
      el.removeEventListener("scroll", refresh);
    };
  }, []);
  return viewport;
};

const ActivityList = ({
  entries,
  agents,
  onAnswer,
  formatTime = clock.format,
}: AgentActivityLogProps) => {
  const listRef = useRef<HTMLOListElement>(null);
  const layout = useMemo(() => activityLanes(entries), [entries]);
  const byId = useMemo(() => new Map(agents?.map((agent) => [agent.id, agent])), [agents]);
  const slots = layout.width + 1;
  return (
    <div
      className="relative"
      style={{ "--activity-step": `min(14px, ${24 / slots}cqi)` } as CSSProperties}
    >
      <ol
        ref={listRef}
        className="relative z-10 m-0 list-none p-0"
        style={{ paddingLeft: `calc(${slots} * var(--activity-step))` }}
      >
        {entries.map((entry, index) => (
          <ActivityRow
            key={entry.id}
            entry={entry}
            agent={entry.agent ? byId.get(entry.agent) : undefined}
            group={entries[index - 1]?.group === entry.group ? undefined : entry.group}
            indent={slots - (layout.lanes[index] ?? 0)}
            formatTime={formatTime}
            onAnswer={onAnswer}
          />
        ))}
      </ol>
      <ActivityRail listRef={listRef} layout={layout} />
    </div>
  );
};

const ActivityHeader = ({
  title,
  task,
  entries,
}: Pick<AgentActivityLogProps, "title" | "task" | "entries">) => {
  const working = entries.some((entry) => entry.status === "running" && entry.kind !== "error");
  return (
    <div className="flex min-w-0 items-center gap-2 border-b border-solid border-border px-4 py-3.5 text-[13px]">
      <span className="truncate font-semibold text-foreground">{title}</span>
      {task && (
        <span className="hidden min-w-0 truncate text-muted-foreground @sm:block">{task}</span>
      )}
      <output
        aria-live="polite"
        className="ml-auto inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground tabular-nums"
      >
        {working ? (
          <>
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-info motion-safe:animate-pulse"
            />
            运行中
          </>
        ) : (
          `${entries.length} 条记录`
        )}
      </output>
    </div>
  );
};

export const AgentActivityLog = ({
  entries,
  agents,
  onAnswer,
  title = "活动日志",
  task,
  formatTime,
  empty = "暂无活动",
  className,
  ...props
}: AgentActivityLogProps) => {
  const viewport = useFollowLog();
  const instance = useId();
  return (
    <div
      data-slot="agent-activity-log"
      className={cn(agentActivityLogVariants, className)}
      {...props}
    >
      <ActivityHeader title={title} task={task} entries={entries} />
      <section
        ref={viewport}
        aria-label={`${task ? `${title} · ${task}` : title} ${instance}`}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        data-slot="activity-viewport"
        className="max-h-[27.5rem] overflow-x-hidden overflow-y-auto overscroll-contain outline-none [scrollbar-width:thin]"
      >
        <div className="pt-0.5 pr-4 pb-4 pl-5">
          {entries.length ? (
            <ActivityList
              entries={entries}
              agents={agents}
              formatTime={formatTime}
              onAnswer={onAnswer}
            />
          ) : (
            <div className="pt-4 text-center text-sm text-muted-foreground">{empty}</div>
          )}
        </div>
      </section>
      <style>{ACTIVITY_STYLES}</style>
    </div>
  );
};
