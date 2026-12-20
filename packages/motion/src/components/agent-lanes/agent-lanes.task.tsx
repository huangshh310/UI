import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { ArrowUpRight, TriangleAlert } from "lucide-react";
import { useRef, type Ref } from "react";
import { laneStateLabel, type LaneBlock } from "./agent-lanes.model.js";
import type { AgentLanesBaseProps, AgentLanesLabels, LaneTask } from "./agent-lanes.types.js";
import { laneAction, laneColors, lanePopup, laneTrigger } from "./agent-lanes.variants.js";

export interface LaneActions extends Pick<
  AgentLanesBaseProps,
  "onApprove" | "onReject" | "onOpen"
> {
  openTaskId: string | null;
  setOpenTaskId: (id: string | null) => void;
  formatValue: (ms: number) => string;
  labels: AgentLanesLabels;
}

interface TaskProps {
  block: LaneBlock;
  agent: string;
  actions: LaneActions;
}

function LaneCaption({ task, labels }: { task: LaneTask; labels: AgentLanesLabels }) {
  const waiting = task.status === "waiting";
  return (
    <span className="flex w-full min-w-0 items-center gap-1 px-0.5 @min-[42px]/task:px-1.5">
      {!!task.tools?.length && (
        <span
          aria-hidden
          className="hidden shrink-0 items-center gap-0.5 @min-[58px]/task:inline-flex"
        >
          {task.tools.slice(0, 2).map((tool, i) => (
            <span
              key={i}
              className="inline-flex size-3 items-center justify-center text-card-foreground [&_svg]:size-3"
            >
              {tool}
            </span>
          ))}
        </span>
      )}
      <span className="min-w-0 flex-1 truncate">{task.title}</span>
      {waiting && (
        <span
          aria-hidden
          className="hidden shrink-0 items-center gap-1 rounded-sm bg-card px-1 text-[11px] shadow-xs @min-[32px]/task:flex"
        >
          <TriangleAlert size={11} />
          <span className="hidden @min-[155px]/task:inline">{labels.statusWaiting}</span>
        </span>
      )}
    </span>
  );
}

function LaneDecision({
  task,
  labels,
  onApprove,
  onReject,
  primary,
}: {
  task: LaneTask;
  labels: AgentLanesLabels;
  onApprove?: () => void;
  onReject?: () => void;
  primary: Ref<HTMLButtonElement>;
}) {
  const hasActions = Boolean(onApprove || onReject);
  return (
    <>
      <div className="font-medium">{task.title}</div>
      <div className="mt-1 leading-5 text-muted-foreground">{task.ask ?? labels.defaultAsk}</div>
      {hasActions && (
        <div className="mt-3 flex flex-row-reverse gap-2">
          {onApprove && (
            <button
              type="button"
              ref={primary}
              className={cn(laneAction, "bg-foreground text-background hover:bg-foreground/90")}
              onClick={onApprove}
            >
              {labels.approve}
            </button>
          )}
          {onReject && (
            <button
              type="button"
              ref={onApprove ? undefined : primary}
              className={cn(
                laneAction,
                "bg-card text-card-foreground shadow-xs ring-1 ring-border hover:bg-muted",
              )}
              onClick={onReject}
            >
              {labels.reject}
            </button>
          )}
        </div>
      )}
    </>
  );
}

function LaneSummary({
  block,
  agent,
  actions,
  open,
}: {
  block: LaneBlock;
  agent: string;
  actions: LaneActions;
  open?: () => void;
}) {
  const { task, duration } = block;
  const lines = typeof task.summary === "string" ? [task.summary] : task.summary;
  const statusLabel = laneStateLabel(task.status, actions.labels);
  return (
    <>
      <div className="text-[11px] font-medium">
        {agent} · {statusLabel} · {actions.formatValue(duration)}
      </div>
      {lines?.length ? (
        <ul className="m-0 mt-1 list-disc space-y-0.5 pl-3.5">
          {lines.map((line, index) => (
            <li key={index}>{line}</li>
          ))}
        </ul>
      ) : (
        <div className="mt-1">{task.title}</div>
      )}
      {open && (
        <button
          type="button"
          className={cn(laneAction, "mt-1 bg-transparent px-0 text-inherit hover:underline")}
          onClick={open}
        >
          {actions.labels.openAction}
          <ArrowUpRight size={12} aria-hidden />
        </button>
      )}
    </>
  );
}

function bindTaskCallback(
  handler: ((task: LaneTask) => void) | undefined,
  task: LaneTask,
  close: () => void,
) {
  if (!handler) return undefined;
  return () => {
    close();
    handler(task);
  };
}

function LaneContent({ block, agent, actions, close }: TaskProps & { close: () => void }) {
  const primary = useRef<HTMLButtonElement>(null);
  const { task } = block;
  const waiting = task.status === "waiting";
  const approve = bindTaskCallback(actions.onApprove, task, close);
  const reject = bindTaskCallback(actions.onReject, task, close);
  const open = bindTaskCallback(actions.onOpen, task, close);
  const hasApprovalActions = waiting && Boolean(approve || reject);
  return (
    <Popover.Portal>
      <Popover.Positioner sideOffset={6} className="z-(--ui-z-popover) outline-none">
        <Popover.Popup
          data-slot="agent-lanes-popover"
          aria-label={
            waiting
              ? actions.labels.approvalDialogLabel(task.title)
              : actions.labels.detailDialogLabel(task.title)
          }
          initialFocus={hasApprovalActions ? primary : false}
          className={cn(
            lanePopup,
            "wrap-anywhere",
            waiting
              ? "w-[268px] bg-popover p-3 text-popover-foreground ring-1 ring-border"
              : "w-max max-w-[min(260px,calc(100vw-24px))] bg-foreground px-2.5 py-2 text-background",
          )}
        >
          {waiting ? (
            <LaneDecision
              primary={primary}
              task={task}
              labels={actions.labels}
              onApprove={approve}
              onReject={reject}
            />
          ) : (
            <LaneSummary block={block} agent={agent} actions={actions} open={open} />
          )}
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  );
}

export function LaneTaskButton(props: TaskProps) {
  const { task, duration } = props.block;
  const { actions } = props;
  const state = laneColors[task.status];
  const statusLabel = laneStateLabel(task.status, actions.labels);
  const waiting = task.status === "waiting";
  const isOpen = actions.openTaskId === task.id;
  return (
    <Popover.Root
      open={isOpen}
      onOpenChange={(nextOpen) => {
        actions.setOpenTaskId(nextOpen ? task.id : isOpen ? null : actions.openTaskId);
      }}
    >
      <Popover.Trigger
        type="button"
        data-slot="agent-lanes-task"
        openOnHover={!waiting}
        delay={160}
        closeDelay={120}
        className={cn(laneTrigger, state.block)}
        aria-label={actions.labels.taskAriaLabel(
          task.title,
          statusLabel,
          props.agent,
          actions.formatValue(duration),
        )}
      >
        <LaneCaption task={task} labels={actions.labels} />
      </Popover.Trigger>
      <LaneContent {...props} close={() => actions.setOpenTaskId(null)} />
    </Popover.Root>
  );
}
