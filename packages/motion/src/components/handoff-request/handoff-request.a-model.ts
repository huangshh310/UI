import type { ComponentProps, ReactNode } from "react";
import type {
  HandoffActionPhase,
  HandoffAgent,
  HandoffChannelKind,
  HandoffRequestData,
  HandoffRequestLabels,
  HandoffRequestProps,
} from "./handoff-request.types.js";

export const HOQ_MAX_VISIBLE_AGENTS = 4;

export const DEFAULT_HANDOFF_REQUEST_LABELS: HandoffRequestLabels = {
  loading: "加载中",
  empty: "暂无转人工请求",
  error: "转人工请求加载失败",
  retry: "重试",
  defaultTopic: "客户支持",
  waitingPrefix: "等待中",
  takenPrefix: "由你接待",
  takeOver: "立即接手",
  joining: "接入中",
  handBack: "交还智能体",
  leaving: "转交中",
  humanName: "你",
  agentsListLabel: "参与的智能体",
  overflowAgentsAria: (count: number, names: string) => `另外 ${count} 个智能体：${names}`,
  joiningAnnouncement: (customer: string) => `正在接入 ${customer} 的会话`,
  joinedAnnouncement: (customer: string) => `已接手 ${customer} 的会话`,
  leavingAnnouncement: (customer: string) => `正在将 ${customer} 的会话交还智能体`,
  returnedAnnouncement: (customer: string) => `已将 ${customer} 的会话交还智能体`,
};

const CHANNEL_KEYWORD_RULES: readonly {
  kind: HandoffChannelKind;
  keys: readonly string[];
}[] = [
  { kind: "email", keys: ["邮件", "mail"] },
  { kind: "chat", keys: ["会话", "聊天", "对话", "chat"] },
  { kind: "phone", keys: ["电话", "语音", "phone"] },
  { kind: "web", keys: ["网页", "门户", "web"] },
];

const hashHandoffSeed = (input: string): number => {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

/** 基于智能体标识生成左右对称的确定性 3×3 像素点阵 */
export const buildHandoffPixelGrid = (seedKey: string): readonly boolean[] => {
  const seed = hashHandoffSeed(seedKey || "handoff-agent");
  const cells = Array.from({ length: 9 }, () => false);

  for (let row = 0; row < 3; row += 1) {
    const outerOn = Boolean((seed >>> (row * 2)) & 1);
    const centerOn = Boolean((seed >>> (row * 2 + 1)) & 1);
    cells[row * 3] = outerOn;
    cells[row * 3 + 2] = outerOn;
    cells[row * 3 + 1] = centerOn;
  }

  cells[4] = true;
  if (cells.filter(Boolean).length < 4) {
    cells[0] = true;
    cells[2] = true;
    cells[7] = true;
  }
  return cells;
};

export const formatHandoffDuration = (seconds: number): string => {
  const safe = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
};

export const formatHandoffTicket = (ticket?: string): string => {
  if (!ticket) return "";
  const trimmed = ticket.trim();
  if (trimmed.length === 0) return "";
  return trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
};

export const inferHandoffChannelKind = (
  channel?: string,
  kind?: HandoffChannelKind,
): HandoffChannelKind => {
  if (kind) return kind;
  const text = (channel ?? "").toLowerCase();
  const matched = CHANNEL_KEYWORD_RULES.find((rule) => rule.keys.some((key) => text.includes(key)));
  return matched?.kind ?? "ticket";
};

export const resolveHandoffButtonText = (
  phase: HandoffActionPhase,
  labels: HandoffRequestLabels,
): string => {
  const map: Record<HandoffActionPhase, string> = {
    waiting: labels.takeOver,
    joining: labels.joining,
    taken: labels.handBack,
    leaving: labels.leaving,
  };
  return map[phase];
};

export const resolveHandoffAnnouncement = (
  nextTaken: boolean,
  pending: boolean,
  customer: string,
  labels: HandoffRequestLabels,
): string => {
  if (pending) {
    return nextTaken ? labels.joiningAnnouncement(customer) : labels.leavingAnnouncement(customer);
  }
  return nextTaken ? labels.joinedAnnouncement(customer) : labels.returnedAnnouncement(customer);
};

export const buildHandoffScopeKey = (data: HandoffRequestData | undefined): string => {
  if (!data) return "empty";
  return `${data.customer}::${data.ticket ?? ""}::${data.waitSeconds ?? 0}`;
};

export const isPromiseLike = (value: unknown): value is PromiseLike<void> =>
  value !== null &&
  (typeof value === "object" || typeof value === "function") &&
  "then" in value &&
  typeof (value as { then?: unknown }).then === "function";

export interface HandoffDirectInputs {
  customer?: string;
  topic?: string;
  topicIcon?: ReactNode;
  agents?: readonly HandoffAgent[];
  waitSeconds?: number;
  channel?: string;
  channelKind?: HandoffChannelKind;
  channelIcon?: ReactNode;
  ticket?: string;
}

const pickDefinedEntries = <T extends object>(source: T): Partial<T> => {
  const out: Partial<T> = {};
  for (const [key, value] of Object.entries(source)) {
    if (value !== undefined) {
      (out as Record<string, unknown>)[key] = value;
    }
  }
  return out;
};

export const resolveHandoffRequestData = (
  direct: HandoffDirectInputs,
  adapted: HandoffRequestData | undefined,
): HandoffRequestData | undefined => {
  const merged = { ...adapted, ...pickDefinedEntries(direct) };
  if (!merged.customer || merged.customer.trim().length === 0) return undefined;
  return {
    ...merged,
    customer: merged.customer,
    agents: merged.agents ?? [],
    waitSeconds: merged.waitSeconds ?? 0,
  };
};

export const omitHandoffRequestProps = (
  props: HandoffRequestProps<unknown>,
): ComponentProps<"div"> => {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    customer: _c,
    topic: _tp,
    topicIcon: _ti,
    agents: _ag,
    waitSeconds: _ws,
    channel: _ch,
    channelKind: _ck,
    channelIcon: _ci,
    ticket: _tk,
    surface: _sf,
    taken: _t,
    defaultTaken: _dt,
    onTakeOver: _oto,
    onHandBack: _ohb,
    labels: _lbs,
    className: _cn,
    ...rest
  } = props;
  return rest;
};
