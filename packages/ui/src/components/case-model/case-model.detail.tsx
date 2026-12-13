import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { Check, Clock, Folder, Plus } from "lucide-react";
import { CaseBadge, CaseCard, CaseIdentity, caseSeconds } from "./case-model.cards.js";
import type { CasePlace } from "./case-model.layout.js";
import { caseEntries, caseStatus, type CaseNode } from "./case-model.run.js";
import type { CaseView } from "./case-model.state.js";
import { caseButton, caseInset, caseTray } from "./case-model.variants.js";

interface CaseDetailProps {
  place: CasePlace;
  view: CaseView;
  state: string;
  scale: number;
}
function requirement(id: string, { file, run }: CaseView) {
  const ready = run.done.has(id);
  const item = file.items?.find((i) => i.id === id);
  if (item) return [item.label, ready ? "已到达" : "未到达"];
  const task = file.tasks.find((t) => t.id === id);
  if (task) return [task.label, caseStatus(task, run)];
  return [file.milestones?.find((m) => m.id === id)?.label ?? id, ready ? "已达成" : "未达成"];
}
function CaseRequirements({ node, view }: { node: CaseNode; view: CaseView }) {
  const entries = caseEntries(node, view.file, view.run);
  if (!entries.length) return null;
  return (
    <div className="grid gap-1.5 text-xs">
      <span className="text-muted-foreground">
        {!("kind" in node) ? "达成条件" : node.optional ? "计划后满足以下条件时开始" : "开始条件"}
      </span>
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
  const { run } = view,
    start = run.started.get(place.node.id),
    end = run.done.get(place.node.id);
  return (
    <div className={cn(caseInset, "grid gap-1.5 rounded-lg p-2 text-xs ring-1 ring-border")}>
      <div className="flex items-center gap-2">
        <Folder aria-hidden size={13} />
        <span className="flex-1 text-muted-foreground">阶段</span>
        <bdi>{place.stage}</bdi>
      </div>
      <div className="flex items-center gap-2">
        <Clock aria-hidden size={13} />
        <span className="flex-1 text-muted-foreground">
          {end === undefined ? "开始时间" : "用时"}
        </span>
        {start === undefined
          ? "尚未开始"
          : end === undefined
            ? `${caseSeconds(run.now - start)}前`
            : caseSeconds(end - start)}
      </div>
    </div>
  );
}
function CaseDetail({ place, view, state, scale }: CaseDetailProps) {
  const { node } = place;
  const task = "kind" in node ? node : null;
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
              <CaseIdentity node={node} state={state} />
            </Popover.Title>
            <CaseBadge state={state} />
          </div>
          {task && <CaseFacts place={place} view={view} />}
          <CaseRequirements node={node} view={view} />
          {task && (state === "可选" || state === "待审批") && (
            <Popover.Close
              className={cn(
                caseButton,
                "flex h-8 items-center justify-center gap-1.5 rounded-lg bg-muted font-medium hover:bg-accent",
              )}
              onClick={() => view.act(state === "可选" ? "plan" : "approve", task)}
            >
              {state === "可选" ? <Plus size={14} /> : <Check size={14} />}
              {state === "可选" ? "计划任务" : "批准"}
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
        aria-label={task ? undefined : `里程碑 ${node.label} ${state}`}
        className={cn(
          caseButton,
          caseTray,
          "absolute left-0 block w-full text-left hover:ring-input data-[popup-open]:ring-input",
          task ? "rounded-xl p-1.5" : "rounded-full",
          task && node.optional && "outline-1 -outline-offset-1 outline-dashed outline-input",
          state === "可选" && "text-muted-foreground",
        )}
      >
        <CaseCard file={view.file} node={node} state={state} run={view.run} />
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
function nextOpen(previous: string | null, id: string, open: boolean) {
  return open ? id : previous === id ? null : previous;
}
