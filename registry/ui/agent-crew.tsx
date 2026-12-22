// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { Popover } from "@base-ui/react/popover";
import { Select } from "@base-ui/react/select";
import {
  ArrowUp,
  Check,
  ChevronDown,
  CircleAlert,
  Clock3,
  CornerDownRight,
  Dot,
  Folder,
  LoaderCircle,
  MessageSquare,
  Pause,
  X,
} from "lucide-react";
import {
  type CSSProperties,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const agentCrewVariants =
  "@container box-border flex w-full min-w-0 flex-col gap-4 font-sans text-[13px] leading-4 text-foreground [&_*]:box-border";
export const crewFocus =
  "cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
export const crewCardClass =
  "absolute flex flex-col justify-between gap-1 overflow-hidden rounded-lg border border-solid border-border bg-card p-[9px] text-left font-sans text-[13px] leading-4 text-card-foreground shadow-xs transition-shadow duration-(--ui-duration-fast) hover:shadow-sm data-popup-open:ring-1 data-popup-open:ring-input";
export const crewPalette = [
  "var(--ui-palette-blue)",
  "var(--ui-palette-purple)",
  "var(--ui-palette-cyan)",
  "var(--ui-palette-green)",
  "var(--ui-palette-orange)",
  "var(--ui-palette-pink)",
];
export const crewStatusStyle: Record<CrewAgentStatus, string> = {
  active: "bg-info-soft text-info",
  idle: "bg-muted text-muted-foreground",
  paused: "bg-muted text-muted-foreground",
  waiting: "bg-warning-soft text-warning",
  done: "bg-success-soft text-success",
  failed: "bg-destructive-soft text-destructive",
};

export const crewMotion = `
@keyframes ui-crew-in {from{opacity:0;transform:translateY(5px)}}
@keyframes ui-crew-draw {from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes ui-crew-light {from{stroke-dashoffset:.24}to{stroke-dashoffset:-1}}
@keyframes ui-crew-glow {0%,100%{opacity:0;transform:scaleY(0)}35%{opacity:.3;transform:scaleY(1)}}
@keyframes ui-crew-shine {from{background-position:100% 0}to{background-position:-100% 0}}
@media(prefers-reduced-motion:no-preference){
 [data-slot="agent-crew"] [data-crew-card]{animation:ui-crew-in var(--ui-duration-slow) var(--ui-ease-out) both}
 [data-slot="agent-crew"] [data-crew-link]{stroke-dasharray:1;animation:ui-crew-draw var(--ui-duration-slow) var(--ui-ease-out) both}
 [data-slot="agent-crew"] [data-crew-light]{animation:ui-crew-light var(--ui-duration-slow) linear both}
 [data-slot="agent-crew"] [data-crew-glow]{animation:ui-crew-glow calc(2 * var(--ui-duration-slow)) var(--ui-ease-out)}
 [data-slot="agent-crew"] [data-crew-busy]{
   background:linear-gradient(100deg,currentColor 36%,color-mix(in oklab,currentColor 50%,transparent) 50%,currentColor 64%) 0 0/200% 100%;
   background-clip:text;-webkit-text-fill-color:transparent;
   animation:ui-crew-shine calc(6 * var(--ui-duration-slow)) linear infinite;
 }
}`;
export type CrewAgentStatus = "active" | "idle" | "paused" | "waiting" | "done" | "failed";

export interface CrewTool {
  name: string;
  logo: ReactNode;
}

export interface CrewLastMessage {
  from: string;
  text: string;
}

export interface CrewAgent {
  id: string;
  name: string;
  status: CrewAgentStatus;
  activity: string;
  context?: number;
  contextLimit?: number;
  model?: string;
  modelLogo?: ReactNode;
  logo?: ReactNode;
  task?: string;
  tools?: readonly CrewTool[];
  last?: CrewLastMessage;
  started?: number;
  ended?: number;
  cost?: number;
  children?: readonly CrewAgent[];
}

export type CrewAction = "message" | "pause" | "stop" | "resume" | "approve" | "decline" | "retry";

export interface CrewHandoff {
  id: string;
  from: string;
  to: string;
  label?: string;
}

export interface CrewProject {
  id: string;
  name: string;
  working?: number;
  needsYou?: number;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface AgentCrewData {
  /** 负责人节点（智能体树根节点） */
  root: CrewAgent;
  /** 任务交接记录 */
  handoffs?: readonly CrewHandoff[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentCrewLabels extends DataStateLabels {
  title: string;
  statusActive: string;
  statusIdle: string;
  statusPaused: string;
  statusWaiting: string;
  statusDone: string;
  statusFailed: string;
  actionPause: string;
  actionStop: string;
  actionResume: string;
  actionApprove: string;
  actionDecline: string;
  actionRetry: string;
  announcedAction: (agentName: string, action: CrewAction) => string;
  announcedHandoff: (from: string, to: string, label?: string) => string;
  switchProject: (name: string) => string;
  workingCount: (count: number) => string;
  needsYouCount: (count: number) => string;
  totalCount: (count: number) => string;
  projectWorking: (count: number) => string;
  projectNeedsYou: (count: number) => string;
  contextSr: (percent: number, hasLimit: boolean) => string;
  closeDetail: string;
  assignedTaskSr: string;
  elapsed: string;
  cost: string;
  tokens: string;
  tools: string;
  lastHandoff: string;
  sendMessage: string;
  messageLabel: string;
  messagePlaceholder: string;
  send: string;
  emptyValue: string;
}

export interface AgentCrewBaseProps
  extends Omit<ComponentProps<"div">, "children" | "onSelect" | "title">, DataStatusProps {
  /** 单个项目的标题；使用项目切换器时展示当前项目名称 */
  title?: ReactNode;
  /** 可切换的项目列表 */
  projects?: readonly CrewProject[];
  /** 受控的当前项目 id */
  project?: string;
  /** 非受控的初始项目 id */
  defaultProject?: string;
  /** 切换项目时触发 */
  onProjectChange?: (id: string) => void;
  /** 提供后在详情中显示干预按钮与消息输入 */
  onSteer?: (agent: CrewAgent, action: CrewAction, message?: string) => void;
  /** 选中智能体卡片打开详情时触发 */
  onSelect?: (agent: CrewAgent) => void;
  /** 覆盖费用格式化 */
  formatCost?: (amount: number) => string;
  /** 覆盖 Token 数量格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖各分支连线与图标色板 */
  palette?: readonly string[];
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentCrewLabels>;
}

export type AgentCrewProps<TSource = AgentCrewData> = AgentCrewBaseProps &
  DataSourceProps<AgentCrewData, TSource>;
const stateIcons = {
  active: LoaderCircle,
  done: Check,
  waiting: Clock3,
  failed: CircleAlert,
  idle: Dot,
  paused: Pause,
};
const masks = [367, 431, 186, 493, 237, 175];
const cells = Array.from({ length: 9 }, (_, i) => 1 << i);
const AgentIcon = ({ node }: { node: CrewNode }) => {
  const mask = masks[node.branch % masks.length]!;
  return (
    <span
      aria-hidden="true"
      className="grid size-[22px] shrink-0 place-items-center rounded-md border border-solid border-border bg-card shadow-xs [&_svg]:size-3.5"
    >
      {node.agent.logo ?? (
        <span className="grid size-3 grid-cols-3 gap-px text-(--crew-color)">
          {cells.map((bit, i) => (
            <span
              key={bit}
              className={cn(
                mask & bit ? "bg-current" : "bg-current/15",
                node.agent.status === "active" && "motion-safe:animate-pulse",
              )}
              style={{
                animationDelay: `calc(${i} * var(--ui-duration-instant))`,
                animationDuration: "calc(3 * var(--ui-duration-slow))",
              }}
            />
          ))}
        </span>
      )}
    </span>
  );
};

const StatusMark = ({
  status,
  small,
  labels,
}: {
  status: CrewAgent["status"];
  small: boolean;
  labels: AgentCrewLabels;
}) => {
  const Icon = stateIcons[status];
  const name = crewStatusLabel(status, labels);
  return (
    <span
      title={name}
      className={cn(
        "inline-flex h-[17px] shrink-0 items-center justify-center gap-1 rounded-sm text-[11px] leading-none",
        small ? "w-[17px]" : "px-1",
        crewStatusStyle[status],
      )}
    >
      <Icon
        aria-hidden="true"
        strokeWidth={status === "idle" ? 5 : 2.2}
        className={cn("size-3", status === "active" && "motion-safe:animate-spin")}
      />
      {small ? <span className="sr-only">{name}</span> : name}
    </span>
  );
};

const ContextBar = ({
  agent,
  labels,
  formatValue,
}: {
  agent: CrewAgent;
  labels: AgentCrewLabels;
  formatValue: (value: number) => string;
}) => {
  const ratio = crewRatio(agent);
  const limit = crewLimit(agent);
  const percent = Math.round(ratio * 100);
  const label = limit ? `${formatValue(crewTokens(agent))} / ${formatValue(limit)}` : `${percent}%`;
  return (
    <span className="flex h-4 w-full items-center gap-2 text-[11px] text-muted-foreground tabular-nums">
      <span className="h-[3px] min-w-0 flex-1 overflow-hidden rounded-full bg-foreground/10">
        <span
          className={cn(
            "block h-full rounded-full transition-[width] duration-(--ui-duration-slow)",
            ratio >= 0.95 ? "bg-destructive" : ratio >= 0.8 ? "bg-warning" : "bg-(--crew-color)",
          )}
          style={{ width: `${ratio * 100}%` }}
        />
      </span>
      <span className="sr-only">{labels.contextSr(percent, limit > 0)}</span>
      <span className="truncate">{label}</span>
    </span>
  );
};

const ToolStrip = ({ tools }: { tools: NonNullable<CrewAgent["tools"]> }) => (
  <span className="inline-flex shrink-0 -space-x-1">
    {tools.slice(0, tools.length > 4 ? 3 : 4).map((tool) => (
      <span
        key={tool.name}
        title={tool.name}
        className="grid size-4 place-items-center rounded-sm border border-solid border-border bg-card [&_svg]:size-2.5"
      >
        {tool.logo}
      </span>
    ))}
    {tools.length > 4 && (
      <span className="grid h-4 place-items-center rounded bg-muted px-1 text-[10px]">
        +{tools.length - 3}
      </span>
    )}
  </span>
);

const AgentTray = ({ agent }: { agent: CrewAgent }) => {
  const { tools, last } = agent;
  return (
    <span className="flex h-4 w-full items-center gap-1.5 text-[11px] text-muted-foreground">
      {tools && <ToolStrip tools={tools} />}
      {last && (
        <span className="flex min-w-0 items-center gap-1" title={`${last.from}：${last.text}`}>
          <CornerDownRight aria-hidden="true" className="size-2.5 shrink-0" />
          <span className="max-w-[35%] shrink-0 truncate font-medium text-foreground">
            {last.from}
          </span>
          <span className="truncate">{last.text}</span>
        </span>
      )}
    </span>
  );
};

const CrewCard = ({
  node,
  labels,
  formatValue,
}: {
  node: CrewNode;
  labels: AgentCrewLabels;
  formatValue: (value: number) => string;
}) => {
  const { agent } = node;
  const small = node.depth > 1;
  return (
    <>
      <span className="flex w-full items-center gap-2">
        <AgentIcon node={node} />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-medium" title={agent.name}>
            {agent.name}
          </span>
          {!small && (
            <span
              className="h-3.5 truncate text-[11px] leading-[14px] text-muted-foreground"
              title={agent.model}
            >
              {agent.model}
            </span>
          )}
        </span>
        <StatusMark status={agent.status} small={small} labels={labels} />
      </span>
      <span
        data-crew-busy={agent.status === "active" || undefined}
        title={agent.activity}
        className={cn(
          "w-full truncate text-xs",
          agent.status === "waiting"
            ? "text-warning"
            : agent.status === "failed"
              ? "text-destructive"
              : "text-muted-foreground",
        )}
      >
        {agent.activity}
      </span>
      <ContextBar agent={agent} labels={labels} formatValue={formatValue} />
      {!small && <AgentTray agent={agent} />}
    </>
  );
};
interface CrewDetailsProps {
  agent: CrewAgent;
  onSteer: AgentCrewBaseProps["onSteer"];
  formatCost: (amount: number) => string;
  formatValue: (value: number) => string;
  labels: AgentCrewLabels;
}

const crewDetailFocus =
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
const crewDetailButton = cn(
  "box-border inline-flex h-7 cursor-pointer items-center justify-center gap-1 rounded-md border border-solid border-border bg-card px-1.5 py-0 font-sans text-xs font-medium text-foreground hover:bg-accent [@media(pointer:coarse)]:h-9",
  crewDetailFocus,
);

const CrewDetailHeader = ({ agent, labels }: { agent: CrewAgent; labels: AgentCrewLabels }) => (
  <div className="flex flex-col items-start gap-1.5">
    <div className="flex w-full items-center justify-between gap-2">
      <Popover.Title
        title={agent.name}
        className="m-0 min-w-0 truncate text-[13px] leading-4 font-semibold"
      >
        {agent.name}
      </Popover.Title>
      <Popover.Close
        aria-label={labels.closeDetail}
        className={cn(
          "-mr-1 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground hover:bg-accent hover:text-foreground [@media(pointer:coarse)]:size-9",
          crewDetailFocus,
        )}
      >
        <X aria-hidden="true" className="size-3.5" />
      </Popover.Close>
    </div>
    {agent.task && (
      <p title={agent.task} className="m-0 line-clamp-3 leading-relaxed">
        <span className="sr-only">{labels.assignedTaskSr}</span>
        {agent.task}
      </p>
    )}
    {agent.model && (
      <span className="box-border inline-flex max-w-full items-center gap-1.5 rounded-md bg-muted px-1.5 py-1 text-[11px] font-medium">
        {agent.modelLogo != null && (
          <span aria-hidden="true" className="flex shrink-0 [&_img]:size-3.5 [&_svg]:size-3.5">
            {agent.modelLogo}
          </span>
        )}
        <span className="min-w-0">{agent.model}</span>
      </span>
    )}
  </div>
);

const validCrewMeasure = (value: number | undefined): value is number =>
  value !== undefined && Number.isFinite(value) && value >= 0;

// 只让耗时单元格随时钟刷新，后台标签页恢复时按时间戳校正。
const CrewElapsed = ({ agent, emptyValue }: { agent: CrewAgent; emptyValue: string }) => {
  const { started, ended, status } = agent;
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!validCrewMeasure(started) || ended !== undefined) return;
    const tick = () => setNow(Date.now());
    tick();
    if (status !== "active") return;
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [started, ended, status]);

  const end = ended ?? now;
  if (!validCrewMeasure(started) || !validCrewMeasure(end)) return emptyValue;
  const seconds = Math.max(0, Math.floor((end - started) / 1000));
  if (seconds >= 86400)
    return Math.floor(seconds / 86400) + "d " + Math.floor((seconds % 86400) / 3600) + "h";
  if (seconds >= 3600)
    return Math.floor(seconds / 3600) + "h " + Math.floor((seconds % 3600) / 60) + "m";
  if (seconds >= 60) return Math.floor(seconds / 60) + "m " + (seconds % 60) + "s";
  return seconds + "s";
};

const CrewDetailUsage = ({
  agent,
  formatCost,
  formatValue,
  labels,
}: Pick<CrewDetailsProps, "agent" | "formatCost" | "formatValue" | "labels">) => {
  const cost = validCrewMeasure(agent.cost) ? formatCost(agent.cost) : labels.emptyValue;
  const hasTokens =
    validCrewMeasure(agent.context) &&
    validCrewMeasure(agent.contextLimit) &&
    agent.contextLimit > 0;
  return (
    <dl className="m-0 grid grid-cols-3 gap-1 border-0 border-y border-solid border-border py-2 text-[11px] text-muted-foreground">
      <div>
        <dt>{labels.elapsed}</dt>
        <dd className="m-0 mt-0.5 font-medium text-foreground tabular-nums">
          <CrewElapsed agent={agent} emptyValue={labels.emptyValue} />
        </dd>
      </div>
      <div>
        <dt>{labels.cost}</dt>
        <dd className="m-0 mt-0.5 font-medium text-foreground tabular-nums">{cost}</dd>
      </div>
      <div>
        <dt>{labels.tokens}</dt>
        <dd className="m-0 mt-0.5 font-medium text-foreground tabular-nums">
          {hasTokens ? formatValue(crewTokens(agent)) : labels.emptyValue}
        </dd>
      </div>
    </dl>
  );
};

const CrewDetailContext = ({ agent, labels }: { agent: CrewAgent; labels: AgentCrewLabels }) => (
  <>
    {agent.tools && agent.tools.length > 0 && (
      <div>
        <span className="text-[11px] text-muted-foreground">{labels.tools}</span>
        <ul className="m-0 mt-1 flex list-none flex-wrap gap-x-2 gap-y-1 p-0">
          {agent.tools.map((tool, index) => (
            <li key={index} className="inline-flex min-w-0 items-center gap-1">
              <span aria-hidden="true" className="flex shrink-0 [&_img]:size-3 [&_svg]:size-3">
                {tool.logo}
              </span>
              <span className="min-w-0">{tool.name}</span>
            </li>
          ))}
        </ul>
      </div>
    )}
    {agent.last && (
      <div>
        <span className="text-[11px] text-muted-foreground">{labels.lastHandoff}</span>
        <p
          className="m-0 mt-0.5 line-clamp-3 leading-relaxed"
          title={agent.last.from + "：" + agent.last.text}
        >
          <strong className="font-medium">{agent.last.from}</strong>：<span>{agent.last.text}</span>
        </p>
      </div>
    )}
  </>
);

const crewDetailActions: Record<CrewAgent["status"], readonly Exclude<CrewAction, "message">[]> = {
  active: ["pause", "stop"],
  paused: ["resume"],
  waiting: ["approve", "decline"],
  failed: ["retry"],
  idle: [],
  done: [],
};

const CrewMessageForm = ({
  onSend,
  labels,
}: {
  onSend: (message: string) => void;
  labels: AgentCrewLabels;
}) => {
  const input = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState("");
  const message = draft.trim();
  useEffect(() => input.current?.focus(), []);
  return (
    <form
      className="m-0 flex items-center gap-1.5"
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (message) onSend(message);
      }}
    >
      <input
        ref={input}
        aria-label={labels.messageLabel}
        placeholder={labels.messagePlaceholder}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        className={cn(
          "box-border h-7 min-w-0 flex-1 rounded-md border border-solid border-border-strong bg-background px-2 py-0 font-sans text-xs text-foreground placeholder:text-muted-foreground",
          crewDetailFocus,
        )}
      />
      <button
        type="submit"
        aria-label={labels.send}
        disabled={!message}
        className={cn(
          crewDetailButton,
          "w-7 shrink-0 border-0 bg-primary p-0 text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50",
        )}
      >
        <ArrowUp aria-hidden="true" className="size-3.5" />
      </button>
    </form>
  );
};

