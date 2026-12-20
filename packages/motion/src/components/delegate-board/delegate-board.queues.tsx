import { cn } from "@matt-ui/utils";
import { useId } from "react";
import {
  busyUntil,
  type BoardActions,
  type BoardView,
  type Queue,
} from "./delegate-board.model.js";
import { TaskButton } from "./delegate-board.task.js";
import { boardAction } from "./delegate-board.variants.js";

interface LaneProps {
  queue: Queue;
  actions: BoardActions;
  index: number;
  count: number;
}

function AgentSummary({ queue, actions, index }: LaneProps) {
  const { agent } = queue;
  const { selected, formatValue, labels } = actions;
  return (
    <div className="flex flex-wrap items-start gap-2">
      <span className="grid size-7 shrink-0 place-items-center rounded-md bg-card font-semibold shadow-sm ring-1 ring-border">
        {agent.avatar ?? agent.name.at(0)}
      </span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[13px] font-medium">
          {!!selected && <span className="mr-1 text-muted-foreground">{index + 1}</span>}
          {agent.name}
        </div>
        <div className="truncate text-muted-foreground">
          {agent.model} {agent.rate !== undefined && labels.ratePerMinute(formatValue(agent.rate))}
        </div>
      </div>
      <Availability queue={queue} actions={actions} index={index} />
    </div>
  );
}

function OverflowTasks({ tasks }: { tasks: Queue["tasks"] }) {
  const id = useId();
  return (
    <li className="group/more relative">
      <button type="button" className={boardAction} aria-describedby={id}>
        +{tasks.length - 3}
      </button>
      <span
        role="tooltip"
        id={id}
        className="absolute right-0 bottom-full z-(--ui-z-tooltip) hidden w-44 rounded-lg bg-popover p-2 text-popover-foreground shadow-md group-hover/more:block group-focus-within/more:block"
      >
        {tasks.slice(3).map((t) => (
          <span key={t.id} className="block break-words">
            {t.title}
          </span>
        ))}
      </span>
    </li>
  );
}

function QueueLane(props: LaneProps) {
  const { queue, actions, index, count } = props;
  return (
    <div
      data-slot="delegate-board-lane"
      data-delegate-target={index}
      className={cn(
        "min-h-[78px] rounded-lg px-2 py-2.5 transition-colors motion-reduce:transition-none",
        actions.selected?.target === index && "bg-trail/5 ring-1 ring-trail/40",
      )}
    >
      <AgentSummary {...props} />
      <ul
        aria-label={queue.agent.name}
        className="m-0 mt-1 flex list-none flex-wrap items-center gap-1 p-0 pl-9"
      >
        {queue.tasks.slice(0, 3).map((task, i) => (
          <li className="min-w-0 max-w-full" key={task.id}>
            <TaskButton
              task={task}
              from={index}
              count={count}
              actions={actions}
              running={i === 0}
            />
          </li>
        ))}
        {queue.tasks.length > 3 && <OverflowTasks tasks={queue.tasks} />}
      </ul>
    </div>
  );
}

function UnassignedSection({
  view,
  actions,
  uid,
}: {
  view: BoardView;
  actions: BoardActions;
  uid: string;
}) {
  const { labels } = actions;
  return (
    <section
      data-slot="delegate-board-unassigned"
      data-delegate-target="-1"
      aria-label={`${labels.unassigned} ${uid}`}
      className={cn(
        "min-w-0 rounded-lg bg-muted/30 p-2",
        actions.selected?.target === -1 && "ring-1 ring-info",
      )}
    >
      <div className="mb-3 text-muted-foreground">
        {labels.unassigned}{" "}
        <span className="ml-1 rounded-sm bg-card px-1 py-0.5 tabular-nums">{view.pile.length}</span>
      </div>
      <div className="grid gap-2">
        {view.pile.map((task) => (
          <TaskButton
            key={task.id}
            task={task}
            from={-1}
            count={view.queues.length}
            actions={actions}
          />
        ))}
        {!view.pile.length && (
          <div className="py-6 text-center text-muted-foreground">{labels.allAssigned}</div>
        )}
      </div>
    </section>
  );
}

export function Queues({ view, actions }: { view: BoardView; actions: BoardActions }) {
  const uid = useId();
  const { labels, formatValue } = actions;
  return (
    <div
      data-slot="delegate-board-body"
      className="grid gap-5 p-3 @min-[560px]/delegate:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"
    >
      <UnassignedSection view={view} actions={actions} uid={uid} />
      <section
        data-slot="delegate-board-agents"
        aria-label={`${labels.agents} ${uid}`}
        className="min-w-0"
      >
        <div className="mb-1 flex items-center justify-between px-1 text-muted-foreground">
          {labels.agents}
          {view.priced && <span>{labels.queueCost(formatValue(view.cost))}</span>}
        </div>
        {view.queues.map((queue, index) => (
          <QueueLane
            key={queue.agent.id}
            queue={queue}
            actions={actions}
            index={index}
            count={view.queues.length}
          />
        ))}
      </section>
    </div>
  );
}

function Availability({ queue, actions, index }: Omit<LaneProps, "count">) {
  const { agent, minutes, tasks } = queue;
  const { selected, formatValue, formatDate, labels, now } = actions;
  const proposed =
    selected?.target === index && !tasks.includes(selected.task) ? selected.task : undefined;
  return (
    <div
      className={cn(
        "rounded-md px-1.5 py-0.5",
        proposed
          ? "bg-trail/10 text-trail-strong"
          : minutes
            ? "bg-muted"
            : "bg-success/10 text-success",
      )}
    >
      {busyUntil(now, minutes + (proposed?.estimate ?? 0), labels, formatDate)}
      {proposed &&
        agent.rate !== undefined &&
        ` ${labels.addedCost(formatValue(proposed.estimate * agent.rate))}`}
    </div>
  );
}
