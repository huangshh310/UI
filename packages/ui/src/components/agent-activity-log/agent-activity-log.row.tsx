"use client";

import { cn } from "@matt-ui/utils";
import { Check, File, UserRound } from "lucide-react";
import type {
  AgentActivityAgent,
  AgentActivityEntry,
  AgentActivityLogBaseProps,
  AgentActivityLogLabels,
} from "./agent-activity-log.types.js";
import { ACTIVITY_FOCUS, ANSWER_BUTTON } from "./agent-activity-log.variants.js";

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

export const ActivityRow = ({
  entry,
  agent,
  group,
  indent,
  formatDate,
  onAnswer,
  labels,
}: RowProps) => {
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
