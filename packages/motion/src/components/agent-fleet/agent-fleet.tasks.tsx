import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { useRef, useState, type ReactNode, type Ref } from "react";
import { fleetDuration, fleetStateLabel } from "./agent-fleet.model.js";
import type {
  AgentFleetBaseProps,
  AgentFleetLabels,
  FleetAgent,
  FleetStep,
} from "./agent-fleet.types.js";
import { fleetAction, fleetCard, fleetQuiet, fleetTile } from "./agent-fleet.variants.js";

function FleetSteps({ steps, labels }: { steps: readonly FleetStep[]; labels: AgentFleetLabels }) {
  const doneCount = steps.filter((step) => step.status === "done").length;
  return (
    <div data-slot="agent-fleet-steps" className="flex flex-col gap-2">
      <div className="flex items-center justify-between px-1 font-medium">
        {labels.stepsHeading}
        <span className="text-[11px] font-normal text-muted-foreground">
          {labels.stepsCompleted(doneCount, steps.length)}
        </span>
      </div>
      <div className="rounded-lg bg-muted/60 p-1">
        {steps.map((step, index) => {
          const statusLabel = step.status ? fleetStateLabel(step.status, labels) : undefined;
          const muted =
            step.status === "done" || step.status === "stopped" || step.status === "queued";
          return (
            <div
              key={index}
              className={cn(
                "flex items-center gap-2 px-1 py-1.5",
                muted ? "text-muted-foreground" : "font-medium",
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
                  <span className="sr-only">{statusLabel}</span>
                  {typeof step.took === "number" ? fleetDuration(step.took) : step.took}
                </span>
              ) : (
                <span className="text-[11px]">{statusLabel}</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface FleetTasksProps extends Pick<AgentFleetBaseProps, "onResolve" | "onSelect"> {
  agent: FleetAgent;
  labels: AgentFleetLabels;
  children: ReactNode;
}

function FleetPrompt({
  agent,
  labels,
  onResolve,
  primary,
  close,
}: Pick<FleetTasksProps, "agent" | "labels" | "onResolve"> & {
  primary: Ref<HTMLButtonElement>;
  close: () => void;
}) {
  const waiting = agent.status === "waiting";
  return (
    <div data-slot="agent-fleet-prompt" className="flex flex-col gap-1 px-1 pt-1">
      <span className="font-medium">{waiting ? labels.promptWaiting : labels.promptFailed}</span>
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
            {waiting ? labels.approve : labels.retryAction}
          </button>
          <button
            type="button"
            className={cn(fleetAction, fleetQuiet)}
            onClick={() => {
              close();
              onResolve(agent, waiting ? "reject" : "dismiss");
            }}
          >
            {waiting ? labels.reject : labels.dismiss}
          </button>
        </div>
      )}
    </div>
  );
}

export function FleetTasks({ agent, labels, onResolve, onSelect, children }: FleetTasksProps) {
  const [open, setOpen] = useState(false);
  const primary = useRef<HTMLButtonElement>(null);
  const waiting = agent.status === "waiting";
  const prompt = waiting || agent.status === "failed";
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        type="button"
        data-slot="agent-fleet-node"
        className={fleetCard}
        onClick={() => onSelect?.(agent)}
      >
        {children}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          align="start"
          sideOffset={6}
          className="z-(--ui-z-popover) outline-none"
        >
          <Popover.Popup
            data-slot="agent-fleet-dialog"
            aria-label={labels.tasksDialogLabel(agent.name)}
            initialFocus={prompt && onResolve ? primary : true}
            className="box-border flex max-h-[min(80vh,var(--available-height))] w-[312px] max-w-[calc(100vw-24px)] flex-col gap-5 overflow-y-auto rounded-xl bg-popover p-2 font-sans text-xs leading-4 text-popover-foreground shadow-lg ring-1 ring-border/70 outline-none transition-[opacity,transform] duration-(--ui-duration-fast) data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none"
          >
            {prompt && (
              <FleetPrompt
                agent={agent}
                labels={labels}
                primary={primary}
                close={() => setOpen(false)}
                onResolve={onResolve}
              />
            )}
            {!!agent.steps?.length && <FleetSteps steps={agent.steps} labels={labels} />}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
