"use client";

import { cn } from "@matt-ui/utils";
import type { CSSProperties, ReactNode } from "react";
import { AgentTile, OutputTile, ProjectTile } from "./agent-board.cards.js";
import { BoardLinks } from "./agent-board.links.js";
import type { ProjectActivity, summarizeBoard } from "./agent-board.model.js";
import type {
  AgentBoardBaseProps,
  AgentBoardLabels,
  BoardRowKind,
  BoardSelection,
} from "./agent-board.types.js";
import { BOARD_CARD, BOARD_COLORS, BOARD_ROW } from "./agent-board.variants.js";

export type BoardSummary = ReturnType<typeof summarizeBoard>;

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

export interface BoardCanvasProps {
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

export const BoardCanvas = (props: BoardCanvasProps) => {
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
