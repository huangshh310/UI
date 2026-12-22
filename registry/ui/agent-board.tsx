// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { RollingNumber } from "@/components/ui/rolling-number";
import { cn } from "@/lib/utils";
import { Folder, Layers, MessageCircleWarning } from "lucide-react";
import {
  type CSSProperties,
  type ComponentProps,
  type ReactNode,
  useId,
  useMemo,
  useState,
} from "react";

export const agentBoardVariants = "@container relative w-full min-w-0 font-sans text-foreground";
export const BOARD_CARD =
  "box-border flex min-w-0 rounded-xl border border-solid border-border bg-card text-card-foreground shadow-xs outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
export const BOARD_ROW = "m-0 grid min-w-0 list-none gap-2 p-0";
export const BOARD_META = "m-0 truncate text-[11px] leading-4 text-muted-foreground tabular-nums";
export const BOARD_NAME =
  "m-0 truncate text-[13px] font-medium leading-[18px] tracking-tight text-foreground";
export const BOARD_COLORS: Record<BoardTone, string> = {
  orange: "text-warning",
  violet: "text-info",
  blue: "text-info -hue-rotate-45",
  pink: "text-destructive",
  green: "text-success",
};
export const BOARD_STYLES = `
@keyframes ui-board-spark {
  0% {stroke-dashoffset:.23;opacity:0}
  12%,78% {opacity:1}
  100% {stroke-dashoffset:-1;opacity:0}
}
@keyframes ui-board-update {
  from {opacity:0;transform:translateY(4px);filter:blur(2px)}
  to {opacity:1;transform:none;filter:none}
}
[data-slot="agent-board"] [data-spark] {opacity:0}
@media (prefers-reduced-motion:no-preference) {
  [data-slot="agent-board"] [data-spark] {animation:ui-board-spark calc(3 * var(--ui-duration-slow)) cubic-bezier(.3,0,.5,1) both}
  [data-slot="agent-board"] [data-spark="out"] {animation-delay:calc(2 * var(--ui-duration-slow) + var(--ui-duration-fast))}
  [data-slot="agent-board"] [data-board-change] {animation:ui-board-update var(--ui-duration-slow) ease-out both}
}
`;
export type BoardTone = "orange" | "violet" | "blue" | "pink" | "green";

export type BoardRowKind = "agents" | "projects" | "outputs";

export interface BoardSelection {
  row: BoardRowKind;
  index: number;
}

export interface BoardAgent {
  id: string;
  name: string;
  logo?: ReactNode;
  tone?: BoardTone;
  status?: "working" | "idle";
}

export interface BoardProject {
  id: string;
  name: string;
  source?: { name: string; logo?: ReactNode };
  needs?: { agent?: string; text: string };
}

export interface BoardOutput {
  id: string;
  name: string;
  icon?: ReactNode;
}

export interface BoardUpdate {
  id: string;
  agent: string;
  project: string;
  text: string;
  output?: string;
  ref?: string;
}

export interface AgentBoardData {
  agents: readonly BoardAgent[];
  projects: readonly BoardProject[];
  outputs?: readonly BoardOutput[];
  updates: readonly BoardUpdate[];
}

export interface AgentBoardLabels extends DataStateLabels {
  defaultTitle: string;
  rows: Record<BoardRowKind, string>;
  working: string;
  idle: string;
  updateCount: (formattedCount: string) => string;
  outputCount: (formattedCount: string) => string;
  noUpdates: string;
  pendingReview: string;
  review: string;
  reviewAction: (projectName: string) => string;
  requestedConfirm: string;
  agentCardLabel: (name: string, statusText: string, countText: string) => string;
  projectCardLabel: (name: string, detail: string, pending: boolean) => string;
  outputCardLabel: (name: string, countText: string, ref?: string) => string;
  announcement: (agentName: string, projectName: string, text: string) => string;
}

export interface AgentBoardBaseProps
  extends Omit<ComponentProps<"section">, "children" | "title">, DataStatusProps {
  title?: ReactNode;
  selected?: BoardSelection | null;
  defaultSelected?: BoardSelection | null;
  onSelectedChange?: (selection: BoardSelection | null) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AgentBoardLabels>;
  onReview?: (project: BoardProject) => void;
}

