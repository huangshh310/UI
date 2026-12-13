import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { useRef, useState, type ReactNode, type Ref } from "react";
import { fleetDuration } from "./agent-fleet.model.js";
import type { AgentFleetProps, FleetAgent, FleetStep } from "./agent-fleet.types.js";
import {
  fleetAction,
  fleetCard,
  fleetQuiet,
  fleetStates,
  fleetTile,
} from "./agent-fleet.variants.js";

function FleetSteps({ steps }: { steps: readonly FleetStep[] }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between px-1 font-medium">
        任务
        <span className="text-[11px] font-normal text-muted-foreground">
          {steps.filter((step) => step.status === "done").length}/{steps.length} 已完成
        </span>
      </div>
      <div className="rounded-lg bg-muted/60 p-1">
        {steps.map((step, index) => {
          const status = step.status ? fleetStates[step.status] : undefined;
          return (
            <div
              key={index}
              className={cn(
                "flex items-center gap-2 px-1 py-1.5",
                step.status === "done" || step.status === "stopped" || step.status === "queued"
                  ? "text-muted-foreground"
                  : "font-medium",
              )}
            >
              {step.tool && (
                <span aria-hidden className={cn(fleetTile, "size-4 rounded-sm [&_svg]:size-3")}>
                  {step.tool}
                </span>
              )}
              <span className="min-w-0 flex-1 wrap-anywhere">{step.title}</span>
              {step.took !== undefined ? (
                <span className="text-[11px] tabular-nums">
                  <span className="sr-only">{status?.label}</span>
                  {typeof step.took === "number" ? fleetDuration(step.took) : step.took}
                </span>
              ) : (
                <span className="text-[11px]">{status?.label}</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
interface FleetTasksProps extends Pick<AgentFleetProps, "onResolve" | "onSelect"> {
  agent: FleetAgent;
  children: ReactNode;
}
function FleetPrompt({
  agent,
  onResolve,
  primary,
  close,
}: Pick<FleetTasksProps, "agent" | "onResolve"> & {
  primary: Ref<HTMLButtonElement>;
  close: () => void;
}) {
  const waiting = agent.status === "waiting";
  return (
    <div className="flex flex-col gap-1 px-1 pt-1">
      <span className="font-medium">{waiting ? "需要你确认" : "执行失败"}</span>
      <span className="wrap-anywhere text-muted-foreground">
        {(waiting ? agent.ask : agent.error) ?? agent.task}
      </span>
      {onResolve && (
        <div className="mt-1 flex flex-row-reverse gap-1.5">
          <button
            type="button"
            ref={primary}
            className={cn(fleetAction, "bg-foreground text-background hover:bg-foreground/90")}
            onClick={() => {
              close();
              onResolve(agent, waiting ? "approve" : "retry");
            }}
          >
            {waiting ? "批准" : "重试"}
          </button>
          <button
            type="button"
            className={cn(fleetAction, fleetQuiet)}
            onClick={() => {
              close();
              onResolve(agent, waiting ? "reject" : "dismiss");
            }}
          >
            {waiting ? "拒绝" : "忽略"}
          </button>
        </div>
      )}
    </div>
  );
}
export function FleetTasks({ agent, onResolve, onSelect, children }: FleetTasksProps) {
  const [open, setOpen] = useState(false);
  const primary = useRef<HTMLButtonElement>(null);
  const waiting = agent.status === "waiting";
  const prompt = waiting || agent.status === "failed";
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger type="button" className={fleetCard} onClick={() => onSelect?.(agent)}>
        {children}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          align="start"
          sideOffset={6}
          className="z-(--ui-z-popover) outline-none"
        >
          <Popover.Popup
            aria-label={agent.name + "的任务"}
            initialFocus={prompt && onResolve ? primary : true}
            className="box-border flex max-h-[min(80vh,var(--available-height))] w-[312px] max-w-[calc(100vw-24px)] flex-col gap-5 overflow-y-auto rounded-xl bg-popover p-2 font-sans text-xs leading-4 text-popover-foreground shadow-lg ring-1 ring-border/70 outline-none transition-[opacity,transform] duration-(--ui-duration-fast) data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none"
          >
            {prompt && (
              <FleetPrompt
                agent={agent}
                primary={primary}
                close={() => setOpen(false)}
                onResolve={onResolve}
              />
            )}
            {!!agent.steps?.length && <FleetSteps steps={agent.steps} />}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
