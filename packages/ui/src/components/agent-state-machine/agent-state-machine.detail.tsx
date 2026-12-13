import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { ArrowRight, Check, X } from "lucide-react";
import type { ReactElement } from "react";
import { machineCount, type MachineNode, type MachineEdge } from "./agent-state-machine.model.js";
import type { AgentStateMachineProps } from "./agent-state-machine.types.js";
import { machinePanel, machineTone } from "./agent-state-machine.variants.js";

type MachineActions = Pick<AgentStateMachineProps, "onApprove" | "onReject" | "current">;
type MachineItem = MachineNode | MachineEdge;
type MachineControl = MachineActions & {
  selected?: string;
  select: (item: MachineItem | null) => void;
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
function EdgeDetails({ edge }: { edge: MachineEdge }) {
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
        left={["经过次数", machineCount(count)]}
        right={["转出占比", from.total ? `${Math.round((count * 100) / from.total)}%` : "暂无"]}
      />
    </>
  );
}
function StateDetails({ node, ...actions }: MachineActions & { node: MachineNode }) {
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
        left={["停留时间", time || "暂无"]}
        right={["进入次数", machineCount(visits)]}
      />
      {exits.length > 0 && (
        <div className="mt-3 grid gap-2 border-0 border-t border-solid border-border pt-2">
          {exits.map((edge) => (
            <div key={edge.key} className="flex items-center gap-1.5 text-[11px]">
              <span className="text-muted-foreground">{edge.transition.label}</span>
              <ArrowRight size={11} className="shrink-0 text-muted-foreground" aria-hidden />
              <bdi>{edge.to.state.label}</bdi>
              <span className="ml-auto text-muted-foreground tabular-nums">
                {machineCount(edge.count)}
              </span>
            </div>
          ))}
        </div>
      )}
      {actions.current === state.id && state.kind === "waiting" && (
        <MachineApproval node={node} {...actions} />
      )}
    </>
  );
}
function MachineApproval({ node, onApprove, onReject }: MachineActions & { node: MachineNode }) {
  if (!onApprove && !onReject) return null;
  const { state } = node;
  const action =
    "inline-flex cursor-pointer items-center gap-1 rounded-md border-0 px-2 py-1.5 font-sans text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";
  return (
    <div className="mt-3 flex gap-2">
      {onApprove && (
        <Popover.Close
          className={cn(action, "bg-primary text-primary-foreground")}
          onClick={() => onApprove(state)}
        >
          <Check size={13} aria-hidden />
          批准
        </Popover.Close>
      )}
      {onReject && (
        <Popover.Close
          className={cn(action, "bg-muted text-foreground")}
          onClick={() => onReject(state)}
        >
          拒绝
        </Popover.Close>
      )}
    </div>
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
  const state = "state" in item ? item.state : null;
  const current = state && state.id === control.current;
  return (
    <Popover.Root
      open={control.selected === item.key}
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
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <span className="rounded-md bg-muted px-1.5 py-0.5">{state ? "状态" : "转换"}</span>
              {current && <span className={machineTone(state.kind)}>当前</span>}
            </div>
            <Popover.Title className="m-0 mt-2 text-[13px] leading-5 font-medium">
              <bdi>{"state" in item ? item.state.label : item.transition.label}</bdi>
            </Popover.Title>
            {"state" in item ? (
              <StateDetails node={item} {...control} />
            ) : (
              <EdgeDetails edge={item} />
            )}
            <Popover.Close
              aria-label="关闭"
              className="absolute top-2 right-2 grid size-6 cursor-pointer place-items-center rounded-md border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X size={13} />
            </Popover.Close>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
