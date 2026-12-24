// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  AgentSteering,
  type AgentSteeringRunState,
  type SteerStep,
} from "@/components/ui/agent-steering";
import {
  CollaborationStream,
  type StreamAgent,
  type StreamMessage,
  type StreamSend,
} from "@/components/ui/collaboration-stream";
import { ContextWindow, type ContextPart } from "@/components/ui/context-window";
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
import {
  type ComponentProps,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

export const liveSessionRootClass = (surface: LiveSessionSurface, className?: string): string =>
  cn(
    "@container/lsc relative box-border flex w-full min-w-0 flex-col font-sans text-foreground antialiased",
    surface === "classic"
      ? "rounded-2xl border border-border bg-muted/45 p-3 shadow-xs @[860px]/lsc:p-4"
      : "rounded-2xl bg-background/60 p-3 ring-1 ring-inset ring-border/75 @[860px]/lsc:p-4",
    className,
  );

export const liveSessionGridClass = (): string =>
  "grid w-full min-w-0 grid-cols-1 items-stretch gap-4 @[860px]/lsc:grid-cols-[minmax(0,1fr)_304px]";

export const liveSessionStreamClass = (surface: LiveSessionSurface): string =>
  cn(
    "flex h-full min-w-0 flex-col justify-between rounded-xl p-3",
    surface === "classic"
      ? "border border-border bg-card shadow-xs"
      : "bg-card/80 ring-1 ring-inset ring-border/70",
  );

export const liveSessionSteeringClass = (surface: LiveSessionSurface): string =>
  cn(
    "max-w-none rounded-xl",
    surface === "classic"
      ? "border border-border shadow-xs ring-0"
      : "shadow-none ring-1 ring-inset ring-border/75",
  );

export const liveSessionContextClass = (surface: LiveSessionSurface): string =>
  cn(
    "max-w-none rounded-xl",
    surface === "classic"
      ? "border border-border shadow-xs ring-0"
      : "shadow-none ring-1 ring-inset ring-border/75",
  );
export type LiveSessionSurface = "clean" | "classic";

export interface LiveSessionStep extends SteerStep {
  agent?: string;
}

export interface LiveSessionContextConfig {
  parts: readonly ContextPart[];
  limit: number;
  model?: string;
  warnAt?: number;
}

export interface LiveSessionData {
  task?: string;
  agents: readonly StreamAgent[];
  messages: readonly StreamMessage[];
  steps: readonly LiveSessionStep[];
  runState?: AgentSteeringRunState;
  leadAgent?: string;
  startedAt?: number | Date;
  context?: LiveSessionContextConfig;
}

export interface LiveSessionLabels extends DataStateLabels {
  regionLabel: string;
  streamTitle: string;
  planTitle: string;
  contextTitle: string;
  composerPlaceholder: string;
  replyFallback: string;
}

export interface LiveSessionBaseProps
  extends Omit<ComponentProps<"section">, "children" | "title" | "onPause">, DataStatusProps {
  surface?: LiveSessionSurface;
  task?: string;
  live?: boolean;
  liveSimulation?: boolean;
  liveIntervalMs?: number;
  streamMaxHeight?: number;
  focusAgent?: string | null;
  defaultFocusAgent?: string | null;
  onFocusAgentChange?: (id: string | null) => void;
  selectedMessage?: string | null;
  defaultSelectedMessage?: string | null;
  onSelectedMessageChange?: (id: string | null) => void;
  runState?: AgentSteeringRunState;
  onPause?: () => void;
  onResume?: () => void;
  onSend?: (payload: StreamSend) => void;
  disableAutoReply?: boolean;
  replyDelayMs?: number;
  onCompactContext?: (partId: string) => void | Promise<void>;
  onRemoveContextItem?: (partId: string, itemId: string) => void;
  contextModel?: string;
  placeholder?: string;
  logos?: Readonly<Record<string, ReactNode>>;
  formatDate?: (value: Date | string | number) => string;
  formatDuration?: (ms: number, detail: boolean) => string;
  labels?: Partial<LiveSessionLabels>;
}

export type LiveSessionProps<TSource = LiveSessionData> = LiveSessionBaseProps &
  DataSourceProps<LiveSessionData, TSource>;
interface LiveSessionRuntimeState {
  agents: readonly StreamAgent[];
  messages: readonly StreamMessage[];
  steps: readonly LiveSessionStep[];
  context?: LiveSessionContextConfig;
}

const DEFAULT_LIVE_SESSION_LABELS: LiveSessionLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无协同会话数据",
  regionLabel: "多智能体实时协同会话台",
  streamTitle: "实时协同会话",
  planTitle: "团队计划",
  contextTitle: "共享上下文",
  composerPlaceholder: "输入指令或使用 @ 提及特定智能体…",
  replyFallback: "收到，已同步至团队计划并开始推进当前步骤。",
};

