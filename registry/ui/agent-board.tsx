// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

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
  "box-border flex min-w-0 rounded-xl border border-solid border-border bg-card text-card-foreground shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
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
export interface AgentBoardProps extends Omit<ComponentProps<"section">, "children"> {
  agents: readonly BoardAgent[];
  projects: readonly BoardProject[];
  outputs?: readonly BoardOutput[];
  updates: readonly BoardUpdate[];
  onReview?: (project: BoardProject) => void;
}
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

const Count = ({ value }: { value: number }) => (
  <span className={BOARD_META}>
    <RollingNumber value={value} /> 次更新
  </span>
);

const AgentTile = ({ agent, count }: { agent: BoardAgent; count: number }) => (
  <>
    <Mark agent={agent} />
    <div className="min-w-0 flex-1">
      <p title={agent.name} className={BOARD_NAME}>
        {agent.name}
      </p>
      <div className="hidden leading-none @min-[40rem]:block">
        <Count value={count} />
      </div>
    </div>
    <span
      aria-hidden="true"
      title={agent.status === "working" ? "工作中" : "空闲"}
      className={cn(
        "size-1.5 shrink-0 rounded-full",
        agent.status === "working"
          ? "bg-success ring-[3px] ring-success/15"
          : "bg-muted-foreground/40",
      )}
    />
  </>
);

const OutputTile = ({ activity: { item, count, latest } }: { activity: OutputActivity }) => (
  <>
    <span
      aria-hidden="true"
      className="inline-flex size-5 shrink-0 items-center justify-center text-primary [&>svg]:size-full"
    >
      {item.icon ?? <Folder className="fill-current" />}
    </span>
    <div className="min-w-0">
      <p className={BOARD_NAME} title={item.name}>
        {item.name}
      </p>
      <p title={latest?.ref} className={BOARD_META}>
        <RollingNumber value={count} /> 项{latest?.ref && <> · {latest.ref}</>}
      </p>
    </div>
  </>
);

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

const Contributors = ({ activity }: { activity: ProjectActivity }) => (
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
    <Count value={activity.count} />
  </div>
);

interface ProjectProps {
  activity: ProjectActivity;
  author: BoardAgent | undefined;
  onReview: AgentBoardProps["onReview"];
}

const Review = ({ activity: { item }, onReview }: Pick<ProjectProps, "activity" | "onReview">) => (
  <div className="flex min-h-6 items-center justify-between gap-1 px-1 text-xs">
    <span className="inline-flex items-center gap-1 font-medium text-destructive">
      <MessageCircleWarning aria-hidden="true" className="size-3.5" />
      待审核
    </span>
    {onReview && (
      <button
        type="button"
        aria-label={`审核${item.name}`}
        className="inline-flex h-6 cursor-pointer items-center rounded-lg border-0 bg-foreground px-2.5 font-medium text-background outline-none hover:bg-foreground/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        onClick={(event) => {
          event.currentTarget
            .closest<HTMLElement>('[tabindex="0"]')
            ?.focus({ preventScroll: true });
          onReview(item);
        }}
      >
        审核
      </button>
    )}
  </div>
);

const Author = ({ author, pending }: { author: BoardAgent; pending: boolean }) => (
  <p
    className={cn(
      "m-0 truncate text-[11px] leading-4 font-medium",
      !pending && BOARD_COLORS[author.tone ?? "blue"],
    )}
    title={author.name}
  >
    {author.name}
    {pending && " 请求确认"}
  </p>
);

