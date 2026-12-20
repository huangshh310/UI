import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  AgentMailroomLabels,
  MailroomAgent,
  MailroomDispatcher,
  MailroomMail,
  MailroomState,
  MailroomTeam,
} from "./agent-mailroom.types.js";

export type OpenMail = (item: MailroomMail, trigger: HTMLElement) => void;

const numberFormat = new Intl.NumberFormat();

export const DEFAULT_AGENT_MAILROOM_LABELS: AgentMailroomLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "智能体收发室",
  dispatcherName: "分拣助手",
  dispatcherRole: "自动分拣每条请求",
  inboxTitle: "收件箱",
  inboxSubtitle: "邮件、会话与工单",
  inboxEmpty: "暂无待分拣请求",
  inboxMore: (count) => `还有 ${count} 条待分拣`,
  dispatcherIdle: "空闲",
  dispatcherWorking: "分拣中",
  dispatcherEmpty: "等待新请求进入分拣",
  dispatcherReading: "阅读中…",
  dispatcherRoutingToYou: "转交给你…",
  dispatcherRoutingToTeam: (name) => `发往 ${name}…`,
  dispatcherTeamFallback: "团队",
  youTitle: "待你处理",
  youSubtitle: "拿不准时交给你",
  youEmpty: "暂无待确认事项",
  teamEmpty: "等待分配请求",
  stateNew: "待分拣",
  stateReading: "阅读中",
  stateRouting: "分拣中",
  stateRouted: "已分拣",
  stateNeedsYou: "待你确认",
  announceIdle: "分拣助手空闲",
  announceReading: (subject) => `正在阅读：${subject}`,
  announceToYou: (subject) => `转交给你确认：${subject}`,
  announceToAgent: (agent, subject) => `正在发往 ${agent}：${subject}`,
  announceRouting: (subject) => `正在分拣：${subject}`,
  dialogClose: "关闭窗口",
  fieldSender: "发件人",
  fieldSource: "来源",
  fieldReceivedAt: "接收时间",
  fieldStatus: "状态",
  fieldTeam: "团队",
  fieldAssignee: "负责助手",
  fieldReason: "分拣依据",
  fieldDispatcher: "分拣员",
};

export function formatMailCount(value: number, formatValue?: (value: number) => string): string {
  return formatValue ? formatValue(value) : numberFormat.format(value);
}

export function resolveDispatcher(
  dispatcher: MailroomDispatcher | undefined,
  labels: AgentMailroomLabels,
): MailroomDispatcher {
  return (
    dispatcher ?? {
      id: "dispatcher",
      name: labels.dispatcherName,
      role: labels.dispatcherRole,
    }
  );
}

export interface MailDestination {
  team?: MailroomTeam;
  agent?: MailroomAgent;
  isYou: boolean;
}

export function resolveDestination(teams: MailroomTeam[], to: string | undefined): MailDestination {
  if (to === "you") return { isYou: true };
  if (!to) return { isYou: false };
  for (const team of teams) {
    const agent = team.agents.find((item) => item.id === to);
    if (agent) return { team, agent, isYou: false };
  }
  return { isYou: false };
}

export function mailStateOf(item: MailroomMail): MailroomState {
  if (item.state) return item.state;
  return item.to ? "routed" : "new";
}

export function mailStateLabel(
  state: MailroomState,
  isYou: boolean,
  labels: AgentMailroomLabels = DEFAULT_AGENT_MAILROOM_LABELS,
): string {
  if (state === "routed" && isYou) return labels.stateNeedsYou;
  return {
    new: labels.stateNew,
    reading: labels.stateReading,
    routing: labels.stateRouting,
    routed: labels.stateRouted,
  }[state];
}

export interface MailroomBuckets {
  inbox: MailroomMail[];
  active?: MailroomMail;
  recent: MailroomMail[];
  you: MailroomMail[];
  byTeam: Map<string, MailroomMail[]>;
}

export function partitionMail(mail: MailroomMail[], teams: MailroomTeam[]): MailroomBuckets {
  const inbox: MailroomMail[] = [];
  const routed: MailroomMail[] = [];
  const you: MailroomMail[] = [];
  const byTeam = new Map<string, MailroomMail[]>(teams.map((team) => [team.id, []]));
  let active: MailroomMail | undefined;

  for (const item of mail) {
    const state = mailStateOf(item);
    if (state === "new") {
      inbox.unshift(item);
      continue;
    }
    if (state === "reading" || state === "routing") {
      active = item;
      continue;
    }
    routed.unshift(item);
    const dest = resolveDestination(teams, item.to);
    if (dest.isYou) you.unshift(item);
    else if (dest.team) byTeam.get(dest.team.id)?.unshift(item);
  }

  return {
    inbox,
    active,
    recent: routed.slice(0, 2),
    you,
    byTeam,
  };
}

export function dispatcherAnnouncement(
  active: MailroomMail | undefined,
  teams: MailroomTeam[],
  labels: AgentMailroomLabels = DEFAULT_AGENT_MAILROOM_LABELS,
): string {
  if (!active) return labels.announceIdle;
  const state = mailStateOf(active);
  if (state === "reading") return labels.announceReading(active.subject);
  const dest = resolveDestination(teams, active.to);
  if (dest.isYou) return labels.announceToYou(active.subject);
  if (dest.agent) return labels.announceToAgent(dest.agent.name, active.subject);
  return labels.announceRouting(active.subject);
}
