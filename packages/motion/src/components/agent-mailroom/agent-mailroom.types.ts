import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type MailroomState = "new" | "reading" | "routing" | "routed";

export interface MailroomSource {
  label: string;
  icon?: ReactNode;
}

export interface MailroomMail {
  id: string;
  from: string;
  subject: string;
  source?: MailroomSource;
  at?: string;
  state?: MailroomState;
  to?: string;
  why?: string;
  body?: string;
}

export interface MailroomAgent {
  id: string;
  name: string;
}

export interface MailroomTeam {
  id: string;
  name: string;
  color?: string;
  count?: number;
  agents: MailroomAgent[];
}

export interface MailroomDispatcher {
  id: string;
  name: string;
  role?: string;
}

export interface AgentMailroomData {
  mail: MailroomMail[];
  teams: MailroomTeam[];
  dispatcher?: MailroomDispatcher;
}

export interface AgentMailroomLabels extends DataStateLabels {
  defaultTitle: string;
  dispatcherName: string;
  dispatcherRole: string;
  inboxTitle: string;
  inboxSubtitle: string;
  inboxEmpty: string;
  inboxMore: (count: number) => string;
  dispatcherIdle: string;
  dispatcherWorking: string;
  dispatcherEmpty: string;
  dispatcherReading: string;
  dispatcherRoutingToYou: string;
  dispatcherRoutingToTeam: (name: string) => string;
  dispatcherTeamFallback: string;
  youTitle: string;
  youSubtitle: string;
  youEmpty: string;
  teamEmpty: string;
  stateNew: string;
  stateReading: string;
  stateRouting: string;
  stateRouted: string;
  stateNeedsYou: string;
  announceIdle: string;
  announceReading: (subject: string) => string;
  announceToYou: (subject: string) => string;
  announceToAgent: (agent: string, subject: string) => string;
  announceRouting: (subject: string) => string;
  dialogClose: string;
  fieldSender: string;
  fieldSource: string;
  fieldReceivedAt: string;
  fieldStatus: string;
  fieldTeam: string;
  fieldAssignee: string;
  fieldReason: string;
  fieldDispatcher: string;
}

export interface AgentMailroomBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  title?: ReactNode;
  limit?: number;
  selectedMailId?: string | null;
  defaultSelectedMailId?: string | null;
  onSelectedMailIdChange?: (id: string | null) => void;
  onMailSelect?: (mail: MailroomMail | null) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AgentMailroomLabels>;
}

export type AgentMailroomProps<TSource = AgentMailroomData> = AgentMailroomBaseProps &
  DataSourceProps<AgentMailroomData, TSource>;
