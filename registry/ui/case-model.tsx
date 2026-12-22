// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * CaseModel：按阶段展示案件材料、任务依赖与里程碑的回放面板。
 * 案件数据由使用者提供（data，可经 adapter 转换）；批准与计划只在提供 onApprove / onPlan 时出现，
 * 当前案件与暂停状态支持受控与非受控，加载 / 空 / 错误态由 DataState 渲染。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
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
/** 案件材料；at 为相对开始的到达时间（毫秒），省略时立即到达 */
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
/** 单个案件：组件数据模型的列表条目 */
export interface CaseModelItem {
  id: string;
  name: string;
  detail?: string;
  color?: string;
  stages: readonly CaseStage[];
  items?: readonly CaseItem[];
  tasks: readonly CaseTask[];
  milestones?: readonly CaseMilestone[];
  /** 初始已计划的可选任务 id */
  planned?: readonly string[];
}

/** 任务与里程碑的状态 */
export type CaseNodeStatus =
  "waiting" | "optional" | "running" | "awaiting" | "done" | "unreached" | "reached";

/** 实时区域播报的进度事件 */
export type CaseEventType =
  "arrived" | "started" | "awaiting" | "completed" | "reached" | "approved" | "planned";

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface CaseModelLabels extends DataStateLabels {
  /** 案件页签组的可访问名称 */
  cases: string;
  /** 材料列表的可访问名称 */
  materials: string;
  arrived: string;
  notArrived: string;
  pause: string;
  resume: string;
  restart: string;
  /** 任务与里程碑状态文字 */
  status: (status: CaseNodeStatus) => string;
  /** 进度事件的播报文字 */
  announce: (event: CaseEventType, label: string) => string;
  milestone: string;
  milestoneName: (label: string, status: string) => string;
  optionalTask: string;
  unplanned: string;
  milestoneRequirements: string;
  optionalRequirements: string;
  requirements: string;
  stage: string;
  startedAt: string;
  duration: string;
  notStarted: string;
  /** 时长；ms 为毫秒 */
  formatDuration: (ms: number) => string;
  /** 已进行的时长，text 为 formatDuration 的结果 */
  ago: (text: string) => string;
  plan: string;
  approve: string;
}

export interface CaseModelBaseProps
  extends Omit<ComponentProps<"div">, "children" | "color">, DataStatusProps {
  /** 受控的当前案件 id */
  case?: string;
  /** 非受控的初始案件 id，默认首项 */
  defaultCase?: string;
  onCaseChange?: (id: string) => void;
  /** 受控的暂停状态 */
  paused?: boolean;
  /** 非受控的初始暂停状态 */
  defaultPaused?: boolean;
  onPausedChange?: (paused: boolean) => void;
  /** 演示模式：人工任务到达后自动视为已批准；默认 false，等待使用者经 onApprove 批准 */
  autoApprove?: boolean;
  /** 结案后自动从头回放，默认 true */
  loop?: boolean;
  /** 批准人工任务；未提供时不渲染批准按钮 */
  onApprove?: (taskId: string) => void;
  /** 计划可选任务；未提供时不渲染计划按钮 */
  onPlan?: (taskId: string) => void;
  /** 点击重新开始后触发 */
  onRestart?: (caseId: string) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<CaseModelLabels>;
}