const CrewDetailControls = ({
  agent,
  onSteer,
  writing,
  toggle,
  trigger,
  labels,
}: {
  agent: CrewAgent;
  onSteer: NonNullable<CrewDetailsProps["onSteer"]>;
  writing: boolean;
  toggle: () => void;
  trigger: Ref<HTMLButtonElement>;
  labels: AgentCrewLabels;
}) => (
  <div className="flex flex-wrap gap-1.5">
    <button
      ref={trigger}
      type="button"
      aria-expanded={writing}
      className={crewDetailButton}
      onClick={toggle}
    >
      <MessageSquare aria-hidden="true" className="size-3" />
      {labels.sendMessage}
    </button>
    {crewDetailActions[agent.status].map((action) => (
      <button
        key={action}
        type="button"
        className={crewDetailButton}
        onClick={() => onSteer(agent, action)}
      >
        {crewActionLabel(action, labels)}
      </button>
    ))}
  </div>
);

const CrewDetailPanel = ({ agent, formatCost, formatValue, onSteer, labels }: CrewDetailsProps) => {
  const [writing, setWriting] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeMessage = () => {
    setWriting(false);
    trigger.current?.focus();
  };
  return (
    <div
      className="flex min-w-0 flex-col gap-2.5 [overflow-wrap:anywhere]"
      onKeyDownCapture={(event) => {
        if (!onSteer || !writing || event.key !== "Escape" || event.nativeEvent.isComposing) return;
        event.preventDefault();
        event.stopPropagation();
        closeMessage();
      }}
    >
      <CrewDetailHeader agent={agent} labels={labels} />
      <CrewDetailUsage
        agent={agent}
        formatCost={formatCost}
        formatValue={formatValue}
        labels={labels}
      />
      <CrewDetailContext agent={agent} labels={labels} />
      {onSteer && (
        <CrewDetailControls
          agent={agent}
          onSteer={onSteer}
          writing={writing}
          trigger={trigger}
          toggle={() => setWriting(!writing)}
          labels={labels}
        />
      )}
      {onSteer && writing && (
        <CrewMessageForm
          labels={labels}
          onSend={(message) => {
            closeMessage();
            onSteer(agent, "message", message);
          }}
        />
      )}
    </div>
  );
};

