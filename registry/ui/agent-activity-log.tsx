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

export const ACTIVITY_FOCUS =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-card";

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

export type AgentActivityKind =
  "read" | "edit" | "tool" | "message" | "test" | "ask" | "done" | "error";

export interface AgentActivityAgent {
  id: string;
  name: string;
  color?: string;
  person?: boolean;
}

export interface AgentActivityEntry {
  id: string;
  kind: AgentActivityKind;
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

export interface AgentActivityLogData {
  entries: readonly AgentActivityEntry[];
  agents?: readonly AgentActivityAgent[];
}

export interface AgentActivityLogLabels extends DataStateLabels {
  defaultTitle: string;
  running: string;
  recordCount: (count: number) => string;
  kinds: Record<AgentActivityKind, string>;
  approve: string;
  deny: string;
  approved: string;
  denied: string;
  waitingAnswer: string;
  failed: string;
  failedPrefix: string;
  runningPrefix: string;
}

export interface AgentActivityLogBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  title?: ReactNode;
  task?: ReactNode;
  onAnswer?: (entry: AgentActivityEntry, answer: AgentActivityAnswer) => void;
  formatDate?: (at: Date) => string;
  labels?: Partial<AgentActivityLogLabels>;
}

export type AgentActivityLogProps<TSource = AgentActivityLogData> = AgentActivityLogBaseProps &
  DataSourceProps<AgentActivityLogData, TSource>;
const DEFAULT_AGENT_ACTIVITY_LOG_LABELS: AgentActivityLogLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无活动",
  defaultTitle: "活动日志",
  running: "运行中",
  recordCount: (count) => `${count} 条记录`,
  kinds: {
    read: "读取",
    edit: "编辑",
    tool: "工具调用",
    message: "消息",
    test: "测试",
    ask: "提问",
    done: "完成",
    error: "错误",
  },
  approve: "批准",
  deny: "暂缓",
  approved: "已批准",
  denied: "已暂缓",
  waitingAnswer: "等待答复",
  failed: "失败",
  failedPrefix: "失败，",
  runningPrefix: "运行中，",
};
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
      className="pointer-events-none absolute inset-0 size-full overflow-visible text-palette-blue/50"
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
        className="size-3.5 shrink-0 fill-current text-palette-blue"
        style={{ color: agent.color }}
      >
        <path d="M0 0h4v4H0zM10 0h4v4h-4zM5 5h4v4H5zM0 10h4v4H0zM10 10h4v4h-4z" />
        <path opacity=".45" d="M5 0h4v4H5zM5 10h4v4H5z" />
      </svg>
    )}
    {agent.name}
  </span>
);

type AnswerProps = Pick<AgentActivityLogBaseProps, "onAnswer"> & {
  entry: AgentActivityEntry;
  labels: AgentActivityLogLabels;
};

const Question = ({ entry, onAnswer, labels }: AnswerProps) => {
  if (entry.answer) {
    return (
      <p className="m-0 mt-2 inline-flex items-center gap-1 text-xs font-medium" aria-live="polite">
        {entry.answer === "approved" ? (
          <>
            <Check aria-hidden="true" className="size-3.5 text-success" />
            {labels.approved}
          </>
        ) : (
          labels.denied
        )}
      </p>
    );
  }
  if (!onAnswer) return <p className="m-0 mt-1 text-xs">{labels.waitingAnswer}</p>;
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
        {labels.approve}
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
        {labels.deny}
      </button>
    </div>
  );
};

const ActivityBadge = ({
  entry,
  failed,
  labels,
}: {
  entry: AgentActivityEntry;
  failed: boolean;
  labels: AgentActivityLogLabels;
}) => {
  if (!entry.badge && !failed) return null;
  return (
    <span
      className={cn(
        "inline rounded-md px-1.5 py-0.5 text-xs font-medium",
        failed ? "bg-destructive/10 text-destructive" : "bg-success/10 text-success",
      )}
    >
      {failed && entry.badge && <span className="sr-only">{labels.failedPrefix}</span>}
      {entry.badge ?? labels.failed}
    </span>
  );
};

const markerColor = (failed: boolean, active: boolean) => {
  if (failed) return "bg-destructive";
  return active ? "bg-palette-blue ring-4 ring-palette-blue/15" : "bg-palette-blue/55";
};

interface RowProps extends AnswerProps {
  agent: AgentActivityAgent | undefined;
  group?: string;
  indent: number;
  formatDate: (at: Date) => string;
}