export type CaseModelProps<TSource = CaseModelItem[]> = CaseModelBaseProps &
  DataSourceProps<CaseModelItem[], TSource>;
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
interface CaseStateProps {
  node: CaseNode;
  state: CaseNodeStatus;
  labels: CaseModelLabels;
}
function CaseIdentity({ node, state, labels }: CaseStateProps) {
  const active = state === "running";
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
        ) : state === "reached" ? (
          <Check size={15} />
        ) : (
          <Flag size={14} />
        )}
      </span>
      <span className="grid min-w-0 text-[13px] leading-4">
        <bdi className="truncate font-medium">{node.label}</bdi>
        <bdi className="truncate text-xs leading-4 text-muted-foreground">
          {"kind" in node ? node.by : labels.milestone}
        </bdi>
      </span>
    </span>
  );
}
function CaseBadge({ state, labels }: Omit<CaseStateProps, "node">) {
  const done = state === "done" || state === "reached";
  return (
    <span
      className={cn(
        "inline-flex h-5 shrink-0 items-center gap-1 rounded-sm px-1.5 text-[11px] leading-5 font-medium",
        done
          ? "bg-success/10 text-success"
          : state === "running"
            ? "bg-(--case-blue)/10 text-[color:oklch(from_var(--ui-info,var(--primary))_0.46_0.14_245)] dark:text-(--case-blue)"
            : state === "awaiting"
              ? "bg-warning/10 text-warning"
              : "bg-foreground/5 text-muted-foreground",
      )}
    >
      {done && <Check size={11} aria-hidden />}
      {labels.status(state)}
    </span>
  );
}
interface CaseCounterProps {
  task: CaseTask;
  file: CaseModelItem;
  run: CaseRun;
  labels: CaseModelLabels;
}
function CaseCounter({ task, file, run, labels }: CaseCounterProps) {
  const start = run.started.get(task.id);
  if (start !== undefined)
    return <>{labels.formatDuration((run.done.get(task.id) ?? run.now) - start)}</>;
  if (task.optional && !run.planned.has(task.id)) return <>{labels.unplanned}</>;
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
interface CaseCardProps extends CaseStateProps {
  run: CaseRun;
  file: CaseModelItem;
}
function CaseCard({ node, state, run, file, labels }: CaseCardProps) {
  if (!("kind" in node))
    return (
      <span className="flex items-center gap-2 px-2 text-xs font-medium">
        <span
          className={cn(
            "grid size-5 place-items-center rounded-full",
            state === "reached" ? "bg-success/10 text-success" : "bg-muted text-muted-foreground",
          )}
        >
          {state === "reached" ? <Check size={13} /> : <Flag size={11} />}
        </span>
        <bdi className="truncate">{node.label}</bdi>
      </span>
    );
  return (
    <>
      {(state === "running" || state === "awaiting") && (
        <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl">
          <span
            data-slot="case-wave"
            className="absolute inset-0 bg-linear-to-r from-transparent via-(--case-blue)/15 to-transparent"
          />
        </span>
      )}
      <span className="relative flex h-9 items-center px-1.5">
        <CaseIdentity node={node} state={state} labels={labels} />
      </span>
      <span
        className={cn(
          caseInset,
          "relative mt-[6px] flex h-[30px] items-center justify-between rounded-lg px-1 ring-1 ring-border ring-inset",
        )}
      >
        <CaseBadge state={state} labels={labels} />
        <span className="flex items-center gap-1 pr-1 text-[11px] text-muted-foreground">
          <CaseCounter task={node} run={run} file={file} labels={labels} />
        </span>
      </span>
      {node.optional && <span className="sr-only">{labels.optionalTask}</span>}
    </>
  );
}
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
interface CaseFoldersProps {
  files: readonly CaseModelItem[];
  current: string;
  label: string;
}
function CaseFolders({ files, current, label }: CaseFoldersProps) {
  return (
    <Tabs.List
      aria-label={label}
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
  const { file, run, labels } = view;
  const items = file.items ?? [];
  const compact = items.length * 98 + 60 > width * 0.43;
  return (
    <div className="flex h-10 min-w-0 items-center justify-end gap-2">
      {!!items.length && (
        <ul
          aria-label={labels.materials}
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
                  present ? caseTray : "border border-dashed border-border text-muted-foreground",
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
                  <span className="sr-only">，{present ? labels.arrived : labels.notArrived}</span>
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
        aria-label={view.paused ? view.labels.resume : view.labels.pause}
        aria-pressed={view.paused}
        onClick={() => view.setPaused(!view.paused)}
      >
        {view.paused ? <Play aria-hidden size={13} /> : <Pause aria-hidden size={13} />}
      </button>
      <button
        type="button"
        className={caseControl}
        aria-label={view.labels.restart}
        onClick={view.restart}
      >
        <RotateCcw aria-hidden size={13} />
      </button>
    </div>
  );
}
const caseControl = cn(
  caseButton,
  "grid size-[26px] place-items-center rounded-md text-muted-foreground hover:bg-muted",
);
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
function caseLayout(file: CaseModelItem) {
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
const STATUS_TEXT: Record<CaseNodeStatus, string> = {
  waiting: "等待中",
  optional: "可选",
  running: "进行中",
  awaiting: "待审批",
  done: "已完成",
  unreached: "未达成",
  reached: "已达成",
};

const EVENT_TEXT: Record<CaseEventType, string> = {
  arrived: "已到达",
  started: "已开始",
  awaiting: "待审批",
  completed: "已完成",
  reached: "已达成",
  approved: "已批准",
  planned: "已计划",
};

export const DEFAULT_CASE_MODEL_LABELS: CaseModelLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无案件",
  cases: "案件",
  materials: "案件材料",
  arrived: "已到达",
  notArrived: "未到达",
  pause: "暂停",
  resume: "继续",
  restart: "重新开始",
  status: (status) => STATUS_TEXT[status],
  announce: (event, label) => `${label}${EVENT_TEXT[event]}。`,
  milestone: "里程碑",
  milestoneName: (label, status) => `里程碑 ${label} ${status}`,
  optionalTask: "可选任务",
  unplanned: "未计划",
  milestoneRequirements: "达成条件",
  optionalRequirements: "计划后满足以下条件时开始",
  requirements: "开始条件",
  stage: "阶段",
  startedAt: "开始时间",
  duration: "用时",
  notStarted: "尚未开始",
  formatDuration: (ms) => `${Math.max(0, Math.round(ms / 1000))} 秒`,
  ago: (text) => `${text}前`,
  plan: "计划任务",
  approve: "批准",
};
type CaseNode = CaseTask | CaseMilestone;
interface CaseEvent {
  type: CaseEventType;
  label: string;
}
interface CaseRun {
  now: number;
  planned: Set<string>;
  started: Map<string, number>;
  done: Map<string, number>;
  events: CaseEvent[];
  next: number;
  closed: boolean;
}
function caseEntries(node: CaseNode, file: CaseModelItem, run: CaseRun) {
  return (node.entry ?? []).filter(
    (id) => run.planned.has(id) || !file.tasks.some((t) => t.id === id && t.optional),
  );
}
function caseStatus(node: CaseNode, run: CaseRun): CaseNodeStatus {
  if (!("kind" in node)) return run.done.has(node.id) ? "reached" : "unreached";
  if (run.done.has(node.id)) return "done";
  if (run.started.has(node.id)) return node.kind === "person" ? "awaiting" : "running";
  return node.optional && !run.planned.has(node.id) ? "optional" : "waiting";
}
function finish(run: CaseRun, id: string, type: CaseEventType, label: string) {
  run.done.set(id, run.now);
  run.events.push({ type, label });
}
function available(run: CaseRun, file: CaseModelItem, node: CaseNode) {
  return caseEntries(node, file, run).every((id) => run.done.has(id));
}
function advanceTask(run: CaseRun, file: CaseModelItem, task: CaseTask, automatic: boolean) {
  const { id, label } = task;
  if (run.done.has(id) || unplanned(task, run)) return;
  if (!run.started.has(id)) {
    if (!available(run, file, task)) return;
    run.started.set(id, run.now);
    run.events.push({ type: task.kind === "person" ? "awaiting" : "started", label });
  }
  if (task.kind === "person" && !automatic) {
    run.next = Math.min(run.next, run.now + 1000);
    return;
  }
  const stop = run.started.get(id)! + Math.max(0, task.takes ?? 2000);
  if (stop <= run.now) finish(run, id, "completed", label);
  else run.next = Math.min(run.next, stop, run.now + 1000);
}
function unplanned(task: CaseTask, run: CaseRun) {
  return task.optional && !run.planned.has(task.id);
}
function collectItems(run: CaseRun, file: CaseModelItem) {
  run.next = Infinity;
  for (const item of file.items ?? []) {
    if (run.done.has(item.id)) continue;
    if ((item.at ?? 0) <= run.now) finish(run, item.id, "arrived", item.label);
    else run.next = Math.min(run.next, item.at!);
  }
}
function settle(run: CaseRun, file: CaseModelItem, automatic: boolean) {
  collectItems(run, file);
  let previous;
  do {
    previous = run.done.size;
    for (const task of file.tasks) advanceTask(run, file, task, automatic);
    for (const m of file.milestones ?? [])
      if (!run.done.has(m.id) && available(run, file, m)) finish(run, m.id, "reached", m.label);
  } while (previous !== run.done.size);
  run.closed =
    file.tasks.every((t) => run.done.has(t.id) || unplanned(t, run)) &&
    (file.milestones ?? []).every((m) => run.done.has(m.id));
  return run;
}
function openCase(file: CaseModelItem, automatic: boolean) {
  return settle(
    {
      now: 0,
      started: new Map(),
      planned: new Set(file.planned),
      done: new Map(),
      events: [],
      closed: false,
      next: Infinity,
    },
    file,
    automatic,
  );
}
type CaseAction =
  { type: "tick" } | { type: "restart" } | { type: "approve" | "plan"; task: CaseTask };
function updateCase(current: CaseRun, action: CaseAction, file: CaseModelItem, automatic: boolean) {
  if (action.type === "restart") return openCase(file, automatic);
  const run: CaseRun = {
    ...current,
    started: new Map(current.started),
    done: new Map(current.done),
    events: [],
  };
  if (action.type === "tick") run.now = current.next;
  if (action.type === "approve") finish(run, action.task.id, "approved", action.task.label);
  if (action.type === "plan") {
    run.planned = new Set(current.planned).add(action.task.id);
    for (const task of file.tasks) {
      if (!run.done.has(task.id) && task.entry?.includes(action.task.id))
        run.started.delete(task.id);
    }
    run.events.push({ type: "planned", label: action.task.label });
  }
  return settle(run, file, automatic);
}
type CaseOptions = Pick<
  CaseModelBaseProps,
  | "onPlan"
  | "onApprove"
  | "onRestart"
  | "autoApprove"
  | "loop"
  | "paused"
  | "defaultPaused"
  | "onPausedChange"
> & { labels: CaseModelLabels };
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
/** 暂停状态：受控 paused 优先，否则使用内部状态 */
function usePaused({ paused, defaultPaused, onPausedChange }: CaseOptions) {
  const [inner, setInner] = useState(defaultPaused ?? false);
  const value = paused ?? inner;
  const setPaused = (next: boolean) => {
    if (paused === undefined) setInner(next);
    onPausedChange?.(next);
  };
  return [value, setPaused] as const;
}
function useCaseRun(file: CaseModelItem, options: CaseOptions) {
  const { autoApprove = false, loop = true } = options;
  const [run, dispatch] = useReducer(
    (state: CaseRun, action: CaseAction) => updateCase(state, action, file, autoApprove),
    file,
    (f) => openCase(f, autoApprove),
  );
  const [paused, setPaused] = usePaused(options);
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
    options.onRestart?.(file.id);
  }
  return {
    file,
    run,
    act,
    opened,
    setOpened,
    paused,
    setPaused,
    restart,
    labels: options.labels,
    canApprove: Boolean(options.onApprove),
    canPlan: Boolean(options.onPlan),
  };
}
type CaseView = ReturnType<typeof useCaseRun>;
function useCaseWidth(width: number) {
  const viewport = useRef<HTMLDivElement>(null);
  const [availableWidth, setAvailableWidth] = useState(width);
  const [edges, setEdges] = useState(0);
  const scale = Math.max(0.62, Math.min(1, availableWidth / width));
  const scrollable = width * scale > availableWidth + 1;
  useLayoutEffect(() => {
    const el = viewport.current!;
    if (typeof ResizeObserver === "undefined") return;
    const update = () => {
      setAvailableWidth(el.clientWidth);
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
          "box-border overflow-x-auto rounded-md outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [scrollbar-width:none]",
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
        {view.run.events.map((event) => view.labels.announce(event.type, event.label)).join("")}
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
  files: readonly CaseModelItem[];
  file: CaseModelItem;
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
            <CaseFolders files={files} current={file.id} label={options.labels.cases} />
            <CaseDocuments view={view} width={layout.width} />
          </div>
          <CasePlan key={file.id} layout={layout} view={view} scale={scale} />
        </Tabs.Root>
      )}
    </CaseViewport>
  );
}
/** 当前案件：受控 case 优先，否则使用内部状态；找不到时回退首项 */
function useCurrentCase<TSource>(props: CaseModelProps<TSource>, files: readonly CaseModelItem[]) {
  const [inner, setInner] = useState(props.defaultCase);
  const file = files.find((f) => f.id === (props.case ?? inner)) ?? files[0];
  const choose = (id: string) => {
    if (id === file?.id) return;
    if (props.case === undefined) setInner(id);
    props.onCaseChange?.(id);
  };
  return { file, choose };
}
/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: CaseModelProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    case: _case,
    defaultCase: _defaultCase,
    onCaseChange: _onCaseChange,
    paused: _paused,
    defaultPaused: _defaultPaused,
    onPausedChange: _onPausedChange,
    autoApprove: _autoApprove,
    loop: _loop,
    onApprove: _onApprove,
    onPlan: _onPlan,
    onRestart: _onRestart,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}
const NO_CASES: readonly CaseModelItem[] = [];
export function CaseModel<TSource = CaseModelItem[]>(props: CaseModelProps<TSource>) {
  const files = useAdaptedData(props) ?? NO_CASES;
  const status = resolveDataStatus(props.status, files.length === 0);
  const labels = useMemo(() => ({ ...DEFAULT_CASE_MODEL_LABELS, ...props.labels }), [props.labels]);
  const { file, choose } = useCurrentCase(props, files);
  const options: CaseOptions = { ...props, labels };
  return (
    <div
      {...nativeDivProps(props)}
      dir="ltr"
      data-slot="case-model"
      data-status={status}
      className={cn(caseModelVariants, props.className)}
    >
      <style>{caseMotion}</style>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
      >
        {file && <CaseBoard files={files} file={file} options={options} choose={choose} />}
      </DataState>
    </div>
  );
}