const CrewDetails = (props: CrewDetailsProps) => (
  <CrewDetailPanel key={props.agent.id} {...props} />
);
const branchPath = (parent: CrewNode, node: CrewNode, wide: boolean) => {
  const y = parent.y + parent.height;
  if (!wide || node.depth > 1) {
    const x = node.x - 7;
    return `M${x} ${y} V${node.y + 15} q0 5 5 5 h2`;
  }
  const x = parent.x + parent.width / 2;
  const target = node.x + node.width / 2;
  if (target === x) return `M${x} ${y} V${node.y}`;
  const dx = Math.sign(target - x) * 6;
  return `M${x} ${y} v14 q0 6 ${dx} 6 H${target - dx} q${dx} 0 ${dx} 6 V${node.y}`;
};

interface Journey {
  id: string;
  up: CrewNode[];
  down: CrewNode[];
  to: CrewNode;
}

const useJourneys = (
  layout: CrewLayout,
  handoffs: readonly CrewHandoff[],
  announce: (text: string) => void,
  labels: AgentCrewLabels,
) => {
  const [trips, setTrips] = useState<Journey[]>([]);
  const seen = useRef<Set<string>>(null);
  const frames = useRef(new Set<number>());
  useEffect(() => {
    const pending = frames.current;
    return () => {
      for (const frame of pending) cancelAnimationFrame(frame);
      pending.clear();
    };
  }, []);
  useEffect(() => {
    if (!seen.current) {
      seen.current = new Set(handoffs.map((item) => item.id));
      return;
    }
    const fresh: Journey[] = [];
    const messages: string[] = [];
    for (const item of handoffs) {
      if (seen.current.has(item.id)) continue;
      const from = layout.byId.get(item.from);
      const to = layout.byId.get(item.to);
      if (!from || !to) continue;
      seen.current.add(item.id);
      fresh.push({ id: item.id, ...crewRoute(from, to), to });
      messages.push(labels.announcedHandoff(from.agent.name, to.agent.name, item.label));
    }
    if (!fresh.length) return;
    announce(messages.join("；"));
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const frame = requestAnimationFrame(() => {
      frames.current.delete(frame);
      setTrips((prev) => [...prev, ...fresh]);
    });
    frames.current.add(frame);
  }, [layout, handoffs, announce, labels]);
  const finish = (id: string) => setTrips((prev) => prev.filter((trip) => trip.id !== id));
  return { trips, finish };
};

