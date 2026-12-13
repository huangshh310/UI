// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { Popover } from "@base-ui/react/popover";
import { Tabs } from "@base-ui/react/tabs";
import {
  Check,
  Clock,
  FileText,
  Flag,
  Folder,
  Pause,
  Play,
  Plus,
  RotateCcw,
  UserRound,
  Wrench,
} from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";

export const caseModelVariants =
  "relative isolate box-border w-full min-w-0 font-sans text-[13px] leading-5 text-card-foreground tabular-nums [&_*]:box-border [--case-blue:oklch(from_var(--ui-info,var(--primary))_0.62_0.16_245)] dark:[--case-blue:oklch(from_var(--ui-info,var(--primary))_0.76_0.14_245)]";
export const caseButton =
  "cursor-pointer appearance-none border-0 bg-transparent p-0 font-sans text-inherit outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
export const caseInset = "bg-foreground/[.025] dark:bg-foreground/[.05]";
export const caseTray = "bg-card shadow-sm ring-1 ring-border";
export const caseColors = [
  "var(--case-blue)",
  "var(--ui-primary,var(--primary))",
  "var(--ui-destructive,var(--destructive))",
  "var(--ui-success,var(--success))",
];
export const caseMotion = `@media (prefers-reduced-motion:no-preference){
@keyframes matt-case-fade{from{opacity:0;transform:translateY(3px)}}
@keyframes matt-case-flow{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes matt-case-work{0%{transform:translateX(-110%)}100%{transform:translateX(110%)}}
@keyframes matt-case-mark{50%{opacity:.18}}
[data-slot=case-panel],[data-slot=case-detail],[data-slot=case-arrived]{animation:matt-case-fade var(--ui-duration-normal) var(--ui-ease-out)}
[data-slot=case-light]{animation:matt-case-flow calc(var(--ui-duration-slow)*2) ease-out both}
[data-slot=case-wave]{animation:matt-case-work calc(var(--ui-duration-slow)*5) ease-in-out infinite}
[data-slot=case-active] rect{animation:matt-case-mark calc(var(--ui-duration-slow)*3) ease-in-out infinite}
[data-slot=case-active] rect:nth-child(2n){animation-delay:calc(-1*var(--ui-duration-slow))}
[data-slot=case-active] rect:nth-child(3n){animation-delay:calc(-2*var(--ui-duration-slow))}
[data-slot=case-model] [data-paused] :is([data-slot=case-wave],[data-slot=case-active] rect,[data-slot=case-light]){animation-play-state:paused}
}`;
export interface CaseStage {
  id: string;
  label: string;
}
export interface CaseItem extends CaseStage {
  at?: number;
}
export interface CaseMilestone extends CaseStage {
  stage: string;
  entry?: readonly string[];
}
export interface CaseTask extends CaseMilestone {
  kind: "agent" | "person" | "tool";
  by: string;
  agentId?: string;
  color?: string;
  photo?: string;
  logo?: ReactNode;
  optional?: boolean;
  takes?: number;
}
export interface CaseFile {
  id: string;
  name: string;
  detail?: string;
  color?: string;
  stages: readonly CaseStage[];
  items?: readonly CaseItem[];
  tasks: readonly CaseTask[];
  milestones?: readonly CaseMilestone[];
  planned?: readonly string[];
}
export type CaseModelProps = Omit<ComponentProps<"div">, "children" | "color"> & {
  defaultCase?: string;
  onCaseChange?: (id: string) => void;
  autoApprove?: boolean;
  loop?: boolean;
  onApprove?: (id: string) => void;
  onPlan?: (id: string) => void;
} & ({ cases: readonly CaseFile[] } | (Omit<CaseFile, "id"> & { cases?: never }));
function CaseFace({ task }: { task: CaseTask }) {
  const [failed, setFailed] = useState(false);
  const url =
    task.photo && URL.canParse(task.photo, "https://localhost")
      ? new URL(task.photo, "https://localhost")
      : null;
  if (failed || !url || !["http:", "https:"].includes(url.protocol)) return <UserRound size={16} />;
  return (
    <img
      src={task.photo}
      alt=""
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="size-full object-cover"
    />
  );
}
function CasePixels({ task, active }: { task: CaseTask; active: boolean }) {
  let pattern = 0;
  for (const c of task.agentId ?? task.by) pattern = (pattern * 31 + c.charCodeAt(0)) & 511;
  return (
    <svg
      viewBox="0 0 16 16"
      className="size-4"
      fill="currentColor"
      style={{ color: task.color ?? "var(--case-blue)" }}
      data-slot={active ? "case-active" : "case-mark"}
    >
      {Array.from({ length: 9 }, (_, i) => (
        <rect
          key={i}
          x={1 + (i % 3) * 5}
          y={1 + Math.floor(i / 3) * 5}
          width="3.5"
          height="3.5"
          rx=".5"
          opacity={active || (pattern | 69) & (1 << i) ? 1 : 0.16}
        />
      ))}
    </svg>
  );
}
function CaseIdentity({ node, state }: { node: CaseNode; state: string }) {
  const active = state === "进行中";
  return (
    <span className="flex min-w-0 items-center gap-2.5 text-left">
      <span
        aria-hidden
        className={cn(
          "grid size-7 shrink-0 place-items-center overflow-hidden rounded-lg [&>svg]:max-h-5 [&>svg]:max-w-5",
          "bg-card shadow-xs ring-1 ring-border",
        )}
      >
        {"kind" in node ? (
          node.kind === "person" ? (
            <CaseFace task={node} />
          ) : node.kind === "agent" ? (
            <CasePixels task={node} active={active} />
          ) : (
            (node.logo ?? <Wrench size={16} />)
          )
        ) : state === "已达成" ? (
          <Check size={15} />
        ) : (
          <Flag size={14} />
        )}
      </span>
      <span className="grid min-w-0 text-[13px] leading-4">
        <bdi className="truncate font-medium">{node.label}</bdi>
        <bdi className="truncate text-xs leading-4 text-muted-foreground">
          {"kind" in node ? node.by : "里程碑"}
        </bdi>
      </span>
    </span>
  );
}
function CaseBadge({ state }: { state: string }) {
  const done = state === "已完成" || state === "已达成";
  return (
    <span
      className={cn(
        "inline-flex h-5 shrink-0 items-center gap-1 rounded-sm px-1.5 text-[11px] leading-5 font-medium",
        done
          ? "bg-success/10 text-success"
          : state === "进行中"
            ? "bg-(--case-blue)/10 text-[color:oklch(from_var(--ui-info,var(--primary))_0.46_0.14_245)] dark:text-(--case-blue)"
            : state === "待审批"
              ? "bg-warning/10 text-warning"
              : "bg-foreground/5 text-muted-foreground",
      )}
    >
      {done && <Check size={11} aria-hidden />}
      {state}
    </span>
  );
}
const caseSeconds = (time: number) => `${Math.max(0, Math.round(time / 1000))} 秒`;
function CaseCounter({ task, file, run }: { task: CaseTask; file: CaseFile; run: CaseRun }) {
  const start = run.started.get(task.id);
  if (start !== undefined) return <>{caseSeconds((run.done.get(task.id) ?? run.now) - start)}</>;
  if (task.optional && !run.planned.has(task.id)) return <>未计划</>;
  const ids = caseEntries(task, file, run),
    total = ids.length;
  const count = ids.filter((id) => run.done.has(id)).length;
  return (
    <>
      {total > 1 && (
        <svg className="size-3.5 -rotate-90" viewBox="0 0 14 14" fill="none" strokeWidth="1.5">
          <circle cx="7" cy="7" r="5.5" stroke="currentColor" opacity=".15" />
          <circle
            cx="7"
            cy="7"
            r="5.5"
            pathLength={total}
            strokeDasharray={`${count} ${total}`}
            className="stroke-(--case-blue)"
          />
        </svg>
      )}
      {count}/{total}
    </>
  );
}
interface CaseCardProps {
  node: CaseNode;
  state: string;
  run: CaseRun;
  file: CaseFile;
}
function CaseCard({ node, state, run, file }: CaseCardProps) {
  if (!("kind" in node))
    return (
      <span className="flex items-center gap-2 px-2 text-xs font-medium">
        <span
          className={cn(
            "grid size-5 place-items-center rounded-full",
            state === "已达成" ? "bg-success/10 text-success" : "bg-muted text-muted-foreground",
          )}
        >
          {state === "已达成" ? <Check size={13} /> : <Flag size={11} />}
        </span>
        <bdi className="truncate">{node.label}</bdi>
      </span>
    );
  return (
    <>
      {(state === "进行中" || state === "待审批") && (
        <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl">
          <span
            data-slot="case-wave"
            className="absolute inset-0 bg-linear-to-r from-transparent via-(--case-blue)/15 to-transparent"
          />
        </span>
      )}
      <span className="relative flex h-9 items-center px-1.5">
        <CaseIdentity node={node} state={state} />
      </span>
      <span
        className={cn(
          caseInset,
          "relative mt-[6px] flex h-[30px] items-center justify-between rounded-lg px-1 ring-1 ring-border ring-inset",
        )}
      >
        <CaseBadge state={state} />
        <span className="flex items-center gap-1 pr-1 text-[11px] text-muted-foreground">
          <CaseCounter task={node} run={run} file={file} />
        </span>
      </span>
      {node.optional && <span className="sr-only">可选任务</span>}
    </>
  );
}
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
function CaseTrigger({ place, view, scale, top }: CaseTriggerProps) {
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
interface CasePlace {
  node: CaseNode;
  x: number;
  y: number;
  h: number;
  stage: string;
}
function caseRoute(a: CasePlace, b: CasePlace) {
  const down = b.y > a.y;
  if (a.x === b.x && Math.abs(b.y - a.y) === a.h + 28) {
    const y = a.y + a.h;
    return { x: a.x + 104, y, d: `M${a.x + 104} ${y}V${b.y}`, top: true };
  }
  const right = b.x > a.x,
    sign = right ? 1 : -1;
  const x = a.x + (right ? 208 : 0),
    y = a.y + a.h / 2;
  const end = b.x + (right ? 0 : 208),
    bottom = b.y + b.h / 2;
  const mid = right ? end - 40 : end + 40;
  const turn = down ? 7 : -7;
  const d =
    bottom === y
      ? `M${x} ${y}H${end}`
      : `M${x} ${y} H${mid - sign * 7} q${sign * 7} 0 ${sign * 7} ${turn} V${bottom - turn} q0 ${turn} ${sign * 7} ${turn} H${end}`;
  return { x, y, d, top: false };
}
function caseLayout(file: CaseFile) {
  const positions = new Map<string, CasePlace>();
  let height = 192;
  const columns = file.stages.map((stage, i) => {
    const x = 16 + i * 300;
    let y = 62;
    const place = (node: CaseNode, h: number) => {
      const p = { x: x + 16, y, node, h, stage: stage.label };
      positions.set(node.id, p);
      y += h + 28;
      return p;
    };
    const nodes = [
      ...file.tasks.filter((t) => t.stage === stage.id).map((t) => place(t, 84)),
      ...(file.milestones ?? []).filter((m) => m.stage === stage.id).map((m) => place(m, 34)),
    ];
    height = Math.max(height, y + 14);
    return { stage, x, nodes };
  });
  const links = [];
  const top = new Set<string>();
  for (const p of positions.values())
    for (const id of p.node.entry ?? []) {
      const source = positions.get(id);
      if (!source || source === p) continue;
      const route = caseRoute(source, p);
      if (route.top) top.add(p.node.id);
      links.push({ ...route, source: source.node, target: p.node });
    }
  return { columns, height, links, top, width: Math.max(360, file.stages.length * 300 - 28) };
}
type CaseLayout = ReturnType<typeof caseLayout>;
function CaseWires({ layout, run }: { layout: CaseLayout; run: CaseRun }) {
  return (
    <svg
      aria-hidden
      width={layout.width}
      height={layout.height}
      className="pointer-events-none absolute inset-0 overflow-visible"
      fill="none"
      strokeWidth="1.25"
    >
      {layout.links.map(({ source, target, d, x, y }) => {
        if ("kind" in source && source.optional && !run.planned.has(source.id)) return null;
        const ready = run.done.has(source.id);
        return (
          <g
            key={JSON.stringify([source.id, target.id])}
            className={ready ? "text-(--case-blue)" : "text-muted-foreground/45"}
            stroke="currentColor"
          >
            <path d={d} strokeDasharray="2.5 2.5" opacity={0.65} />
            {ready && (
              <path
                data-slot="case-light"
                d={d}
                pathLength={1}
                strokeDasharray=".27 1"
                strokeLinecap="round"
              />
            )}
            <circle cx={x} cy={y} r={3} className="fill-card" />
          </g>
        );
      })}
    </svg>
  );
}
type CaseNode = CaseTask | CaseMilestone;
interface CaseRun {
  now: number;
  planned: Set<string>;
  started: Map<string, number>;
  done: Map<string, number>;
  message: string;
  next: number;
  closed: boolean;
}
function caseEntries(node: CaseNode, file: CaseFile, run: CaseRun) {
  return (node.entry ?? []).filter(
    (id) => run.planned.has(id) || !file.tasks.some((t) => t.id === id && t.optional),
  );
}
function caseStatus(node: CaseNode, run: CaseRun) {
  if (!("kind" in node)) return run.done.has(node.id) ? "已达成" : "未达成";
  if (run.done.has(node.id)) return "已完成";
  if (run.started.has(node.id)) return node.kind === "person" ? "待审批" : "进行中";
  return node.optional && !run.planned.has(node.id) ? "可选" : "等待中";
}
function finish(run: CaseRun, id: string, message: string) {
  run.done.set(id, run.now);
  run.message += message + "。";
}
function available(run: CaseRun, file: CaseFile, node: CaseNode) {
  return caseEntries(node, file, run).every((id) => run.done.has(id));
}
function advanceTask(run: CaseRun, file: CaseFile, task: CaseTask, automatic: boolean) {
  const { id, label } = task;
  if (run.done.has(id) || unplanned(task, run)) return;
  if (!run.started.has(id)) {
    if (!available(run, file, task)) return;
    run.started.set(id, run.now);
    run.message += label + (task.kind === "person" ? "待审批。" : "已开始。");
  }
  if (task.kind === "person" && !automatic) {
    run.next = Math.min(run.next, run.now + 1000);
    return;
  }
  const stop = run.started.get(id)! + Math.max(0, task.takes ?? 2000);
  if (stop <= run.now) finish(run, id, label + "已完成");
  else run.next = Math.min(run.next, stop, run.now + 1000);
}
function unplanned(task: CaseTask, run: CaseRun) {
  return task.optional && !run.planned.has(task.id);
}
function collectItems(run: CaseRun, file: CaseFile) {
  run.next = Infinity;
  for (const item of file.items ?? []) {
    if (run.done.has(item.id)) continue;
    if ((item.at ?? 0) <= run.now) finish(run, item.id, item.label + "已到达");
    else run.next = Math.min(run.next, item.at!);
  }
}
function settle(run: CaseRun, file: CaseFile, automatic: boolean) {
  collectItems(run, file);
  let previous;
  do {
    previous = run.done.size;
    for (const task of file.tasks) advanceTask(run, file, task, automatic);
    for (const m of file.milestones ?? [])
      if (!run.done.has(m.id) && available(run, file, m)) finish(run, m.id, m.label + "已达成");
  } while (previous !== run.done.size);
  run.closed =
    file.tasks.every((t) => run.done.has(t.id) || unplanned(t, run)) &&
    (file.milestones ?? []).every((m) => run.done.has(m.id));
  return run;
}
function openCase(file: CaseFile, automatic: boolean) {
  return settle(
    {
      now: 0,
      started: new Map(),
      planned: new Set(file.planned),
      done: new Map(),
      message: "",
      closed: false,
      next: Infinity,
    },
    file,
    automatic,
  );
}
type CaseAction =
  { type: "tick" } | { type: "restart" } | { type: "approve" | "plan"; task: CaseTask };
function updateCase(current: CaseRun, action: CaseAction, file: CaseFile, automatic: boolean) {
  if (action.type === "restart") return openCase(file, automatic);
  const run = {
    ...current,
    started: new Map(current.started),
    done: new Map(current.done),
    message: "",
  };
  if (action.type === "tick") run.now = current.next;
  if (action.type === "approve") finish(run, action.task.id, action.task.label + "已批准");
  if (action.type === "plan") {
    run.planned = new Set(current.planned).add(action.task.id);
    for (const task of file.tasks) {
      if (!run.done.has(task.id) && task.entry?.includes(action.task.id))
        run.started.delete(task.id);
    }
    run.message = action.task.label + "已计划。";
  }
  return settle(run, file, automatic);
}
type CaseOptions = Pick<CaseModelProps, "onPlan" | "onApprove" | "autoApprove" | "loop">;
function useCaseTimer(
  run: CaseRun,
  hold: boolean,
  loop: boolean,
  dispatch: (action: CaseAction) => void,
) {
  const clock = useRef({ run, elapsed: 0 });
  useEffect(() => {
    if (clock.current.run !== run) clock.current = { run, elapsed: 0 };
    const active = clock.current;
    const delay = run.closed ? (loop ? 3200 : Infinity) : run.next - run.now;
    if (hold || !Number.isFinite(delay)) return;
    const start = performance.now();
    const timer = setTimeout(
      () => dispatch({ type: run.closed ? "restart" : "tick" }),
      Math.max(0, delay - active.elapsed),
    );
    return () => {
      clearTimeout(timer);
      active.elapsed += performance.now() - start;
    };
  }, [run, hold, loop, dispatch]);
}
function useCaseRun(file: CaseFile, options: CaseOptions) {
  const { autoApprove = true, loop = true } = options;
  const [run, dispatch] = useReducer(
    (state: CaseRun, action: CaseAction) => updateCase(state, action, file, autoApprove),
    file,
    (f) => openCase(f, autoApprove),
  );
  const [paused, setPaused] = useState(false);
  const [opened, setOpened] = useState<string | null>(null);
  const [current, setCurrent] = useState(file.id);
  if (current !== file.id) {
    setCurrent(file.id);
    setOpened(null);
    dispatch({ type: "restart" });
  }
  useCaseTimer(run, paused || opened !== null, loop, dispatch);
  function act(type: "approve" | "plan", task: CaseTask) {
    dispatch({ type, task });
    if (type === "plan") options.onPlan?.(task.id);
    else options.onApprove?.(task.id);
  }
  function restart() {
    setOpened(null);
    dispatch({ type: "restart" });
  }
  return { file, run, act, opened, setOpened, paused, setPaused, restart };
}
type CaseView = ReturnType<typeof useCaseRun>;
function useCaseWidth(width: number) {
  const viewport = useRef<HTMLDivElement>(null);
  const [available, setAvailable] = useState(width);
  const [edges, setEdges] = useState(0);
  const scale = Math.max(0.62, Math.min(1, available / width));
  const scrollable = width * scale > available + 1;
  useLayoutEffect(() => {
    const el = viewport.current!;
    if (typeof ResizeObserver === "undefined") return;
    const update = () => {
      setAvailable(el.clientWidth);
      setEdges(caseEdges(el));
    };
    const observer = new ResizeObserver(update);
    observer.observe(el);
    update();
    return () => observer.disconnect();
  }, []);
  return { viewport, scale, scrollable, edges, setEdges };
}
function CaseViewport({
  width,
  close,
  children,
}: {
  width: number;
  close: () => void;
  children: (scale: number) => ReactNode;
}) {
  const { viewport, scale, scrollable, edges, setEdges } = useCaseWidth(width);
  return (
    <div className="relative mx-auto" style={{ maxWidth: width + 8 }}>
      <div
        ref={viewport}
        data-slot="case-scroll"
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 窄屏下需允许键盘横向滚动
        tabIndex={scrollable ? 0 : undefined}
        className={cn(
          "box-border overflow-x-auto rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring [scrollbar-width:none]",
          scrollable && "overscroll-x-contain",
        )}
        onScroll={(e) => {
          setEdges(caseEdges(e.currentTarget));
          close();
        }}
      >
        <div className="mx-auto pb-1" style={{ width, zoom: scale }}>
          {children(scale)}
        </div>
      </div>
      {scrollable && edges !== 0 && (
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-y-0 w-5 from-background to-transparent",
            edges === 3
              ? "inset-x-0 w-full bg-[linear-gradient(to_right,var(--ui-background,var(--background)),transparent_20px,transparent_calc(100%-20px),var(--ui-background,var(--background)))]"
              : edges === 1
                ? "left-0 bg-linear-to-r"
                : "right-0 bg-linear-to-l",
          )}
        />
      )}
    </div>
  );
}
function caseEdges(el: HTMLDivElement) {
  return (
    (el.scrollLeft > 1 ? 1 : 0) + (el.scrollLeft + el.clientWidth < el.scrollWidth - 1 ? 2 : 0)
  );
}
function CaseFolders({ files, current }: { files: readonly CaseFile[]; current: string }) {
  return (
    <Tabs.List
      aria-label="案件"
      activateOnFocus
      className="flex h-12 min-w-0 max-w-[57%] items-end pl-1"
    >
      {files.map((file, i) => {
        const active = file.id === current;
        return (
          <Tabs.Tab
            key={file.id}
            value={file.id}
            title={file.detail ? `${file.name} · ${file.detail}` : file.name}
            className={cn(
              caseButton,
              "relative -ml-1 flex h-12 min-w-0 items-center gap-2 rounded-t-xl px-2.5 pr-5 text-[13px] leading-5 font-medium shadow-sm ring-1 ring-border motion-safe:transition-colors",
              active
                ? "bg-card text-card-foreground"
                : "bg-muted text-muted-foreground hover:bg-accent even:bg-muted/70",
            )}
            style={{ zIndex: active ? files.length + 1 : files.length - i }}
          >
            <span
              aria-hidden
              className="grid size-7 shrink-0 place-items-center rounded-lg bg-current/10"
              style={{ color: file.color ?? caseColors[i % caseColors.length] }}
            >
              <Folder size={15} />
            </span>
            <bdi className="truncate">{file.name}</bdi>
            {active && <span aria-hidden className="absolute inset-x-0 -bottom-1 h-2 bg-card" />}
          </Tabs.Tab>
        );
      })}
    </Tabs.List>
  );
}
function CaseDocuments({ view, width }: { view: CaseView; width: number }) {
  const { file, run } = view;
  const items = file.items ?? [];
  const compact = items.length * 98 + 60 > width * 0.43;
  return (
    <div className="flex h-10 min-w-0 items-center justify-end gap-2">
      {!!items.length && (
        <ul
          aria-label="案件材料"
          className="m-0 flex min-w-0 list-none justify-end gap-1.5 overflow-hidden p-0.5"
        >
          {items.map((item) => {
            const present = run.done.has(item.id);
            const Icon = present ? FileText : Clock;
            return (
              <li
                key={item.id}
                title={item.label}
                className={cn(
                  "flex h-6 min-w-0 items-center gap-1 rounded-md px-1.5 text-xs",
                  present ? caseTray : "border border-dashed border-input text-muted-foreground",
                )}
              >
                <Icon
                  aria-hidden
                  size={13}
                  className={cn("shrink-0", present && "text-(--case-blue)")}
                  data-slot={present ? "case-arrived" : undefined}
                />
                <span className={compact ? "sr-only" : "truncate"}>
                  <bdi>{item.label}</bdi>
                  <span className="sr-only">，{present ? "已到达" : "未到达"}</span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <CaseControls view={view} />
    </div>
  );
}
function CaseControls({ view }: { view: CaseView }) {
  return (
    <div className="flex shrink-0 gap-0.5">
      <button
        type="button"
        className={caseControl}
        aria-label={view.paused ? "继续" : "暂停"}
        onClick={() => view.setPaused(!view.paused)}
      >
        {view.paused ? <Play size={13} /> : <Pause size={13} />}
      </button>
      <button type="button" className={caseControl} aria-label="重新开始" onClick={view.restart}>
        <RotateCcw size={13} />
      </button>
    </div>
  );
}
const caseControl = cn(
  caseButton,
  "grid size-[26px] place-items-center rounded-md text-muted-foreground hover:bg-muted",
);
function CasePlan({ layout, view, scale }: { layout: CaseLayout; view: CaseView; scale: number }) {
  return (
    <Tabs.Panel
      value={view.file.id}
      tabIndex={-1}
      data-slot="case-panel"
      className={cn(caseTray, "relative rounded-2xl rounded-tl-none outline-none")}
      style={{ height: layout.height }}
    >
      <CaseAreas layout={layout} />
      <CaseWires layout={layout} run={view.run} />
      {layout.columns.map(({ stage, x, nodes }) => (
        <div key={stage.id} style={{ left: x + 16 }} className="absolute top-0 w-[208px]">
          {nodes.map((place) => (
            <CaseTrigger
              key={place.node.id}
              top={layout.top.has(place.node.id)}
              place={place}
              view={view}
              scale={scale}
            />
          ))}
        </div>
      ))}
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {view.run.message}
      </span>
    </Tabs.Panel>
  );
}
function CaseAreas({ layout }: { layout: CaseLayout }) {
  return layout.columns.map(({ stage, x }) => (
    <div
      key={stage.id}
      style={{ left: x }}
      className={cn(
        caseInset,
        "absolute inset-y-4 w-[240px] rounded-2xl border border-dashed border-foreground/10 p-3",
      )}
    >
      <bdi
        className={cn(
          caseTray,
          "block w-fit max-w-full truncate rounded-sm px-1.5 text-[11px] leading-[18px] text-muted-foreground",
        )}
      >
        {stage.label}
      </bdi>
    </div>
  ));
}
interface CaseBoardProps {
  files: readonly CaseFile[];
  file: CaseFile;
  options: CaseOptions;
  choose: (id: string) => void;
}
function CaseBoard({ files, file, options, choose }: CaseBoardProps) {
  const view = useCaseRun(file, options);
  const layout = useMemo(() => caseLayout(file), [file]);
  return (
    <CaseViewport width={layout.width} close={() => view.setOpened(null)}>
      {(scale) => (
        <Tabs.Root
          value={file.id}
          onValueChange={(id) => choose(String(id))}
          data-paused={view.paused || !!view.opened || undefined}
        >
          <div className="flex h-12 justify-between gap-3">
            <CaseFolders files={files} current={file.id} />
            <CaseDocuments view={view} width={layout.width} />
          </div>
          <CasePlan key={file.id} layout={layout} view={view} scale={scale} />
        </Tabs.Root>
      )}
    </CaseViewport>
  );
}
export function CaseModel({
  defaultCase,
  onCaseChange,
  autoApprove,
  loop,
  onPlan,
  onApprove,
  className,
  ...props
}: CaseModelProps) {
  const [selected, select] = useState(defaultCase);
  const [files, native] = caseInputs(props);
  const file = files.find((f) => f.id === selected) ?? files[0];
  const choose = (id: string) => {
    if (id !== file?.id) {
      select(id);
      onCaseChange?.(id);
    }
  };
  return (
    <div {...native} dir="ltr" data-slot="case-model" className={cn(caseModelVariants, className)}>
      <style>{caseMotion}</style>
      {file ? (
        <CaseBoard
          files={files}
          file={file}
          options={{ autoApprove, loop, onPlan, onApprove }}
          choose={choose}
        />
      ) : (
        <div className="py-8 text-center text-muted-foreground">暂无案件</div>
      )}
    </div>
  );
}
function caseInputs(props: CaseModelProps): [readonly CaseFile[], ComponentProps<"div">] {
  if (props.cases) {
    const { cases, ...native } = props;
    return [cases, native];
  }
  const { name, detail, color, stages, items, tasks, milestones, planned, ...native } = props;
  return [
    [{ id: "single", name, detail, color, stages, items, tasks, milestones, planned }],
    native,
  ];
}