function formatSessionClock(date: Date = new Date()): string {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function resolveReplyAgent(
  payload: StreamSend,
  agents: readonly StreamAgent[],
): StreamAgent | undefined {
  for (const id of payload.to) {
    if (id === "all") continue;
    const match = agents.find((agent) => agent.id === id);
    if (match) return match;
  }
  return agents[0];
}

const KEYWORD_REPLIES: readonly { pattern: RegExp; reply: string }[] = [
  {
    pattern: /确认|批准|同意|通过|继续/,
    reply: "已收到确认，团队计划已进入下一阶段，工程师同步启动组件搭建与联调。",
  },
  {
    pattern: /文案|标题|措辞|口吻/,
    reply: "已按你的要求微调三档方案的价值主张与按钮文案，并更新至 plans-copy.md。",
  },
  {
    pattern: /价格|定价|席位|免费版|折扣/,
    reply: "已重新核对免费版配额与按席位阶梯价格，更新后的对比表已同步到共享上下文。",
  },
  {
    pattern: /实现|开发|页面|组件|上线|测试/,
    reply: "已锁定计费切换交互与响应式断点，正在补齐单元测试并准备预发验收。",
  },
];

const ROLE_REPLIES: readonly { id: string; keyword: string; reply: string }[] = [
  {
    id: "researcher",
    keyword: "调研",
    reply: "已补充最新一轮竞品席位定价与免费配额抽样，关键结论已追加到 pricing-table.csv。",
  },
  {
    id: "writer",
    keyword: "撰稿",
    reply: "已同步修订定价页文案与核心权益清单，等待编排器汇总验收。",
  },
  {
    id: "engineer",
    keyword: "工程",
    reply: "已接手前端定价页与月/年付切换逻辑，稍后提交预览分支供团队核验。",
  },
];

function deriveAgentReply(
  payload: StreamSend,
  responder: StreamAgent | undefined,
  fallback: string,
): string {
  const byKeyword = KEYWORD_REPLIES.find((entry) => entry.pattern.test(payload.text));
  if (byKeyword) return byKeyword.reply;
  if (responder) {
    const byRole = ROLE_REPLIES.find(
      (entry) => responder.id === entry.id || responder.name.includes(entry.keyword),
    );
    if (byRole) return byRole.reply;
  }
  return fallback;
}

function estimateTokensForText(text: string): number {
  return Math.max(480, text.trim().length * 52);
}

function selectTokenPartIndex(parts: readonly ContextPart[], preferredId: string): number {
  const direct = parts.findIndex((part) => part.id === preferredId && !part.items);
  if (direct >= 0) return direct;
  const chat = parts.findIndex((part) => part.id === "chat" && !part.items);
  if (chat >= 0) return chat;
  for (let i = parts.length - 1; i >= 0; i -= 1) {
    const part = parts[i];
    if (part && !part.locked && !part.items) return i;
  }
  return -1;
}

function incrementContextTokens(
  context: LiveSessionContextConfig | undefined,
  delta: number,
  partId = "conversation",
): LiveSessionContextConfig | undefined {
  if (!context || delta <= 0) return context;
  const targetIndex = selectTokenPartIndex(context.parts, partId);
  if (targetIndex < 0) return context;
  const totalUsed = context.parts.reduce((sum, part) => {
    const itemTokens = part.items?.reduce((acc, item) => acc + item.tokens, 0);
    return sum + (itemTokens ?? part.tokens ?? 0);
  }, 0);
  const headroom = Math.max(0, context.limit - totalUsed);
  const applied = Math.min(delta, headroom);
  if (applied <= 0) return context;
  const nextParts = context.parts.map((part, index) =>
    index === targetIndex ? { ...part, tokens: (part.tokens ?? 0) + applied } : part,
  );
  return { ...context, parts: nextParts };
}

function advancePlanStep(steps: readonly LiveSessionStep[]): readonly LiveSessionStep[] {
  const activeIdx = steps.findIndex((step) => step.status === "active");
  if (activeIdx < 0) return steps;
  return steps.map((step, index) => {
    if (index === activeIdx) return { ...step, status: "done", duration: step.duration ?? "38s" };
    if (index === activeIdx + 1 && step.status !== "done") return { ...step, status: "active" };
    return step;
  });
}

function resolveTypingMessages(messages: readonly StreamMessage[]): {
  changed: boolean;
  messages: readonly StreamMessage[];
} {
  let changed = false;
  const next = messages.map((msg) => {
    if (!msg.typing) return msg;
    changed = true;
    return {
      ...msg,
      typing: false,
      at: msg.at ?? formatSessionClock(),
      text: msg.text || "已完成新版定价网格结构与按席位计费切换器初稿，等待最终价格确认。",
    };
  });
  return { changed, messages: next };
}

function applySimulationBeatTwo(state: LiveSessionRuntimeState): LiveSessionRuntimeState {
  const hasEngineer = state.agents.some(
    (agent) => agent.id === "engineer" || agent.name === "工程师",
  );
  const agents = hasEngineer
    ? state.agents
    : [...state.agents, { id: "engineer", name: "工程师", model: "代码工程模型" }];
  const spawnId = "live-sim-spawn-engineer";
  const hasSpawn = state.messages.some((msg) => msg.id === spawnId);
  const leadId = agents[0]?.id ?? "orchestrator";
  const messages = hasSpawn
    ? state.messages
    : [
        ...state.messages,
        {
          id: spawnId,
          from: leadId,
          to: "engineer",
          kind: "spawn" as const,
          text: "接入定价数据与文案稿，搭建响应式定价卡片与计费周期切换。",
        },
      ];
  return {
    agents,
    messages,
    steps: state.steps,
    context: incrementContextTokens(state.context, 2_200),
  };
}

function applySimulationBeatThree(state: LiveSessionRuntimeState): LiveSessionRuntimeState {
  const approvalId = "live-sim-approval-request";
  if (state.messages.some((msg) => msg.id === approvalId)) return state;
  const leadId = state.agents[0]?.id ?? "orchestrator";
  const approvalMessage: StreamMessage = {
    id: approvalId,
    from: leadId,
    to: "you",
    kind: "question",
    at: formatSessionClock(),
    text: "工程师已拉起预览分支，是否批准按当前三档单价（¥0 / ¥79 / ¥159 每席每月）合并至发布候选？",
  };
  return {
    agents: state.agents,
    messages: [...state.messages, approvalMessage],
    steps: advancePlanStep(state.steps),
    context: incrementContextTokens(state.context, 3_100),
  };
}

function applySimulationBeatFour(state: LiveSessionRuntimeState): LiveSessionRuntimeState {
  const reportId = "live-sim-engineer-ready";
  if (state.messages.some((msg) => msg.id === reportId)) return state;
  const leadId = state.agents[0]?.id ?? "orchestrator";
  const engineer = state.agents.find((agent) => agent.id === "engineer" || agent.name === "工程师");
  if (!engineer) return state;
  const reportMessage: StreamMessage = {
    id: reportId,
    from: engineer.id,
    to: leadId,
    kind: "share",
    at: formatSessionClock(),
    text: "定价卡片矩阵、年付 8 折切换与无障碍键盘导航已全部通过本地校验。",
    attachments: [{ label: "pricing-grid.tsx", kind: "code", meta: "组件与单测已就绪" }],
  };
  return {
    agents: state.agents,
    messages: [...state.messages, reportMessage],
    steps: state.steps,
    context: incrementContextTokens(state.context, 2_600),
  };
}

function applyLiveSessionSimulationBeat(
  state: LiveSessionRuntimeState,
  beat: number,
): LiveSessionRuntimeState {
  if (beat === 1) {
    const resolved = resolveTypingMessages(state.messages);
    return {
      ...state,
      messages: resolved.messages,
      context: incrementContextTokens(state.context, resolved.changed ? 1_900 : 1_200),
    };
  }
  if (beat === 2) return applySimulationBeatTwo(state);
  if (beat === 3) return applySimulationBeatThree(state);
  if (beat === 4) return applySimulationBeatFour(state);
  return state;
}

function projectSteerSteps(
  steps: readonly LiveSessionStep[],
  activeFocus: string | null,
): SteerStep[] {
  return steps.map((step) => ({
    id: step.id,
    title: step.title,
    status: step.status,
    duration: step.duration,
    startedAt: step.startedAt,
    notes: step.notes,
    dimmed: activeFocus !== null && step.agent !== undefined && step.agent !== activeFocus,
  }));
}

function toRuntimeState(data: LiveSessionData): LiveSessionRuntimeState {
  return {
    agents: data.agents,
    messages: data.messages,
    steps: data.steps,
    context: data.context,
  };
}
const MAX_SIMULATION_BEAT = 4;

interface SessionOverrideState {
  source: LiveSessionData;
  beat: number;
  runtime: LiveSessionRuntimeState;
}

const subscribeReducedMotion = (onChange: () => void): (() => void) => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => undefined;
  }
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