const Transfer = ({
  layout,
  trip,
  palette,
}: {
  layout: CrewLayout;
  trip: Journey;
  palette: readonly string[];
}) => {
  const steps = [...trip.up, ...trip.down];
  return (
    <>
      {steps.map((step, i) => {
        const node = layout.byId.get(step.agent.id);
        if (!node?.parent) return null;
        return (
          <path
            key={node.agent.id}
            data-crew-light=""
            d={branchPath(node.parent, node, layout.wide)}
            stroke={palette[node.branch % palette.length]}
            strokeWidth={2.5}
            strokeDasharray=".24 1.5"
            strokeDashoffset={0.24}
            pathLength={1}
            style={{
              animationDelay: `calc(${i} * var(--ui-duration-slow))`,
              animationDirection: i < trip.up.length ? "reverse" : "normal",
            }}
          />
        );
      })}
    </>
  );
};

const BranchJoint = ({
  node,
  wide,
  palette,
}: {
  node: CrewNode;
  wide: boolean;
  palette: readonly string[];
}) => {
  const offset =
    wide && !node.depth ? node.width / 2 : Math.min(28, Math.max(0, node.width - 176)) - 7;
  return (
    <circle
      cx={node.x + offset}
      cy={node.y + node.height}
      r={3}
      stroke={palette[node.branch % palette.length]}
      strokeOpacity={0.6}
      strokeWidth={1.5}
      className="fill-card"
    />
  );
};

