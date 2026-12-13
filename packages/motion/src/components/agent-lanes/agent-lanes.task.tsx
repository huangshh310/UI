import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { ArrowUpRight, TriangleAlert } from "lucide-react";
import { useRef, useState } from "react";
import { laneDuration, type LaneBlock } from "./agent-lanes.model.js";
import { laneColors, laneAction, lanePopup, laneTrigger } from "./agent-lanes.variants.js";
import type { AgentLanesProps, LaneTask } from "./agent-lanes.types.js";
export interface LaneActions extends Pick<AgentLanesProps, "onOpen"> {
  decide: (task: LaneTask, approved: boolean) => void;
}
interface TaskProps {
  block: LaneBlock;
  agent: string;
  actions: LaneActions;
}
function LaneCaption({ task }: { task: LaneTask }) {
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
          <span className="hidden @min-[155px]/task:inline">待确认</span>
        </span>
      )}
    </span>
  );
}
function LaneDecision({
  task,
  decide,
  primary,
}: {
  task: LaneTask;
  decide: (approved: boolean) => void;
  primary: React.Ref<HTMLButtonElement>;
}) {
  return (
    <>
      <div className="font-medium">{task.title}</div>
      <div className="mt-1 leading-5 text-muted-foreground">
        {task.ask ?? "是否允许继续执行此任务？"}
      </div>
      <div className="mt-3 flex flex-row-reverse gap-2">
        <button
          type="button"
          ref={primary}
          className={cn(laneAction, "bg-foreground text-background hover:bg-foreground/90")}
          onClick={() => decide(true)}
        >
          批准
        </button>
        <button
          type="button"
          className={cn(
            laneAction,
            "bg-card text-card-foreground shadow-xs ring-1 ring-border hover:bg-muted",
          )}
          onClick={() => decide(false)}
        >
          拒绝
        </button>
      </div>
    </>
  );
}
function LaneSummary({
  block,
  agent,
  open,
}: {
  block: LaneBlock;
  agent: string;
  open?: () => void;
}) {
  const { task, duration } = block;
  const lines = typeof task.summary === "string" ? [task.summary] : task.summary;
  return (
    <>
      <div className="text-[11px] font-medium">
        {agent} · {laneColors[task.status].label} · {laneDuration(duration)}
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
          打开
          <ArrowUpRight size={12} aria-hidden />
        </button>
      )}
    </>
  );
}
function LaneContent({ block, agent, actions, close }: TaskProps & { close: () => void }) {
  const primary = useRef<HTMLButtonElement>(null);
  const { task } = block;
  const waiting = task.status === "waiting";
  function decide(value: boolean) {
    close();
    actions.decide(task, value);
  }
  function open() {
    close();
    actions.onOpen?.(task);
  }
  return (
    <Popover.Portal>
      <Popover.Positioner sideOffset={6} className="z-(--ui-z-popover) outline-none">
        <Popover.Popup
          aria-label={task.title + (waiting ? "审批" : "详情")}
          initialFocus={waiting ? primary : false}
          className={cn(
            lanePopup,
            "wrap-anywhere",
            waiting
              ? "w-[268px] bg-popover p-3 text-popover-foreground ring-1 ring-border"
              : "w-max max-w-[min(260px,calc(100vw-24px))] bg-foreground px-2.5 py-2 text-background",
          )}
        >
          {waiting ? (
            <LaneDecision primary={primary} task={task} decide={decide} />
          ) : (
            <LaneSummary block={block} agent={agent} open={actions.onOpen ? open : undefined} />
          )}
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  );
}
export function LaneTaskButton(props: TaskProps) {
  const [open, setOpen] = useState(false);
  const { task, duration } = props.block;
  const state = laneColors[task.status];
  const waiting = task.status === "waiting";
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        type="button"
        openOnHover={!waiting}
        delay={160}
        closeDelay={120}
        className={cn(laneTrigger, state.block)}
        aria-label={`${task.title} ${state.label}，${props.agent}，${laneDuration(duration)}`}
      >
        <LaneCaption task={task} />
      </Popover.Trigger>
      <LaneContent {...props} close={() => setOpen(false)} />
    </Popover.Root>
  );
}