const readReducedMotion = (): boolean => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

function useSessionReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReducedMotion, readReducedMotion, () => false);
}

function useControllableId(
  controlled: string | null | undefined,
  defaultValue: string | null | undefined,
  onChange: ((id: string | null) => void) | undefined,
) {
  const [internal, setInternal] = useState<string | null>(defaultValue ?? null);
  const value = controlled === undefined ? internal : controlled;
  const update = useCallback(
    (next: string | null) => {
      if (controlled === undefined) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, update] as const;
}

function resolveOverrideState(
  prev: SessionOverrideState | null,
  source: LiveSessionData,
): SessionOverrideState {
  if (prev && prev.source === source) return prev;
  return { source, beat: 0, runtime: toRuntimeState(source) };
}

function isSessionDataEmpty(data: LiveSessionData | undefined): boolean {
  if (!data) return true;
  return data.agents.length === 0 && data.messages.length === 0 && data.steps.length === 0;
}

function createOutgoingPair(seq: number, payload: StreamSend, responderId?: string) {
  const userId = `live-user-${seq}`;
  const replyId = `live-reply-${seq}`;
  const userMsg: StreamMessage = {
    id: userId,
    from: "you",
    to: payload.to[0] ?? "all",
    kind: payload.replyTo ? "reply" : "ask",
    text: payload.text,
    replyTo: payload.replyTo,
    at: formatSessionClock(),
  };
  const typingMsg: StreamMessage | null = responderId
    ? {
        id: replyId,
        from: responderId,
        to: "you",
        kind: "reply",
        replyTo: userId,
        text: "",
        typing: true,
      }
    : null;
  return { replyId, userMsg, typingMsg };
}

function appendUserAndTyping(
  runtime: LiveSessionRuntimeState,
  userMessage: StreamMessage,
  typingMessage: StreamMessage | null,
): LiveSessionRuntimeState {
  const messages = typingMessage
    ? [...runtime.messages, userMessage, typingMessage]
    : [...runtime.messages, userMessage];
  return {
    ...runtime,
    messages,
    context: incrementContextTokens(runtime.context, estimateTokensForText(userMessage.text)),
  };
}

function settleTypingReply(
  runtime: LiveSessionRuntimeState,
  replyId: string,
  replyText: string,
): LiveSessionRuntimeState {
  const messages = runtime.messages.map((msg) =>
    msg.id === replyId ? { ...msg, typing: false, text: replyText, at: formatSessionClock() } : msg,
  );
  return {
    ...runtime,
    messages,
    context: incrementContextTokens(runtime.context, estimateTokensForText(replyText)),
  };
}

interface SimulationEffectOptions {
  enabled: boolean;
  intervalMs: number;
  adapted: LiveSessionData | undefined;
  setOverride: React.Dispatch<React.SetStateAction<SessionOverrideState | null>>;
}

function useLiveSimulationEffect({
  enabled,
  intervalMs,
  adapted,
  setOverride,
}: SimulationEffectOptions) {
  useEffect(() => {
    if (!enabled || !adapted) return;
    const timer = window.setInterval(
      () => {
        setOverride((prev) => {
          const current = resolveOverrideState(prev, adapted);
          if (current.beat >= MAX_SIMULATION_BEAT) {
            window.clearInterval(timer);
            return current;
          }
          const nextBeat = current.beat + 1;
          return {
            source: adapted,
            beat: nextBeat,
            runtime: applyLiveSessionSimulationBeat(current.runtime, nextBeat),
          };
        });
      },
      Math.max(900, intervalMs),
    );
    return () => window.clearInterval(timer);
  }, [enabled, intervalMs, adapted, setOverride]);
}

interface SendHandlerOptions {
  adapted: LiveSessionData | undefined;
  runtime: LiveSessionRuntimeState | undefined;
  replyFallback: string;
  disableAutoReply?: boolean;
  replyDelayMs?: number;
  onSend?: (payload: StreamSend) => void;
  setOverride: React.Dispatch<React.SetStateAction<SessionOverrideState | null>>;
}

function useSessionSendHandler(options: SendHandlerOptions) {
  const { adapted, runtime, replyFallback, disableAutoReply, replyDelayMs, onSend, setOverride } =
    options;
  const seqRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const id of timers) window.clearTimeout(id);
      timers.length = 0;
    };
  }, []);

  return useCallback(
    (payload: StreamSend) => {
      onSend?.(payload);
      if (!adapted) return;
      const agents = runtime?.agents ?? adapted.agents;
      const responder = disableAutoReply ? undefined : resolveReplyAgent(payload, agents);
      seqRef.current += 1;
      const { replyId, userMsg, typingMsg } = createOutgoingPair(
        seqRef.current,
        payload,
        responder?.id,
      );
      setOverride((prev) => {
        const cur = resolveOverrideState(prev, adapted);
        return { ...cur, runtime: appendUserAndTyping(cur.runtime, userMsg, typingMsg) };
      });
      if (!responder) return;
      const replyText = deriveAgentReply(payload, responder, replyFallback);
      const timerId = window.setTimeout(
        () => {
          setOverride((prev) => {
            const cur = resolveOverrideState(prev, adapted);
            return { ...cur, runtime: settleTypingReply(cur.runtime, replyId, replyText) };
          });
        },
        Math.max(0, replyDelayMs ?? 320),
      );
      timersRef.current.push(timerId);
    },
    [adapted, disableAutoReply, onSend, replyDelayMs, replyFallback, runtime, setOverride],
  );
}

