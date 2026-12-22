import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { ArrowRight, Check, X } from "lucide-react";
import type { ReactElement } from "react";
import { machineCount, type MachineEdge, type MachineNode } from "./agent-state-machine.model.js";
import type { MachineItem } from "./agent-state-machine.state.js";
import type {
  AgentStateMachineBaseProps,
  AgentStateMachineLabels,
} from "./agent-state-machine.types.js";
import { machinePanel, machineTone } from "./agent-state-machine.variants.js";

type MachineActions = Pick<AgentStateMachineBaseProps, "onApprove" | "onReject" | "current">;

export type MachineControl = MachineActions & {
  selectedKey?: string;
  select: (item: MachineItem | null) => void;
  labels: AgentStateMachineLabels;
  formatValue: (value: number, compact?: boolean) => string;
};

function MachineStats({ left, right }: { left: [string, string]; right: [string, string] }) {
  return (
    <dl className="m-0 mt-3 grid grid-cols-2 gap-2 tabular-nums">
      {[left, right].map(([label, value]) => (
        <div key={label}>
          <dt className="text-[11px] text-muted-foreground">{label}</dt>
          <dd className="m-0 mt-0.5 font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function EdgeDetails({
  edge,
  labels,
  formatValue,
}: {
  edge: MachineEdge;
  labels: AgentStateMachineLabels;
  formatValue: (value: number, compact?: boolean) => string;
}) {
  const { from, to, count, transition } = edge;
  return (
    <>
      <div className="mt-2 flex items-center gap-1.5">
        <bdi>{from.state.label}</bdi>
        <ArrowRight size={12} aria-hidden className="shrink-0 text-muted-foreground" />
        <bdi>{to.state.label}</bdi>
      </div>
      {transition.detail && <p className="m-0 mt-2 text-muted-foreground">{transition.detail}</p>}
      <MachineStats
        left={[labels.statCount, machineCount(count, formatValue)]}
        right={[
          labels.statShare,
          from.total ? `${Math.round((count * 100) / from.total)}%` : labels.emptyValue,
        ]}
      />
    </>
  );
}

function StateDetails({
  node,
  labels,
  formatValue,
  current,
  onApprove,
  onReject,
}: MachineActions & {
  node: MachineNode;
  labels: AgentStateMachineLabels;
  formatValue: (value: number, compact?: boolean) => string;
}) {
  const { state, time, visits, exits } = node;
  return (
    <>
      {state.description && <p className="m-0 mt-2 text-muted-foreground">{state.description}</p>}
      {state.tools?.map((tool) => (
        <div key={tool.name} className="mt-1.5 flex items-center gap-1.5">
          <span aria-hidden className="[&_svg]:size-3.5">
            {tool.logo}
          </span>
          {tool.name}
        </div>
      ))}
      <MachineStats
        left={[labels.statDuration, time || labels.emptyValue]}
        right={[labels.statVisits, machineCount(visits, formatValue)]}
      />
      {exits.length > 0 && (
        <div className="mt-3 grid gap-2 border-0 border-t border-solid border-border pt-2">
          {exits.map((edge) => (
            <div key={edge.key} className="flex items-center gap-1.5 text-[11px]">
              <span className="text-muted-foreground">{edge.transition.label}</span>
              <ArrowRight size={11} className="shrink-0 text-muted-foreground" aria-hidden />
              <bdi>{edge.to.state.label}</bdi>
              <span className="ml-auto text-muted-foreground tabular-nums">
                {machineCount(edge.count, formatValue)}
              </span>
            </div>
          ))}
        </div>
      )}
      {current === state.id && state.kind === "waiting" && (
        <MachineApproval node={node} labels={labels} onApprove={onApprove} onReject={onReject} />
      )}
    </>
  );
}

function MachineApproval({
  node,
  labels,
  onApprove,
  onReject,
}: Pick<MachineActions, "onApprove" | "onReject"> & {
  node: MachineNode;
  labels: AgentStateMachineLabels;
}) {
  if (!onApprove && !onReject) return null;
  const { state } = node;
  const action =
    "inline-flex cursor-pointer items-center gap-1 rounded-md border-0 px-2 py-1.5 font-sans text-xs font-medium outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
  return (
    <div className="mt-3 flex gap-2">
      {onApprove && (
        <Popover.Close
          className={cn(action, "bg-primary text-primary-foreground")}
          onClick={() => onApprove(state)}
        >
          <Check size={13} aria-hidden />
          {labels.approve}
        </Popover.Close>
      )}
      {onReject && (
        <Popover.Close
          className={cn(action, "bg-muted text-foreground")}
          onClick={() => onReject(state)}
        >
          {labels.reject}
        </Popover.Close>
      )}
    </div>
  );
}

function MachineDetailBody({ item, control }: { item: MachineItem; control: MachineControl }) {
  const { labels, formatValue } = control;
  const state = "state" in item ? item.state : null;
  const isCurrent = state && state.id === control.current;
  return (
    <>
      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <span className="rounded-md bg-muted px-1.5 py-0.5">
          {state ? labels.badgeState : labels.badgeTransition}
        </span>
        {isCurrent && <span className={machineTone(state.kind)}>{labels.currentBadge}</span>}
      </div>
      <Popover.Title className="m-0 mt-2 text-[13px] leading-5 font-medium">
        <bdi>{"state" in item ? item.state.label : item.transition.label}</bdi>
      </Popover.Title>
      {"state" in item ? (
        <StateDetails
          node={item}
          current={control.current}
          onApprove={control.onApprove}
          onReject={control.onReject}
          labels={labels}
          formatValue={formatValue}
        />
      ) : (
        <EdgeDetails edge={item} labels={labels} formatValue={formatValue} />
      )}
      <Popover.Close
        aria-label={labels.closeDetail}
        className="absolute top-2 right-2 grid size-6 cursor-pointer place-items-center rounded-md border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <X size={13} />
      </Popover.Close>
    </>
  );
}

export function MachineDetail({
  item,
  control,
  trigger,
}: {
  item: MachineItem;
  control: MachineControl;
  trigger: ReactElement;
}) {
  return (
    <Popover.Root
      open={control.selectedKey === item.key}
      onOpenChange={(open) => control.select(open ? item : null)}
    >
      <Popover.Trigger render={trigger} />
      <Popover.Portal>
        <Popover.Positioner className="z-(--ui-z-popover)" sideOffset={8} collisionPadding={8}>
          <Popover.Popup
            data-slot="machine-detail"
            className={machinePanel}
            initialFocus={(kind) => kind === "keyboard"}
          >
            <MachineDetailBody item={item} control={control} />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