export type AgentBoardProps<TSource = AgentBoardData> = AgentBoardBaseProps &
  DataSourceProps<AgentBoardData, TSource>;
const Mark = ({ agent }: { agent: BoardAgent }) => (
  <span
    aria-hidden="true"
    title={agent.name}
    className={cn(
      "inline-flex size-[1.2em] shrink-0 items-center justify-center [&>svg]:size-full",
      BOARD_COLORS[agent.tone ?? "blue"],
    )}
  >
    {agent.logo ?? (
      <svg viewBox="0 0 16 16" fill="currentColor">
        <path d="M6 0h4v3h3v3h3v4h-3v3h-3v3H6v-3H3v-3H0V6h3V3h3zM6 6v4h4V6z" fillRule="evenodd" />
      </svg>
    )}
  </span>
);

const UpdateCount = ({
  value,
  formatValue,
  labels,
}: {
  value: number;
  formatValue: AgentBoardBaseProps["formatValue"];
  labels: AgentBoardLabels;
}) => {
  if (formatValue) {
    return <span className={BOARD_META}>{labels.updateCount(formatValue(value))}</span>;
  }
  const suffix = labels.updateCount("__N__").split("__N__");
  return (
    <span className={BOARD_META}>
      {suffix[0]}
      <RollingNumber value={value} />
      {suffix[1]}
    </span>
  );
};

const AgentTile = ({
  agent,
  count,
  formatValue,
  labels,
}: {
  agent: BoardAgent;
  count: number;
  formatValue: AgentBoardBaseProps["formatValue"];
  labels: AgentBoardLabels;
}) => (
  <>
    <Mark agent={agent} />
    <div className="min-w-0 flex-1">
      <p title={agent.name} className={BOARD_NAME}>
        {agent.name}
      </p>
      <div className="hidden leading-none @min-[40rem]:block">
        <UpdateCount value={count} formatValue={formatValue} labels={labels} />
      </div>
    </div>
    <span
      aria-hidden="true"
      title={agent.status === "working" ? labels.working : labels.idle}
      className={cn(
        "size-1.5 shrink-0 rounded-full",
        agent.status === "working"
          ? "bg-success ring-[3px] ring-success/15"
          : "bg-muted-foreground/40",
      )}
    />
  </>
);

const OutputTile = ({
  activity: { item, count, latest },
  formatValue,
  labels,
}: {
  activity: OutputActivity;
  formatValue: AgentBoardBaseProps["formatValue"];
  labels: AgentBoardLabels;
}) => {
  const parts = labels.outputCount("__N__").split("__N__");
  return (
    <>
      <span
        aria-hidden="true"
        className="inline-flex size-5 shrink-0 items-center justify-center text-palette-blue [&>svg]:size-full"
      >
        {item.icon ?? <Folder className="fill-current" />}
      </span>
      <div className="min-w-0">
        <p className={BOARD_NAME} title={item.name}>
          {item.name}
        </p>
        <p title={latest?.ref} className={BOARD_META}>
          {formatValue ? (
            labels.outputCount(formatValue(count))
          ) : (
            <>
              {parts[0]}
              <RollingNumber value={count} />
              {parts[1]}
            </>
          )}
          {latest?.ref && <> · {latest.ref}</>}
        </p>
      </div>
    </>
  );
};

const History = ({ activity }: { activity: ProjectActivity }) => (
  <div aria-hidden="true" className="flex h-4 items-stretch gap-0.5 px-1">
    {Array.from({ length: BOARD_HISTORY }, (_, i) => {
      const index = activity.count - BOARD_HISTORY + i;
      const agent = activity.recent[index % BOARD_HISTORY];
      return (
        <span
          key={index}
          className={cn(
            "flex-1 rounded-[2px]",
            index >= 0 && agent
              ? ["bg-current opacity-65", BOARD_COLORS[agent.tone ?? "blue"]]
              : "bg-muted",
          )}
        />
      );
    })}
  </div>
);

