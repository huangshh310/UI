"use client";

import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { AgentTile, OutputTile, ProjectTile } from "./agent-board.cards.js";
import { BoardLinks } from "./agent-board.links.js";
import { summarizeBoard } from "./agent-board.model.js";
import type { AgentBoardProps } from "./agent-board.types.js";
import {
  agentBoardVariants,
  BOARD_CARD,
  BOARD_COLORS,
  BOARD_ROW,
  BOARD_STYLES,
} from "./agent-board.variants.js";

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
