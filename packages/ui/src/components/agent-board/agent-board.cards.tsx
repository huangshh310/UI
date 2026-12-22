"use client";

import { cn } from "@matt-ui/utils";
import { Folder, Layers, MessageCircleWarning } from "lucide-react";
import { RollingNumber } from "../rolling-number/index.js";
import { BOARD_HISTORY, type OutputActivity, type ProjectActivity } from "./agent-board.model.js";
import type { AgentBoardBaseProps, AgentBoardLabels, BoardAgent } from "./agent-board.types.js";
import { BOARD_COLORS, BOARD_META, BOARD_NAME } from "./agent-board.variants.js";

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

export const AgentTile = ({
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

export const OutputTile = ({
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

export const ProjectTile = ({ activity, author, onReview, formatValue, labels }: ProjectProps) => {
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