const Contributors = ({
  activity,
  formatValue,
  labels,
}: {
  activity: ProjectActivity;
  formatValue: AgentBoardBaseProps["formatValue"];
  labels: AgentBoardLabels;
}) => (
  <div className="flex min-h-6 items-center justify-between gap-1 px-1">
    <div className="flex min-w-0 -space-x-1 overflow-hidden py-0.5">
      {[...activity.people.values()].map((agent) => (
        <span
          key={agent.id}
          className="inline-flex size-5 shrink-0 items-center justify-center rounded-full border border-solid border-border bg-card text-[10px] shadow-xs"
        >
          <Mark agent={agent} />
        </span>
      ))}
    </div>
    <UpdateCount value={activity.count} formatValue={formatValue} labels={labels} />
  </div>
);

interface ProjectProps {
  activity: ProjectActivity;
  author: BoardAgent | undefined;
  onReview: AgentBoardBaseProps["onReview"];
  formatValue: AgentBoardBaseProps["formatValue"];
  labels: AgentBoardLabels;
}

const Review = ({
  activity: { item },
  onReview,
  labels,
}: Pick<ProjectProps, "activity" | "onReview" | "labels">) => (
  <div className="flex min-h-6 items-center justify-between gap-1 px-1 text-xs">
    <span className="inline-flex items-center gap-1 font-medium text-destructive">
      <MessageCircleWarning aria-hidden="true" className="size-3.5" />
      {labels.pendingReview}
    </span>
    {onReview && (
      <button
        type="button"
        aria-label={labels.reviewAction(item.name)}
        className="inline-flex h-6 cursor-pointer items-center rounded-lg border-0 bg-foreground px-2.5 font-medium text-background outline-none hover:bg-foreground/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-card"
        onClick={(event) => {
          event.currentTarget
            .closest<HTMLElement>('[tabindex="0"]')
            ?.focus({ preventScroll: true });
          onReview(item);
        }}
      >
        {labels.review}
      </button>
    )}
  </div>
);

const Author = ({
  author,
  pending,
  labels,
}: {
  author: BoardAgent;
  pending: boolean;
  labels: AgentBoardLabels;
}) => (
  <p
    className={cn(
      "m-0 truncate text-[11px] leading-4 font-medium",
      !pending && BOARD_COLORS[author.tone ?? "blue"],
    )}
    title={author.name}
  >
    {author.name}
    {pending && ` ${labels.requestedConfirm}`}
  </p>
);

const Summary = ({
  activity: { item, latest },
  author,
  labels,
}: Pick<ProjectProps, "activity" | "author" | "labels">) => {
  const text = item.needs?.text ?? latest?.text ?? labels.noUpdates;
  return (
    <div
      className={cn(
        "min-h-[74px] rounded-lg border border-solid px-2.5 py-2",
        item.needs
          ? "border-destructive/15 bg-destructive/5 text-destructive"
          : "border-border bg-muted/55 text-foreground",
      )}
    >
      <div key={item.needs ? "pending" : latest?.id} data-board-change="">
        {author && <Author author={author} pending={Boolean(item.needs)} labels={labels} />}
        <p
          title={text}
          className="m-0 mt-0.5 line-clamp-2 text-xs leading-[18px] [overflow-wrap:anywhere]"
        >
          {text}
        </p>
      </div>
    </div>
  );
};

