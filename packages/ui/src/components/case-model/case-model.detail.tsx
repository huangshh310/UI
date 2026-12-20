import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { Check, Clock, Folder, Plus } from "lucide-react";
import { CaseBadge, CaseCard, CaseIdentity } from "./case-model.cards.js";
import type { CasePlace } from "./case-model.layout.js";
import { caseEntries, caseStatus, type CaseNode } from "./case-model.run.js";
import type { CaseView } from "./case-model.state.js";
import type { CaseNodeStatus } from "./case-model.types.js";
import { caseButton, caseInset, caseTray } from "./case-model.variants.js";

interface CaseDetailProps {
  place: CasePlace;
  view: CaseView;
  state: CaseNodeStatus;
  scale: number;
}
function requirement(id: string, { file, run, labels }: CaseView) {
  const ready = run.done.has(id);
  const item = file.items?.find((i) => i.id === id);
  if (item) return [item.label, ready ? labels.arrived : labels.notArrived];
  const task = file.tasks.find((t) => t.id === id);
  if (task) return [task.label, labels.status(caseStatus(task, run))];
  const milestone = file.milestones?.find((m) => m.id === id)?.label ?? id;
  return [milestone, labels.status(ready ? "reached" : "unreached")];
}
function requirementTitle(node: CaseNode, { labels }: CaseView) {
  if (!("kind" in node)) return labels.milestoneRequirements;
  return node.optional ? labels.optionalRequirements : labels.requirements;
}
function CaseRequirements({ node, view }: { node: CaseNode; view: CaseView }) {
  const entries = caseEntries(node, view.file, view.run);
  if (!entries.length) return null;
  return (
    <div className="grid gap-1.5 text-xs">
      <span className="text-muted-foreground">{requirementTitle(node, view)}</span>
      {entries.map((id) => {
        const [label, value] = requirement(id, view);
        return (
          <div key={id} className="flex items-center gap-2">
            <span
              className={cn(
                "grid size-4 shrink-0 place-items-center rounded-sm",
                view.run.done.has(id) ? "bg-success/10 text-success" : "ring-1 ring-border",
              )}
            >
              {view.run.done.has(id) && <Check aria-hidden size={11} />}
            </span>
            <bdi className="min-w-0 flex-1 wrap-anywhere">{label}</bdi>
            <span className="text-muted-foreground">{value}</span>
          </div>
        );
      })}
    </div>
  );
}
function CaseFacts({ place, view }: Pick<CaseDetailProps, "place" | "view">) {
  const { run, labels } = view,
    start = run.started.get(place.node.id),
    end = run.done.get(place.node.id);
  return (
    <div className={cn(caseInset, "grid gap-1.5 rounded-lg p-2 text-xs ring-1 ring-border")}>
      <div className="flex items-center gap-2">
        <Folder aria-hidden size={13} />
        <span className="flex-1 text-muted-foreground">{labels.stage}</span>
        <bdi>{place.stage}</bdi>
      </div>
      <div className="flex items-center gap-2">
        <Clock aria-hidden size={13} />
        <span className="flex-1 text-muted-foreground">
          {end === undefined ? labels.startedAt : labels.duration}
        </span>
        {start === undefined
          ? labels.notStarted
          : end === undefined
            ? labels.ago(labels.formatDuration(run.now - start))
            : labels.formatDuration(end - start)}
      </div>
    </div>
  );
}
function CaseDetail({ place, view, state, scale }: CaseDetailProps) {
  const { node } = place;
  const task = "kind" in node ? node : null;
  const action = caseAction(state, view);
  return (
    <Popover.Portal>
      <Popover.Positioner sideOffset={8} collisionPadding={8} className="z-(--ui-z-popover)">
        <Popover.Popup
          dir="ltr"
          data-slot="case-detail"
          style={{ width: 300, zoom: scale }}
          className="box-border grid max-h-(--available-height) max-w-(--available-width) gap-3 overflow-auto rounded-xl bg-popover p-3 font-sans text-[13px] leading-5 text-popover-foreground shadow-lg ring-1 ring-border outline-none [&_*]:box-border"
        >
          <div className="flex items-center justify-between gap-1">
            <Popover.Title className="m-0 min-w-0 font-normal">
              <CaseIdentity node={node} state={state} labels={view.labels} />
            </Popover.Title>
            <CaseBadge state={state} labels={view.labels} />
          </div>
          {task && <CaseFacts place={place} view={view} />}
          <CaseRequirements node={node} view={view} />
          {task && action && (
            <Popover.Close
              data-slot="case-action"
              className={cn(
                caseButton,
                "flex h-8 items-center justify-center gap-1.5 rounded-lg bg-muted font-medium hover:bg-accent",
              )}
              onClick={() => view.act(action, task)}
            >
              {action === "plan" ? <Plus aria-hidden size={14} /> : <Check aria-hidden size={14} />}
              {action === "plan" ? view.labels.plan : view.labels.approve}
            </Popover.Close>
          )}
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  );
}
interface CaseTriggerProps extends Omit<CaseDetailProps, "state"> {
  top: boolean;
}
export function CaseTrigger({ place, view, scale, top }: CaseTriggerProps) {
  const { node } = place,
    task = "kind" in node,
    state = caseStatus(node, view.run);
  return (
    <Popover.Root
      open={view.opened === node.id}
      onOpenChange={(open) => view.setOpened((prev) => nextOpen(prev, node.id, open))}
    >
      <Popover.Trigger
        data-slot={task ? "case-task" : "case-milestone"}
        style={{ top: place.y, height: place.h }}
        aria-label={
          task ? undefined : view.labels.milestoneName(node.label, view.labels.status(state))
        }
        className={cn(
          caseButton,
          caseTray,
          "absolute left-0 block w-full text-left hover:ring-input data-[popup-open]:ring-input",
          task ? "rounded-xl p-1.5" : "rounded-full",
          task && node.optional && "outline-1 -outline-offset-1 outline-dashed outline-input",
          state === "optional" && "text-muted-foreground",
        )}
      >
        <CaseCard file={view.file} node={node} state={state} run={view.run} labels={view.labels} />
        <CaseDiamond node={node} top={top} view={view} />
      </Popover.Trigger>
      <CaseDetail place={place} view={view} state={state} scale={scale} />
    </Popover.Root>
  );
}
function CaseDiamond({ node, top, view }: { node: CaseNode; top: boolean; view: CaseView }) {
  if (!node.entry?.length) return null;
  const active = view.run.started.has(node.id) || view.run.done.has(node.id);
  return (
    <span
      aria-hidden
      className={cn(
        "absolute size-[11px] rotate-45 rounded-[2px] ring-1",
        top ? "top-[-5px] left-[calc(50%-5px)]" : "top-[calc(50%-5px)] left-[-5px]",
        active ? "bg-(--case-blue) ring-(--case-blue)/30" : "bg-card ring-input",
      )}
    />
  );
}
/** 可选任务在提供 onPlan 时可计划，待审批任务在提供 onApprove 时可批准 */
function caseAction(state: CaseNodeStatus, view: CaseView) {
  if (state === "optional" && view.canPlan) return "plan" as const;
  if (state === "awaiting" && view.canApprove) return "approve" as const;
  return null;
}
function nextOpen(previous: string | null, id: string, open: boolean) {
  return open ? id : previous === id ? null : previous;
}
