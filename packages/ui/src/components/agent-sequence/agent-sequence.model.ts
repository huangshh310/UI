import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { AgentSequenceLabels, SeqMessage, SeqParticipant } from "./agent-sequence.types.js";

export const DEFAULT_AGENT_SEQUENCE_LABELS: AgentSequenceLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  diagramLegend: "消息时序图",
  messageListLabel: "消息顺序",
  workingCount: (count) => `${count} 项进行中`,
  failureCount: (count) => `${count} 项失败`,
  messageCount: (count) => `${count} 条消息`,
  waitingMessages: "等待消息",
  noMessages: "暂无消息",
  closeDetail: "关闭",
  kindPerson: "用户",
  kindAgent: "智能体",
  kindTool: "工具",
  statusWorking: "工作中",
  statusIdle: "空闲",
  statSent: "发送",
  statReceived: "接收",
  statCalls: "调用",
  statTasks: "任务",
  statBusy: "忙碌",
  typeNote: "备注",
  typeReply: "回复",
  typeCall: "调用",
  statusFailed: "失败",
  statusWaiting: "等待确认",
  waitingReply: "等待回复",
  sentAt: (time) => `发送于 ${time}`,
  durationReply: (duration) => `耗时 ${duration}`,
  durationCall: (duration) => `回复用时 ${duration}`,
  durationMs: (ms) => `${ms} 毫秒`,
  durationSeconds: (minutes, seconds) => `${minutes > 0 ? `${minutes} 分 ` : ""}${seconds} 秒`,
};

const DEFAULT_PALETTE = [
  "var(--ui-palette-blue)",
  "var(--ui-palette-purple)",
  "var(--ui-palette-cyan)",
  "var(--ui-palette-green)",
  "var(--ui-palette-orange)",
  "var(--ui-palette-pink)",
];

const part = (value: number) => String(value % 60).padStart(2, "0");

export function sequenceClock(ms: number) {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  return `${minutes >= 60 ? `${Math.floor(minutes / 60)}:${part(minutes)}` : minutes}:${part(seconds)}`;
}

export function sequenceDuration(ms: number, labels: AgentSequenceLabels) {
  if (ms < 1000) return labels.durationMs(ms);
  const seconds = Math.floor(ms / 1000);
  return labels.durationSeconds(Math.floor(seconds / 60), seconds % 60);
}

function sequenceColumns(participants: readonly SeqParticipant[], palette: readonly string[]) {
  let agent = 0;
  return participants.map((person, index) => {
    const kind = person.kind ?? "agent";
    const color =
      person.color ?? (kind === "agent" ? palette[agent % palette.length]! : "currentColor");
    if (kind === "agent") agent++;
    return {
      person,
      index,
      kind,
      color,
      x: (100 * (index + 0.5)) / participants.length,
      sent: 0,
      received: 0,
      calls: 0,
      busy: 0,
      active: false,
    };
  });
}

export type SeqColumn = ReturnType<typeof sequenceColumns>[number];

export interface SeqRow {
  message: SeqMessage;
  from: SeqColumn;
  to: SeqColumn;
  top: number;
  y: number;
  at: number | undefined;
  time: string;
  name: string;
  status: string;
  pair?: SeqRow;
}

interface SeqFrame {
  label: string;
  top: number;
  bottom: number;
  left: number;
  right: number;
}

function makeSequenceRow(
  message: SeqMessage,
  from: SeqColumn,
  to: SeqColumn,
  top: number,
  format: (ms: number) => string,
  labels: AgentSequenceLabels,
): SeqRow {
  const at =
    message.at !== undefined && Number.isFinite(message.at) ? Math.max(0, message.at) : undefined;
  const time = at === undefined ? "" : format(at);
  const status =
    message.status === "failed"
      ? labels.statusFailed
      : message.status === "waiting"
        ? labels.statusWaiting
        : "";
  const sender = from === to ? from.person.name : `${from.person.name} → ${to.person.name}`;
  const content = time ? `${time} ${message.label ?? ""}`.trim() : message.label;
  const name = [sender, content, status].filter(Boolean).join("，");
  return { message, from, to, top, y: top + 24, at, time, status, name };
}

function sequenceRows(
  columns: SeqColumn[],
  messages: readonly SeqMessage[],
  format: (ms: number) => string,
  labels: AgentSequenceLabels,
) {
  const lookup = new Map(columns.map((c) => [c.person.id, c]));
  const rows: SeqRow[] = [];
  const frames: SeqFrame[] = [];
  let top = 38;
  let group: SeqFrame | undefined;
  for (const message of messages) {
    const from = lookup.get(message.from),
      to = lookup.get(message.to);
    if (!from || !to) continue;
    if (group && group.label !== message.frame) {
      top += 8;
      group = undefined;
    }
    if (message.frame && !group) {
      group = { label: message.frame, top: top + 4, bottom: 0, left: 100, right: 0 };
      frames.push(group);
      top += 22;
    }
    rows.push(makeSequenceRow(message, from, to, top, format, labels));
    top += from === to ? 44 : 36;
    if (group) {
      group.left = Math.min(group.left, from.x, to.x);
      group.right = Math.max(group.right, from.x, to.x);
      group.bottom = top + 3;
    }
  }
  return { rows, frames, height: top + 12 };
}

function matchSequenceReply(open: Map<string, SeqRow>, row: SeqRow) {
  const call = row.message.replyTo ? open.get(row.message.replyTo) : undefined;
  if (!call || call.from !== row.to || call.to !== row.from) return;
  row.pair = call;
  call.pair = row;
  open.delete(call.message.id);
}

function pairCalls(rows: SeqRow[]) {
  const open = new Map<string, SeqRow>();
  const calls: SeqRow[] = [];
  let failures = 0;
  let elapsed: number | undefined;
  for (const row of rows) {
    const { message, from, to, at } = row;
    if (at !== undefined) elapsed = Math.max(elapsed ?? 0, at);
    if (message.status === "failed") failures++;
    from.sent++;
    to.received++;
    if (from === to) continue;
    if (message.kind === "reply") {
      matchSequenceReply(open, row);
    } else if (message.status !== "failed") {
      to.calls++;
      calls.push(row);
      open.set(message.id, row);
    }
  }
  return { calls, failures, elapsed };
}

function measureBusyTime({ calls, elapsed }: ReturnType<typeof pairCalls>) {
  const busyUntil = new Map<SeqColumn, number>();
  for (const { to, at, pair } of calls) {
    if (!pair) to.active = true;
    const end = pair ? pair.at : elapsed;
    if (at === undefined || end === undefined) continue;
    const start = Math.max(at, busyUntil.get(to) ?? 0);
    to.busy += Math.max(0, end - start);
    busyUntil.set(to, Math.max(start, end));
  }
}

export function sequenceModel(
  participants: readonly SeqParticipant[],
  messages: readonly SeqMessage[],
  format: (ms: number) => string,
  labels: AgentSequenceLabels,
  palette?: readonly string[],
) {
  const activePalette = palette?.length ? palette : DEFAULT_PALETTE;
  const columns = sequenceColumns(participants, activePalette);
  const diagram = sequenceRows(columns, messages, format, labels);
  const stats = pairCalls(diagram.rows);
  measureBusyTime(stats);
  const working = columns.filter((c) => c.active).length;
  const longest = diagram.rows.reduce((length, row) => Math.max(length, row.time.length), 4);
  return { columns, ...diagram, ...stats, working, longest };
}

export type SeqModel = ReturnType<typeof sequenceModel>;