const ProjectTile = ({ activity, author, onReview, formatValue, labels }: ProjectProps) => {
  const { item } = activity;
  return (
    <>
      <div className="flex min-h-9 items-center gap-2 px-1">
        <span
          aria-hidden="true"
          className="inline-flex size-5 shrink-0 items-center justify-center [&>svg]:size-full"
        >
          {item.source?.logo ?? <Layers />}
        </span>
        <div className="min-w-0 flex-1">
          <p title={item.name} className={BOARD_NAME}>
            {item.name}
          </p>
          {item.source && (
            <p title={item.source.name} className={BOARD_META}>
              {item.source.name}
            </p>
          )}
        </div>
        {item.needs && (
          <span
            aria-hidden="true"
            className="mt-1.5 size-1.5 shrink-0 self-start rounded-full bg-destructive ring-[3px] ring-destructive/15"
          />
        )}
      </div>
      <Summary activity={activity} author={author} labels={labels} />
      <History activity={activity} />
      {item.needs ? (
        <Review activity={activity} onReview={onReview} labels={labels} />
      ) : (
        <Contributors activity={activity} formatValue={formatValue} labels={labels} />
      )}
    </>
  );
};
const DEFAULT_AGENT_BOARD_LABELS: AgentBoardLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无看板数据",
  defaultTitle: "智能体看板",
  rows: {
    agents: "智能体",
    projects: "项目",
    outputs: "产出",
  },
  working: "工作中",
  idle: "空闲",
  updateCount: (count) => `${count} 次更新`,
  outputCount: (count) => `${count} 项`,
  noUpdates: "暂无更新",
  pendingReview: "待审核",
  review: "审核",
  reviewAction: (projectName) => `审核${projectName}`,
  requestedConfirm: "请求确认",
  agentCardLabel: (name, statusText, countText) => `${name}，${statusText}，${countText}`,
  projectCardLabel: (name, detail, pending) => `${name}，${pending ? `待审核，${detail}` : detail}`,
  outputCardLabel: (name, countText, ref) => `${name}，${countText}${ref ? `，最新 ${ref}` : ""}`,
  announcement: (agentName, projectName, text) =>
    `${agentName} 在${projectName}更新了进度，${text}`,
};
interface LinkProps {
  data: ReturnType<typeof summarizeBoard>;
  direction: "in" | "out";
  latest: string | undefined;
  selected: { row: "agents" | "projects" | "outputs"; index: number } | null;
}

const route = (edge: BoardEdge, sources: number, targets: number) => {
  const x = ((edge.from + 0.5) * 800) / sources;
  const end = ((edge.to + 0.5) * 800) / targets;
  if (x === end) return `M${x} 0 V72`;
  const y = 22 + (28 * (edge.from + 0.5)) / sources;
  const radius = Math.min(7, Math.abs(end - x) / 2);
  const dx = radius * Math.sign(end - x);
  return `M${x} 0 V${y - radius} Q${x} ${y} ${x + dx} ${y} H${end - dx} Q${end} ${y} ${end} ${y + radius} V72`;
};

const related = (
  edge: BoardEdge,
  selected: LinkProps["selected"],
  direction: LinkProps["direction"],
) => {
  if (!selected) return false;
  if (selected.row === "projects")
    return selected.index === (direction === "in" ? edge.to : edge.from);
  if (selected.row === "agents") return direction === "in" && selected.index === edge.from;
  return direction === "out" && selected.index === edge.to;
};

const Spark = ({ direction, d }: { direction: LinkProps["direction"]; d: string }) => (
  <path
    data-spark={direction}
    d={d}
    stroke="currentColor"
    pathLength={1}
    strokeDasharray=".23 2"
    strokeWidth={2.5}
  />
);