const CrewLinks = ({
  layout,
  trips,
  palette,
}: {
  layout: CrewLayout;
  trips: Journey[];
  palette: readonly string[];
}) => (
  <svg
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 size-full overflow-visible"
    fill="none"
    strokeLinecap="round"
  >
    {layout.nodes.map(
      (node) =>
        node.parent && (
          <path
            key={node.agent.id}
            data-crew-link=""
            pathLength={1}
            d={branchPath(node.parent, node, layout.wide)}
            stroke={palette[node.branch % palette.length]}
            strokeWidth={1.3}
            opacity=".34"
          />
        ),
    )}
    {layout.nodes.map((node) =>
      node.agent.children?.length ? (
        <BranchJoint key={node.agent.id} node={node} wide={layout.wide} palette={palette} />
      ) : null,
    )}
    {trips.map((trip) => (
      <Transfer key={trip.id} layout={layout} trip={trip} palette={palette} />
    ))}
  </svg>
);

const CrewGlow = ({
  node,
  trips,
  finish,
}: {
  node: CrewNode;
  trips: Journey[];
  finish: (id: string) => void;
}) => (
  <>
    {trips.map(
      (trip) =>
        trip.to.agent.id === node.agent.id && (
          <span
            key={trip.id}
            aria-hidden="true"
            data-crew-glow=""
            className="pointer-events-none absolute inset-0 opacity-0"
            onAnimationEnd={() => finish(trip.id)}
            style={{
              animationDelay: `calc(${trip.up.length + trip.down.length} * var(--ui-duration-slow))`,
              background: `linear-gradient(to ${trip.down.length ? "bottom" : "top"},var(--crew-color),transparent 75%)`,
              transformOrigin: trip.down.length ? "top" : "bottom",
            }}
          />
        ),
    )}
  </>
);
const ACTION_ANNOUNCEMENT: Record<CrewAction, string> = {
  message: "已发送消息",
  pause: "已暂停",
  stop: "已停止",
  resume: "已继续",
  approve: "已批准",
  decline: "已拒绝",
  retry: "已重试",
};

const DEFAULT_AGENT_CREW_LABELS: AgentCrewLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "智能体团队",
  statusActive: "工作中",
  statusIdle: "空闲",
  statusPaused: "已暂停",
  statusWaiting: "待确认",
  statusDone: "已完成",
  statusFailed: "失败",
  actionPause: "暂停",
  actionStop: "停止",
  actionResume: "继续",
  actionApprove: "批准",
  actionDecline: "拒绝",
  actionRetry: "重试",
  announcedAction: (agentName, action) => `${agentName}：${ACTION_ANNOUNCEMENT[action]}`,
  announcedHandoff: (from, to, label) => `${from} 交给 ${to}${label ? `：${label}` : ""}`,
  switchProject: (name) => `切换项目：${name}`,
  workingCount: (count) => `${count} 名工作中`,
  needsYouCount: (count) => `${count} 名待处理`,
  totalCount: (count) => `共 ${count} 名`,
  projectWorking: (count) => `${count} 工作中`,
  projectNeedsYou: (count) => `${count} 待处理`,
  contextSr: (percent, hasLimit) => `上下文 ${hasLimit ? `${percent}%，` : ""}`,
  closeDetail: "关闭详情",
  assignedTaskSr: "指派任务：",
  elapsed: "耗时",
  cost: "费用",
  tokens: "Token",
  tools: "工具",
  lastHandoff: "上次交接",
  sendMessage: "发消息",
  messageLabel: "消息",
  messagePlaceholder: "输入消息…",
  send: "发送",
  emptyValue: "—",
};

const crewStatusLabel = (status: CrewAgentStatus, labels: AgentCrewLabels) =>
  ({
    active: labels.statusActive,
    idle: labels.statusIdle,
    paused: labels.statusPaused,
    waiting: labels.statusWaiting,
    done: labels.statusDone,
    failed: labels.statusFailed,
  })[status];

const crewActionLabel = (action: Exclude<CrewAction, "message">, labels: AgentCrewLabels) =>
  ({
    pause: labels.actionPause,
    stop: labels.actionStop,
    resume: labels.actionResume,
    approve: labels.actionApprove,
    decline: labels.actionDecline,
    retry: labels.actionRetry,
  })[action];