const ActivityRow = ({ entry, agent, group, indent, formatDate, onAnswer, labels }: RowProps) => {
  const failed = entry.kind === "error" || entry.status === "failed";
  const running = !failed && entry.status === "running";
  const waiting = entry.kind === "ask" && !entry.answer;
  const date = entry.at === undefined ? null : new Date(entry.at);
  return (
    <li data-slot="activity-row" className="m-0 min-w-0 p-0" data-running={running || undefined}>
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
          labels={labels}
        />
        {date && (
          <time
            dateTime={date.toISOString()}
            className="text-[11px] leading-5 text-muted-foreground tabular-nums"
          >
            {formatDate(date)}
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
  labels,
}: AnswerProps & { agent: AgentActivityAgent | undefined; running: boolean; failed: boolean }) => (
  <div
    data-activity-body=""
    className="min-w-0 text-[13px] leading-5 text-muted-foreground [overflow-wrap:anywhere]"
  >
    <span className="sr-only">
      {labels.kinds[entry.kind]}，{running && labels.runningPrefix}
    </span>
    {agent && <AgentMark agent={agent} />}
    <span data-activity-action="" className="align-middle">
      {entry.action}
    </span>{" "}
    {entry.chip && <Resource chip={entry.chip} />} {entry.after}{" "}
    <ActivityBadge entry={entry} failed={failed} labels={labels} />
    {entry.quote && (
      <blockquote className="m-0 mt-2 rounded-lg bg-muted/70 px-3 py-2 text-foreground">
        {entry.quote}
      </blockquote>
    )}
    {entry.kind === "ask" && <Question entry={entry} onAnswer={onAnswer} labels={labels} />}
  </div>
);
const defaultClock = new Intl.DateTimeFormat(undefined, {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const defaultFormatDate = (at: Date) => defaultClock.format(at);

function nativeDivProps<TSource>(props: AgentActivityLogProps<TSource>) {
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
    task: _task,
    onAnswer: _onAnswer,
    formatDate: _formatDate,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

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

interface ActivityListProps {
  data: AgentActivityLogData;
  onAnswer: AgentActivityLogBaseProps["onAnswer"];
  formatDate: (at: Date) => string;
  labels: AgentActivityLogLabels;
}

const ActivityList = ({ data, onAnswer, formatDate, labels }: ActivityListProps) => {
  const listRef = useRef<HTMLOListElement>(null);
  const { entries, agents } = data;
  const layout = useMemo(() => activityLanes(entries), [entries]);
  const byId = useMemo(() => new Map(agents?.map((agent) => [agent.id, agent])), [agents]);
  const slots = layout.width + 1;
  return (
    <div
      data-slot="activity-list"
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
            formatDate={formatDate}
            onAnswer={onAnswer}
            labels={labels}
          />
        ))}
      </ol>
      <ActivityRail listRef={listRef} layout={layout} />
    </div>
  );
};

interface ActivityHeaderProps {
  title: ReactNode;
  task: ReactNode;
  status: DataStatus;
  entries: AgentActivityLogData["entries"];
  labels: AgentActivityLogLabels;
}

const ActivityHeader = ({ title, task, status, entries, labels }: ActivityHeaderProps) => {
  const working =
    status === "success" &&
    entries.some((entry) => entry.status === "running" && entry.kind !== "error");
  return (
    <div
      data-slot="activity-header"
      className="flex min-w-0 items-center gap-2 border-b border-solid border-border px-4 py-3.5 text-[13px]"
    >
      <span className="truncate font-semibold text-foreground">{title}</span>
      {task && (
        <span className="hidden min-w-0 truncate text-muted-foreground @sm:block">{task}</span>
      )}
      {status === "success" && (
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
              {labels.running}
            </>
          ) : (
            labels.recordCount(entries.length)
          )}
        </output>
      )}
    </div>
  );
};

const mergeLabels = (custom?: Partial<AgentActivityLogLabels>): AgentActivityLogLabels => ({
  ...DEFAULT_AGENT_ACTIVITY_LOG_LABELS,
  ...custom,
  kinds: { ...DEFAULT_AGENT_ACTIVITY_LOG_LABELS.kinds, ...custom?.kinds },
});

const regionName = (title: ReactNode, task: ReactNode, fallback: string, instance: string) => {
  const titleText = typeof title === "string" ? title : fallback;
  const taskText = typeof task === "string" ? task : "";
  return `${taskText ? `${titleText} · ${taskText}` : titleText} ${instance}`;
};

interface ViewportProps {
  viewport: ReturnType<typeof useFollowLog>;
  ariaLabel: string;
  props: AgentActivityLogBaseProps;
  status: DataStatus;
  data: AgentActivityLogData | undefined;
  labels: AgentActivityLogLabels;
}

const ActivityViewport = ({ viewport, ariaLabel, props, status, data, labels }: ViewportProps) => (
  <section
    ref={viewport}
    aria-label={ariaLabel}
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    data-slot="activity-viewport"
    className="max-h-[27.5rem] overflow-x-hidden overflow-y-auto overscroll-contain outline-none [scrollbar-width:thin]"
  >
    <div className="pt-0.5 pr-4 pb-4 pl-5">
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
      >
        {data && (
          <ActivityList
            data={data}
            formatDate={props.formatDate ?? defaultFormatDate}
            onAnswer={props.onAnswer}
            labels={labels}
          />
        )}
      </DataState>
    </div>
  </section>
);

export function AgentActivityLog<TSource = AgentActivityLogData>(
  props: AgentActivityLogProps<TSource>,
) {
  const data = useAdaptedData(props);
  const entries = data?.entries ?? [];
  const status = resolveDataStatus(props.status, !data || entries.length === 0);
  const labels = useMemo(() => mergeLabels(props.labels), [props.labels]);
  const title = props.title ?? labels.defaultTitle;
  const viewport = useFollowLog();
  const instance = useId();
  const ariaLabel = regionName(title, props.task, labels.defaultTitle, instance);

  return (
    <div
      data-slot="agent-activity-log"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(agentActivityLogVariants, props.className)}
      {...nativeDivProps(props)}
    >
      <ActivityHeader
        title={title}
        task={props.task}
        status={status}
        entries={entries}
        labels={labels}
      />
      <ActivityViewport
        viewport={viewport}
        ariaLabel={ariaLabel}
        props={props}
        status={status}
        data={data}
        labels={labels}
      />
      <style>{ACTIVITY_STYLES}</style>
    </div>
  );
}
