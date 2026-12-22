// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentWorkbench：展示请求人、智能体工作进度、附件与工具调用。数据由使用者提供（data，可经 adapter 转换），
 * 组件负责渲染连线、详情卡（受控 / 非受控）、加载 / 空 / 错误状态，打开文件与工具的动作经回调交回使用者。
 */

import { Button } from "@/components/ui/button";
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
import { Check, File, Folder, LoaderCircle, Wrench } from "lucide-react";
import {
  createContext,
  type ComponentProps,
  type ReactNode,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

const benchAccent = "[--wb-blue:var(--ui-palette-blue)]";
export const agentWorkbenchVariants = `@container relative isolate box-border w-full min-w-0 font-sans text-[13px] leading-5 text-foreground ${benchAccent} [&_*]:box-border`;
export const benchCard =
  "relative min-w-0 rounded-xl bg-card text-card-foreground shadow-xs ring-1 ring-border dark:bg-muted/50";
export const benchInset =
  "rounded-lg bg-foreground/[.035] shadow-[inset_0_0_0_1px_var(--ui-border,var(--border))] dark:bg-foreground/5";
export const benchTrigger =
  "absolute inset-0 m-0 cursor-pointer appearance-none rounded-[inherit] border-0 bg-transparent p-0 outline-none hover:ring-1 hover:ring-foreground/20 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring data-popup-open:ring-1 data-popup-open:ring-foreground/20";
export const benchPanel = `box-border max-h-(--available-height) w-[max(228px,var(--anchor-width))] max-w-[calc(100vw-16px)] overflow-auto rounded-xl bg-popover p-3 font-sans text-xs leading-4 text-popover-foreground shadow-lg ring-1 ring-border outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring ${benchAccent} [&_*]:box-border`;
export const benchMotion = `@media (prefers-reduced-motion:no-preference){
 @keyframes matt-bench-flow{from{stroke-dashoffset:.28}to{stroke-dashoffset:-1}}
 @keyframes matt-bench-twinkle{50%{opacity:.25}}
 @keyframes matt-bench-enter{from{opacity:0;translate:0 4px}}
 @keyframes matt-bench-spin{to{transform:rotate(360deg)}}
 [data-slot=workbench-light]{animation:matt-bench-flow calc(var(--ui-duration-slow)*3.5) linear infinite}
 [data-slot=workbench-working] rect{animation:matt-bench-twinkle calc(var(--ui-duration-slow)*3) ease-in-out infinite}
 [data-slot=workbench-working] rect:nth-child(2n){animation-delay:calc(-1 * var(--ui-duration-slow))}
 [data-slot=workbench-working] rect:nth-child(3n){animation-delay:calc(-2 * var(--ui-duration-slow))}
 [data-slot=workbench-detail],[data-slot=workbench-step]{animation:matt-bench-enter var(--ui-duration-normal) var(--ui-ease-out)}
 [data-slot=workbench-spin]{animation:matt-bench-spin calc(var(--ui-duration-slow)*2.5) linear infinite}
}`;
export type WorkbenchDetail = { label: string; value: string };

export interface WorkbenchTool {
  id: string;
  name: string;
  logo?: ReactNode;
  scope?: string;
  last?: string;
  when?: string;
  details?: readonly WorkbenchDetail[];
}

export interface WorkbenchFile {
  id: string;
  name: string;
  logo?: ReactNode;
  meta?: string;
  details?: readonly WorkbenchDetail[];
}

export interface WorkbenchStep {
  id: string;
  text?: string;
  /** 步骤指向的对象："user"、"files" 或工具 id */
  at?: string;
  running?: boolean;
}

/** 发起请求的用户 */
export interface WorkbenchUser {
  name: string;
  message: string;
  /** 头像地址，仅允许 http / https */
  photo?: string;
  /** 自定义头像节点，优先于 photo */
  avatar?: ReactNode;
}

/** 执行请求的智能体 */
export interface WorkbenchAgent {
  id: string;
  name: string;
  subtitle?: string;
  details?: readonly WorkbenchDetail[];
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface AgentWorkbenchData {
  user: WorkbenchUser;
  agent: WorkbenchAgent;
  tools?: readonly WorkbenchTool[];
  files?: readonly WorkbenchFile[];
  /** 按时间追加的执行步骤 */
  steps?: readonly WorkbenchStep[];
  /** 当前读取的文件 id */
  reading?: string;
  /** 执行结束：清除活动高亮，保留调用记录 */
  done?: boolean;
}

/**
 * 详情卡标识：智能体为 "agent"，文件为 `file:<id>`，工具为 `tool:<id>`，
 * 溢出汇总为 "more:files" / "more:tools"；null 表示没有打开的详情卡。
 */
export type WorkbenchSelection = string | null;

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentWorkbenchLabels extends DataStateLabels {
  progress: string;
  waiting: string;
  processing: string;
  completed: string;
  idle: string;
  working: string;
  current: string;
  progressFact: string;
  completedSteps: (count: number) => string;
  toolsUsed: string;
  toolsUsedValue: (used: number, total: number) => string;
  reading: string;
  uploadedFiles: string;
  fileCount: (count: number) => string;
  notCalled: string;
  noRecord: string;
  calling: string;
  used: string;
  ready: string;
  thisRequest: string;
  details: (name: string) => string;
  moreFiles: (count: number) => string;
  moreTools: (count: number) => string;
  moreFilesShort: (count: number) => string;
  moreToolsShort: (count: number) => string;
  openFile: string;
  openTool: string;
}

export interface AgentWorkbenchBaseProps
  extends Omit<ComponentProps<"section">, "children">, DataStatusProps {
  /** 工作台区域的无障碍名称 */
  title?: string;
  /** 受控：当前打开的详情卡 */
  selected?: WorkbenchSelection;
  /** 非受控：初始打开的详情卡 */
  defaultSelected?: WorkbenchSelection;
  /** 打开或关闭详情卡时触发 */
  onSelectedChange?: (selected: WorkbenchSelection) => void;
  /** 提供时文件详情卡渲染「打开文件」按钮 */
  onOpenFile?: (file: WorkbenchFile) => void;
  /** 提供时工具详情卡渲染「打开工具」按钮 */
  onOpenTool?: (tool: WorkbenchTool) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentWorkbenchLabels>;
}

export type AgentWorkbenchProps<TSource = AgentWorkbenchData> = AgentWorkbenchBaseProps &
  DataSourceProps<AgentWorkbenchData, TSource>;
function benchPhotoAllowed(source: string) {
  try {
    const url = new URL(source, "https://localhost");
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}
function BenchPhoto({ source }: { source: string }) {
  const [failed, setFailed] = useState(false);
  if (failed || !benchPhotoAllowed(source)) return <BenchMark />;
  return (
    <img
      className="size-full object-cover"
      src={source}
      referrerPolicy="no-referrer"
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
function BenchPerson({ user }: { user: WorkbenchUser }) {
  return (
    <div
      className={cn(benchCard, "px-3.5 py-[13px]")}
      data-bench-node=""
      data-slot="workbench-user"
    >
      <div className="flex items-center gap-2">
        <span
          aria-hidden
          className="grid size-[26px] shrink-0 place-items-center overflow-hidden rounded-full bg-muted"
        >
          {user.avatar ??
            (user.photo ? <BenchPhoto key={user.photo} source={user.photo} /> : <BenchMark />)}
        </span>
        <bdi title={user.name} className="truncate font-medium">
          {user.name}
        </bdi>
      </div>
      <div className={cn(benchInset, "mt-2.5 px-2.5 py-2")}>
        <p className="m-0 line-clamp-4 whitespace-pre-wrap wrap-anywhere" title={user.message}>
          {user.message}
        </p>
      </div>
    </div>
  );
}
interface BenchRun {
  agent: WorkbenchAgent;
  tools: readonly WorkbenchTool[];
  steps: readonly WorkbenchStep[];
  current?: WorkbenchStep;
  done: boolean;
}
function BenchProgress({ steps, current, tools }: Pick<BenchRun, "steps" | "current" | "tools">) {
  const { labels } = useBench();
  return (
    <ol
      aria-label={labels.progress}
      aria-live="polite"
      aria-relevant="additions text"
      className={cn(benchInset, "m-0 mt-2.5 h-[84px] list-none px-2.5 py-1.5")}
    >
      {steps.length === 0 && <li className="leading-6 text-muted-foreground">{labels.waiting}</li>}
      {steps.map((step) => {
        const running = step === current;
        const text = step.text?.trim() || (running ? labels.processing : labels.completed);
        const logo =
          step.at === "files" ? <BenchFolder /> : tools.find((tool) => tool.id === step.at)?.logo;
        return (
          <li
            key={step.id}
            data-slot="workbench-step"
            className={cn(
              "flex h-6 min-w-0 items-center gap-2",
              !running && "text-muted-foreground",
            )}
            title={text}
          >
            {running ? (
              <LoaderCircle
                aria-hidden
                data-slot="workbench-spin"
                className="shrink-0 text-(--wb-blue)"
                size={12}
              />
            ) : (
              <Check aria-hidden size={12} className="shrink-0 text-success" />
            )}
            <span className="min-w-0 flex-1 truncate">{text}</span>
            {logo && (
              <span
                aria-hidden
                className="grid size-3.5 shrink-0 place-items-center [&_svg]:size-3.5"
              >
                {logo}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
function agentFacts(
  { agent, steps, current, tools, done }: BenchRun,
  labels: AgentWorkbenchLabels,
) {
  const used = tools.filter((t) => steps.some((step) => step.at === t.id)).length;
  const idle = done ? labels.completed : labels.idle;
  const now = current ? current.text || labels.processing : idle;
  return [
    ...(agent.details ?? []),
    { label: labels.current, value: now },
    { label: labels.progressFact, value: labels.completedSteps(steps.length - Number(!!current)) },
    { label: labels.toolsUsed, value: labels.toolsUsedValue(used, tools.length) },
  ];
}
function BenchAssistant(run: BenchRun) {
  const { current, agent, done } = run;
  const { labels } = useBench();
  const latest = Array.from(
    { length: Math.min(3, run.steps.length) },
    (_, index) => run.steps[run.steps.length - index - 1]!,
  );
  const logo = <BenchMark seed={agent.id} working={!!current} />;
  return (
    <div
      className={cn(benchCard, "px-3.5 py-[13px]")}
      data-bench-node=""
      data-slot="workbench-agent"
    >
      <div className="flex h-8 items-center gap-2">
        <BenchLogo logo={logo} />
        <div className="min-w-0 flex-1 leading-4">
          <div className="truncate font-medium">{agent.name}</div>
          {agent.subtitle && (
            <div className="truncate text-xs text-muted-foreground">{agent.subtitle}</div>
          )}
        </div>
        <BenchBadge
          text={done ? labels.completed : current ? labels.working : labels.idle}
          busy={!!current}
        />
      </div>
      <BenchProgress steps={latest} current={current} tools={run.tools} />
      <BenchPopup
        id="agent"
        name={agent.name}
        subtitle={agent.subtitle}
        logo={logo}
        details={agentFacts(run, labels)}
        hint={[agent.name, agent.subtitle, ...latest.map((s) => s.text)].filter(Boolean).join("\n")}
      />
    </div>
  );
}
/** 工作台共享上下文：当前打开的详情卡与合并后的文案 */
interface BenchContextValue {
  selected: WorkbenchSelection;
  select: (id: WorkbenchSelection) => void;
  labels: AgentWorkbenchLabels;
}
const BenchContext = createContext<BenchContextValue | null>(null);
const useBench = () => useContext(BenchContext)!;
function BenchMark({ seed, working }: { seed?: string; working?: boolean }) {
  const pattern = seed
    ? Array.from(seed).reduce((n, c) => (n * 31 + c.charCodeAt(0)) & 511, 0) | 341
    : 511;
  return (
    <svg
      aria-hidden
      viewBox="0 0 15 15"
      fill="currentColor"
      className={cn("size-4 shrink-0", seed && "text-(--wb-blue)")}
      data-slot={working ? "workbench-working" : "workbench-mark"}
    >
      {Array.from({ length: 9 }, (_, i) => (
        <rect
          key={i}
          x={1 + (i % 3) * 5}
          y={1 + Math.floor(i / 3) * 5}
          width={3}
          height={3}
          rx={0.5}
          opacity={pattern & (1 << i) ? 1 : 0.28}
        />
      ))}
    </svg>
  );
}
function BenchFolder() {
  return (
    <Folder
      aria-hidden
      size={18}
      strokeWidth={1.5}
      className="fill-(--wb-blue)/50 text-(--wb-blue)"
    />
  );
}
function BenchLogo({ logo }: { logo: ReactNode }) {
  return (
    <span
      aria-hidden
      className="inline-grid size-7 shrink-0 place-items-center rounded-lg bg-card shadow-xs ring-1 ring-border [&_svg]:size-[18px]"
    >
      {logo ?? <Wrench size={16} />}
    </span>
  );
}
function BenchBadge({ text, busy }: { text: string; busy?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] leading-4 font-medium",
        busy ? "bg-(--wb-blue)/5 text-(--wb-blue)" : "bg-muted text-muted-foreground",
      )}
    >
      {busy && <LoaderCircle aria-hidden size={11} data-slot="workbench-spin" />}
      {text}
    </span>
  );
}
function BenchFacts({ details }: { details?: readonly WorkbenchDetail[] }) {
  if (!details?.length) return null;
  return (
    <dl className={cn(benchInset, "m-0 mt-2 grid gap-2 px-2.5 py-2 text-xs wrap-anywhere")}>
      {details.map(({ label, value }) => (
        <div className="flex justify-between gap-2" key={label}>
          <dt className="shrink-0 text-muted-foreground">{label}</dt>
          <dd className="m-0 text-right">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
interface BenchPopupProps {
  id: string;
  name: string;
  logo: ReactNode;
  subtitle?: string;
  hint?: string;
  badge?: ReactNode;
  details?: readonly WorkbenchDetail[];
  /** 详情卡底部的业务动作；未提供时不渲染 */
  action?: { label: string; onAction: () => void };
  children?: ReactNode;
}
function BenchPopupAction({ action }: Pick<BenchPopupProps, "action">) {
  const { select } = useBench();
  if (!action) return null;
  return (
    <Button
      variant="outline"
      size="sm"
      className="mt-2.5 w-full"
      data-slot="workbench-action"
      onClick={() => {
        action.onAction();
        select(null);
      }}
    >
      {action.label}
    </Button>
  );
}
function BenchPopup(props: BenchPopupProps) {
  const { id, name, logo, subtitle, badge, details, children, hint, action } = props;
  const { selected, select, labels } = useBench();
  return (
    <Popover.Root open={selected === id} onOpenChange={(open) => select(open ? id : null)}>
      <Popover.Trigger
        className={benchTrigger}
        aria-label={labels.details(name)}
        title={hint ?? name}
      />
      <Popover.Portal>
        <Popover.Positioner className="z-(--ui-z-popover)" sideOffset={8} collisionPadding={8}>
          <Popover.Popup
            className={benchPanel}
            data-slot="workbench-detail"
            initialFocus={(kind) => kind === "keyboard"}
          >
            <div className="flex items-center gap-2">
              <BenchLogo logo={logo} />
              <div className="min-w-0 flex-1">
                <Popover.Title className="m-0 text-[13px] leading-4 font-medium wrap-anywhere">
                  {name}
                </Popover.Title>
                {subtitle && <div className="text-muted-foreground wrap-anywhere">{subtitle}</div>}
              </div>
              {badge}
            </div>
            <BenchFacts details={details} />
            {children}
            <BenchPopupAction action={action} />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
function BenchMore({
  items,
  kind,
}: {
  items: readonly { id: string; name: string; logo?: ReactNode }[];
  kind: "files" | "tools";
}) {
  const { labels } = useBench();
  const files = kind === "files";
  const count = items.length;
  return (
    <>
      <span className="text-xs text-muted-foreground">
        {files ? labels.moreFilesShort(count) : labels.moreToolsShort(count)}
      </span>
      <BenchPopup
        id={`more:${kind}`}
        name={files ? labels.moreFiles(count) : labels.moreTools(count)}
        logo={files ? <BenchFolder /> : <Wrench />}
      >
        <ul className="m-0 mt-2 grid list-none gap-2 p-0">
          {items.map((item) => (
            <li className="flex items-center gap-2 wrap-anywhere" key={item.id}>
              <BenchLogo logo={item.logo ?? <File />} />
              {item.name}
            </li>
          ))}
        </ul>
      </BenchPopup>
    </>
  );
}
export const DEFAULT_AGENT_WORKBENCH_LABELS: AgentWorkbenchLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无工作记录",
  progress: "工作进度",
  waiting: "等待接收请求",
  processing: "处理中…",
  completed: "已完成",
  idle: "空闲",
  working: "工作中",
  current: "当前",
  progressFact: "进度",
  completedSteps: (count) => `已完成 ${count} 步`,
  toolsUsed: "已用工具",
  toolsUsedValue: (used, total) => `${used} / ${total}`,
  reading: "读取中",
  uploadedFiles: "已上传文件",
  fileCount: (count) => `${count} 个文件`,
  notCalled: "尚未调用",
  noRecord: "暂无记录",
  calling: "调用中",
  used: "已使用",
  ready: "就绪",
  thisRequest: "本次请求",
  details: (name) => `${name}详情`,
  moreFiles: (count) => `另有 ${count} 个文件`,
  moreTools: (count) => `另有 ${count} 个工具`,
  moreFilesShort: (count) => `+${count} 个文件`,
  moreToolsShort: (count) => `+${count} 个工具`,
  openFile: "打开文件",
  openTool: "打开工具",
};
type OpenFile = AgentWorkbenchBaseProps["onOpenFile"];
type OpenTool = AgentWorkbenchBaseProps["onOpenTool"];

interface BenchFileRowProps {
  file: WorkbenchFile;
  active: boolean;
  onOpenFile: OpenFile;
}
function BenchFileRow({ file, active, onOpenFile }: BenchFileRowProps) {
  const { labels } = useBench();
  const logo = file.logo ?? <File />;
  return (
    <div
      className={cn(
        "relative flex h-7 items-center gap-2 rounded-md px-1",
        active && "bg-foreground/5",
      )}
      data-reading={active || undefined}
    >
      <span aria-hidden className="grid size-4 shrink-0 place-items-center [&_svg]:size-4">
        {logo}
      </span>
      <bdi className="min-w-0 flex-1 truncate">{file.name}</bdi>
      <span className="max-w-1/3 truncate text-xs text-muted-foreground">{file.meta}</span>
      <BenchPopup
        id={`file:${file.id}`}
        name={file.name}
        subtitle={file.meta}
        logo={logo}
        details={file.details}
        badge={active ? <BenchBadge text={labels.reading} /> : null}
        action={onOpenFile && { label: labels.openFile, onAction: () => onOpenFile(file) }}
      />
    </div>
  );
}
function BenchFiles({
  files,
  reading,
  onOpenFile,
}: {
  files: readonly WorkbenchFile[];
  reading?: string;
  onOpenFile: OpenFile;
}) {
  const { labels } = useBench();
  return (
    <div data-slot="workbench-files" data-bench-node="" className={cn(benchCard, "p-2.5")}>
      <div className="mb-2 flex h-[34px] items-center gap-2 px-1">
        <BenchLogo logo={<BenchFolder />} />
        <div className="leading-4">
          <div className="font-medium">{labels.uploadedFiles}</div>
          <div className="text-xs text-muted-foreground">{labels.fileCount(files.length)}</div>
        </div>
      </div>
      {files.slice(0, 4).map((file) => (
        <BenchFileRow
          key={file.id}
          file={file}
          active={reading === file.id}
          onOpenFile={onOpenFile}
        />
      ))}
      {files.length > 4 && (
        <div className="relative flex h-7 items-center rounded-md px-1">
          <BenchMore kind="files" items={files.slice(4)} />
        </div>
      )}
    </div>
  );
}
interface BenchToolProps {
  tool: WorkbenchTool;
  calls: readonly WorkbenchStep[];
  current?: WorkbenchStep;
  onOpenTool: OpenTool;
}
function BenchCalls({ calls, current }: Pick<BenchToolProps, "calls" | "current">) {
  const { labels } = useBench();
  if (!calls.length) return <span>{labels.notCalled}</span>;
  return (
    <ul className="m-0 grid list-none gap-1.5 p-0">
      {calls.map((step) => (
        <li className="wrap-anywhere" key={step.id}>
          {step.text || (step === current ? labels.processing : labels.completed)}
        </li>
      ))}
    </ul>
  );
}
function toolActivity({ tool, current, calls }: BenchToolProps, labels: AgentWorkbenchLabels) {
  const running = current?.at === tool.id;
  const text = running ? current.text || labels.processing : tool.last || labels.noRecord;
  const idle = calls.length ? labels.used : labels.ready;
  const badge = <BenchBadge busy={running} text={running ? labels.calling : idle} />;
  return { running, text, badge };
}
function BenchTool(props: BenchToolProps) {
  const { tool, calls, current, onOpenTool } = props;
  const { labels } = useBench();
  const { running, text, badge } = toolActivity(props, labels);
  return (
    <div
      data-bench-node=""
      data-bench-tool={tool.id}
      className={cn(benchCard, "px-3.5 py-3", running && "ring-(--wb-blue)/35")}
    >
      <div className="flex h-8 items-start gap-2">
        <BenchLogo logo={tool.logo} />
        <div className="min-w-0 flex-1 leading-4">
          <div className="truncate font-medium">{tool.name}</div>
          <div className="truncate text-xs text-muted-foreground">{tool.scope}</div>
        </div>
        {badge}
      </div>
      <div className="mt-2.5 flex h-5 items-center gap-2 text-xs text-muted-foreground">
        <span className={cn("min-w-0 flex-1 truncate", running && "text-foreground")}>{text}</span>
        {!running && tool.when && <span className="max-w-1/3 truncate">{tool.when}</span>}
      </div>
      <BenchPopup
        id={`tool:${tool.id}`}
        name={tool.name}
        subtitle={tool.scope}
        hint={[tool.name, tool.scope, text].filter(Boolean).join("\n")}
        logo={tool.logo}
        badge={badge}
        details={tool.details}
        action={onOpenTool && { label: labels.openTool, onAction: () => onOpenTool(tool) }}
      >
        <div className="mt-2.5 mb-1 text-muted-foreground">{labels.thisRequest}</div>
        <BenchCalls calls={calls} current={current} />
      </BenchPopup>
    </div>
  );
}
function BenchTools({
  tools,
  steps,
  current,
  onOpenTool,
}: {
  tools: readonly WorkbenchTool[];
  steps: readonly WorkbenchStep[];
  current?: WorkbenchStep;
  onOpenTool: OpenTool;
}) {
  const extra = tools.length > 4;
  const layout = [
    "",
    "@min-[720px]:max-w-[258px]",
    "@min-[720px]:max-w-[532px] @min-[720px]:grid-cols-2",
    "@min-[720px]:grid-cols-3",
    "@min-[720px]:grid-cols-4",
  ];
  return (
    <div
      className={cn(
        "mx-auto grid w-full min-w-0 grid-cols-1 gap-4",
        layout[Math.min(tools.length, 4)],
      )}
    >
      {tools.slice(0, extra ? 3 : 4).map((tool) => (
        <BenchTool
          key={tool.id}
          tool={tool}
          calls={steps.filter((s) => s.at === tool.id)}
          current={current}
          onOpenTool={onOpenTool}
        />
      ))}
      {extra && (
        <div
          data-bench-node=""
          data-bench-tool="more:tools"
          className={cn(benchCard, "grid min-h-[86px] place-items-center")}
        >
          <BenchMore kind="tools" items={tools.slice(3)} />
        </div>
      )}
    </div>
  );
}
type BenchPoint = { x: number; y: number };
type BenchWire = { id: string; from: BenchPoint; to: BenchPoint; path: string };
function toolWire(id: string, from: BenchPoint, to: BenchPoint): BenchWire {
  const mid = (from.y + to.y) / 2;
  const radius = Math.min(7, Math.abs(from.x - to.x) / 2);
  const bend = radius * Math.sign(to.x - from.x);
  const path = `M${from.x} ${from.y} V${mid - radius} q0 ${radius} ${bend} ${radius} H${to.x - bend} q${bend} 0 ${bend} ${radius} V${to.y}`;
  return { id, from, to, path };
}
function benchWires(stage: HTMLElement) {
  const agent = stage.querySelector<HTMLElement>("[data-slot=workbench-agent]")!;
  const user = stage.querySelector<HTMLElement>("[data-slot=workbench-user]")!;
  const files = stage.querySelector<HTMLElement>("[data-slot=workbench-files]");
  const tools = stage.querySelectorAll<HTMLElement>("[data-bench-tool]");
  if (user.offsetTop + user.offsetHeight <= agent.offsetTop) return [];
  const y = agent.offsetTop + agent.offsetHeight / 2;
  const left = agent.offsetLeft,
    right = left + agent.offsetWidth;
  const start = user.offsetLeft + user.offsetWidth;
  const wires: BenchWire[] = [
    { id: "user", from: { x: start, y }, to: { x: left, y }, path: `M${start} ${y}H${left}` },
  ];
  if (files)
    wires.push({
      id: "files",
      from: { x: right, y },
      to: { x: files.offsetLeft, y },
      path: `M${right} ${y}H${files.offsetLeft}`,
    });
  tools.forEach((tool, index) => {
    const to = { x: tool.offsetLeft + tool.offsetWidth / 2, y: tool.offsetTop };
    const center = index === (tools.length - 1) / 2;
    const x = center ? to.x : left + ((index + 1) * agent.offsetWidth) / (tools.length + 1);
    wires.push(
      toolWire(tool.dataset.benchTool!, { x, y: agent.offsetTop + agent.offsetHeight }, to),
    );
  });
  return wires;
}
function useBenchWires() {
  const svg = useRef<SVGSVGElement>(null);
  const [wires, setWires] = useState<BenchWire[]>([]);
  useLayoutEffect(() => {
    const stage = svg.current!.parentElement!;
    if (typeof ResizeObserver === "undefined") return;
    const refresh = () => setWires(benchWires(stage));
    const observer = new ResizeObserver(refresh);
    observer.observe(stage);
    for (const el of stage.querySelectorAll("[data-bench-node]")) observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { svg, wires };
}
function BenchWires({ active }: { active?: string }) {
  const { svg, wires } = useBenchWires();
  return (
    <svg
      ref={svg}
      data-slot="workbench-wires"
      className="pointer-events-none absolute inset-0 hidden size-full overflow-visible text-(--wb-blue) @min-[720px]:block"
      aria-hidden
      strokeLinecap="round"
      fill="none"
    >
      {wires.map((w) => {
        const lit = active === w.id;
        return (
          <g key={w.id} data-active={lit ? w.id : undefined} stroke="currentColor">
            <path d={w.path} strokeWidth="1.25" opacity={lit ? 0.55 : 0.2} />
            {lit && (
              <path
                data-slot="workbench-light"
                d={w.path}
                strokeWidth="1.8"
                pathLength="1"
                strokeDasharray=".28 1.1"
              />
            )}
            <circle
              cx={w.from.x}
              cy={w.from.y}
              r={3.2}
              strokeWidth={1.4}
              strokeOpacity={lit ? 1 : 0.38}
              className="fill-card"
            />
            <circle
              cx={w.to.x}
              cy={w.to.y}
              r={3.2}
              strokeWidth={1.4}
              strokeOpacity={lit ? 1 : 0.38}
              className="fill-card"
            />
          </g>
        );
      })}
    </svg>
  );
}
/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeSectionProps<TSource>(props: AgentWorkbenchProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    labels: _labels,
    title: _title,
    selected: _selected,
    defaultSelected: _defaultSelected,
    onSelectedChange: _onSelectedChange,
    onOpenFile: _onOpenFile,
    onOpenTool: _onOpenTool,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useBenchSelection({
  selected,
  defaultSelected,
  onSelectedChange,
}: Pick<AgentWorkbenchBaseProps, "selected" | "defaultSelected" | "onSelectedChange">) {
  const [inner, setInner] = useState<WorkbenchSelection>(defaultSelected ?? null);
  const select = useCallback(
    (id: WorkbenchSelection) => {
      if (selected === undefined) setInner(id);
      onSelectedChange?.(id);
    },
    [selected, onSelectedChange],
  );
  return { selected: selected === undefined ? inner : selected, select };
}

function currentBenchStep(steps: readonly WorkbenchStep[]) {
  for (let i = steps.length - 1; i >= 0; i--) if (steps[i]?.running) return steps[i];
}

export function AgentWorkbench<TSource = AgentWorkbenchData>(props: AgentWorkbenchProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, data === undefined);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_WORKBENCH_LABELS, ...props.labels }),
    [props.labels],
  );
  const { selected, select } = useBenchSelection(props);
  const control = useMemo(() => ({ selected, select, labels }), [selected, select, labels]);
  const instance = useId();
  return (
    <section
      data-slot="agent-workbench"
      data-status={status}
      aria-label={`${props.title ?? "智能体工作台"} ${instance}`}
      aria-busy={status === "loading" || undefined}
      className={cn(agentWorkbenchVariants, props.className)}
      {...nativeSectionProps(props)}
    >
      <style>{benchMotion}</style>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
      >
        {data && (
          <BenchContext.Provider value={control}>
            <BenchStage data={data} onOpenFile={props.onOpenFile} onOpenTool={props.onOpenTool} />
          </BenchContext.Provider>
        )}
      </DataState>
    </section>
  );
}

function stageGridClass(hasFiles: boolean) {
  return cn(
    "grid min-w-0 grid-cols-1 items-center gap-4 @min-[720px]:gap-9",
    hasFiles
      ? "@min-[720px]:grid-cols-[1fr_1.45fr_1.1fr]"
      : "@min-[720px]:mx-auto @min-[720px]:w-full @min-[720px]:max-w-[580px] @min-[720px]:grid-cols-[1fr_1.45fr]",
  );
}

interface BenchStageProps extends Pick<AgentWorkbenchBaseProps, "onOpenFile" | "onOpenTool"> {
  data: AgentWorkbenchData;
}
function BenchStage({ data, onOpenFile, onOpenTool }: BenchStageProps) {
  const { user, agent, steps = [], files = [], tools = [], done = false, reading } = data;
  const current = done ? undefined : currentBenchStep(steps);
  const activeReading = done ? undefined : reading;
  return (
    <div className="relative grid min-w-0 grid-cols-1 gap-4 @min-[720px]:gap-16">
      <div className={stageGridClass(files.length > 0)}>
        <BenchPerson user={user} />
        <BenchAssistant agent={agent} tools={tools} steps={steps} current={current} done={done} />
        {files.length > 0 && (
          <BenchFiles files={files} reading={activeReading} onOpenFile={onOpenFile} />
        )}
      </div>
      {tools.length > 0 && (
        <BenchTools tools={tools} current={current} steps={steps} onOpenTool={onOpenTool} />
      )}
      <BenchConnections tools={tools} hasFiles={files.length > 0} active={current?.at} />
    </div>
  );
}

function BenchConnections({
  tools,
  hasFiles,
  active,
}: {
  tools: readonly WorkbenchTool[];
  hasFiles: boolean;
  active?: string;
}) {
  const overflow = tools.length > 4 && tools.some((tool, i) => i >= 3 && tool.id === active);
  const layout = JSON.stringify([hasFiles, ...tools.map((t) => t.id)]);
  return <BenchWires key={layout} active={overflow ? "more:tools" : active} />;
}
