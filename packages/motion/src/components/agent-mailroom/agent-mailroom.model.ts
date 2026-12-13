import type {
  MailroomAgent,
  MailroomDispatcher,
  MailroomMail,
  MailroomState,
  MailroomTeam,
} from "./agent-mailroom.types.js";

export type OpenMail = (item: MailroomMail, trigger: HTMLElement) => void;

export const defaultDispatcher: MailroomDispatcher = {
  id: "dispatcher",
  name: "分拣助手",
  role: "自动分拣每条请求",
};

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

export function mailStateLabel(state: MailroomState, isYou: boolean): string {
  if (state === "routed" && isYou) return "待你确认";
  return { new: "待分拣", reading: "阅读中", routing: "分拣中", routed: "已分拣" }[state];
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
): string {
  if (!active) return "分拣助手空闲";
  const state = mailStateOf(active);
  if (state === "reading") return "正在阅读：" + active.subject;
  const dest = resolveDestination(teams, active.to);
  if (dest.isYou) return "转交给你确认：" + active.subject;
  if (dest.agent) return "正在发往 " + dest.agent.name + "：" + active.subject;
  return "正在分拣：" + active.subject;
}