const Summary = ({ activity: { item, latest }, author }: Omit<ProjectProps, "onReview">) => {
  const text = item.needs?.text ?? latest?.text ?? "暂无更新";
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
        {author && <Author author={author} pending={Boolean(item.needs)} />}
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

const ProjectTile = ({ activity, author, onReview }: ProjectProps) => {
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
      <Summary activity={activity} author={author} />
      <History activity={activity} />
      {item.needs ? (
        <Review activity={activity} onReview={onReview} />
      ) : (
        <Contributors activity={activity} />
      )}
    </>
  );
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

const summarizeBoard = ({ agents, projects, outputs, updates }: AgentBoardProps) => {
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
type Row = "agents" | "projects" | "outputs";
type Selection = { row: Row; index: number } | null;
type BoardData = ReturnType<typeof summarizeBoard>;
const labels = { agents: "智能体", projects: "项目", outputs: "产出" };

const BoardRow = ({ row, count, children }: { row: Row; count: number; children: ReactNode }) => (
  <ul
    aria-label={labels[row]}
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
  row: Row;
  index: number;
  label: string;
  select: (value: Selection) => void;
  children: ReactNode;
  top?: string;
  bottom?: string;
}

const Card = ({ row, index, label, select, children, top, bottom }: CardProps) => {
  const highlight = () => select({ row, index });
  return (
    <li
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

interface RowProps {
  data: BoardData;
  select: CardProps["select"];
}
const Agents = ({ data, select }: RowProps) => (
  <BoardRow row="agents" count={data.people.size}>
    {Array.from(data.people.values(), ({ item, count, index }) => (
      <Card
        key={item.id}
        row="agents"
        index={index}
        label={`${item.name}，${item.status === "working" ? "工作中" : "空闲"}，${count} 次更新`}
        bottom={data.work.size ? BOARD_COLORS[item.tone ?? "blue"] : undefined}
        select={select}
      >
        <AgentTile agent={item} count={count} />
      </Card>
    ))}
  </BoardRow>
);

const projectLabel = (project: AgentBoardProps["projects"][number], text?: string) =>
  `${project.name}，${project.needs ? `待审核，${project.needs.text}` : (text ?? "暂无更新")}`;

const Projects = ({ data, select, onReview }: RowProps & Pick<AgentBoardProps, "onReview">) => (
  <BoardRow row="projects" count={data.work.size}>
    {Array.from(data.work.values(), (activity) => {
      const { item, index, latest } = activity;
      const author = item.needs ? item.needs.agent : latest?.agent;
      return (
        <Card
          key={item.id}
          row="projects"
          label={projectLabel(item, latest?.text)}
          index={index}
          select={select}
          top={data.people.size ? (item.needs ? "text-destructive" : "text-input") : undefined}
          bottom={data.results.size ? "text-input" : undefined}
        >
          <ProjectTile
            activity={activity}
            author={author ? data.people.get(author)?.item : undefined}
            onReview={onReview}
          />
        </Card>
      );
    })}
  </BoardRow>
);

const Outputs = ({ data, select }: RowProps) => (
  <BoardRow row="outputs" count={data.results.size}>
    {Array.from(data.results.values(), (activity) => {
      const { item, index, count, latest } = activity;
      return (
        <Card
          key={item.id}
          row="outputs"
          index={index}
          select={select}
          top={data.work.size ? "text-input" : undefined}
          label={`${item.name}，${count} 项${latest?.ref ? `，最新 ${latest.ref}` : ""}`}
        >
          <OutputTile activity={activity} />
        </Card>
      );
    })}
  </BoardRow>
);

const announcement = ({ latest, people, work }: BoardData) =>
  latest
    ? `${people.get(latest.agent)?.item.name} 在${work.get(latest.project)?.item.name}更新了进度，${latest.text}`
    : "";

export const AgentBoard = ({
  agents,
  projects,
  outputs,
  updates,
  onReview,
  title = "智能体看板",
  className,
  ...props
}: AgentBoardProps) => {
  const id = useId();
  const [selected, select] = useState<Selection>(null);
  const data = useMemo(
    () => summarizeBoard({ agents, projects, outputs, updates }),
    [agents, projects, outputs, updates],
  );
  const links = { selected, latest: data.latest?.id, data };
  return (
    <section
      data-slot="agent-board"
      aria-label={`${title} ${id}`}
      className={cn(agentBoardVariants, className)}
      {...props}
    >
      <div className="flex flex-col gap-4 @min-[40rem]:gap-0">
        {data.people.size > 0 && <Agents data={data} select={select} />}
        <BoardLinks direction="in" {...links} />
        {data.work.size > 0 && <Projects data={data} select={select} onReview={onReview} />}
        <BoardLinks direction="out" {...links} />
        {data.results.size > 0 && <Outputs data={data} select={select} />}
      </div>
      <output aria-live="polite" className="sr-only">
        {announcement(data)}
      </output>
      <style>{BOARD_STYLES}</style>
    </section>
  );
};