const costFormatter = new Intl.NumberFormat(undefined, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const defaultCrewCost = (n: number) =>
  n > 0 && n < 0.01 ? `<$${costFormatter.format(0.01)}` : `$${costFormatter.format(n)}`;

const crewRatio = (agent: CrewAgent) => Math.min(1, Math.max(0, agent.context || 0));
const crewLimit = (agent: CrewAgent) =>
  Number.isFinite(agent.contextLimit) && agent.contextLimit! > 0 ? agent.contextLimit! : 0;
const crewTokens = (agent: CrewAgent) => Math.round(crewRatio(agent) * crewLimit(agent));
const compactCrewTokens = (n: number) => {
  if (n < 1000) return String(n);
  if (n < 999500) return `${Math.round(n / 1000)}k`;
  return `${Math.round(n / 100000) / 10}M`;
};

interface CrewNode {
  agent: CrewAgent;
  parent: CrewNode | undefined;
  index: number;
  depth: number;
  branch: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

const placeNode = (
  agent: CrewAgent,
  parent: CrewNode | undefined,
  index: number,
  branch: number,
): CrewNode => {
  const depth = parent ? parent.depth + 1 : 0;
  return {
    agent,
    parent,
    index,
    depth,
    branch,
    x: 0,
    y: 0,
    width: 0,
    height: depth > 1 ? 82 : 116,
  };
};

const placeChild = (node: CrewNode, parent: CrewNode, wide: boolean) => {
  const inset = Math.min(28, Math.max(0, parent.width - 176));
  node.x = parent.x + inset;
  node.width = parent.width - (wide && node.depth === 2 ? 0 : inset);
};

// 每列保留一个子卡缩进，一级卡片以主卡为中心排列。
const layoutCrew = (root: CrewAgent, width: number) => {
  const count = root.children?.length ?? 0;
  const wide = width >= Math.max(480, 244 * count - 8);
  const nodes: CrewNode[] = [];
  const byId = new Map<string, CrewNode>();
  const lead = placeNode(root, undefined, 0, 0);
  lead.width = wide ? 208 : width;
  if (wide) lead.x = (width - lead.width - (count ? 28 : 0)) / 2;
  const visit = (node: CrewNode): number => {
    nodes.push(node);
    byId.set(node.agent.id, node);
    const bottom = node.y + node.height;
    let end = bottom;
    const children = node.agent.children ?? [];
    for (const [i, agent] of children.entries()) {
      const child = placeNode(agent, node, nodes.length, node === lead ? i + 1 : node.branch);
      if (wide && node === lead) {
        child.x = lead.x + 244 * (i - (count - 1) / 2);
        child.y = bottom + 40;
        child.width = 208;
      } else {
        placeChild(child, node, wide);
        child.y = end + 10;
      }
      end = Math.max(end, visit(child));
    }
    return end;
  };
  const height = visit(lead);
  return { nodes, byId, height, wide };
};
type CrewLayout = ReturnType<typeof layoutCrew>;

const crewRoute = (from: CrewNode, to: CrewNode) => {
  const up: CrewNode[] = [];
  const down: CrewNode[] = [];
  let a = from;
  let b = to;
  while (a !== b) {
    if (a.depth >= b.depth) {
      up.push(a);
      a = a.parent!;
    } else {
      down.unshift(b);
      b = b.parent!;
    }
  }
  return { up, down };
};
const ProjectOption = ({ item, labels }: { item: CrewProject; labels: AgentCrewLabels }) => (
  <Select.Item
    value={item.id}
    className="flex min-h-8 cursor-pointer items-center gap-2 rounded-md px-2 text-xs outline-none data-highlighted:bg-accent [@media(pointer:coarse)]:min-h-11"
  >
    <Folder className="size-3 shrink-0" aria-hidden="true" />
    <Select.ItemText className="min-w-0 flex-1 truncate">{item.name}</Select.ItemText>
    {!!item.working && (
      <span className="shrink-0 text-info">{labels.projectWorking(item.working)}</span>
    )}
    {!!item.needsYou && (
      <span className="shrink-0 text-warning">{labels.projectNeedsYou(item.needsYou)}</span>
    )}
    <Select.ItemIndicator>
      <Check aria-hidden="true" className="size-3" />
    </Select.ItemIndicator>
  </Select.Item>
);

const ProjectListPopup = ({
  projects,
  labels,
}: {
  projects: readonly CrewProject[];
  labels: AgentCrewLabels;
}) => (
  <Select.Portal>
    <Select.Positioner
      align="start"
      sideOffset={4}
      alignItemWithTrigger={false}
      className="z-(--ui-z-popover) outline-none"
    >
      <Select.Popup className="box-border w-[296px] max-w-[var(--available-width)] overflow-hidden rounded-xl border border-solid border-border bg-popover p-1 font-sans text-popover-foreground shadow-lg outline-none">
        <Select.List className="max-h-[var(--available-height)] overflow-y-auto">
          {projects.map((item) => (
            <ProjectOption key={item.id} item={item} labels={labels} />
          ))}
        </Select.List>
      </Select.Popup>
    </Select.Positioner>
  </Select.Portal>
);

type SwitchProps = Pick<AgentCrewBaseProps, "projects"> & {
  projectId?: string;
  onSelectProject?: (id: string) => void;
  titleNode: ReactNode;
  titleText: string;
  labels: AgentCrewLabels;
};

const ProjectSwitch = ({
  projects,
  projectId,
  onSelectProject,
  titleNode,
  titleText,
  labels,
}: SwitchProps) => {
  if (!projects?.length || !onSelectProject) {
    return (
      <span className="truncate font-medium" title={titleText}>
        {titleNode}
      </span>
    );
  }
  return (
    <Select.Root
      value={projectId ?? projects[0]!.id}
      onValueChange={(value) => {
        if (value !== null) onSelectProject(value);
      }}
    >
      <Select.Trigger
        aria-label={labels.switchProject(titleText)}
        className={cn(
          crewFocus,
          "-ml-1 flex h-7 min-w-0 items-center gap-1.5 rounded-md border-0 bg-transparent px-1 font-sans text-[13px] font-medium text-foreground hover:bg-accent data-popup-open:bg-accent [@media(pointer:coarse)]:h-10",
        )}
      >
        <Folder aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />
        <span className="truncate" title={titleText}>
          {titleNode}
        </span>
        <ChevronDown aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />
      </Select.Trigger>
      <ProjectListPopup projects={projects} labels={labels} />
    </Select.Root>
  );
};

interface CrewHeaderStats {
  working: number;
  needs: number;
  total: number;
}

const CrewHeader = ({ stats, ...props }: SwitchProps & { stats: CrewHeaderStats | null }) => (
  <div data-slot="agent-crew-header" className="flex min-h-7 items-center justify-between gap-2">
    <ProjectSwitch {...props} />
    {stats && (
      <span className="flex shrink-0 items-center gap-2 whitespace-nowrap text-[11px] tabular-nums @min-[480px]:text-xs">
        {stats.working > 0 && (
          <span className="text-info">{props.labels.workingCount(stats.working)}</span>
        )}
        {stats.needs > 0 && (
          <span className="text-warning">{props.labels.needsYouCount(stats.needs)}</span>
        )}
        <span className="hidden text-muted-foreground @min-[340px]:inline">
          {props.labels.totalCount(stats.total)}
        </span>
      </span>
    )}
  </div>
);
const noTransfers: readonly CrewHandoff[] = [];

const useCrewLayout = (root: CrewAgent) => {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(760);
  useLayoutEffect(() => {
    const tree = ref.current!;
    const measure = () => setWidth(tree.clientWidth);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(tree);
    return () => observer.disconnect();
  }, []);
  const layout = useMemo(() => layoutCrew(root, width), [root, width]);
  return { ref, layout };
};

const horizontal = (node: CrewNode, layout: CrewLayout, forward: boolean) => {
  const direction = forward ? 1 : -1;
  if (!layout.wide) return node.index + direction;
  const adjacent = layout.nodes.filter((n) => n.branch === node.branch + direction);
  const target = adjacent.find((n) => n.depth === node.depth) ?? adjacent[0];
  return target?.index ?? node.index;
};

const nextIndex = (node: CrewNode, layout: CrewLayout, key: string) => {
  const { nodes, wide } = layout;
  switch (key) {
    case "Home":
      return 0;
    case "End":
      return nodes.length - 1;
    case "ArrowRight":
      return horizontal(node, layout, true);
    case "ArrowLeft":
      return horizontal(node, layout, false);
    case "ArrowUp":
      return wide && node.depth === 1 ? 0 : node.index - 1;
    case "ArrowDown":
      return node.index + 1;
    default:
      return undefined;
  }
};

interface MemberContext {
  focus: (id: string) => void;
  navigate: (event: KeyboardEvent<HTMLElement>, node: CrewNode) => void;
  onSteer: AgentCrewBaseProps["onSteer"];
  onSelect: AgentCrewBaseProps["onSelect"];
  formatCost: (amount: number) => string;
  formatValue: (value: number) => string;
  palette: readonly string[];
  labels: AgentCrewLabels;
  motion: ReturnType<typeof useJourneys>;
}

const CrewPanel = ({
  agent,
  ctx,
}: {
  agent: CrewAgent;
  ctx: Pick<MemberContext, "onSteer" | "formatCost" | "formatValue" | "labels">;
}) => (
  <Popover.Portal>
    <Popover.Positioner
      sideOffset={6}
      collisionPadding={10}
      className="z-(--ui-z-popover) outline-none"
    >
      <Popover.Popup
        data-slot="crew-details"
        className="box-border max-h-[var(--available-height)] w-[var(--anchor-width)] max-w-[var(--available-width)] overflow-y-auto rounded-xl border border-solid border-border bg-card p-2.5 font-sans text-xs leading-4 text-card-foreground shadow-lg outline-none transition-[opacity,transform] duration-(--ui-duration-fast) data-ending-style:opacity-0 data-starting-style:translate-y-1 data-starting-style:opacity-0 [&_*]:box-border"
      >
        <CrewDetails
          agent={agent}
          onSteer={ctx.onSteer}
          formatCost={ctx.formatCost}
          formatValue={ctx.formatValue}
          labels={ctx.labels}
        />
      </Popover.Popup>
    </Popover.Positioner>
  </Popover.Portal>
);

const Member = ({
  node,
  tabStop,
  ctx,
}: {
  node: CrewNode;
  tabStop: boolean;
  ctx: MemberContext;
}) => {
  const { agent, x, y, width, height, depth, branch } = node;
  const style = {
    "--crew-color": ctx.palette[branch % ctx.palette.length],
    top: y,
    left: x,
    width: width || "100%",
    height,
  } as CSSProperties;
  return (
    <Popover.Root onOpenChange={(open) => open && ctx.onSelect?.(agent)}>
      <Popover.Trigger
        role="treeitem"
        aria-level={depth + 1}
        data-slot="agent-crew-card"
        data-crew-card={agent.id}
        tabIndex={tabStop ? 0 : -1}
        onFocus={() => ctx.focus(agent.id)}
        onKeyDown={(event) => ctx.navigate(event, node)}
        style={style}
        className={cn(crewFocus, crewCardClass)}
      >
        <CrewCard node={node} labels={ctx.labels} formatValue={ctx.formatValue} />
        <CrewGlow node={node} {...ctx.motion} />
      </Popover.Trigger>
      <CrewPanel agent={agent} ctx={ctx} />
    </Popover.Root>
  );
};

const useCrewNavigation = (layout: CrewLayout, ref: React.RefObject<HTMLDivElement | null>) => {
  return (event: KeyboardEvent<HTMLElement>, node: CrewNode) => {
    const index = nextIndex(node, layout, event.key);
    if (index === undefined) return;
    event.preventDefault();
    ref.current?.querySelectorAll<HTMLElement>("[data-crew-card]")[index]?.focus();
  };
};

interface CrewTreeProps {
  root: CrewAgent;
  handoffs?: readonly CrewHandoff[];
  onSteer: AgentCrewBaseProps["onSteer"];
  onSelect: AgentCrewBaseProps["onSelect"];
  formatCost: (amount: number) => string;
  formatValue: (value: number) => string;
  palette: readonly string[];
  labels: AgentCrewLabels;
  name: string;
}

const CrewTree = (props: CrewTreeProps) => {
  const { root, handoffs = noTransfers, onSelect, onSteer, labels, name } = props;
  const { ref, layout } = useCrewLayout(root);
  const [announcement, announce] = useState("");
  const [focused, focus] = useState(root.id);
  const motion = useJourneys(layout, handoffs, announce, labels);
  const tabId = layout.byId.has(focused) ? focused : root.id;
  const navigate = useCrewNavigation(layout, ref);
  const steer = (agent: CrewAgent, action: CrewAction, message?: string) => {
    onSteer?.(agent, action, message);
    announce(labels.announcedAction(agent.name, action));
  };
  const ctx: MemberContext = {
    focus,
    navigate,
    onSteer: onSteer ? steer : undefined,
    onSelect,
    formatCost: props.formatCost,
    formatValue: props.formatValue,
    palette: props.palette,
    labels,
    motion,
  };
  return (
    <>
      <div
        role="tree"
        data-slot="agent-crew-tree"
        aria-label={name}
        ref={ref}
        className="relative w-full"
        style={{ height: layout.height }}
      >
        <CrewLinks layout={layout} trips={motion.trips} palette={props.palette} />
        {layout.nodes.map((node) => (
          <Member key={node.agent.id} node={node} tabStop={tabId === node.agent.id} ctx={ctx} />
        ))}
      </div>
      <output className="sr-only" aria-live="polite">
        {announcement}
      </output>
    </>
  );
};
function nativeDivProps<TSource>(props: AgentCrewProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    projects: _projects,
    project: _project,
    defaultProject: _defaultProject,
    onProjectChange: _onProjectChange,
    onSteer: _onSteer,
    onSelect: _onSelect,
    formatCost: _formatCost,
    formatValue: _formatValue,
    palette: _palette,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const countCrew = (root: CrewAgent): CrewHeaderStats => {
  let working = 0;
  let needs = 0;
  let total = 0;
  const visit = (agent: CrewAgent) => {
    total++;
    if (agent.status === "active") working++;
    if (agent.status === "waiting" || agent.status === "failed") needs++;
    agent.children?.forEach(visit);
  };
  visit(root);
  return { working, needs, total };
};

function useCrewProject({
  projects,
  project,
  defaultProject,
  onProjectChange,
}: Pick<AgentCrewBaseProps, "projects" | "project" | "defaultProject" | "onProjectChange">) {
  const [innerProject, setInnerProject] = useState(defaultProject ?? projects?.[0]?.id);
  const activeId = project ?? innerProject;
  const current = projects?.find((item) => item.id === activeId) ?? projects?.[0];
  const selectProject = (id: string) => {
    if (project === undefined) setInnerProject(id);
    onProjectChange?.(id);
  };
  return { current, selectProject: projects?.length ? selectProject : undefined };
}

interface CrewDataRegionProps {
  props: AgentCrewBaseProps;
  status: DataStatus;
  settled?: AgentCrewData;
  projectKey?: string;
  titleText: string;
  labels: AgentCrewLabels;
}

const CrewDataRegion = ({
  props,
  status,
  settled,
  projectKey,
  titleText,
  labels,
}: CrewDataRegionProps) => (
  <DataState
    status={status}
    error={props.error}
    onRetry={props.onRetry}
    loadingState={props.loadingState}
    emptyState={props.emptyState}
    errorState={props.errorState}
    labels={labels}
    skeletonRows={4}
  >
    {settled && (
      <CrewTree
        key={projectKey ?? settled.root.id}
        name={titleText}
        root={settled.root}
        handoffs={settled.handoffs}
        onSteer={props.onSteer}
        onSelect={props.onSelect}
        formatCost={props.formatCost ?? defaultCrewCost}
        formatValue={props.formatValue ?? compactCrewTokens}
        palette={props.palette?.length ? props.palette : crewPalette}
        labels={labels}
      />
    )}
  </DataState>
);

const resolveCrewTitle = (
  projectName: string | undefined,
  title: AgentCrewBaseProps["title"],
  fallback: string,
) => ({
  titleNode: projectName ?? title ?? fallback,
  titleText: projectName ?? (typeof title === "string" ? title : fallback),
});

export function AgentCrew<TSource = AgentCrewData>(props: AgentCrewProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, data === undefined);
  const labels = useMemo(() => ({ ...DEFAULT_AGENT_CREW_LABELS, ...props.labels }), [props.labels]);
  const { current, selectProject } = useCrewProject(props);
  const { titleNode, titleText } = resolveCrewTitle(current?.name, props.title, labels.title);
  const settled = status === "success" ? data : undefined;
  const stats = useMemo(() => (settled ? countCrew(settled.root) : null), [settled]);

  return (
    <div
      data-slot="agent-crew"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(agentCrewVariants, props.className)}
      {...nativeDivProps(props)}
    >
      <CrewHeader
        projects={props.projects}
        projectId={current?.id}
        onSelectProject={selectProject}
        titleNode={titleNode}
        titleText={titleText}
        labels={labels}
        stats={stats}
      />
      <CrewDataRegion
        props={props}
        status={status}
        settled={settled}
        projectKey={current?.id}
        titleText={titleText}
        labels={labels}
      />
      <style>{crewMotion}</style>
    </div>
  );
}