function useSessionSelections<TSource>(props: LiveSessionProps<TSource>) {
  const [activeFocus, handleFocusChange] = useControllableId(
    props.focusAgent,
    props.defaultFocusAgent,
    props.onFocusAgentChange,
  );
  const [selectedMessage, handleSelectedChange] = useControllableId(
    props.selectedMessage,
    props.defaultSelectedMessage,
    props.onSelectedMessageChange,
  );
  return { activeFocus, handleFocusChange, selectedMessage, handleSelectedChange };
}

function useLiveSessionController<TSource>(props: LiveSessionProps<TSource>) {
  const adapted = useAdaptedData<LiveSessionData, TSource>(props);
  const reducedMotion = useSessionReducedMotion();
  const labels = useMemo(
    () => ({ ...DEFAULT_LIVE_SESSION_LABELS, ...props.labels }),
    [props.labels],
  );
  const [override, setOverride] = useState<SessionOverrideState | null>(null);
  const selection = useSessionSelections(props);
  const runtime = useMemo(
    () => (adapted ? resolveOverrideState(override, adapted).runtime : undefined),
    [adapted, override],
  );
  const status = resolveDataStatus(props.status, isSessionDataEmpty(adapted));
  const runState = props.runState ?? adapted?.runState ?? "running";
  const simEnabled =
    Boolean(props.liveSimulation) &&
    !reducedMotion &&
    status === "success" &&
    runState === "running";

  useLiveSimulationEffect({
    enabled: simEnabled,
    intervalMs: props.liveIntervalMs ?? 2800,
    adapted,
    setOverride,
  });
  const handleSend = useSessionSendHandler({
    adapted,
    runtime,
    replyFallback: labels.replyFallback,
    disableAutoReply: props.disableAutoReply,
    replyDelayMs: props.replyDelayMs,
    onSend: props.onSend,
    setOverride,
  });
  const steerSteps = useMemo(
    () => (runtime ? projectSteerSteps(runtime.steps, selection.activeFocus) : []),
    [runtime, selection.activeFocus],
  );

  return { adapted, runtime, status, labels, runState, ...selection, handleSend, steerSteps };
}
function pickSectionAttrs(
  props: LiveSessionProps<unknown>,
): Omit<ComponentProps<"section">, "children" | "title" | "onPause"> {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    surface: _sf,
    task: _t,
    live: _lv,
    liveSimulation: _lsim,
    liveIntervalMs: _li,
    streamMaxHeight: _smh,
    focusAgent: _fa,
    defaultFocusAgent: _dfa,
    onFocusAgentChange: _ofac,
    selectedMessage: _sm,
    defaultSelectedMessage: _dsm,
    onSelectedMessageChange: _osmc,
    runState: _rs,
    onPause: _op,
    onResume: _or,
    onSend: _os,
    disableAutoReply: _dar,
    replyDelayMs: _rdm,
    onCompactContext: _occ,
    onRemoveContextItem: _orci,
    contextModel: _cm,
    placeholder: _ph,
    logos: _lg,
    formatDate: _fd,
    formatDuration: _fdur,
    labels: _lb,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

type SessionController = ReturnType<typeof useLiveSessionController<unknown>>;

interface LiveSessionAsideProps {
  controller: SessionController;
  props: LiveSessionBaseProps;
  surface: LiveSessionSurface;
}

function LiveSessionAside({ controller, props, surface }: LiveSessionAsideProps) {
  const { adapted, runtime, labels, runState, steerSteps } = controller;
  const leadAgent = adapted?.leadAgent ?? runtime?.agents[0]?.name;
  const startedAt = adapted?.startedAt;
  const context = runtime?.context;
  const contextModel = props.contextModel;

  const steeringData = useMemo(
    () => ({ steps: steerSteps, runState, agent: leadAgent, startedAt }),
    [leadAgent, runState, startedAt, steerSteps],
  );

  const contextData = useMemo(() => {
    if (!context) return undefined;
    return {
      parts: [...context.parts],
      limit: context.limit,
      model: contextModel ?? context.model,
    };
  }, [context, contextModel]);

  return (
    <div data-slot="live-session-aside" className="flex min-w-0 flex-col gap-4">
      <AgentSteering
        title={labels.planTitle}
        data={steeringData}
        runState={runState}
        onPause={props.onPause}
        onResume={props.onResume}
        formatValue={props.formatDuration}
        className={liveSessionSteeringClass(surface)}
      />
      {contextData ? (
        <ContextWindow
          title={labels.contextTitle}
          data={contextData}
          warnAt={context?.warnAt}
          cells={120}
          columns={30}
          onCompact={props.onCompactContext}
          onRemoveItem={props.onRemoveContextItem}
          className={liveSessionContextClass(surface)}
        />
      ) : null}
    </div>
  );
}

interface LiveSessionBodyProps {
  controller: SessionController;
  props: LiveSessionBaseProps;
  surface: LiveSessionSurface;
  resolvedTask?: string;
}

function LiveSessionBody({ controller, props, surface, resolvedTask }: LiveSessionBodyProps) {
  const { runtime, labels, activeFocus, selectedMessage } = controller;
  const streamData = useMemo(
    () => (runtime ? { agents: runtime.agents, messages: runtime.messages } : undefined),
    [runtime],
  );

  if (!runtime || !streamData) return null;

  return (
    <div data-slot="live-session-grid" className={liveSessionGridClass()}>
      <CollaborationStream
        title={labels.streamTitle}
        task={resolvedTask}
        data={streamData}
        live={props.live}
        focusAgent={activeFocus}
        onFocusAgentChange={controller.handleFocusChange}
        selected={selectedMessage}
        onSelectedChange={controller.handleSelectedChange}
        onSend={controller.handleSend}
        placeholder={props.placeholder ?? labels.composerPlaceholder}
        logos={props.logos}
        maxHeight={props.streamMaxHeight ?? 540}
        formatDate={props.formatDate}
        className={liveSessionStreamClass(surface)}
      />
      <LiveSessionAside controller={controller} props={props} surface={surface} />
    </div>
  );
}

export function LiveSession<TSource = LiveSessionData>(props: LiveSessionProps<TSource>) {
  const regionId = useId();
  const surface: LiveSessionSurface = props.surface ?? "clean";
  const controller = useLiveSessionController(props);
  const resolvedTask = props.task ?? controller.adapted?.task;

  return (
    <section
      aria-label={resolvedTask || `${controller.labels.regionLabel} ${regionId}`}
      data-slot="live-session"
      data-surface={surface}
      data-status={controller.status}
      aria-busy={controller.status === "loading" || undefined}
      className={liveSessionRootClass(surface, props.className)}
      {...pickSectionAttrs(props as LiveSessionProps<unknown>)}
    >
      <DataState
        status={controller.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={controller.labels}
        skeletonRows={5}
      >
        <LiveSessionBody
          controller={controller as SessionController}
          props={props}
          surface={surface}
          resolvedTask={resolvedTask}
        />
      </DataState>
    </section>
  );
}