const BoardLinks = ({ data, direction, latest, selected }: LinkProps) => {
  const incoming = direction === "in";
  const edges = incoming ? data.incoming : data.outgoing;
  const sourceCount = incoming ? data.people.size : data.work.size;
  const targetCount = incoming ? data.work.size : data.results.size;
  if (!sourceCount || !targetCount) return null;
  return (
    <div
      aria-hidden="true"
      data-slot="board-gap"
      className="pointer-events-none relative -mx-1 hidden h-[72px] @min-[40rem]:block"
    >
      <svg
        data-slot="board-links"
        viewBox="0 0 800 72"
        preserveAspectRatio="none"
        fill="none"
        strokeLinecap="round"
        className="absolute inset-0 size-full overflow-visible"
      >
        {edges.map((edge) => {
          const d = route(edge, sourceCount, targetCount);
          const active = related(edge, selected, direction);
          const color = BOARD_COLORS[edge.agent.tone ?? "blue"];
          return (
            <g key={`${edge.from}:${edge.to}`} className={color}>
              <path
                d={d}
                stroke="currentColor"
                vectorEffect="non-scaling-stroke"
                strokeWidth={active ? 1.8 : 1.15}
                strokeOpacity={active ? 1 : direction === "in" ? 0.48 : 0.36}
                className={cn(!active && direction === "out" && "text-muted-foreground")}
              />
              {edge.updateId === latest && <Spark key={latest} direction={direction} d={d} />}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
interface BoardEdge {
  from: number;
  to: number;
  agent: BoardAgent;
  updateId: string;
}

const indexCards = <T extends { id: string }>(items: readonly T[]) =>
  new Map(
    items.map((item, index) => [
      item.id,
      { item, index, count: 0, latest: undefined as BoardUpdate | undefined },
    ]),
  );

interface ProjectActivity {
  item: BoardProject;
  index: number;
  count: number;
  latest?: BoardUpdate;
  people: Map<string, BoardAgent>;
  recent: BoardAgent[];
}

interface OutputActivity {
  item: BoardOutput;
  count: number;
  latest?: BoardUpdate;
}

const BOARD_HISTORY = 14;

const summarizeBoard = ({ agents, projects, outputs, updates }: AgentBoardData) => {
  const people = indexCards(agents);
  const results = indexCards(outputs ?? []);
  const work = new Map<string, ProjectActivity>(
    projects.map((item, index) => [
      item.id,
      { item, index, count: 0, people: new Map(), recent: [] },
    ]),
  );
  const incoming = new Map<string, BoardEdge>();
  const outgoing = new Map<string, BoardEdge>();
  let latest: BoardUpdate | undefined;
  for (const update of updates) {
    const agent = people.get(update.agent);
    const project = work.get(update.project);
    if (!agent || !project) continue;
    latest = update;
    agent.count++;
    project.count++;
    project.latest = update;
    project.people.set(agent.item.id, agent.item);
    project.recent[(project.count - 1) % BOARD_HISTORY] = agent.item;
    incoming.set(`${agent.index}:${project.index}`, {
      from: agent.index,
      to: project.index,
      agent: agent.item,
      updateId: update.id,
    });
    const result = update.output === undefined ? undefined : results.get(update.output);
    if (!result) continue;
    result.count++;
    result.latest = update;
    outgoing.set(`${project.index}:${result.index}`, {
      from: project.index,
      to: result.index,
      agent: agent.item,
      updateId: update.id,
    });
  }
  return {
    people,
    work,
    results,
    incoming: [...incoming.values()],
    outgoing: [...outgoing.values()],
    latest,
  };
};
type BoardSummary = ReturnType<typeof summarizeBoard>;

const defaultNumberFormat = new Intl.NumberFormat();
const formatNumber = (value: number, custom?: (n: number) => string) =>
  custom ? custom(value) : defaultNumberFormat.format(value);

const BoardRow = ({
  row,
  label,
  count,
  children,
}: {
  row: BoardRowKind;
  label: string;
  count: number;
  children: ReactNode;
}) => (
  <ul
    data-slot="board-row"
    data-row={row}
    aria-label={label}
    className={cn(
      BOARD_ROW,
      row === "projects" ? "grid-cols-1" : "grid-cols-2",
      "@min-[40rem]:grid-cols-[repeat(var(--board-columns),minmax(0,1fr))]",
    )}
    style={{ "--board-columns": Math.max(1, count) } as CSSProperties}
  >
    {children}
  </ul>
);

interface CardProps {
  row: BoardRowKind;
  index: number;
  label: string;
  active: boolean;
  select: (value: BoardSelection | null) => void;
  children: ReactNode;
  top?: string;
  bottom?: string;
}

const Card = ({ row, index, label, active, select, children, top, bottom }: CardProps) => {
  const highlight = () => select({ row, index });
  return (
    <li
      data-slot="board-card"
      data-active={active || undefined}
      aria-label={label}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      onFocusCapture={highlight}
      onBlurCapture={() => select(null)}
      onPointerEnter={highlight}
      onPointerLeave={() => select(null)}
      className={cn(
        BOARD_CARD,
        "relative h-full",
        row === "projects"
          ? "flex-col gap-2.5 px-1.5 pt-2.5 pb-2"
          : "items-center gap-2 px-2.5 py-1.5",
      )}
    >
      {top && (
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-0 left-1/2 hidden size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-solid border-current bg-card @min-[40rem]:block",
            top,
          )}
        />
      )}
      {children}
      {bottom && (
        <span
          aria-hidden="true"
          className={cn(
            "absolute bottom-0 left-1/2 hidden size-2 -translate-x-1/2 translate-y-1/2 rounded-full border-[1.5px] border-solid border-current bg-card @min-[40rem]:block",
            bottom,
          )}
        />
      )}
    </li>
  );
};

interface BoardCanvasProps {
  summary: BoardSummary;
  selected: BoardSelection | null;
  select: (value: BoardSelection | null) => void;
  formatValue: AgentBoardBaseProps["formatValue"];
  labels: AgentBoardLabels;
  onReview: AgentBoardBaseProps["onReview"];
}

const isSelected = (selected: BoardSelection | null, row: BoardRowKind, index: number) =>
  selected?.row === row && selected.index === index;

const AgentsRow = ({ summary, selected, select, formatValue, labels }: BoardCanvasProps) => (
  <BoardRow row="agents" label={labels.rows.agents} count={summary.people.size}>
    {Array.from(summary.people.values(), ({ item, count, index }) => {
      const statusText = item.status === "working" ? labels.working : labels.idle;
      const countText = labels.updateCount(formatNumber(count, formatValue));
      return (
        <Card
          key={item.id}
          row="agents"
          index={index}
          active={isSelected(selected, "agents", index)}
          label={labels.agentCardLabel(item.name, statusText, countText)}
          bottom={summary.work.size ? BOARD_COLORS[item.tone ?? "blue"] : undefined}
          select={select}
        >
          <AgentTile agent={item} count={count} formatValue={formatValue} labels={labels} />
        </Card>
      );
    })}
  </BoardRow>
);

const projectConnectors = (summary: BoardSummary, pending: boolean) => ({
  top: summary.people.size ? (pending ? "text-destructive" : "text-input") : undefined,
  bottom: summary.results.size ? "text-input" : undefined,
});

const ProjectCardItem = ({
  activity,
  board,
}: {
  activity: ProjectActivity;
  board: BoardCanvasProps;
}) => {
  const { summary, selected, select, formatValue, labels, onReview } = board;
  const { item, index, latest } = activity;
  const pending = Boolean(item.needs);
  const authorId = item.needs ? item.needs.agent : latest?.agent;
  const detail = item.needs ? item.needs.text : (latest?.text ?? labels.noUpdates);
  const connectors = projectConnectors(summary, pending);
  return (
    <Card
      row="projects"
      index={index}
      active={isSelected(selected, "projects", index)}
      label={labels.projectCardLabel(item.name, detail, pending)}
      select={select}
      top={connectors.top}
      bottom={connectors.bottom}
    >
      <ProjectTile
        activity={activity}
        author={authorId ? summary.people.get(authorId)?.item : undefined}
        onReview={onReview}
        formatValue={formatValue}
        labels={labels}
      />
    </Card>
  );
};

const ProjectsRow = (props: BoardCanvasProps) => (
  <BoardRow row="projects" label={props.labels.rows.projects} count={props.summary.work.size}>
    {Array.from(props.summary.work.values(), (activity) => (
      <ProjectCardItem key={activity.item.id} activity={activity} board={props} />
    ))}
  </BoardRow>
);

const OutputsRow = ({ summary, selected, select, formatValue, labels }: BoardCanvasProps) => (
  <BoardRow row="outputs" label={labels.rows.outputs} count={summary.results.size}>
    {Array.from(summary.results.values(), (activity) => {
      const { item, index, count, latest } = activity;
      const countText = labels.outputCount(formatNumber(count, formatValue));
      return (
        <Card
          key={item.id}
          row="outputs"
          index={index}
          active={isSelected(selected, "outputs", index)}
          select={select}
          top={summary.work.size ? "text-input" : undefined}
          label={labels.outputCardLabel(item.name, countText, latest?.ref)}
        >
          <OutputTile activity={activity} formatValue={formatValue} labels={labels} />
        </Card>
      );
    })}
  </BoardRow>
);

const BoardCanvas = (props: BoardCanvasProps) => {
  const { summary, selected } = props;
  const latest = summary.latest?.id;
  return (
    <div className="flex flex-col gap-4 @min-[40rem]:gap-0">
      {summary.people.size > 0 && <AgentsRow {...props} />}
      <BoardLinks direction="in" selected={selected} latest={latest} data={summary} />
      {summary.work.size > 0 && <ProjectsRow {...props} />}
      <BoardLinks direction="out" selected={selected} latest={latest} data={summary} />
      {summary.results.size > 0 && <OutputsRow {...props} />}
    </div>
  );
};
function nativeSectionProps<TSource>(props: AgentBoardProps<TSource>) {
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
    selected: _selected,
    defaultSelected: _defaultSelected,
    onSelectedChange: _onSelectedChange,
    formatValue: _formatValue,
    labels: _labels,
    onReview: _onReview,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const mergeLabels = (custom?: Partial<AgentBoardLabels>): AgentBoardLabels => ({
  ...DEFAULT_AGENT_BOARD_LABELS,
  ...custom,
  rows: { ...DEFAULT_AGENT_BOARD_LABELS.rows, ...custom?.rows },
});

const useBoardSelection = ({
  selected,
  defaultSelected = null,
  onSelectedChange,
}: Pick<AgentBoardBaseProps, "selected" | "defaultSelected" | "onSelectedChange">) => {
  const [inner, setInner] = useState<BoardSelection | null>(defaultSelected);
  const current = selected !== undefined ? selected : inner;
  const select = (next: BoardSelection | null) => {
    if (selected === undefined) setInner(next);
    onSelectedChange?.(next);
  };
  return { selected: current, select };
};

const announcementText = (summary: BoardSummary | undefined, labels: AgentBoardLabels) => {
  const latest = summary?.latest;
  if (!latest || !summary) return "";
  const agentName = summary.people.get(latest.agent)?.item.name ?? "";
  const projectName = summary.work.get(latest.project)?.item.name ?? "";
  return labels.announcement(agentName, projectName, latest.text);
};

const isBoardEmpty = (data: AgentBoardData | undefined) =>
  !data ||
  (data.agents.length === 0 && data.projects.length === 0 && (data.outputs?.length ?? 0) === 0);

const BoardHeader = ({
  title,
  headingId,
}: {
  title: AgentBoardBaseProps["title"];
  headingId: string;
}) => {
  if (!title) return null;
  return (
    <header data-slot="board-header" className="mb-3 flex items-center justify-between gap-2">
      <h2 id={headingId} className="m-0 text-sm font-semibold text-foreground">
        {title}
      </h2>
    </header>
  );
};

export function AgentBoard<TSource = AgentBoardData>(props: AgentBoardProps<TSource>) {
  const headingId = useId();
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, isBoardEmpty(data));
  const labels = useMemo(() => mergeLabels(props.labels), [props.labels]);
  const { selected, select } = useBoardSelection(props);
  const summary = useMemo(() => (data ? summarizeBoard(data) : undefined), [data]);

  return (
    <section
      data-slot="agent-board"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      aria-labelledby={props.title ? headingId : undefined}
      aria-label={props.title ? undefined : `${labels.defaultTitle} ${headingId}`}
      className={cn(agentBoardVariants, props.className)}
      {...nativeSectionProps(props)}
    >
      <BoardHeader title={props.title} headingId={headingId} />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
      >
        {summary && (
          <BoardCanvas
            summary={summary}
            selected={selected}
            select={select}
            formatValue={props.formatValue}
            labels={labels}
            onReview={props.onReview}
          />
        )}
      </DataState>
      <output aria-live="polite" className="sr-only">
        {status === "success" ? announcementText(summary, labels) : ""}
      </output>
      <style>{BOARD_STYLES}</style>
    </section>
  );
}
